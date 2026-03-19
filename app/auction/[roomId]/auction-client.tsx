'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CountdownTimer } from '@/components/countdown-timer'
import { SoldOverlay } from '@/components/confetti-explosion'
import { 
  placeBid, 
  sellCurrentPlayer, 
  skipCurrentPlayer, 
  startAuctionSession, 
  pauseAuction, 
  resumeAuction,
  setPlayerOnBlock,
  completeAuction,
  deleteAuctionRoom
} from '@/app/actions/auction'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { formatCrore } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, AlertTriangle, ShieldAlert, Zap, Clock, 
  PauseCircle, PlayCircle, SkipForward, Gavel, 
  Trophy, Search, CheckCircle2, XCircle, TrendingUp, Plus, Trash2
} from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

export default function AuctionClient({ 
  initialSession, 
  currentUserProfile, 
  myRoomTeam,
  initialTeams,
  recentlySold 
}: any) {
  const supabase = createClient()
  const isAdmin = currentUserProfile.role === 'admin'
  const roomId = initialSession.id

  const [session, setSession] = useState(initialSession)
  const [teams, setTeams] = useState(initialTeams || [])
  const [onlineUsers, setOnlineUsers] = useState<any>({})
  const [bidAmountStr, setBidAmountStr] = useState('')
  const [isBidding, setIsBidding] = useState(false)
  const [soldAnimation, setSoldAnimation] = useState<any>(null)
  
  const [roomPlayers, setRoomPlayers] = useState<any[]>([])
  const [playerSearchTerm, setPlayerSearchTerm] = useState('')
  const [isSettingPlayer, setIsSettingPlayer] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // Subscriptions & Presence
  useEffect(() => {
    if (!roomId) return

    // Set up presence
    const channel = supabase.channel(`room_${roomId}`, {
      config: { presence: { key: currentUserProfile.id } }
    })

    channel.on('presence', { event: 'sync' }, () => {
      setOnlineUsers(channel.presenceState())
    })

    // Listen to Database changes for this specific room
    const sessionSubscription = supabase.channel(`session_${roomId}`)
      .on('postgres_changes', { 
        event: 'UPDATE', 
        schema: 'public', 
        table: 'auction_sessions',
        filter: `id=eq.${roomId}`
      }, (payload) => {
        setSession(payload.new)
      })
      .subscribe()

    const teamsSubscription = supabase.channel(`teams_${roomId}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'room_teams',
        filter: `session_id=eq.${roomId}`
      }, () => {
        fetchTeams()
      })
      .subscribe()

    const playersSubscription = supabase.channel(`players_${roomId}`)
      .on('postgres_changes', { 
        event: 'UPDATE', 
        schema: 'public', 
        table: 'room_players',
        filter: `session_id=eq.${roomId}`
      }, (payload) => {
        if (payload.new.is_sold && payload.old && !payload.old.is_sold) {
          triggerSoldAnimation(payload.new)
        }
      })
      .subscribe()

    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await channel.track({
          user_id: currentUserProfile.id,
          display_name: currentUserProfile.display_name,
          room_team_id: myRoomTeam?.id || 'admin'
        })
      }
    })

    return () => {
      supabase.removeChannel(channel)
      supabase.removeChannel(sessionSubscription)
      supabase.removeChannel(teamsSubscription)
      supabase.removeChannel(playersSubscription)
    }
  }, [roomId, currentUserProfile.id])

  // Effects & Helpers
  const fetchTeams = async () => {
    const { data } = await supabase
      .from('room_teams')
      .select('id, team_name, total_budget, spent_budget')
      .eq('session_id', roomId)
      .order('team_name')
    if (data) setTeams(data)
  }

  const triggerSoldAnimation = async (player: any) => {
    if (!player.sold_to_team_id) {
       toast('Player Unsold', { description: `${player.player_name} was skipped.` })
       return
    }

    const { data: teamData } = await supabase.from('room_teams').select('team_name').eq('id', player.sold_to_team_id).single()
    
    setSoldAnimation({
      show: true,
      playerName: player.player_name,
      teamName: (teamData as any)?.team_name || 'Unknown Team',
      price: player.sold_price
    })

    fetchTeams()
    setTimeout(() => setSoldAnimation(null), 5000)
  }

  // Realtime state calculations
  // current_player_id in session refers to a room_players record
  const [currentPlayer, setCurrentPlayer] = useState<any>(null)
  
  useEffect(() => {
    if (session?.current_player_id) {
      supabase.from('room_players')
        .select('*')
        .eq('session_id', roomId)
        .eq('player_id', session.current_player_id)
        .single().then(({ data }) => {
          if (data) setCurrentPlayer(data)
        })
    } else {
      setCurrentPlayer(null)
    }
    // Also refresh room players when session player changes (since one might be marked sold)
    if (isAdmin) fetchRoomPlayers()
  }, [session?.current_player_id, roomId])

  const fetchRoomPlayers = async () => {
    const { data } = await supabase
      .from('room_players')
      .select('*')
      .eq('session_id', roomId)
      .order('auction_order', { ascending: true })
    if (data) setRoomPlayers(data)
  }

  const handleSetPlayerOnBlock = async (player: any) => {
    setIsSettingPlayer(true)
    const res = await setPlayerOnBlock(roomId, player.id)
    setIsSettingPlayer(false)
    if (res.error) toast.error(res.error)
    else toast.success(`${player.player_name} is now on the block!`)
  }

  const handleCompleteAuction = async () => {
    if (!confirm('Are you sure you want to end the auction session?')) return
    setIsCompleting(true)
    const res = await completeAuction(roomId)
    setIsCompleting(false)
    if (res.error) toast.error(res.error)
    else toast.success('Auction session completed!')
  }

  const handleDeleteRoom = async () => {
    setIsDeleting(true)
    const res = await deleteAuctionRoom(roomId)
    setIsDeleting(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Room deleted successfully')
      router.push('/dashboard')
    }
  }

  const currentHighestBid = session?.current_highest_bid
  const currentHighestTeamId = session?.current_highest_team_id

  useEffect(() => {
    if (currentPlayer) {
      if (!currentHighestBid) {
        setBidAmountStr(currentPlayer.base_price.toString())
      } else {
        setBidAmountStr((currentHighestBid + 25).toString())
      }
    }
  }, [currentHighestBid, currentPlayer])

  const handlePlaceBid = async () => {
    if (!myRoomTeam || !session || !currentPlayer) return
    setIsBidding(true)
    
    try {
      const res: any = await placeBid(session.id, currentPlayer.player_id, myRoomTeam.id, bidAmountStr)
      if (res.error) throw new Error(res.error)
      toast.success(`Bid of ${formatCrore(parseInt(bidAmountStr))} placed successfully!`)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setIsBidding(false)
    }
  }

  const handleTimerExpire = () => {
    if (isAdmin && session?.status === 'active' && session.current_highest_team_id) {
       sellCurrentPlayer(session.id)
    }
  }

  // -------- RENDER LOGIC --------

  // -------- RENDER LOGIC: POST-AUCTION --------
  if (session?.status === 'completed') {
    return (
      <div className="container mx-auto py-8 space-y-8">
        <header className="flex justify-between items-center bg-card p-6 rounded-2xl border border-primary/20">
          <div>
            <h1 className="text-3xl font-black font-[var(--font-outfit)] flex items-center gap-3">
              <Trophy className="text-primary" size={32} /> {session.name} - Post-Auction
            </h1>
            <p className="text-muted-foreground">The auction has concluded. Manage player performance and view final stats here.</p>
          </div>
          <Badge className="bg-green-600 text-white">COMPLETED</Badge>
        </header>

        <Tabs defaultValue="leaderboard" className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-14 bg-card border border-border/20 rounded-xl">
            <TabsTrigger value="leaderboard" className="text-lg font-bold">Leaderboard</TabsTrigger>
            <TabsTrigger value="rosters" className="text-lg font-bold">All Rosters</TabsTrigger>
            {isAdmin && <TabsTrigger value="scoring" className="text-lg font-bold">Score Entry</TabsTrigger>}
          </TabsList>
          
          <TabsContent value="leaderboard" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {teams.sort((a: any, b: any) => b.points_total - a.points_total).map((t: any, idx: number) => (
                 <Card key={t.id} className="bg-card/40 border-border/30 overflow-hidden group">
                   <div className={`h-1 w-full bg-primary ${idx === 0 ? 'opacity-100' : 'opacity-20'}`} />
                   <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase opacity-50">Rank #{idx+1}</p>
                          <h3 className="text-xl font-bold">{t.team_name}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-black text-primary">{t.points_total}</p>
                          <p className="text-[10px] text-muted-foreground uppercase">Total Points</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                         <div className="flex justify-between text-sm">
                           <span className="text-muted-foreground">Budget Spent</span>
                           <span className="font-mono">{formatCrore(t.spent_budget)}</span>
                         </div>
                      </div>
                   </CardContent>
                 </Card>
               ))}
            </div>
          </TabsContent>

          <TabsContent value="rosters" className="mt-6">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {teams.map((t: any) => (
                  <Card key={t.id} className="bg-card/20 border-border/20">
                    <CardContent className="p-6">
                       <h3 className="text-xl font-bold mb-4 border-b border-border/20 pb-2">{t.team_name} Squad</h3>
                       <div className="space-y-2">
                          {roomPlayers.filter(p => p.sold_to_team_id === t.id).map(p => (
                            <div key={p.id} className="flex justify-between items-center text-sm p-2 bg-background/40 rounded">
                               <span>{p.player_name} <Badge variant="outline" className="ml-2 text-[10px]">{p.role}</Badge></span>
                               <div className="flex gap-4 font-mono text-primary font-bold">
                                  <span>{p.sold_price}L</span>
                               </div>
                            </div>
                          ))}
                       </div>
                    </CardContent>
                  </Card>
                ))}
             </div>
          </TabsContent>

          {isAdmin && (
            <TabsContent value="scoring" className="mt-6">
              <Card className="bg-card/30 border-primary/20">
                <CardContent className="p-6">
                   <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <TrendingUp size={20} className="text-primary"/> Update Player Performance
                   </h3>
                   <p className="text-sm text-muted-foreground mb-8">
                     Enter runs and wickets for sold players. Points will be automatically propagated to team totals.
                   </p>
                   
                   <div className="overflow-x-auto">
                     <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-border/20">
                            <th className="py-3 px-4">Player</th>
                            <th className="py-3 px-4">Team</th>
                            <th className="py-3 px-4">Role</th>
                            <th className="py-3 px-4">Price</th>
                            <th className="py-3 px-4 w-32">Runs</th>
                            <th className="py-3 px-4 w-32">Wickets</th>
                          </tr>
                        </thead>
                        <tbody>
                           {roomPlayers.filter((p: any) => p.is_sold).map((p: any) => {
                             const team = teams.find((t: any) => t.id === p.sold_to_team_id)
                             return (
                               <tr key={p.id} className="border-b border-border/10 hover:bg-white/5 transition-colors">
                                 <td className="py-3 px-4 font-bold">{p.player_name}</td>
                                 <td className="py-3 px-4 opacity-70">{team?.team_name}</td>
                                 <td className="py-3 px-4"><Badge variant="outline">{p.role}</Badge></td>
                                 <td className="py-3 px-4 font-mono">{p.sold_price}L</td>
                                 <td className="py-3 px-4">
                                   <Input 
                                      type="number" 
                                      defaultValue={p.runs || 0} 
                                      className="h-8 bg-background border-border/40 focus:border-primary"
                                      onBlur={async (e) => {
                                        const val = parseInt(e.target.value)
                                        const res = await (await import('@/app/actions/auction')).updatePlayerPerformance(p.id, val, p.wickets || 0)
                                        if (res.error) toast.error(res.error)
                                        else toast.success(`Updated runs for ${p.player_name}`)
                                      }}
                                   />
                                 </td>
                                 <td className="py-3 px-4">
                                   <Input 
                                      type="number" 
                                      defaultValue={p.wickets || 0} 
                                      className="h-8 bg-background border-border/40 focus:border-primary"
                                      onBlur={async (e) => {
                                        const val = parseInt(e.target.value)
                                        const res = await (await import('@/app/actions/auction')).updatePlayerPerformance(p.id, p.runs || 0, val)
                                        if (res.error) toast.error(res.error)
                                        else toast.success(`Updated wickets for ${p.player_name}`)
                                      }}
                                   />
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
          )}
        </Tabs>
      </div>
    )
  }

  // -------- RENDER LOGIC: WAITING / SELECTION --------
  if (!session || session.status === 'waiting') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-4 text-center">
        <div className="relative mb-8">
           <Gavel size={80} className="text-primary/20 animate-pulse" />
           <Clock size={32} className="text-primary absolute bottom-0 right-0" />
        </div>
        <h1 className="text-4xl font-black font-[var(--font-outfit)] mb-2 uppercase tracking-tight">
          {session?.name || 'Grand Auction'}
        </h1>
        <Badge variant="outline" className="mb-6 border-primary/40 text-primary px-4 py-1">WAITING TO COMMENCE</Badge>
        
        <p className="text-muted-foreground max-w-md mb-10 leading-relaxed">
          The auction floor is being prepared. 
          {isAdmin 
            ? 'Assemble your participants and initialize the bidding phase when ready.' 
            : 'Waiting for the auctioneer to declare the session open.'}
        </p>
        
        {isAdmin && (
           <Button size="lg" className="h-16 px-12 text-xl font-bold shadow-[0_0_30px_rgba(244,196,48,0.3)] hover:shadow-primary/50 transition-all" onClick={() => startAuctionSession(roomId, 15)}>
             <Zap className="mr-2" /> Open Auction Floor
           </Button>
        )}
      </div>
    )
  }

  const amWinning = currentHighestTeamId === myRoomTeam?.id
  const myTeamLive = teams.find((t:any) => t.id === myRoomTeam?.id)
  const remainingBudget = myTeamLive ? myTeamLive.total_budget - myTeamLive.spent_budget : 0
  const canAfford = remainingBudget >= parseInt(bidAmountStr || '0')
  const isAuctionPaused = session.status === 'paused'

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
      {soldAnimation && <SoldOverlay {...soldAnimation} />}

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
        
        {/* LEFT PANEL: Player Details / Selection */}
        <div className="lg:col-span-3 border-r border-border/20 bg-card/60 p-4 md:p-6 overflow-y-auto hidden lg:flex flex-col relative dark z-10">
          <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
          
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-6 flex items-center gap-2">
            {isAdmin && !currentPlayer ? <Search size={16} /> : <Users size={16} />}
            {isAdmin && !currentPlayer ? 'Select Player' : 'On The Block'}
          </h2>

          <AnimatePresence mode="wait">
            {currentPlayer ? (
              <motion.div 
                key={currentPlayer.id}
                initial={{ opacity: 0, x: -50, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 50, filter: 'blur(10px)' }}
                className="space-y-6 relative"
              >
                <div className="aspect-[4/5] rounded-xl overflow-hidden bg-background/50 border border-border/50 relative shadow-2xl shadow-primary/5 flex items-end">
                   {currentPlayer.image_url ? (
                     <img src={currentPlayer.image_url} alt={currentPlayer.player_name} className="w-full h-full object-cover" />
                   ) : (
                     <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent z-10" />
                   )}
                   
                   <div className="p-6 relative z-20 w-full bg-gradient-to-t from-background via-background/80 to-transparent pt-12">
                     <h2 className="text-3xl font-black font-[var(--font-outfit)] leading-tight mb-1">{currentPlayer.player_name}</h2>
                     <div className="flex gap-2 flex-wrap mb-2">
                       <Badge>{currentPlayer.role}</Badge>
                       <Badge variant="outline">{currentPlayer.ipl_team}</Badge>
                     </div>
                   </div>
                </div>
                
                <div className="bg-background/80 rounded-xl p-5 border border-border/50 space-y-4">
                  <div>
                    <p className="text-xs uppercase text-muted-foreground font-semibold mb-1">Base Price</p>
                    <p className="text-2xl font-bold font-mono text-white">{formatCrore(currentPlayer.base_price)}</p>
                  </div>
                </div>
              </motion.div>
            ) : isAdmin ? (
              <div className="space-y-4">
                <div className="relative">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                   <Input 
                      placeholder="Search players..." 
                      className="pl-10 h-10 bg-background/50"
                      value={playerSearchTerm}
                      onChange={e => setPlayerSearchTerm(e.target.value)}
                   />
                </div>
                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                   {roomPlayers
                    .filter(p => !p.is_sold && p.player_name.toLowerCase().includes(playerSearchTerm.toLowerCase()))
                    .map(p => (
                      <Card 
                        key={p.id} 
                        className="bg-background/40 hover:bg-primary/10 border-border/30 cursor-pointer transition-colors"
                        onClick={() => handleSetPlayerOnBlock(p)}
                      >
                        <CardContent className="p-3 flex items-center justify-between">
                           <div>
                              <p className="font-bold text-sm tracking-tight">{p.player_name}</p>
                              <p className="text-[10px] text-muted-foreground uppercase">{p.role} • {p.ipl_team}</p>
                           </div>
                           <Plus size={14} className="text-primary"/>
                        </CardContent>
                      </Card>
                    ))
                   }
                   {roomPlayers.filter(p => !p.is_sold).length === 0 && (
                     <p className="text-center text-xs text-muted-foreground py-10 italic">No unsold players left.</p>
                   )}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-muted-foreground italic">
                Waiting for auctioneer to pick a player...
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* CENTER PANEL: Bidding Floor */}
        <div className="lg:col-span-6 bg-background flex flex-col items-center justify-between p-4 md:p-8 relative">
          <div className="w-full max-w-2xl text-center space-y-4 pt-4 md:pt-10">
            {isAuctionPaused && (
              <Badge variant="destructive" className="px-4 py-1 text-sm animate-pulse mb-4">
                <PauseCircle className="mr-2 h-4 w-4" /> AUCTION PAUSED
              </Badge>
            )}

            <p className="text-muted-foreground uppercase tracking-widest text-sm font-semibold">Current Highest Bid</p>
            
            <div className="h-[120px] flex items-center justify-center relative">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={currentHighestBid || 'none'}
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="absolute"
                >
                  {currentHighestBid ? (
                    <h1 className="text-7xl md:text-[7rem] font-black font-[var(--font-outfit)] text-primary drop-shadow-[0_0_30px_rgba(244,196,48,0.4)] tracking-tighter">
                      {formatCrore(currentHighestBid)}
                    </h1>
                  ) : (
                    <h1 className="text-6xl font-bold text-muted-foreground/30 font-[var(--font-outfit)]">NO BIDS</h1>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="h-8">
              {currentHighestTeamId && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center items-center gap-2">
                  <span className="text-muted-foreground">Winning Bid:</span>
                  <Badge variant={amWinning ? "default" : "secondary"} className={`text-sm py-1 ${amWinning ? 'bg-green-600 hover:bg-green-600' : ''}`}>
                    {amWinning ? 'YOU' : teams.find((t:any) => t.id === currentHighestTeamId)?.team_name || 'Unknown Team'}
                  </Badge>
                </motion.div>
              )}
            </div>
          </div>

          <div className="w-full max-w-xl my-8">
            <CountdownTimer 
              endTimeISO={session.bid_timer_end} 
              onExpire={handleTimerExpire}
            />
          </div>

          <div className="w-full max-w-2xl bg-card border border-primary/20 p-6 rounded-2xl shadow-xl z-20 relative overflow-hidden">
            {!isAdmin ? (
               <div className="space-y-6">
                 <div className="flex gap-4 items-end">
                   <div className="flex-1 space-y-2">
                     <label className="text-xs uppercase text-muted-foreground font-semibold">Your Bid Amount (Lakhs)</label>
                     <div className="relative">
                       <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium text-lg">₹</span>
                       <Input 
                         type="number" 
                         value={bidAmountStr}
                         onChange={(e) => setBidAmountStr(e.target.value)}
                         className="h-16 text-3xl font-bold pl-10 bg-background border-border/50 text-white"
                       />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">Lakhs</span>
                     </div>
                   </div>
                   <Button 
                     size="lg" 
                     className="h-16 px-10 text-xl font-bold rounded-xl shadow-[0_0_20px_rgba(244,196,48,0.4)]"
                     disabled={!canAfford || isAuctionPaused || amWinning || isBidding || !currentPlayer}
                     onClick={handlePlaceBid}
                   >
                     <Gavel className="mr-2 h-6 w-6" /> Place Bid
                   </Button>
                 </div>
                 
                 <div className="flex justify-between items-center text-sm px-2">
                    <span className="text-muted-foreground">My Budget: <span className="font-bold text-white">{formatCrore(remainingBudget)}</span></span>
                    {!canAfford && <span className="text-destructive font-bold flex items-center gap-1"><AlertTriangle size={14}/> Insufficient Funds</span>}
                 </div>
               </div>
            ) : (
               <div className="space-y-4">
                 <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-sm justify-between">
                   <div className="flex items-center gap-3">
                    <ShieldAlert className="text-red-500"/>
                    <p className="font-bold text-red-500">Auctioneer Controls</p>
                   </div>
                    <Button variant="destructive" size="sm" onClick={handleCompleteAuction} disabled={isCompleting}>
                       {isCompleting ? 'Ending...' : 'End Auction Session'}
                    </Button>
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-red-500" onClick={() => setShowDeleteConfirm(true)}>
                       <Trash2 size={16} />
                    </Button>
                  </div>
                 <div className="flex gap-2 flex-wrap">
                    <Button variant="outline" className="flex-1" onClick={() => (isAuctionPaused ? resumeAuction(session.id, 15) : pauseAuction(session.id))} disabled={!currentPlayer}>
                      {isAuctionPaused ? <PlayCircle className="mr-2" /> : <PauseCircle className="mr-2" />} {isAuctionPaused ? 'Resume' : 'Pause'}
                    </Button>
                    <Button variant="secondary" className="flex-1" onClick={() => skipCurrentPlayer(session.id)} disabled={!currentPlayer}>
                      <SkipForward className="mr-2" /> Skip
                    </Button>
                    <Button className="flex-1" onClick={() => sellCurrentPlayer(session.id)} disabled={!currentHighestBid || !currentPlayer}>
                      <Gavel className="mr-2" /> Sell
                    </Button>
                 </div>
               </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Leaderboard/Teams */}
        <div className="lg:col-span-3 border-l border-border/20 bg-card/40 p-4 md:p-6 overflow-y-auto hidden lg:block">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-6 flex items-center gap-2">
            <Trophy size={16} /> Leaderboard
          </h2>
          
          <div className="space-y-3">
            {teams.sort((a:any, b:any) => b.points_total - a.points_total).map((t: any) => {
               const remain = t.total_budget - t.spent_budget
               const isOnline = onlineUsers[t.user_id] // Simple presence check
               
               return (
                 <Card key={t.id} className={`bg-background/60 border ${currentHighestTeamId === t.id ? 'border-primary' : 'border-border/30'}`}>
                   <CardContent className="p-3">
                     <div className="flex justify-between items-center mb-1">
                       <h4 className="font-bold text-white truncate flex items-center gap-2">
                         {t.team_name}
                         {isOnline && <span className="h-1.5 w-1.5 rounded-full bg-green-500" />}
                       </h4>
                       <span className="text-xs font-mono font-bold text-primary">{t.points_total} pts</span>
                     </div>
                     <div className="flex justify-between text-[10px] text-muted-foreground uppercase">
                       <span>Budget Remaining</span>
                       <span className="font-bold">{formatCrore(remain)}</span>
                     </div>
                   </CardContent>
                 </Card>
               )
            })}
          </div>
        </div>
      </div>

      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="sm:max-w-[425px] bg-card border-destructive/20">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-destructive flex items-center gap-2">
              <AlertTriangle size={24} /> Delete Room?
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-muted-foreground font-medium">
              Are you sure you want to delete <span className="text-white font-bold">"{session.name}"</span>?
            </p>
            <p className="text-sm text-destructive/80 mt-2">
              All teams, bids, and player results in this room will be permanently wiped.
            </p>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteRoom} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Permanently Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
