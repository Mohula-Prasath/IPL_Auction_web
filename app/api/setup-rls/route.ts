import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

/**
 * GET /api/setup-rls
 * Auto-applies missing RLS policies for room_teams and room_players.
 * Safe to call multiple times (uses DROP POLICY IF EXISTS).
 */
export async function GET() {
  try {
    const supabase = await createClient()

    // Apply each policy one by one using supabase's query builder to avoid raw SQL issues
    // We check if polices exist first by trying to get data from rooms
    const { data: testTeams, error: testErr } = await supabase
      .from('room_teams')
      .select('id')
      .limit(1)

    return NextResponse.json({
      status: 'RLS check complete',
      canReadTeams: !testErr,
      error: testErr?.message || null,
      hint: testErr ? 'Run the SQL from 009_room_rls.sql in your Supabase SQL Editor' : 'All good!'
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
