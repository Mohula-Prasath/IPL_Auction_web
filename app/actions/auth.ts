'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function login(formData: FormData) {
  const supabase = await createClient()

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  console.log('--- Login Attempt ---')
  console.log('Email:', data.email)

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    console.error('Login error:', error.message)
    return { error: error.message }
  }

  console.log('Login successful! Redirecting to /dashboard...')
  
  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()
  const adminClient = createAdminClient()
  
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const displayName = formData.get('displayName') as string
  const teamChoice = formData.get('teamChoice') as 'new' | 'join'
  const teamName = formData.get('teamName') as string
  const teamCode = formData.get('teamCode') as string

  // DIAGNOSTIC LOGGING (Server side only)
  console.log('--- Signup Diagnostic ---')
  console.log('SUPABASE_SERVICE_ROLE_KEY present:', !!process.env.SUPABASE_SERVICE_ROLE_KEY)
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.log('Key starts with:', process.env.SUPABASE_SERVICE_ROLE_KEY.substring(0, 5))
  }
  console.log('-------------------------')

  // Check if email matches admin email
  const isAdmin = email === process.env.NEXT_PUBLIC_ADMIN_EMAIL

  if (!isAdmin && teamChoice === 'join' && !teamCode) {
    return { error: 'Team code is required to join an existing team.' }
  }

  if (!isAdmin && teamChoice === 'new' && !teamName) {
    return { error: 'Team name is required to create a new team.' }
  }

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  })

  // Log exactly what happened for debugging
  console.log('Signup result:', { authData: authData?.user?.id, error: authError?.message })

  if (authError) {
    return { error: authError.message }
  }

  if (!authData.user) {
    return { error: 'Failed to create user account' }
  }

  const role = isAdmin ? 'admin' : 'participant'
  let dbTeamId: string | null = null

  if (!isAdmin) {
    if (teamChoice === 'new') {
      // Import this dynamically to avoid running it on module scope if not needed
      const { generateTeamCode } = await import('@/lib/utils')
      const newTeamCode = generateTeamCode()
      
    const { data: teamData, error: teamError } = await (adminClient as any)
        .from('teams')
        .insert({
          team_name: teamName,
          team_code: newTeamCode,
        })
        .select()
        .single()
        
      if (teamError) {
        return { error: `Failed to create team: ${teamError.message}` }
      }
      dbTeamId = teamData.id
    } else if (teamChoice === 'join') {
      const { data: teamData, error: teamError } = await (adminClient as any)
        .from('teams')
        .select('id')
        .eq('team_code', teamCode.toUpperCase())
        .single()
        
      if (teamError || !teamData) {
        return { error: 'Invalid team code.' }
      }
      dbTeamId = teamData.id
    }
  }

  // Create user profile in 'users' table using admin client to bypass RLS
  const { error: profileError } = await (adminClient as any)
    .from('users')
    .insert({
      id: (authData.user as any).id,
      email: (authData.user as any).email!,
      display_name: displayName,
      team_id: dbTeamId,
      role: role
    })

  if (profileError) {
    console.error('Profile creation error:', profileError)
    return { error: `Failed to create profile: ${profileError.message}` }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function logout() {
  console.log('--- Logout Action Started ---')
  const supabase = await createClient()
  
  // 1. Sign out from Supabase (manages server-side session)
  const { error } = await supabase.auth.signOut()
  if (error) {
    console.error('Logout signOut error:', error.message)
  }

  // 2. Force-clear cookies at the root path for reliability
  const { cookies } = await import('next/headers')
  const cookieStore = await cookies()
  
  // List of possible Supabase cookie name patterns
  const allCookies = cookieStore.getAll()
  console.log('Current cookies before clearing:', allCookies.map(c => c.name))
  
  for (const cookie of allCookies) {
    if (cookie.name.startsWith('sb-') || cookie.name.includes('auth-token')) {
      console.log(`Force deleting cookie: ${cookie.name}`)
      cookieStore.set(cookie.name, '', { 
        path: '/', 
        maxAge: 0,
        expires: new Date(0),
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
      })
    }
  }

  console.log('SignOut complete, revalidating and redirecting...')
  
  revalidatePath('/', 'layout')
  redirect('/login')
}
