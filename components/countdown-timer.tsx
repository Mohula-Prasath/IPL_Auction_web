'use client'

import { useEffect, useState } from 'react'

interface CountdownTimerProps {
  endTimeISO: string | null
  onExpire?: () => void
}

export function CountdownTimer({ endTimeISO, onExpire }: CountdownTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)

  useEffect(() => {
    if (!endTimeISO) {
      setSecondsLeft(null)
      return
    }

    const updateTimer = () => {
      const now = new Date().getTime()
      const end = new Date(endTimeISO).getTime()
      
      const diff = Math.max(0, Math.floor((end - now) / 1000))
      setSecondsLeft(diff)
      
      if (diff === 0 && onExpire) {
        onExpire()
      }
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    
    return () => clearInterval(interval)
  }, [endTimeISO, onExpire])

  if (secondsLeft === null) {
    return (
      <div className="w-full bg-secondary h-4 rounded-full overflow-hidden">
        <div className="bg-muted h-full w-full" />
      </div>
    )
  }

  // Calculate percentage (assuming max timer is around 15-30 seconds typically, let's use 15 for visual)
  const maxVisualSeconds = 15
  const percentage = Math.min(100, (secondsLeft / maxVisualSeconds) * 100)
  
  const isDanger = secondsLeft <= 5 && secondsLeft > 0

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1">
        <span>Time Remaining</span>
        <span className={isDanger ? 'text-destructive font-bold' : ''}>{secondsLeft}s</span>
      </div>
      <div className="w-full bg-secondary h-4 rounded-full overflow-hidden shadow-inner relative">
        <div 
          className={`h-full transition-all duration-1000 ease-linear rounded-full 
            ${isDanger ? 'bg-destructive animate-pulse shadow-[0_0_10px_rgba(255,0,0,0.8)]' : 'bg-primary'}
          `}
          style={{ width: `${percentage}%` }}
        />
        {/* Glow effect for danger */}
        {isDanger && (
          <div className="absolute inset-0 bg-red-500/20 blur-sm animate-pulse" />
        )}
      </div>
    </div>
  )
}
