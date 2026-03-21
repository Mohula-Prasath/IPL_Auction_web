import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import AuctionClient from './auction-client'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ roomId: string }>
}

export default async function AuctionPage({ params }: PageProps) {
  const { roomId } = await params
  const supabase = await createClient()
  const adminSupabase = createAdminClient()

  // 1. Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // 2. Fetch all required data for this specific room
  const [profileRes, roomTeamsRes, sessionRes, recentSoldRes] = await Promise.all([
    supabase.from('users').select('*, room_teams(*)').eq('id', user.id).single(),
    adminSupabase
      .from('room_teams')
      .select('id, team_name, total_budget, spent_budget, points_total, user_id')
      .eq('session_id', roomId)
      .order('team_name'),
    adminSupabase
      .from('auction_sessions')
      .select('*')
      .eq('id', roomId)
      .single(),
    adminSupabase
      .from('room_players')
      .select('player_name, sold_price, room_teams(team_name)')
      .eq('session_id', roomId)
      .eq('is_sold', true)
      .not('sold_price', 'is', null)
      .order('created_at', { ascending: false })
      .limit(10)
  ])

  const profile = profileRes.data as any
  const roomTeams = roomTeamsRes.data as any
  const sessionData = sessionRes.data as any
  const recentSold = recentSoldRes.data as any

  if (!profile || !sessionData) redirect('/dashboard')

  // Check if user is in this room (has a room_team) or is admin
  const hasTeam = profile.room_teams?.some((t: any) => t.session_id === roomId)
  if (profile.role !== 'admin' && !hasTeam) {
    redirect('/dashboard')
  }

  const myRoomTeam = profile.room_teams?.find((t: any) => t.session_id === roomId)

  return (
    <AuctionClient
      initialSession={sessionData}
      currentUserProfile={profile}
      myRoomTeam={myRoomTeam}
      initialTeams={roomTeams || []}
      recentlySold={recentSold || []}
      adminEmail={process.env.NEXT_PUBLIC_ADMIN_EMAIL!} 
    />
  )
}
