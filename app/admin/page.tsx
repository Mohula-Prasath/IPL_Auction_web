// @ts-nocheck
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import PlayersTab from './_components/players-tab'
import TeamsTab from './_components/teams-tab'
import AuctionTab from './_components/auction-tab'
import ScoreEntryTab from './_components/score-entry-tab'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  // Fetch initial data needed for tabs
  const { data: players } = await supabase.from('ipl_players').select('*').order('auction_order')
  const { data: teams } = await supabase.from('teams').select('*, users(display_name, email)')
  
  // Get active or past sessions
  const { data: sessions } = await supabase.from('auction_sessions').select('*').order('created_at', { ascending: false })

  return (
    <div className="container py-8 max-w-screen-xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-black font-[var(--font-outfit)] tracking-tight text-white">
          Admin Control Panel
        </h1>
        <p className="text-muted-foreground">Manage players, teams, real-time auction, and score entry.</p>
      </div>

      <Tabs defaultValue="auction" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-[600px] mb-8 bg-background border border-border/50">
          <TabsTrigger value="auction">Auction</TabsTrigger>
          <TabsTrigger value="players">Players</TabsTrigger>
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="scores">Scores</TabsTrigger>
        </TabsList>
        
        <TabsContent value="auction">
          <AuctionTab initialSessions={sessions || []} />
        </TabsContent>
        
        <TabsContent value="players">
          <PlayersTab initialPlayers={players || []} />
        </TabsContent>
        
        <TabsContent value="teams">
          <TeamsTab initialTeams={teams || []} />
        </TabsContent>
        
        <TabsContent value="scores">
          {/* We will pass players for dropdowns */}
          <ScoreEntryTab players={players || []} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
