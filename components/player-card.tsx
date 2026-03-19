import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCrore } from '@/lib/utils'

export function PlayerCard({ player }: { player: any }) {
  return (
    <Card className="overflow-hidden bg-background/50 border-border/50 hover:border-primary/50 transition-colors h-full flex flex-col group">
      <div className="aspect-[4/5] bg-secondary relative overflow-hidden">
        {player.image_url ? (
          <img src={player.image_url} alt={player.player_name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-transparent">
             <span className="text-4xl text-primary/30 font-black font-[var(--font-outfit)]">{player.player_name.charAt(0)}</span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent p-4 pt-12">
          <h3 className="font-bold text-lg font-[var(--font-outfit)] leading-tight text-white mb-1">{player.player_name}</h3>
          <div className="flex gap-2 flex-wrap">
             <Badge variant="outline" className="text-[10px] bg-background/40 backdrop-blur-sm">{player.role}</Badge>
             <Badge variant="secondary" className="text-[10px] bg-background/40 backdrop-blur-sm">{player.ipl_team}</Badge>
          </div>
        </div>
      </div>
      
      <CardContent className="p-4 flex flex-col justify-end flex-1">
        <div className="flex justify-between items-center w-full">
          <div>
            <p className="text-[10px] uppercase text-muted-foreground tracking-widest font-semibold">Value</p>
            <p className="font-bold text-primary font-mono">{formatCrore(player.sold_price || player.base_price)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase text-muted-foreground tracking-widest font-semibold">Points</p>
            <p className="font-bold text-white font-[var(--font-outfit)]">{player.points_earned || 0}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
