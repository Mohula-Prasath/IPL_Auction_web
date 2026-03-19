'use client'

import { useState } from 'react'
import { signup } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { useFormStatus } from 'react-dom'
import { toast } from 'sonner'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button className="w-full font-semibold" type="submit" disabled={pending}>
      {pending ? 'Registering...' : 'Register'}
    </Button>
  )
}

export default function RegisterPage() {
  const [teamChoice, setTeamChoice] = useState<'new' | 'join'>('new')
  const [error, setError] = useState<string | null>(null)

  async function clientAction(formData: FormData) {
    setError(null)
    const result = await signup(formData)
    
    if (result?.error) {
      setError(result.error)
      toast.error('Registration failed', {
        description: result.error
      })
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4 py-8 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] -z-10" />

      <Card className="w-full max-w-xl border-primary/20 shadow-[0_0_20px_rgba(244,196,48,0.15)] bg-card/80 backdrop-blur-sm z-10">
        <form action={clientAction}>
          <CardHeader className="space-y-1 text-center pb-6">
            <CardTitle className="text-3xl font-bold font-[var(--font-outfit)] tracking-tight text-white">Create Account</CardTitle>
            <CardDescription className="text-base text-gray-400">
              Join the action. Form your team and start bidding.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {error && (
              <Alert variant="destructive" className="bg-destructive/10 border-destructivetext-destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="displayName" className="text-gray-200">Display Name</Label>
                <Input
                  id="displayName"
                  name="displayName"
                  placeholder="e.g. Mahi"
                  required
                  className="bg-background/50 border-gray-700/50 focus-visible:ring-primary/50 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-200">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  required
                  className="bg-background/50 border-gray-700/50 focus-visible:ring-primary/50 text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-200">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={6}
                className="bg-background/50 border-gray-700/50 focus-visible:ring-primary/50 text-white"
              />
            </div>

            <div className="bg-background/40 p-5 rounded-lg border border-primary/10 space-y-4">
              <Label className="text-base font-semibold text-primary/90 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                Team Setup
              </Label>
              
              <RadioGroup 
                defaultValue="new" 
                name="teamChoice" 
                className="flex flex-col space-y-3"
                onValueChange={(val: 'new' | 'join') => setTeamChoice(val)}
              >
                <div className="flex items-center space-x-3 bg-card/50 p-3 rounded-md border border-border/50 hover:border-primary/30 transition-colors">
                  <RadioGroupItem value="new" id="new" className="text-primary border-primary/50" />
                  <Label htmlFor="new" className="font-medium cursor-pointer flex-1">Create a new team</Label>
                </div>
                <div className="flex items-center space-x-3 bg-card/50 p-3 rounded-md border border-border/50 hover:border-primary/30 transition-colors">
                  <RadioGroupItem value="join" id="join" className="text-primary border-primary/50" />
                  <Label htmlFor="join" className="font-medium cursor-pointer flex-1">Join an existing team</Label>
                </div>
              </RadioGroup>

              <div className="pt-2 pl-2 border-l-2 border-primary/30 ml-3">
                {teamChoice === 'new' ? (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    <Label htmlFor="teamName" className="text-sm text-gray-300">New Team Name</Label>
                    <Input
                      id="teamName"
                      name="teamName"
                      placeholder="e.g. Chennai Super Kings"
                      className="bg-background/50 border-gray-700/50 text-white"
                      disabled={teamChoice !== 'new'}
                    />
                    <p className="text-xs text-muted-foreground mt-1">A unique 6-character code will be generated for your friends to join.</p>
                  </div>
                ) : (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    <Label htmlFor="teamCode" className="text-sm text-gray-300">6-Character Team Code</Label>
                    <Input
                      id="teamCode"
                      name="teamCode"
                      placeholder="e.g. AB12CD"
                      className="bg-background/50 border-gray-700/50 uppercase text-white"
                      disabled={teamChoice !== 'join'}
                      maxLength={6}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="text-xs text-muted-foreground text-center bg-muted/20 p-2 rounded">
              <span className="font-semibold text-primary/80">Admin Note:</span> If you register with the pre-configured admin email, team choice is ignored and you are assigned the Admin role.
            </div>

          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <SubmitButton />
            <p className="text-sm text-center text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="text-primary hover:underline font-medium">
                Log in here
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
