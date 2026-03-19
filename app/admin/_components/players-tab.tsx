'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCrore } from '@/lib/utils'
import Link from 'next/link'

export default function PlayersTab({ initialPlayers }: { initialPlayers: any[] }) {
  const [players, setPlayers] = useState(initialPlayers)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="font-[var(--font-outfit)]">Player Database</CardTitle>
          <CardDescription>Managing {players.length} registered players.</CardDescription>
        </div>
        <Link href="/admin/reorder">
          <Button className="gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 12-3-3-3 3"/><path d="m9 12 3 3 3-3"/><path d="M12 3v18"/></svg>
            Reorder Players
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border border-border/30">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Seq</TableHead>
                <TableHead>Player</TableHead>
                <TableHead>Role/Team</TableHead>
                <TableHead>Base</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {players.slice(0, 50).map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="text-muted-foreground">{p.auction_order}</TableCell>
                  <TableCell className="font-medium font-[var(--font-outfit)]">{p.player_name}</TableCell>
                  <TableCell>
                    <div className="flex gap-1.5 flex-wrap">
                      <Badge variant="outline" className="text-[10px]">{p.role}</Badge>
                      <Badge variant="secondary" className="text-[10px]">{p.ipl_team}</Badge>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono">{formatCrore(p.base_price)}</TableCell>
                  <TableCell>
                    {p.is_sold ? (
                      <Badge className="bg-green-600">SOLD</Badge>
                    ) : (
                      <Badge variant="outline">UNSOLD</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" disabled>Edit</Button>
                  </TableCell>
                </TableRow>
              ))}
              {players.length > 50 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    Showing top 50 players... Use Database editor for full management.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
