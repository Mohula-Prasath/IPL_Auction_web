import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { RoomBrowser } from './_components/room-browser'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch user profile for role and joined rooms
  const { data: profile } = await supabase
    .from('users')
    .select('role, room_teams(session_id)')
    .eq('id', user.id)
    .single() as any

  const userJoinedRoomIds = profile?.room_teams?.map((rt: any) => rt.session_id) || []

  // Fetch all active auction rooms
  const { data: rooms } = await supabase
    .from('auction_sessions')
    .select('*')
    .order('created_at', { ascending: false }) as any

  return (
    <div className="container py-8 px-4 md:px-6 max-w-screen-xl mx-auto space-y-8 animate-in fade-in duration-500">
      <RoomBrowser 
        rooms={rooms || []} 
        isAdmin={profile?.role === 'admin'} 
        userId={user.id}
        userJoinedRoomIds={userJoinedRoomIds}
      />
    </div>
  )
}
