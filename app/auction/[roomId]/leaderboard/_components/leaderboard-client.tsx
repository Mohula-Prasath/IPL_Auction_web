'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Trophy } from 'lucide-react'
import { formatCrore } from '@/lib/utils'

interface LeaderboardClientProps {
  roomId: string
  initialSession: any
  initialTeams: any[]
  initialPlayers: any[]
}

export default function LeaderboardClient({ roomId, initialSession, initialTeams, initialPlayers }: LeaderboardClientProps) {
  const supabase = createClient()
  const [teams, setTeams] = useState<any[]>(initialTeams)
  const [players, setPlayers] = useState<any[]>(initialPlayers)
  const [session] = useState(initialSession)

  useEffect(() => {
    // Subscribe to realtime updates
    const channel = supabase.channel(`leaderboard_rt_${roomId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'room_teams',
        filter: `session_id=eq.${roomId}`
      }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          setTeams(prev => prev.map(t => t.id === payload.new.id ? { ...t, ...payload.new } : t))
        } else if (payload.eventType === 'INSERT') {
          setTeams(prev => [...prev, payload.new])
        } else if (payload.eventType === 'DELETE') {
          setTeams(prev => prev.filter(t => t.id !== payload.old.id))
        }
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'room_players',
        filter: `session_id=eq.${roomId}`
      }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          setPlayers(prev => prev.map(p => p.id === payload.new.id ? { ...p, ...payload.new } : p))
        } else if (payload.eventType === 'INSERT') {
          setPlayers(prev => [...prev, payload.new])
        } else if (payload.eventType === 'DELETE') {
          setPlayers(prev => prev.filter(p => p.id !== payload.old.id))
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [roomId, supabase])

  const sortedTeams = [...teams].sort((a, b) => (b.points_total || 0) - (a.points_total || 0))
  const top3 = sortedTeams.slice(0, 3)

  // Reorder podium: 2nd, 1st, 3rd
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean)

  const podiumColors = [
    'from-gray-400/20 border-gray-400/30 border-b-gray-400',
    'from-primary/20 border-primary/40 border-b-primary shadow-[0_-10px_30px_rgba(244,196,48,0.15)] z-10 scale-105',
    'from-amber-700/20 border-amber-700/30 border-b-amber-700',
  ]

  const podiumPointColors = ['text-gray-300', 'text-primary', 'text-amber-600']

  const badgeColors = [
    'bg-gray-400',
    'bg-primary',
    'bg-amber-700',
  ]

  const getPlayerCount = (teamId: string) =>
    players.filter(p => p.sold_to_team_id === teamId).length

  return (
    <div className="container py-8 max-w-screen-xl mx-auto space-y-8 animate-in fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black font-[var(--font-outfit)] tracking-tight text-white flex items-center justify-center gap-3">
          <Trophy className="text-primary h-10 w-10" />
          {session?.name || 'Auction'} Leaderboard
        </h1>
        <p className="text-muted-foreground">Live standings for this room</p>
      </div>

      {/* Podium - only show if there are teams with players */}
      {sortedTeams.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-8 items-end max-w-4xl mx-auto my-12">
          {podiumOrder.map((team, i) => (
            <Card key={team.id} className={`bg-gradient-to-t ${podiumColors[i]} text-center relative border-b-4`}>
              <div className={`absolute -top-6 left-1/2 -translate-x-1/2 h-12 w-12 rounded-full ${badgeColors[i]} flex items-center justify-center`}>
                {i === 1 ? (
                  <Trophy className="text-background h-6 w-6" />
                ) : (
                  <span className="text-background font-black text-xl">{i === 0 ? 2 : 3}</span>
                )}
              </div>
              <CardContent className="pt-10 pb-6">
                <h3 className="font-bold text-xl truncate text-white">{team.team_name}</h3>
                <p className={`text-3xl font-black mt-2 ${podiumPointColors[i]}`}>
                  {team.points_total || 0} <span className="text-xs text-muted-foreground font-normal">pts</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Full standings table */}
      <Card className="border-primary/20 bg-background/60 shadow-lg">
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
              {sortedTeams.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-12 italic">
                    No teams found for this room yet.
                  </TableCell>
                </TableRow>
              ) : (
                sortedTeams.map((team, index) => (
                  <TableRow key={team.id} className="hover:bg-primary/5 transition-colors border-border/10">
                    <TableCell className="text-center font-bold text-muted-foreground">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                    </TableCell>
                    <TableCell>
                      <p className="font-bold text-white">{team.team_name}</p>
                    </TableCell>
                    <TableCell className="text-center font-mono text-muted-foreground">
                      {getPlayerCount(team.id)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">
                      {formatCrore(team.spent_budget || 0)}
                    </TableCell>
                    <TableCell className="text-right font-bold text-primary text-xl">
                      {team.points_total || 0}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
