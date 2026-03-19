'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { Badge } from '@/components/ui/badge'
import { Database, ExternalLink, ShieldAlert } from 'lucide-react'
import Link from 'next/link'

export default function AuctionTab({ initialSessions }: { initialSessions: any[] }) {
  const [sessions] = useState(initialSessions)

  return (
    <div className="space-y-6">
      <Card className="border-primary/30 shadow-[0_0_15px_rgba(244,196,48,0.1)]">
        <CardHeader>
          <CardTitle className="font-[var(--font-outfit)]">Active Auction Rooms</CardTitle>
          <CardDescription>
            Manage and oversee active auction sessions. Create new rooms from the 
            <Link href="/dashboard" className="text-primary hover:underline ml-1">Dashboard</Link>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sessions.filter(s => s.status !== 'completed').map((s) => (
              <div key={s.id} className="flex justify-between items-center p-6 bg-background/50 rounded-xl border border-border/50 group hover:border-primary/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Database size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white">{s.name || 'Unnamed Room'}</h4>
                    <p className="text-xs text-muted-foreground">ID: {s.id.split('-')[0]} • Created {new Date(s.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <Badge variant={s.status === 'paused' ? 'outline' : 'default'} className={s.status === 'active' ? 'bg-green-600' : ''}>
                    {s.status.toUpperCase()}
                  </Badge>
                  <Link 
                    href={`/auction/${s.id}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    View Room <ExternalLink className="ml-2 h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
            {sessions.filter(s => s.status !== 'completed').length === 0 && (
              <div className="text-center py-10 border-2 border-dashed border-border/30 rounded-xl">
                <p className="text-muted-foreground">No active rooms found. Create one from the Dashboard.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Completed Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sessions.filter(s => s.status === 'completed').map((s) => (
              <div key={s.id} className="flex justify-between items-center p-4 border border-border/10 rounded-lg opacity-60">
                <div className="flex items-center gap-3">
                  <Database className="text-muted-foreground h-4 w-4" />
                  <div>
                    <p className="font-semibold text-sm">{s.name || 'Unnamed Room'}</p>
                    <p className="text-[10px] text-muted-foreground">{new Date(s.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-[10px]">COMPLETED</Badge>
              </div>
            ))}
            {sessions.filter(s => s.status === 'completed').length === 0 && (
              <p className="text-muted-foreground text-center py-4 text-sm italic">No completed sessions yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
