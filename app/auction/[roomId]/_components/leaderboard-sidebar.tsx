'use client'

import { memo } from 'react'
import { Trophy } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCrore } from '@/lib/utils'

interface LeaderboardSideBarProps {
  teams: any[]
  onlineUsers: any
  roomPlayers: any[]
  currentHighestTeamId: string | null
  myRoomTeamId: string | null
  onSelectTeam: (team: any) => void
}

const LeaderboardSideBar = memo(({
  teams,
  onlineUsers,
  roomPlayers,
  currentHighestTeamId,
  myRoomTeamId,
  onSelectTeam
}: LeaderboardSideBarProps) => {
  return (
    <div className="lg:col-span-3 border-l border-border/20 bg-card/40 p-4 md:p-6 overflow-y-auto hidden lg:block">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-6 flex items-center gap-2">
        <Trophy size={16} /> Leaderboard
      </h2>

      <div className="space-y-3">
        {[...teams].sort((a: any, b: any) => (b.points_total || 0) - (a.points_total || 0)).map((t: any) => {
          const remain = t.total_budget - t.spent_budget
          const isOnline = onlineUsers[t.user_id]
          const playersWonCount = roomPlayers.filter(p => p.sold_to_team_id === t.id).length

          return (
            <Card 
              key={t.id} 
              className={`bg-background/60 border cursor-pointer hover:border-primary/50 transition-all ${currentHighestTeamId === t.id ? 'border-primary' : 'border-border/30'}`}
              onClick={() => onSelectTeam(t)}
            >
              <CardContent className="p-3">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-bold text-white truncate flex items-center gap-2">
                    {t.team_name}
                    {isOnline && <span className="h-1.5 w-1.5 rounded-full bg-green-500" />}
                    {t.id === myRoomTeamId && <Badge variant="outline" className="text-[8px] h-3.5 px-1 py-0 border-primary text-primary">YOU</Badge>}
                  </h4>
                  <span className="text-xs font-mono font-bold text-primary">{t.points_total} pts</span>
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground uppercase">
                  <span>Budget Remaining</span>
                  <span className="font-bold">{formatCrore(remain)}</span>
                </div>
                <div className="mt-2 text-[9px] text-muted-foreground italic">
                  {playersWonCount} players won
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
})

LeaderboardSideBar.displayName = 'LeaderboardSideBar'

export default LeaderboardSideBar
