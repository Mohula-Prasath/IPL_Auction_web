import React from 'react';
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { logout } from '@/app/actions/auth'

export async function Navbar() {
  const supabase = await createClient()
  let user = null;
  try {
    const { data } = await supabase.auth.getUser()
    user = data?.user
  } catch (e) {
    console.error("Auth helper error during build/render:", e)
  }

  let profile: any = null
  if (user) {
    const { data } = await supabase
      .from('users')
      .select('role, display_name')
      .eq('id', user.id)
      .single()
    profile = data
  }

  return (
    <nav className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between mx-auto px-4 md:px-8">
        <Link href="/" className="flex items-center space-x-2">
          <span className="font-bold text-xl text-primary font-[var(--font-outfit)] uppercase tracking-wider">
            IPL Fantasy <span className="text-foreground">Auction</span>
          </span>
        </Link>

        {user ? (
          <div className="flex items-center gap-4 md:gap-6">
            <div className="hidden md:flex items-center gap-6 text-sm font-medium">
              <Link href="/dashboard" className="transition-colors hover:text-primary">Dashboard</Link>
              <Link href="/players" className="transition-colors hover:text-primary">Players Stats</Link>
              {profile?.role === 'admin' && (
                <Link href="/admin" className="text-primary hover:text-primary/80 transition-colors">Admin Panel</Link>
              )}
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden sm:inline-block">
                Hi, <span className="text-foreground font-medium">{profile?.display_name || user.email}</span>
                {profile?.role === 'admin' && <span className="ml-2 text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">Admin</span>}
              </span>
              <form action={logout}>
                <Button type="submit" variant="outline" size="sm">Log out</Button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Register</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}
