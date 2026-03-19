'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCrore } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

export default function TeamsTab({ initialTeams }: { initialTeams: any[] }) {
  const [teams, setTeams] = useState(initialTeams)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-[var(--font-outfit)]">Team Management</CardTitle>
        <CardDescription>View all {teams.length} registered teams, their members, and budgets.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border border-border/30">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Team Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Members</TableHead>
                <TableHead className="text-right">Total Budget</TableHead>
                <TableHead className="text-right">Spent Budget</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teams.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No teams registered yet.
                  </TableCell>
                </TableRow>
              ) : (
                teams.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-bold text-white font-[var(--font-outfit)]">{t.team_name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs">{t.team_code}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex flex-col gap-1">
                        {t.users?.map((u: any, i: number) => (
                          <span key={i} className="text-muted-foreground truncate max-w-[200px]" title={u.email}>
                            {u.display_name}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-primary">{formatCrore(t.total_budget)}</TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">{formatCrore(t.spent_budget)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
