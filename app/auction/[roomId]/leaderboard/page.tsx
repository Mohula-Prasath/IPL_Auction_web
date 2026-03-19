'use client'

import { useEffect, useState, use } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Trophy, Medal } from 'lucide-react'
import { formatCrore } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function LeaderboardPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = use(params)
  const supabase = createClient()
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<any>(null)

  const fetchLeaderboard = async () => {
    // 1. Fetch Room Session
    const { data: sessData } = await supabase.from('auction_sessions').select('name').eq('id', roomId).single()
    setSession(sessData)

    // 2. Fetch Room teams
    const { data: teamsData } = await supabase
      .from('room_teams')
      .select('id, team_name, points_total, total_budget, spent_budget, room_players(count)')
      .eq('session_id', roomId)
      .order('points_total', { ascending: false })

    if (teamsData) setTeams(teamsData)
    setLoading(false)
  }

  useEffect(() => {
    fetchLeaderboard()

    const channel = supabase.channel(`leaderboard_${roomId}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'room_teams',
        filter: `session_id=eq.${roomId}`
      }, () => {
        fetchLeaderboard()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [roomId])

  if (loading) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading Room Leaderboard...</div>

  return (
    <div className="container py-8 max-w-screen-xl mx-auto space-y-8 animate-in fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black font-[var(--font-outfit)] tracking-tight text-white flex items-center justify-center gap-3">
          <Trophy className="text-primary h-10 w-10" />
          {session?.name || 'Auction'} Leaderboard
        </h1>
        <p className="text-muted-foreground">Live standings for this room</p>
      </div>

      {/* Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-8 items-end max-w-4xl mx-auto my-12">
        {teams[1] && (
          <Card className="bg-gradient-to-t from-gray-400/20 to-background border-gray-400/30 text-center relative border-b-4 border-b-gray-400">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 h-12 w-12 rounded-full bg-gray-400 flex items-center justify-center">
              <span className="text-background font-black text-xl">2</span>
            </div>
            <CardContent className="pt-10 pb-6">
              <h3 className="font-bold text-xl truncate text-white">{teams[1].team_name}</h3>
              <p className="text-3xl font-black text-gray-300 mt-2">{teams[1].points_total} <span className="text-xs text-muted-foreground font-normal">pts</span></p>
            </CardContent>
          </Card>
        )}
        
        {teams[0] && (
          <Card className="bg-gradient-to-t from-primary/20 to-background border-primary/40 text-center relative border-b-4 border-b-primary shadow-[0_-10px_30px_rgba(244,196,48,0.15)] z-10 scale-110">
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 h-16 w-16 rounded-full bg-primary flex items-center justify-center shadow-[0_0_20px_rgba(244,196,48,0.6)]">
              <Trophy className="text-background h-8 w-8" />
            </div>
            <CardContent className="pt-12 pb-8">
              <h3 className="font-bold text-2xl truncate text-white">{teams[0].team_name}</h3>
              <p className="text-4xl font-black text-primary mt-2">{teams[0].points_total} <span className="text-xs text-muted-foreground font-normal">pts</span></p>
            </CardContent>
          </Card>
        )}
        
        {teams[2] && (
          <Card className="bg-gradient-to-t from-amber-700/20 to-background border-amber-700/30 text-center relative border-b-4 border-b-amber-700">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 h-12 w-12 rounded-full bg-amber-700 flex items-center justify-center">
               <span className="text-white font-black text-xl">3</span>
            </div>
            <CardContent className="pt-10 pb-6">
              <h3 className="font-bold text-xl truncate text-white">{teams[2].team_name}</h3>
              <p className="text-3xl font-black text-amber-600 mt-2">{teams[2].points_total} <span className="text-xs text-muted-foreground font-normal">pts</span></p>
            </CardContent>
          </Card>
        )}
      </div>

      <Card className="border-primary/20 bg-background/60 shadow-lg">
        <CardHeader className="border-b border-border/10">
          <CardTitle className="font-[var(--font-outfit)]">Room Standings</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow className="border-border/20">
                <TableHead className="w-[80px] text-center">Rank</TableHead>
                <TableHead>Team</TableHead>
                <TableHead className="text-center">Players</TableHead>
                <TableHead className="text-right">Spent</TableHead>
                <TableHead className="text-right text-primary font-bold">Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teams.map((team, index) => {
                const playersCount = team.room_players?.[0]?.count || 0
                return (
                  <TableRow key={team.id} className="hover:bg-primary/5 transition-colors border-border/10">
                    <TableCell className="text-center font-bold text-muted-foreground">{index + 1}</TableCell>
                    <TableCell>
                      <p className="font-bold text-white">{team.team_name}</p>
                    </TableCell>
                    <TableCell className="text-center font-mono text-muted-foreground">{playersCount}/11</TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">{formatCrore(team.spent_budget)}</TableCell>
                    <TableCell className="text-right font-bold text-primary text-xl">{team.points_total}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
