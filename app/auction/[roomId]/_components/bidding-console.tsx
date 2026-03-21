'use client'

import { memo } from 'react'
import { Gavel, AlertTriangle, ShieldAlert, Trash2, PlayCircle, PauseCircle, SkipForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { formatCrore } from '@/lib/utils'

interface BiddingConsoleProps {
  isAdmin: boolean
  isAuctionPaused: boolean
  currentHighestBid: number | null
  amWinning: boolean
  isBidding: boolean
  currentPlayer: any
  remainingBudget: number
  canAfford: boolean
  bidAmountStr: string
  setBidAmountStr: (val: string) => void
  onPlaceBid: () => void
  onCompleteAuction: () => void
  setShowDeleteConfirm: (show: boolean) => void
  onTogglePause: () => void
  onSkip: () => void
  onSell: () => void
}

const BiddingConsole = memo(({
  isAdmin,
  isAuctionPaused,
  currentHighestBid,
  amWinning,
  isBidding,
  currentPlayer,
  remainingBudget,
  canAfford,
  bidAmountStr,
  setBidAmountStr,
  onPlaceBid,
  onCompleteAuction,
  setShowDeleteConfirm,
  onTogglePause,
  onSkip,
  onSell
}: BiddingConsoleProps) => {
  return (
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
                  className="h-16 text-3xl font-bold pl-10 bg-background border-border/50 text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">Lakhs</span>
              </div>
            </div>
            <Button
              size="lg"
              className="h-16 px-10 text-xl font-bold rounded-xl shadow-[0_0_20px_rgba(244,196,48,0.4)]"
              disabled={!canAfford || isAuctionPaused || amWinning || isBidding || !currentPlayer}
              onClick={onPlaceBid}
            >
              <Gavel className="mr-2 h-6 w-6" /> Place Bid
            </Button>
          </div>

          <div className="flex justify-between items-center text-sm px-2">
            <span className="text-muted-foreground">My Budget: <span className="font-bold text-white">{formatCrore(remainingBudget)}</span></span>
            {!canAfford && <span className="text-destructive font-bold flex items-center gap-1"><AlertTriangle size={14} /> Insufficient Funds</span>}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-sm justify-between">
            <div className="flex items-center gap-3">
              <ShieldAlert className="text-red-500" />
              <p className="font-bold text-red-500">Auctioneer Controls</p>
            </div>
            <Button variant="destructive" size="sm" onClick={onCompleteAuction}>
              End Auction Session
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-red-500" onClick={() => setShowDeleteConfirm(true)}>
              <Trash2 size={16} />
            </Button>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" className="flex-1" onClick={onTogglePause} disabled={!currentPlayer}>
              {isAuctionPaused ? <PlayCircle className="mr-2" /> : <PauseCircle className="mr-2" />} {isAuctionPaused ? 'Resume' : 'Pause'}
            </Button>
            <Button variant="secondary" className="flex-1" onClick={onSkip} disabled={!currentPlayer}>
              <SkipForward className="mr-2" /> Skip
            </Button>
            <Button className="flex-1" onClick={onSell} disabled={!currentHighestBid || !currentPlayer}>
              <Gavel className="mr-2" /> Sell
            </Button>
          </div>
        </div>
      )}
    </div>
  )
})

BiddingConsole.displayName = 'BiddingConsole'

export default BiddingConsole
