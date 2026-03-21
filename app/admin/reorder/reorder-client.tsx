// @ts-nocheck
'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Save, ArrowLeft, Loader2, ArrowUp, ArrowDown, ListOrdered } from 'lucide-react'
import Link from 'next/link'
import { updatePlayerOrder } from '@/app/actions/players'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function ReorderClient({ players: initialPlayers }: { players: any[] }) {
  const [players, setPlayers] = useState(initialPlayers)
  const [isSaving, setIsSaving] = useState(false)
  const router = useRouter()

  const movePlayer = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= players.length) return

    const newPlayers = [...players]
    const temp = newPlayers[index]
    newPlayers[index] = newPlayers[newIndex]
    newPlayers[newIndex] = temp

    // Update orders based on new indices
    const updatedPlayers = newPlayers.map((p, i) => ({
      ...p,
      auction_order: i + 1
    }))
    setPlayers(updatedPlayers)
  }

  const handleOrderChange = (id: string, newOrder: number) => {
    if (isNaN(newOrder) || newOrder < 1) return
    
    const targetPlayer = players.find(p => p.id === id)
    if (!targetPlayer) return

    // Create a copy without the target player
    const otherPlayers = players.filter(p => p.id !== id)
    
    // Insert at new position (clamped)
    const finalIndex = Math.min(otherPlayers.length, newOrder - 1)
    otherPlayers.splice(finalIndex, 0, targetPlayer)

    // Re-sequence everyone
    const reSequenced = otherPlayers.map((p, i) => ({
      ...p,
      auction_order: i + 1
    }))
    setPlayers(reSequenced)
  }

  const handleSave = async () => {
    setIsSaving(true)
    const orderData = players.map(p => ({
      id: p.id,
      auction_order: p.auction_order
    }))

    const result = await updatePlayerOrder(orderData)
    setIsSaving(false)
    
    if (result?.error) {
      toast.error('Failed to update: ' + result.error)
    } else {
      toast.success('Sequence saved successfully!')
      router.push('/admin')
      router.refresh()
    }
  }

  return (
    <div className="container py-8 max-w-screen-md mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold font-[var(--font-outfit)] text-white">Auction Sequence</h1>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2">
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Sequence
        </Button>
      </div>

      <Card className="border-primary/20 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <ListOrdered className="text-primary" /> Player Order
          </CardTitle>
          <CardDescription>
            Use arrows to move players or type a number to jump them to a specific position.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {players.map((player, index) => (
              <div
                key={player.id}
                className="flex items-center gap-4 p-3 rounded-lg border border-border/50 bg-background/80"
              >
                <div className="flex flex-col gap-1">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 hover:bg-primary/20 hover:text-white"
                    disabled={index === 0}
                    onClick={() => movePlayer(index, 'up')}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 hover:bg-primary/20 hover:text-white"
                    disabled={index === players.length - 1}
                    onClick={() => movePlayer(index, 'down')}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                </div>

                <div className="w-16">
                  <Input
                    type="number"
                    value={player.auction_order}
                    onChange={(e) => handleOrderChange(player.id, parseInt(e.target.value))}
                    className="h-8 text-center font-mono font-bold bg-muted/30 border-primary/20 focus-visible:ring-primary/40"
                  />
                </div>

                <div className="flex-1 flex items-center justify-between">
                  <span className="font-semibold text-white">{player.player_name}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] hidden sm:inline-flex">{player.role}</Badge>
                    <Badge variant="secondary" className="text-[10px]">{player.ipl_team}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
