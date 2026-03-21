'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'

/**
 * Fetch all teams for a room. Uses admin client to bypass RLS.
 */
export async function getRoomTeams(roomId: string) {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('room_teams')
    .select('id, team_name, total_budget, spent_budget, points_total, user_id')
    .eq('session_id', roomId)
    .order('team_name')
  if (error) { console.error('getRoomTeams error:', error.message); return [] }
  return data || []
}

/**
 * Fetch all players for a room. Uses admin client to bypass RLS.
 */
export async function getRoomPlayers(roomId: string) {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('room_players')
    .select('*')
    .eq('session_id', roomId)
    .order('auction_order', { ascending: true })
  if (error) { console.error('getRoomPlayers error:', error.message); return [] }
  return data || []
}


/**
 * Updates the manual points adjustment for a player in a specific room.
 * This will trigger the DB trigger to refresh the team's points_total.
 */
export async function updateManualPoints(roomPlayerId: string, points: number, roomId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // Verify admin status
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    throw new Error('Unauthorized: Admin only')
  }

  let finalPoints = points

  // If the user explicitly wants to reset to 0 (the total), 
  // we need to find the offset to global performance.
  if (points === 0) {
     const { data: rp } = await supabase.from('room_players').select('player_id').eq('id', roomPlayerId).single()
     if (rp) {
       const { data: pmp } = await supabase.from('player_match_performance').select('points_earned').eq('player_id', rp.player_id)
       const globalTotal = pmp?.reduce((acc, curr) => acc + (curr.points_earned || 0), 0) || 0
       finalPoints = -globalTotal
     }
  }

  const { error } = await supabase
    .from('room_players')
    .update({ manual_points: finalPoints })
    .eq('id', roomPlayerId)

  if (error) {
    console.error('Error updating manual points:', error)
    return { error: error.message }
  }

  revalidatePath(`/auction/${roomId}`)
  return { success: true }
}

/**
 * Resets all manual points for a specific room to zero.
 */
export async function resetRoomPoints(roomId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // Verify admin status
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    throw new Error('Unauthorized: Admin only')
  }

  // 1. Fetch current global points for all players in this room
  // We need to calculate how much to subtract to reach total 0
  const { data: currentSync } = await supabase
    .from('room_players')
    .select('id, player_id')
    .eq('session_id', roomId)

  if (currentSync && currentSync.length > 0) {
    // Parallelize updates for speed
    await Promise.all(currentSync.map(async (rp) => {
      const { data: pmp } = await supabase
        .from('player_match_performance')
        .select('points_earned')
        .eq('player_id', rp.player_id)
      
      const globalTotal = pmp?.reduce((acc: number, curr: any) => acc + (curr.points_earned || 0), 0) || 0
      
      return supabase
        .from('room_players')
        .update({ manual_points: -globalTotal })
        .eq('id', rp.id)
    }))
  }

  revalidatePath(`/auction/${roomId}`)
  return { success: true }
}
