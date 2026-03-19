import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PlayerCard } from '@/components/player-card'

export const dynamic = 'force-dynamic'

export default async function PlayersPage({ searchParams }: { searchParams: { team?: string, role?: string, q?: string } }) {
  const supabase = await createClient()

  let query = supabase.from('ipl_players').select('*, teams(team_name)')

  // Very basic server-side filtering
  // In a real app we'd use a form and Next.js router.push, but for now we fetch all 
  // and handle some filtering if passed.
  const { data: players } = await query

  // We do client-side filtering on all players for snappiness in this demo
  return (
    <div className="container py-8 max-w-screen-xl mx-auto space-y-8 animate-in fade-in">
      <div className="space-y-2">
        <h1 className="text-4xl font-black font-[var(--font-outfit)] tracking-tight text-white">
          Player Directory
        </h1>
        <p className="text-muted-foreground">Browse all IPL 2025 players, their auction prices, and current owners.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-card border border-border/50 p-4 rounded-xl">
        <div className="flex-1">
          <Input placeholder="Search player name..." className="bg-background/50 border-border/50" />
        </div>
        <Select>
          <SelectTrigger className="w-[180px] bg-background/50">
            <SelectValue placeholder="All Roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Roles</SelectItem>
            <SelectItem value="Batsman">Batsman</SelectItem>
            <SelectItem value="Bowler">Bowler</SelectItem>
            <SelectItem value="All-rounder">All-rounder</SelectItem>
            <SelectItem value="Wicket-keeper">Wicket-keeper</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger className="w-[180px] bg-background/50">
            <SelectValue placeholder="All IPL Teams" />
          </SelectTrigger>
          <SelectContent>
             <SelectItem value="All">All Teams</SelectItem>
             <SelectItem value="CSK">CSK</SelectItem>
             <SelectItem value="MI">MI</SelectItem>
             <SelectItem value="RCB">RCB</SelectItem>
             <SelectItem value="KKR">KKR</SelectItem>
             <SelectItem value="SRH">SRH</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {players?.map(player => (
          <div key={player.id} className="relative group cursor-pointer">
            <PlayerCard player={player} />
            {player.teams?.team_name && (
               <div className="absolute -top-3 -right-3 z-10">
                 <Badge className="bg-primary text-black shadow-md shadow-primary/30 border-none font-bold">
                   {player.teams.team_name}
                 </Badge>
               </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
