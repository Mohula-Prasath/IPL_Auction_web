// @ts-nocheck
'use client'

import { useEffect, useState, useRef, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CountdownTimer } from '@/components/countdown-timer'
import dynamic from 'next/dynamic'
const SoldOverlay = dynamic(() => import('@/components/confetti-explosion').then(mod => mod.SoldOverlay))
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
import { updateManualPoints, resetRoomPoints, getRoomTeams, getRoomPlayers } from '@/app/actions/points'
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
  Trophy, Search, CheckCircle2, XCircle, TrendingUp, Plus, Trash2, PenBox
} from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

// Sub-components
import PlayerPanel from './_components/player-panel'
import BiddingConsole from './_components/bidding-console'
import LeaderboardSideBar from './_components/leaderboard-sidebar'
import PostAuctionView from './_components/post-auction-view'


export default function AuctionClient({
  initialSession,
  currentUserProfile,
  myRoomTeam,
  initialTeams,
  recentlySold
}: any) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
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
  const [selectedTeamForRoster, setSelectedTeamForRoster] = useState<any>(null)
  const [isUpdatingPoints, setIsUpdatingPoints] = useState(false)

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
      }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          setTeams(prev => prev.map(t => t.id === payload.new.id ? { ...t, ...payload.new } : t))
        } else if (payload.eventType === 'INSERT') {
          setTeams(prev => [...prev, payload.new])
        } else if (payload.eventType === 'DELETE') {
          setTeams(prev => prev.filter(t => t.id !== payload.old.id))
        }
      })
      .subscribe()

    const playersSubscription = supabase.channel(`players_${roomId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'room_players',
        filter: `session_id=eq.${roomId}`
      }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          if (payload.new.is_sold && payload.old && !payload.old.is_sold) {
            triggerSoldAnimation(payload.new)
          }
          setRoomPlayers(prev => prev.map(p => p.id === payload.new.id ? { ...p, ...payload.new } : p))
        } else if (payload.eventType === 'INSERT') {
          setRoomPlayers(prev => [...prev, payload.new])
        } else if (payload.eventType === 'DELETE') {
          setRoomPlayers(prev => prev.filter(p => p.id !== payload.old.id))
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

  const fetchTeams = useCallback(async () => {
    try {
      const data = await getRoomTeams(roomId)
      setTeams(data)
    } catch (err: any) {
      console.error('Error fetching teams:', err.message)
    }
  }, [roomId])

  const fetchRoomPlayers = useCallback(async () => {
    try {
      const data = await getRoomPlayers(roomId)
      setRoomPlayers(data)
    } catch (err: any) {
      console.error('Error fetching players:', err.message)
    }
  }, [roomId])

  // Fetch fresh data on mount
  useEffect(() => {
    fetchTeams()
    fetchRoomPlayers()
  }, [])

  const triggerSoldAnimation = useCallback(async (player: any) => {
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

    setTimeout(() => setSoldAnimation(null), 5000)
  }, [supabase])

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
  }, [session?.current_player_id, roomId, supabase])


  const handleSetPlayerOnBlock = useCallback(async (player: any) => {
    setIsSettingPlayer(true)
    const res = await setPlayerOnBlock(roomId, player.id)
    setIsSettingPlayer(false)
    if (res.error) toast.error(res.error)
    else toast.success(`${player.player_name} is now on the block!`)
  }, [roomId])

  const handleCompleteAuction = useCallback(async () => {
    if (!confirm('Are you sure you want to end the auction session?')) return
    setIsCompleting(true)
    const res = await completeAuction(roomId)
    setIsCompleting(false)
    if (res.error) toast.error(res.error)
    else toast.success('Auction session completed!')
  }, [roomId])

  const handleUpdatePoints = useCallback(async (roomPlayerId: string, newPoints: number) => {
    setIsUpdatingPoints(true)
    const res = await updateManualPoints(roomPlayerId, newPoints, roomId)
    setIsUpdatingPoints(false)
    if (res?.error) {
      toast.error('Failed to update points: ' + res.error)
    } else {
      fetchRoomPlayers()
      fetchTeams()
      toast.success('Points and team totals updated!')
    }
  }, [roomId, fetchRoomPlayers, fetchTeams])

  const handleResetPoints = useCallback(async () => {
    if (!confirm('Are you sure you want to reset ALL manual points to 0 for this room?')) return
    setIsUpdatingPoints(true)
    const res = await resetRoomPoints(roomId)
    setIsUpdatingPoints(false)
    if (res?.error) {
      toast.error('Failed to reset points: ' + res.error)
    } else {
      toast.success('All manual points reset to 0!')
      fetchRoomPlayers()
      fetchTeams()
    }
  }, [roomId, fetchRoomPlayers, fetchTeams])

  const handleDeleteRoom = useCallback(async () => {
    setIsDeleting(true)
    const res = await deleteAuctionRoom(roomId)
    setIsDeleting(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Room deleted successfully')
      router.push('/dashboard')
    }
  }, [roomId, router])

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

  const handlePlaceBid = useCallback(async () => {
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
  }, [myRoomTeam, session, currentPlayer, bidAmountStr])

  const handleTimerExpire = useCallback(() => {
    if (isAdmin && session?.status === 'active' && session.current_highest_team_id) {
      sellCurrentPlayer(session.id)
    }
  }, [isAdmin, session])

  // -------- RENDER LOGIC --------

  const amWinning = currentHighestTeamId === myRoomTeam?.id
  const myTeamLive = teams.find((t: any) => t.id === myRoomTeam?.id)
  const remainingBudget = myTeamLive ? myTeamLive.total_budget - myTeamLive.spent_budget : 0
  const canAfford = remainingBudget >= parseInt(bidAmountStr || '0')
  const isAuctionPaused = session?.status === 'paused'

  let mainContent;

  if (session?.status === 'completed') {
    mainContent = (
      <PostAuctionView
        session={session}
        teams={teams}
        roomPlayers={roomPlayers}
        isAdmin={isAdmin}
        onResetAll={handleResetPoints}
      />
    );
  } else if (!session || session.status === 'waiting') {
    mainContent = (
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
    );
  } else {
    mainContent = (
      <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
        {soldAnimation && <SoldOverlay {...soldAnimation} />}

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">

          {/* LEFT PANEL: Player Details / Selection */}
          <PlayerPanel
            currentPlayer={currentPlayer}
            isAdmin={isAdmin}
            roomPlayers={roomPlayers}
            playerSearchTerm={playerSearchTerm}
            setPlayerSearchTerm={setPlayerSearchTerm}
            handleSetPlayerOnBlock={handleSetPlayerOnBlock}
          />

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
                      {amWinning ? 'YOU' : teams.find((t: any) => t.id === currentHighestTeamId)?.team_name || 'Unknown Team'}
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

            <BiddingConsole
              isAdmin={isAdmin}
              isAuctionPaused={isAuctionPaused}
              currentHighestBid={currentHighestBid}
              amWinning={amWinning}
              isBidding={isBidding}
              currentPlayer={currentPlayer}
              remainingBudget={remainingBudget}
              canAfford={canAfford}
              bidAmountStr={bidAmountStr}
              setBidAmountStr={setBidAmountStr}
              onPlaceBid={handlePlaceBid}
              onCompleteAuction={handleCompleteAuction}
              setShowDeleteConfirm={setShowDeleteConfirm}
              onTogglePause={() => (isAuctionPaused ? resumeAuction(session.id, 15) : pauseAuction(session.id))}
              onSkip={() => skipCurrentPlayer(session.id)}
              onSell={() => sellCurrentPlayer(session.id)}
            />
          </div>

          {/* RIGHT PANEL: Leaderboard/Teams */}
          <LeaderboardSideBar
            teams={teams}
            onlineUsers={onlineUsers}
            roomPlayers={roomPlayers}
            currentHighestTeamId={currentHighestTeamId}
            myRoomTeamId={myRoomTeam?.id}
            onSelectTeam={setSelectedTeamForRoster}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      {mainContent}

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

      <Dialog open={!!selectedTeamForRoster} onOpenChange={() => setSelectedTeamForRoster(null)}>
        <DialogContent className="sm:max-w-[500px] bg-card border-primary/20 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center gap-3">
              <Users size={24} className="text-primary" /> {selectedTeamForRoster?.team_name} Roster
            </DialogTitle>
          </DialogHeader>

          <div className="py-4 space-y-4">
            <div className="flex justify-between text-sm border-b border-border/20 pb-4">
              <div>
                <p className="text-muted-foreground uppercase text-[10px] font-bold">Spent</p>
                <p className="text-lg font-mono font-bold text-white">{formatCrore(selectedTeamForRoster?.spent_budget || 0)}</p>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground uppercase text-[10px] font-bold">Points</p>
                <p className="text-lg font-mono font-bold text-primary">{selectedTeamForRoster?.points_total || 0}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-widest">Players Won</h4>
              <div className="space-y-2">
                      {roomPlayers.filter(p => p.sold_to_team_id === selectedTeamForRoster?.id).map(p => {
                        const totalPoints = p.total_points || 0
                        return (
                          <div key={p.id} className="flex flex-col p-4 bg-background/40 rounded-xl border border-border/10 space-y-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-bold text-white">{p.player_name}</p>
                                <Badge variant="outline" className="text-[10px] opacity-70 mt-1 uppercase tracking-tighter">{p.role}</Badge>
                              </div>
                              <div className="text-right">
                                <p className="text-xl font-black text-primary leading-none">{totalPoints}</p>
                                <p className="text-[8px] uppercase text-muted-foreground font-bold tracking-widest">Points</p>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-4 gap-2 pt-2 border-t border-border/10">
                              <div className="text-center">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase">Price</p>
                                <p className="text-xs font-mono font-bold text-white">{p.sold_price}L</p>
                              </div>
                              <div className="text-center">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase">Runs</p>
                                <p className="text-xs font-mono font-bold text-white">{p.runs || 0}</p>
                              </div>
                              <div className="text-center">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase">Wkts</p>
                                <p className="text-xs font-mono font-bold text-white">{p.wickets || 0}</p>
                              </div>
                              <div className="text-center">
                                <p className="text-[10px] font-bold text-muted-foreground uppercase">Adj</p>
                                <p className={`text-xs font-mono font-bold ${(p.manual_points || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                  {p.manual_points || 0}
                                </p>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                </div>
            </div>
          
          <DialogFooter>
            <Button variant="secondary" onClick={() => setSelectedTeamForRoster(null)} className="w-full">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </>
  )
}
