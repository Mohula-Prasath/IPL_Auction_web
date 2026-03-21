'use client'

import { memo, useState, useEffect } from 'react'
import { Trophy, TrendingUp, Users, PenBox, Trash2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { formatCrore } from '@/lib/utils'

interface PostAuctionViewProps {
  session: any
  teams: any[]
  roomPlayers: any[]
  isAdmin: boolean
  onResetAll: () => void
}

const PostAuctionView = memo(({ session, teams, roomPlayers, isAdmin, onResetAll }: PostAuctionViewProps) => {
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState('leaderboard')

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="container mx-auto py-8 text-center text-muted-foreground flex flex-col items-center justify-center min-h-[50vh]"><p className="animate-pulse">Loading final standings...</p></div>
  }

  return (
    <div className="container mx-auto py-8 space-y-8 animate-in fade-in">
      <header className="flex justify-between items-center bg-card p-6 rounded-2xl border border-primary/20 shadow-lg">
        <div className="flex-1">
          <h1 className="text-3xl font-black font-[var(--font-outfit)] flex items-center gap-3">
            <Trophy className="text-primary" size={32} /> {session.name} - Official Standings
          </h1>
          <p className="text-muted-foreground">The auction has concluded. Team rankings and individual player value indices are shown below.</p>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <>
              <Button onClick={onResetAll} variant="destructive" className="font-bold border-2 border-destructive/20 hover:border-destructive shadow-[0_0_15px_rgba(239,68,68,0.2)] transition-all">
                <Trash2 size={18} className="mr-2" /> Reset All Points
              </Button>
            </>
          )}
          <Badge className="bg-green-600 text-white px-4 py-1 text-sm font-bold shadow-[0_0_15px_rgba(22,163,74,0.3)]">COMPLETED</Badge>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-col">
        <TabsList className="grid w-full grid-cols-2 h-14 bg-background/80 backdrop-blur-sm border border-border/40 rounded-xl p-1">
          <TabsTrigger value="leaderboard" className="text-lg font-bold data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-lg transition-all">Leaderboard</TabsTrigger>
          <TabsTrigger value="mvp" className="text-lg font-bold data-[state=active]:bg-primary/20 data-[state=active]:text-primary rounded-lg transition-all">MVP Ranking</TabsTrigger>
        </TabsList>

        <TabsContent value="leaderboard" className="mt-8 transition-all duration-300">
          {!teams || teams.length === 0 ? (
            <div className="col-span-full py-20 text-center border-2 border-dashed border-border/20 rounded-2xl w-full">
              <p className="text-muted-foreground">No teams found for this room.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
              {[...teams]
                .sort((a: any, b: any) => (b.points_total || 0) - (a.points_total || 0))
                .map((t: any, idx: number) => (
                  <Card 
                    key={t.id || idx} 
                    className="bg-card border-border/30 overflow-hidden group transition-all"
                  >
                    <div className={`h-1.5 w-full ${idx === 0 ? 'bg-primary' : 'bg-primary/30'}`} />
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase opacity-70">Rank #{idx + 1}</p>
                          <h3 className="text-xl font-bold truncate max-w-[150px] text-white">{t.team_name || 'Unnamed'}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-3xl font-black text-primary">{t.points_total || 0}</p>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Points</p>
                        </div>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground pt-3 border-t border-border/50 font-bold uppercase tracking-widest">
                        <span>{formatCrore(t.spent_budget || 0)} Spent</span>
                        <span>{roomPlayers.filter(p => p.sold_to_team_id === t.id).length} Players</span>
                      </div>
                      <div className="mt-4 pt-2 border-t border-border/50 space-y-2">
                        {roomPlayers
                          .filter(p => p.sold_to_team_id === t.id)
                          .sort((a, b) => (b.total_points || 0) - (a.total_points || 0))
                          .slice(0, 5)
                          .map(p => (
                            <div key={p.id} className="flex justify-between items-center text-xs bg-muted/40 rounded px-2 py-1.5">
                              <span className="truncate max-w-[120px] font-medium text-white/90">{p.player_name}</span>
                              <span className="font-bold text-primary">{p.total_points || 0}</span>
                            </div>
                          ))}
                        {roomPlayers.filter(p => p.sold_to_team_id === t.id).length > 5 && (
                          <p className="text-[10px] text-center text-muted-foreground pt-1 italic pb-1">
                            + {roomPlayers.filter(p => p.sold_to_team_id === t.id).length - 5} more
                          </p>
                        )}
                        {roomPlayers.filter(p => p.sold_to_team_id === t.id).length === 0 && (
                          <p className="text-xs text-center text-muted-foreground py-2">No players bought.</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="mvp" className="mt-6">
           {/* MVP TABLE REMAINS THE SAME AS BEFORE FOR COMPARISON */}
           <Card className="bg-card/40 border-border/30 overflow-hidden">
              <CardContent className="p-0">
                 <div className="overflow-x-auto">
                   <table className="w-full text-left text-sm">
                     <thead className="bg-primary/10 text-primary uppercase text-[10px] font-black tracking-widest">
                       <tr>
                         <th className="py-4 px-6">Rank</th>
                         <th className="py-4 px-6">Player</th>
                         <th className="py-4 px-6">Bought By</th>
                         <th className="py-4 px-6 text-center">Points</th>
                         <th className="py-4 px-6 text-center">Price</th>
                         <th className="py-4 px-6 text-right">Value Index</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-border/10">
                       {roomPlayers
                         .filter(p => p.is_sold)
                         .map(p => ({
                           ...p,
                           valueIndex: (p.total_points || 0) / (p.sold_price || 1)
                         }))
                         .sort((a, b) => b.valueIndex - a.valueIndex)
                         .map((p, idx) => {
                           const team = teams.find(t => t.id === p.sold_to_team_id)
                           const totalPoints = p.total_points || 0
                           return (
                             <tr key={p.id} className="hover:bg-white/5 transition-colors">
                               <td className="py-4 px-6 font-mono text-muted-foreground">#{idx + 1}</td>
                               <td className="py-4 px-6">
                                 <div className="flex items-center gap-3">
                                   <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary text-xs">
                                     {p.player_name[0]}
                                   </div>
                                   <div>
                                     <p className="font-bold text-sm">{p.player_name}</p>
                                     <p className="text-[10px] opacity-50 uppercase">{p.role}</p>
                                   </div>
                                 </div>
                               </td>
                               <td className="py-4 px-6 font-semibold">{team?.team_name || 'N/A'}</td>
                               <td className="py-4 px-6 text-center font-bold text-primary">{totalPoints}</td>
                               <td className="py-4 px-6 text-center font-mono opacity-70">{p.sold_price}L</td>
                               <td className="py-4 px-6 text-right">
                                 <Badge className="bg-primary/20 text-primary border-primary/30">
                                   {(totalPoints / (p.sold_price || 1)).toFixed(2)}
                                 </Badge>
                               </td>
                             </tr>
                           )
                         })}
                     </tbody>
                   </table>
                 </div>
              </CardContent>
           </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
})

PostAuctionView.displayName = 'PostAuctionView'

export default PostAuctionView
