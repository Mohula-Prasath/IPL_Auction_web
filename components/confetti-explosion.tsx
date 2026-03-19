'use client'

import ReactConfetti from 'react-confetti'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatCrore } from '@/lib/utils'

interface SoldOverlayProps {
  show: boolean
  playerName: string
  teamName: string
  price: number
}

export function SoldOverlay({ show, playerName, teamName, price }: SoldOverlayProps) {
  const [windowDimension, setWindowDimension] = useState({ width: 0, height: 0 })

  useEffect(() => {
    // Only access window on client side
    setWindowDimension({ width: window.innerWidth, height: window.innerHeight })
    
    const handleResize = () => {
      setWindowDimension({ width: window.innerWidth, height: window.innerHeight })
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <>
      {show && (
        <div className="fixed inset-0 pointer-events-none z-50">
          <ReactConfetti
            width={windowDimension.width}
            height={windowDimension.height}
            recycle={false}
            numberOfPieces={400}
            gravity={0.15}
            colors={['#F4C430', '#ffffff', '#22c55e']}
          />
        </div>
      )}

      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ type: "spring", bounce: 0.5, duration: 0.8 }}
            className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          >
            <div className="bg-gradient-to-br from-card to-background border-2 border-primary/50 p-10 rounded-2xl shadow-[0_0_100px_rgba(244,196,48,0.3)] text-center max-w-lg w-full mx-4 relative overflow-hidden">
              
              {/* Shine effect */}
              <motion.div 
                className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0"
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1 }}
              />

              <h2 className="text-6xl font-black font-[var(--font-outfit)] text-primary tracking-widest mb-2 origin-center" style={{ textShadow: '0 0 20px rgba(244,196,48,0.5)'}}>
                SOLD!
              </h2>
              
              <div className="space-y-4 relative z-10 mt-6 bg-black/40 p-6 rounded-xl border border-white/10">
                <div>
                  <p className="text-muted-foreground text-sm uppercase tracking-widest">Player</p>
                  <p className="text-3xl font-bold text-white leading-tight">{playerName}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-widest">To</p>
                    <p className="text-xl font-bold text-white truncate px-2">{teamName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase tracking-widest">For</p>
                    <p className="text-2xl font-black text-primary">{formatCrore(price)}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
