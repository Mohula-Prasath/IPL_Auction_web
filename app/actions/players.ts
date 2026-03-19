'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

/**
 * Updates the auction_order for a batch of players.
 * Used for the admin reordering UI.
 */
export async function updatePlayerOrder(playerOrders: { id: string, auction_order: number }[]) {
  const supabase = await createClient()

  // Verify admin role
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if ((profile as any)?.role !== 'admin') {
    return { error: 'Unauthorized: Admin access required' }
  }

  // Update each player individually to avoid not-null constraint errors with upsert
  const updatePromises = playerOrders.map(p => 
    (supabase.from('ipl_players') as any)
      .update({ auction_order: p.auction_order })
      .eq('id', p.id)
  )

  const results = await Promise.all(updatePromises)
  const firstError = results.find(r => r.error)?.error

  if (firstError) {
    console.error('Error updating player order:', firstError)
    return { error: firstError.message }
  }

  revalidatePath('/admin/reorder')
  revalidatePath('/auction')
  return { success: true }
}
