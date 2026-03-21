// @ts-nocheck
'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// Called by any participant manually bidding in a room
export async function placeBid(sessionId: string, playerId: string, roomTeamId: string, amount: string) {
  const supabase = createAdminClient()
  const bidAmount = parseInt(amount, 10)

  if (isNaN(bidAmount) || bidAmount <= 0) {
    return { error: 'Invalid bid amount.' }
  }

  // 1. Check current session status
  const { data: session }: any = await supabase
    .from('auction_sessions')
    .select('*')
    .eq('id', sessionId)
    .single()

  if (!session || session.status !== 'active') {
    return { error: 'Auction is not currently active.' }
  }

  if (session.current_player_id !== playerId) {
    return { error: 'This player is no longer on the block.' }
  }

  // 2. Check current highest bid
  if (session.current_highest_bid && bidAmount <= session.current_highest_bid) {
    return { error: `Bid rejected. Someone already bid higher (${session.current_highest_bid}L).` }
  }

  // 3. Check room team budget
  const { data: team } = await supabase
    .from('room_teams')
    .select('total_budget, spent_budget, id')
    .eq('id', roomTeamId)
    .single()

  if (!team) return { error: 'Team not found in this room.' }

  const remaining = team.total_budget - team.spent_budget
  if (bidAmount > remaining) {
    return { error: 'Insufficient funds for this bid.' }
  }

  // Check roster size in this room
  const { count: rosterSize } = await supabase
    .from('room_players')
    .select('id', { count: 'exact', head: true })
    .eq('session_id', sessionId)
    .eq('sold_to_team_id', roomTeamId)
    
  if (rosterSize && rosterSize >= 11) {
    return { error: 'Your roster in this room is already full (11/11).' }
  }

  // 4. Update session with new highest bid & extend timer
  const _15SecFromNow = new Date(Date.now() + 15 * 1000).toISOString()
  
  const { error: sessionUpdateError } = await supabase
    .from('auction_sessions')
    .update({
      current_highest_bid: bidAmount,
      current_highest_team_id: roomTeamId, 
      bid_timer_end: _15SecFromNow
    })
    .eq('id', sessionId)
    
  if (sessionUpdateError) {
    return { error: sessionUpdateError.message }
  }

  // 5. Insert bid log
  await supabase
    .from('bids')
    .insert({
      auction_session_id: sessionId,
      player_id: playerId,
      room_team_id: roomTeamId, // New column from 004 migration
      bid_amount: bidAmount
    } as any)

  return { success: true, newTimerEnd: _15SecFromNow }
}

// ----------------------------------------------------
// ADMIN ACTIONS BELOW

export async function createAuctionRoom(name: string, password?: string) {
  const supabase = createAdminClient()
  
  // 1. Create the session
  const { data: session, error: sessionError } = await supabase
    .from('auction_sessions')
    .insert({
      name,
      password,
      status: 'waiting',
      timer_duration: 15
    } as any)
    .select()
    .single()

  if (sessionError) return { error: sessionError.message }

  // 2. Clone all players into room_players for this session
  const { data: players } = await supabase.from('ipl_players').select('*')
  if (players && players.length > 0) {
    const roomPlayers = players.map(p => ({
      session_id: session.id,
      player_id: p.id,
      player_name: p.player_name,
      ipl_team: p.ipl_team,
      role: p.role,
      base_price: p.base_price,
      image_url: p.image_url,
      auction_order: p.auction_order,
      is_sold: false
    }))

    const { error: playersError } = await supabase.from('room_players').insert(roomPlayers)
    if (playersError) return { error: `Room created but failed to initialize players: ${playersError.message}` }
  }

  revalidatePath('/dashboard')
  return { success: true, sessionId: (session as any).id, error: null }
}

export async function joinAuctionRoom(sessionId: string, password?: string, teamName?: string) {
  const supabase = createAdminClient()
  const { data: { user } } = await (await createClient()).auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // 1. Verify password if any
  const { data: session } = await supabase.from('auction_sessions').select('password').eq('id', sessionId).single()
  if (session?.password && session.password !== password) {
    return { error: 'Incorrect password' }
  }

  // 2. Create or find room_team for this user
  const { data: existingTeam } = await supabase
    .from('room_teams')
    .select('id')
    .eq('session_id', sessionId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (existingTeam) return { success: true, roomTeamId: existingTeam.id }

  if (!teamName) return { error: 'Team name is required to join' }

  const { data: newTeam, error: teamError } = await supabase
    .from('room_teams')
    .insert({
      session_id: sessionId,
      user_id: user.id,
      team_name: teamName,
      total_budget: 10000 // 100 Cr
    })
    .select()
    .single()

  if (teamError) return { error: teamError.message }

  revalidatePath('/dashboard')
  revalidatePath(`/auction/${sessionId}`)
  return { success: true, roomTeamId: newTeam.id }
}

export async function startAuctionSession(sessionId: string, timerDuration = 15) {
  const supabase = createAdminClient()
  
  // Update session to active, but don't set a player yet - auctioneer will pick
  await supabase
    .from('auction_sessions')
    .update({
      status: 'active',
      timer_duration: timerDuration,
      current_player_id: null,
      current_highest_bid: null,
      current_highest_team_id: null,
      bid_timer_end: null
    } as any)
    .eq('id', sessionId)

  revalidatePath(`/auction/${sessionId}`)
  return { success: true }
}

export async function setPlayerOnBlock(sessionId: string, roomPlayerId: string) {
  const supabase = createAdminClient()
  
  // 1. Get the global player_id for this room_player
  const { data: roomPlayer } = await supabase.from('room_players').select('player_id').eq('id', roomPlayerId).single()
  if (!roomPlayer) return { error: 'Room player not found.' }

  const { data: session } = await supabase.from('auction_sessions').select('timer_duration').eq('id', sessionId).single()
  const duration = (session as any)?.timer_duration || 15

  const { error } = await supabase
    .from('auction_sessions')
    .update({
      current_player_id: roomPlayer.player_id, // Satisfies FK to ipl_players
      current_highest_bid: null,
      current_highest_team_id: null,
      bid_timer_end: new Date(Date.now() + duration * 1000).toISOString()
    } as any)
    .eq('id', sessionId)

  if (error) return { error: error.message }
  revalidatePath(`/auction/${sessionId}`)
  return { success: true, error: null }
}

export async function completeAuction(sessionId: string) {
  const supabase = createAdminClient()
  await supabase.from('auction_sessions').update({ 
    status: 'completed',
    current_player_id: null,
    current_highest_bid: null,
    current_highest_team_id: null,
    bid_timer_end: null
  } as any).eq('id', sessionId)
  
  revalidatePath(`/auction/${sessionId}`)
  revalidatePath('/dashboard')
  return { success: true, error: null }
}

export async function pauseAuction(sessionId: string) {
  const supabase = createAdminClient()
  await supabase.from('auction_sessions').update({ status: 'paused', bid_timer_end: null }).eq('id', sessionId)
  revalidatePath('/auction')
}

export async function resumeAuction(sessionId: string, timerDuration: number) {
  const supabase = createAdminClient()
  await supabase
    .from('auction_sessions')
    .update({ 
      status: 'active', 
      bid_timer_end: new Date(Date.now() + timerDuration * 1000).toISOString() 
    })
    .eq('id', sessionId)
  revalidatePath('/auction')
}

export async function sellCurrentPlayer(sessionId: string) {
  const supabase = createAdminClient()
  
  const { data: session } = await supabase
    .from('auction_sessions')
    .select('*')
    .eq('id', sessionId)
    .single()

  if (!session || !session.current_player_id) return { error: 'No active player to sell.' }

  if (!session.current_highest_team_id || !session.current_highest_bid) {
    return processUnsold(sessionId, session.current_player_id)
  }

  // Sell logic (Note: current_highest_team_id in session now stores the roomTeamId)
  const roomTeamId = session.current_highest_team_id
  const price = session.current_highest_bid
  const globalPlayerId = session.current_player_id

  // 1. Find the room_player record using (session_id, player_id)
  const { data: roomPlayer } = await supabase
    .from('room_players')
    .select('id')
    .eq('session_id', sessionId)
    .eq('player_id', globalPlayerId)
    .single()
  
  if (!roomPlayer) return { error: 'Room player record not found for this session.' }
  const roomPlayerId = roomPlayer.id

  // 2. Update room_player
  await supabase
    .from('room_players')
    .update({
      is_sold: true,
      sold_to_team_id: roomTeamId,
      sold_price: price
    } as any)
    .eq('id', roomPlayerId)

  // 2. Update room_team budget
  const { data: teamInfo } = await supabase.from('room_teams').select('spent_budget').eq('id', roomTeamId).single()
  if (teamInfo) {
    await supabase
      .from('room_teams')
      .update({ spent_budget: (teamInfo as any).spent_budget + price })
      .eq('id', roomTeamId)
  }

  return clearBlock(sessionId)
}

async function clearBlock(sessionId: string) {
  const supabase = createAdminClient()
  await supabase
    .from('auction_sessions')
    .update({
      current_player_id: null,
      current_highest_bid: null,
      current_highest_team_id: null,
      bid_timer_end: null
    } as any)
    .eq('id', sessionId)

  revalidatePath(`/auction/${sessionId}`)
  return { success: true }
}

export async function skipCurrentPlayer(sessionId: string) {
  const supabase = createAdminClient()
  const { data: session } = await supabase.from('auction_sessions').select('current_player_id').eq('id', sessionId).single()
  if (!session?.current_player_id) return
  return processUnsold(sessionId, session.current_player_id)
}

async function processUnsold(sessionId: string, globalPlayerId: string) {
  const supabase = createAdminClient()
  
  // Mark as ignored in current order by pushing to 9999
  const { error } = await supabase
    .from('room_players')
    .update({ auction_order: 9999 } as any)
    .eq('session_id', sessionId)
    .eq('player_id', globalPlayerId)
  
  if (error) return { error: error.message }
  return clearBlock(sessionId)
}
export async function updatePlayerPerformance(roomPlayerId: string, runs: number, wickets: number) {
  const supabase = createAdminClient()
  
  // 1. Update room_player stats
  const { error: playerError } = await supabase
    .from('room_players')
    .update({ 
      runs: runs, 
      wickets: wickets 
    } as any)
    .eq('id', roomPlayerId)
    
  if (playerError) return { error: playerError.message }

  // Points propagation is handled by DB triggers (005_points_logic.sql)
  // We just need to revalidate to update the UI
  revalidatePath('/auction')
  return { success: true }
}

export async function deleteAuctionRoom(sessionId: string) {
  const supabase = createAdminClient()
  const { error } = await supabase.from('auction_sessions').delete().eq('id', sessionId)
  if (error) return { error: error.message }
  revalidatePath('/dashboard')
  return { success: true, error: null }
}

export async function fixDatabaseSchema() {
  const supabase = createAdminClient()
  
  // We use raw SQL via the admin client if possible, or instructed the user.
  // Since we can't run raw SQL easily via the JS client without an RPC, 
  // I will check if the user can run it. 
  // Actually, I'll attempt to use an RPC if it exists, but it probably doesn't.
  
  // BEST APPROACH: Provide the SQL clearly again and also a small fix in the code 
  // to work WITH the old schema if necessary, but the old schema IS the bug.
  
  return { 
    sql: `
      ALTER TABLE auction_sessions DROP CONSTRAINT IF EXISTS auction_sessions_current_player_id_fkey;
      ALTER TABLE auction_sessions ADD CONSTRAINT fk_auction_sessions_room_player 
          FOREIGN KEY (current_player_id) REFERENCES room_players(id) ON DELETE SET NULL;
    `
  }
}
