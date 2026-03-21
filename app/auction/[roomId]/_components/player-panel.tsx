'use client'

import { memo } from 'react'
import { Search, Users, Plus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { formatCrore } from '@/lib/utils'
import { TrendingUp } from 'lucide-react'

interface PlayerPanelProps {
  currentPlayer: any
  isAdmin: boolean
  roomPlayers: any[]
  playerSearchTerm: string
  setPlayerSearchTerm: (term: string) => void
  handleSetPlayerOnBlock: (player: any) => void
}

const PlayerPanel = memo(({
  currentPlayer,
  isAdmin,
  roomPlayers,
  playerSearchTerm,
  setPlayerSearchTerm,
  handleSetPlayerOnBlock
}: PlayerPanelProps) => {
  return (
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
            
            <div className="relative pt-2">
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
                      <Plus size={14} className="text-primary" />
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
  )
})

PlayerPanel.displayName = 'PlayerPanel'

export default PlayerPanel
