'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { createAuctionRoom, joinAuctionRoom, deleteAuctionRoom } from '@/app/actions/auction'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { Gavel, Plus, Lock, ArrowRight, User, Trash2, AlertTriangle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function RoomBrowser({ rooms, isAdmin, userId, userJoinedRoomIds = [] }: any) {
  const router = useRouter()
  // ... existing state ...
  const [isCreating, setIsCreating] = useState(false)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [newRoomName, setNewRoomName] = useState('')
  const [newRoomPass, setNewRoomPass] = useState('')

  const [joiningRoom, setJoiningRoom] = useState<any>(null)
  const [joinPass, setJoinPass] = useState('')
  const [joinTeamName, setJoinTeamName] = useState('')
  const [isJoining, setIsJoining] = useState(false)

  const handleCreate = async () => {
    if (!newRoomName) return toast.error('Room name required')
    setIsCreating(true)
    const res = await createAuctionRoom(newRoomName, newRoomPass)
    setIsCreating(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Room created!')
      setNewRoomName('')
      setNewRoomPass('')
      setShowCreateDialog(false)
    }
  }

  const handleJoin = async () => {
    if (!joiningRoom) return
    setIsJoining(true)
    const res = await joinAuctionRoom(joiningRoom.id, joinPass, joinTeamName)
    setIsJoining(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Joined successfully!')
      setJoiningRoom(null)
      router.push(`/auction/${joiningRoom.id}`)
    }
  }

  const [deletingRoom, setDeletingRoom] = useState<any>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deletingRoom) return
    setIsDeleting(true)
    const res = await deleteAuctionRoom(deletingRoom.id)
    setIsDeleting(false)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success('Room deleted successfully')
      setDeletingRoom(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black font-[var(--font-outfit)] text-white">Auction Rooms</h1>
          <p className="text-muted-foreground">Select a room to join or create a new one.</p>
        </div>

        {isAdmin && (
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger render={
              <Button size="lg" className="shadow-[0_0_20px_rgba(244,196,48,0.3)]">
                <Plus className="mr-2 h-5 w-5" /> Create Room
              </Button>
            } />
            <DialogContent className="sm:max-w-[425px] bg-card border-primary/20">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">New Auction Room</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Room Name</label>
                  <Input 
                    placeholder="2026 Mega Auction" 
                    value={newRoomName} 
                    onChange={e => setNewRoomName(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Password (Optional)</label>
                  <Input 
                    type="password" 
                    placeholder="Leave empty for public" 
                    value={newRoomPass} 
                    onChange={e => setNewRoomPass(e.target.value)} 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreate} disabled={isCreating} className="w-full">
                  {isCreating ? 'Creating...' : 'Create Room'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.length === 0 ? (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-border/50 rounded-2xl bg-card/20">
            <Gavel size={48} className="mx-auto text-muted-foreground mb-4 opacity-20" />
            <p className="text-muted-foreground">No auction rooms active at the moment.</p>
          </div>
        ) : (
          rooms.map((room: any) => {
            const hasPassword = !!room.password
            const isCompleted = room.status === 'completed'
            
            return (
              <Card key={room.id} className="bg-card/40 border-border/30 backdrop-blur-sm hover:border-primary/40 transition-all shadow-lg group overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-xl font-bold text-white truncate mr-2">{room.name}</CardTitle>
                    <Badge variant={isCompleted ? "secondary" : "default"} className={isCompleted ? "" : "bg-green-500/10 text-green-500 border-green-500/20"}>
                      {room.status.toUpperCase()}
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    {hasPassword && <Lock size={12} className="text-primary" />}
                    <span>{hasPassword ? 'Protected' : 'Public'}</span>
                    <span>•</span>
                    <span suppressHydrationWarning>
                      Created {new Date(room.created_at).toLocaleDateString('en-GB')}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 group/btn" 
                      variant={isCompleted ? "outline" : "default"}
                      onClick={() => {
                        const isJoined = userJoinedRoomIds.includes(room.id)
                        if (isAdmin || isJoined || isCompleted) {
                          router.push(`/auction/${room.id}`)
                        } else {
                          setJoiningRoom(room)
                        }
                      }}
                    >
                      {isAdmin ? 'Auctioneer Entry' : 'Enter Room'} <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                    {isAdmin && (
                      <Button 
                        variant="destructive" 
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation()
                          setDeletingRoom(room)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      <Dialog open={!!joiningRoom} onOpenChange={() => setJoiningRoom(null)}>
        <DialogContent className="sm:max-w-[425px] bg-card border-primary/20">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Join {joiningRoom?.name}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <User size={14} className="text-primary" /> Your Team Name
              </label>
              <Input 
                placeholder="Golden Warriors" 
                value={joinTeamName} 
                onChange={e => setJoinTeamName(e.target.value)} 
              />
            </div>
            {joiningRoom?.password && (
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Lock size={14} className="text-primary" /> Room Password
                </label>
                <Input 
                  type="password" 
                  placeholder="Enter password" 
                  value={joinPass} 
                  onChange={e => setJoinPass(e.target.value)} 
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={handleJoin} disabled={isJoining} className="w-full h-12 text-lg">
              {isJoining ? 'Joining...' : 'Join Auction'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={!!deletingRoom} onOpenChange={() => setDeletingRoom(null)}>
        <DialogContent className="sm:max-w-[425px] bg-card border-destructive/20">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-destructive flex items-center gap-2">
              <AlertTriangle size={24} /> Delete Room?
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-muted-foreground">
              Are you sure you want to delete <span className="text-white font-bold">"{deletingRoom?.name}"</span>?
            </p>
            <p className="text-sm text-destructive/80 mt-2 font-medium">
              This will permanently remove all teams, bids, and player data associated with this session. This action cannot be undone.
            </p>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setDeletingRoom(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Permanently Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
