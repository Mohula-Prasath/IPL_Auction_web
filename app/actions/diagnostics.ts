'use server'

import { createClient } from '@/lib/supabase/server'

export async function forceMigrate() {
  const supabase = await createClient()
  
  // 1. Check for columns
  const { error: nameErr } = await supabase.from('auction_sessions').select('name').limit(1)
  
  const { data: cols, error: colError } = await supabase.rpc('exec_sql', {
    sql_query: "SELECT column_name FROM information_schema.columns WHERE table_name = 'room_players';"
  } as any)
  
  const { data: triggers, error: queryError } = await supabase.rpc('exec_sql', {
    sql_query: "SELECT trigger_name, event_manipulation, event_object_table FROM information_schema.triggers WHERE trigger_name = 'sync_points_to_rooms';"
  } as any)
  
  return {
    status: 'ok',
    hasName: !nameErr,
    columns: cols,
    hasPointTrigger: triggers && (triggers as any[]).length > 0,
    queryError: queryError?.message || colError?.message
  }
}
