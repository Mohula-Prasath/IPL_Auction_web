import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Users, Gavel, Trophy, ArrowRight, Zap, Target } from 'lucide-react'

export default function Home() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative w-full py-12 md:py-24 lg:py-32 xl:py-40 bg-background overflow-hidden flex-1 flex flex-col justify-center">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[100px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[100px]" />
        </div>

        <div className="container px-4 md:px-6 relative z-10 mx-auto max-w-screen-2xl">
          <div className="flex flex-col items-center space-y-8 text-center">
            <div className="space-y-4 max-w-3xl">
              <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-2">
                <Zap className="mr-2 h-4 w-4" /> IPL 2026 Edition
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl/none lg:text-7xl/none text-white font-[var(--font-outfit)]">
                The Ultimate <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-yellow-200">Fantasy</span> Auction
              </h1>
              <p className="mx-auto max-w-[700px] text-gray-400 md:text-xl/relaxed lg:text-2xl/relaxed leading-relaxed font-light">
                Gather your friends, pool your ₹100 Crore budget, and battle it out in a live, real-time bidding war for IPL's biggest stars.
              </p>
            </div>
            
            <div className="flex gap-4 w-full sm:w-auto">
              <Link href="/register" className="w-full sm:w-auto">
                <Button size="lg" className="w-full h-14 px-8 text-base font-semibold shadow-[0_0_20px_rgba(244,196,48,0.3)] hover:shadow-[0_0_30px_rgba(244,196,48,0.5)] transition-all">
                  Start Playing <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto hidden sm:block">
                <Button variant="outline" size="lg" className="w-full h-14 px-8 text-base bg-background/50 backdrop-blur-sm border-gray-700 hover:bg-gray-800">
                  Log In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="w-full py-16 bg-card border-t border-border/50 relative z-20">
        <div className="container px-4 md:px-6 mx-auto max-w-screen-xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-[var(--font-outfit)] text-white">How It Works</h2>
            <p className="mt-4 text-muted-foreground md:text-lg max-w-2xl mx-auto">Three simple steps to glory. Build your squad and watch them perform in the real tournament.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-background/60 border-primary/20 hover:border-primary/50 transition-colors shadow-lg">
              <CardContent className="p-8 flex flex-col items-center text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-white">1. Form Your Team</h3>
                <p className="text-gray-400">
                  Create a team or join forces with up to 3 friends using a unique invite code. You share a ₹100 Crore purse.
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-background/60 border-primary/20 hover:border-primary/50 transition-colors shadow-lg relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
              <CardContent className="p-8 flex flex-col items-center text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center mb-2 shadow-[0_0_15px_rgba(244,196,48,0.3)]">
                  <Gavel className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-white">2. Live Bidding War</h3>
                <p className="text-gray-400">
                  Enter the real-time auction room. Out-bid rival teams, manage your budget, and draft exactly 11 players.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-background/60 border-primary/20 hover:border-primary/50 transition-colors shadow-lg">
              <CardContent className="p-8 flex flex-col items-center text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                  <Trophy className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-white">3. Track Points</h3>
                <p className="text-gray-400">
                  As the IPL progresses, your players earn points based on their real-world match stats. Climb the leaderboard!
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 w-full shrink-0 items-center px-4 md:px-6 border-t border-border bg-background">
        <p className="text-xs text-center text-muted-foreground w-full">
          © 2026 IPL Fantasy Auction. Built for private league enjoyment. Not affiliated with BCCI.
        </p>
      </footer>
    </div>
  )
}
