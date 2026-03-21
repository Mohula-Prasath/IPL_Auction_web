// @ts-nocheck
'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Loader2, PlusCircle, Save } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function ScoreEntryTab({ players }: { players: any[] }) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  
  // Minimal state for form
  const [matchName, setMatchName] = useState('')
  const [selectedPlayerId, setSelectedPlayerId] = useState('')
  
  const [runs, setRuns] = useState<string | number>(0)
  const [wickets, setWickets] = useState<string | number>(0)
  const [maidens, setMaidens] = useState<string | number>(0)
  const [runsGiven, setRunsGiven] = useState<string | number>(0)
  const [isHatrick, setIsHatrick] = useState(false)
  const [isCentury, setIsCentury] = useState(false)
  const [isDuck, setIsDuck] = useState(false)

  // Computed preview points
  const previewPoints = 
    ((parseInt(runs) || 0) * 1) + 
    ((parseInt(wickets) || 0) * 20) + 
    ((parseInt(maidens) || 0) * 20) + 
    (isHatrick ? 20 : 0) + 
    (isCentury ? 20 : 0) + 
    (isDuck ? -20 : 0) + 
    ((parseInt(runsGiven) || 0) >= 50 ? -20 : 0)

  const handleSaveScore = async () => {
    if (!matchName || !selectedPlayerId) {
      toast.error('Match name and Player are required.')
      return
    }

    setLoading(true)

    // 1. Find or create match
    let matchId = null
    const { data: existingMatch } = await supabase.from('match_scores').select('id').eq('match_name', matchName).single()
    
    if (existingMatch) {
      matchId = existingMatch.id
    } else {
      const { data: newMatch, error: matchError } = await supabase.from('match_scores')
        .insert({ match_name: matchName, match_date: new Date().toISOString() })
        .select('id').single()
        
      if (matchError) {
        toast.error('Failed to create match')
        setLoading(false)
        return
      }
      matchId = newMatch.id
    }

    // 2. Insert player performance
    // Note: The trg_compute_points trigger automatically calculates points_earned on DB side
    const { error: perfError } = await supabase.from('player_match_performance').insert({
      match_score_id: matchId,
      player_id: selectedPlayerId,
      runs_scored: parseInt(runs) || 0,
      wickets_taken: parseInt(wickets) || 0,
      maidens: parseInt(maidens) || 0,
      runs_given: parseInt(runsGiven) || 0,
      is_hatrick: isHatrick,
      is_century: isCentury,
      is_duck: isDuck
    })

    if (perfError) {
      if (perfError.code === '23505') {
        toast.error('Scores for this player in this match already exist!')
      } else {
        toast.error(`Error saving scores: ${perfError.message}`)
      }
    } else {
      toast.success('Scores saved successfully!')
      // Reset numeric fields, keep match
      setRuns(0); setWickets(0); setMaidens(0); setRunsGiven(0);
      setIsHatrick(false); setIsCentury(false); setIsDuck(false);
      setSelectedPlayerId('')
    }
    
    setLoading(false)
  }

  // Filter sold players mostly, assuming they are the ones playing in teams
  const activePlayers = players.filter(p => true) // Or filter p.is_sold

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-[var(--font-outfit)] flex items-center gap-2 text-primary">
             <PlusCircle className="h-5 w-5" /> Enter Match Performance
          </CardTitle>
          <CardDescription>Scores entered here will trigger automated points calculation and update team leaderboards instantly.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Match Name (e.g. "CSK vs MI - Apr 22")</Label>
            <Input 
              value={matchName} 
              onChange={e => setMatchName(e.target.value)} 
              placeholder="Match identifier..." 
              className="bg-background/50 border-border/50"
            />
          </div>

          <div className="space-y-2">
            <Label>Select Player</Label>
            <Select value={selectedPlayerId} onValueChange={setSelectedPlayerId}>
              <SelectTrigger className="bg-background/50 border-border/50">
                <SelectValue placeholder="Choose a player..." />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                {activePlayers.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.player_name} ({p.ipl_team})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedPlayerId && (
              <p className="text-[10px] text-muted-foreground mt-1 px-1 italic">
                Current Global Points: <span className="text-primary font-bold">{
                  // We'd ideally fetch this, but for now we can show the player object's points if they exist
                  players.find(p => p.id === selectedPlayerId)?.total_points || 0
                }</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-6 p-4 rounded-xl border border-border/30 bg-background/30">
            <div className="space-y-4 border-r border-border/30 pr-6">
              <h4 className="font-semibold text-sm uppercase text-muted-foreground tracking-widest">Batting</h4>
              <div className="space-y-2">
                <Label className="text-xs">Runs Scored (+1 pt/run)</Label>
                <Input 
                  type="number" 
                  value={runs} 
                  onChange={e => setRuns(e.target.value)} 
                  onFocus={e => e.target.select()}
                  className="bg-background border-border/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" 
                />
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Checkbox id="century" checked={isCentury} onCheckedChange={(c) => setIsCentury(!!c)} />
                <label htmlFor="century" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Century (+20 pts)
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="duck" checked={isDuck} onCheckedChange={(c) => setIsDuck(!!c)} />
                <label htmlFor="duck" className="text-sm font-medium leading-none text-destructive">
                  Duck / out for 0 (-20 pts)
                </label>
              </div>
            </div>

            <div className="space-y-4 pl-2">
              <h4 className="font-semibold text-sm uppercase text-muted-foreground tracking-widest">Bowling</h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label className="text-xs">Wickets (+20)</Label>
                  <Input 
                    type="number" 
                    value={wickets} 
                    onChange={e => setWickets(e.target.value)} 
                    onFocus={e => e.target.select()}
                    className="bg-background border-border/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Maidens (+20)</Label>
                  <Input 
                    type="number" 
                    value={maidens} 
                    onChange={e => setMaidens(e.target.value)} 
                    onFocus={e => e.target.select()}
                    className="bg-background border-border/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Runs Given (if ≥50, -20 pts)</Label>
                <Input 
                  type="number" 
                  value={runsGiven} 
                  onChange={e => setRunsGiven(e.target.value)} 
                  onFocus={e => e.target.select()}
                  className="bg-background border-border/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" 
                />
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Checkbox id="hatrick" checked={isHatrick} onCheckedChange={(c) => setIsHatrick(!!c)} />
                <label htmlFor="hatrick" className="text-sm font-medium leading-none text-primary">
                  Hat-trick (+20 pts bonus)
                </label>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between items-center bg-background/50 py-4 border-t border-border/30 rounded-b-xl">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground uppercase tracking-widest">Computed Points</span>
            <span className={`text-4xl font-black font-[var(--font-outfit)] ${previewPoints < 0 ? 'text-destructive' : 'text-primary'}`}>
              {previewPoints > 0 ? '+' : ''}{previewPoints}
            </span>
          </div>
          <Button onClick={handleSaveScore} disabled={loading || !selectedPlayerId || !matchName} size="lg" className="px-8 font-bold">
            {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Save className="mr-2 h-5 w-5" />}
            Save Record
          </Button>
        </CardFooter>
      </Card>
      
      {/* Mini Help/Rule Guide */}
      <Card className="bg-card/40 border-primary/20 h-fit">
        <CardHeader>
          <CardTitle className="text-lg">Points System Rules</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-gray-300">
          <div className="space-y-1 pb-3 border-b border-border/20">
            <h5 className="font-semibold text-white">Batting</h5>
            <p>• 1 Run = 1 Point</p>
            <p>• Century (100+ runs) = +20 Bonus Points</p>
            <p className="text-destructive">• Duck (out for 0) = -20 Points</p>
          </div>
          <div className="space-y-1">
            <h5 className="font-semibold text-white">Bowling</h5>
            <p>• 1 Wicket = 20 Points</p>
            <p>• Maiden Over = 20 Points</p>
            <p>• Hat-trick = +20 Bonus Points</p>
            <p className="text-destructive">• Conceding 50+ runs = -20 Points</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
