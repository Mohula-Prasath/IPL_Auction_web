import { Progress } from "@/components/ui/progress"
import { formatCrore } from "@/lib/utils"

interface BudgetBarProps {
  totalBudget: number
  spentBudget: number
  className?: string
}

export function BudgetBar({ totalBudget, spentBudget, className }: BudgetBarProps) {
  const remainingBudget = totalBudget - spentBudget
  const percentageSpent = Math.min(100, Math.max(0, (spentBudget / totalBudget) * 100))
  
  // Color coding based on remaining budget
  // Defaults to green/primary, changes to orange < 30Cr (3000L), red < 10Cr (1000L)
  let barColorClass = "bg-primary"
  if (remainingBudget < 1000) {
    barColorClass = "bg-destructive"
  } else if (remainingBudget < 3000) {
    barColorClass = "bg-orange-500"
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex justify-between items-end text-sm">
        <div>
          <span className="text-muted-foreground">Remaining:</span>
          <span className="ml-2 font-bold text-lg">{formatCrore(remainingBudget)}</span>
        </div>
        <div className="text-right">
          <span className="text-muted-foreground text-xs block">Spent: {formatCrore(spentBudget)}</span>
          <span className="text-muted-foreground text-xs block">Total: {formatCrore(totalBudget)}</span>
        </div>
      </div>
      
      {/* Custom progress bar implementation to easily change colors */}
      <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 ease-in-out rounded-full ${barColorClass}`}
          style={{ width: `${percentageSpent}%` }}
        />
      </div>
      
      {remainingBudget < 1000 && (
        <p className="text-destructive text-xs font-medium animate-pulse">
          Budget critically low!
        </p>
      )}
    </div>
  )
}
