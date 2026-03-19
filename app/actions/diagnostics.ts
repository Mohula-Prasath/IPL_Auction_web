import { createClient } from '@/lib/supabase/server'

export async function forceMigrate() {
  const supabase = await createClient()
  
  // 1. Check for columns
  const { error: nameErr } = await supabase.from('auction_sessions').select('name').limit(1)
  
  if (nameErr && nameErr.message.includes('column "name" does not exist')) {
    // Attempt to add it via a raw RPC if one exists, 
    // or just inform the user we need to run the migration.
    // In many local setups, we might have an 'exec_sql' RPC for dev.
    const { error: migrationError } = await supabase.rpc('exec_sql', { 
      sql_query: `
        ALTER TABLE auction_sessions ADD COLUMN IF NOT EXISTS name TEXT;
        ALTER TABLE auction_sessions ADD COLUMN IF NOT EXISTS password TEXT;
        ALTER TABLE auction_sessions ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id);
      `
    } as any)
    
    return {
      status: 'attempted_fix',
      migrationError: migrationError?.message
    }
  }
  
  return {
    status: 'ok',
    hasName: !nameErr
  }
}
