// Server component — fetches data server-side using admin client to bypass RLS
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import LeaderboardClient from './_components/leaderboard-client'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ roomId: string }>
}

export default async function LeaderboardPage({ params }: PageProps) {
  const { roomId } = await params
  const supabase = await createClient()
  const adminSupabase = createAdminClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [sessionRes, teamsRes, playersRes] = await Promise.all([
    adminSupabase.from('auction_sessions').select('id, name, status').eq('id', roomId).single(),
    adminSupabase
      .from('room_teams')
      .select('id, team_name, points_total, total_budget, spent_budget')
      .eq('session_id', roomId)
      .order('points_total', { ascending: false }),
    adminSupabase
      .from('room_players')
      .select('id, player_name, role, sold_to_team_id, total_points, sold_price, is_sold, manual_points')
      .eq('session_id', roomId)
      .eq('is_sold', true)
  ])

  const session = sessionRes.data
  const teams = teamsRes.data || []
  const players = playersRes.data || []

  return (
    <LeaderboardClient
      roomId={roomId}
      initialSession={session}
      initialTeams={teams}
      initialPlayers={players}
    />
  )
}
