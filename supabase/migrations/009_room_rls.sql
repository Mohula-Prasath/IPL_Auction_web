-- Add RLS policies for room_teams and room_players
-- These tables were created after the initial RLS migration, so they had no policies.
-- Without SELECT policies, non-admin users (participants) could not read team/player data
-- on the client side, causing the leaderboard to appear empty.

-- Enable RLS on room_teams (may already be on, this is safe to run again)
ALTER TABLE room_teams ENABLE ROW LEVEL SECURITY;

-- Allow anyone (authenticated) to read all room teams (for leaderboard visibility)
DROP POLICY IF EXISTS "Anyone can view room teams" ON room_teams;
CREATE POLICY "Anyone can view room teams"
  ON room_teams FOR SELECT
  USING (true);

-- Allow admin to manage all room teams
DROP POLICY IF EXISTS "Admin can manage room teams" ON room_teams;
CREATE POLICY "Admin can manage room teams"
  ON room_teams FOR ALL
  USING (get_user_role() = 'admin');

-- Allow users to update their own team's room entry (e.g. for bidding)
DROP POLICY IF EXISTS "Users can update their own room team" ON room_teams;
CREATE POLICY "Users can update their own room team"
  ON room_teams FOR UPDATE
  USING (user_id = auth.uid());

-- Enable RLS on room_players
ALTER TABLE room_players ENABLE ROW LEVEL SECURITY;

-- Allow anyone (authenticated) to read all room players
DROP POLICY IF EXISTS "Anyone can view room players" ON room_players;
CREATE POLICY "Anyone can view room players"
  ON room_players FOR SELECT
  USING (true);

-- Allow admin to manage all room players
DROP POLICY IF EXISTS "Admin can manage room players" ON room_players;
CREATE POLICY "Admin can manage room players"
  ON room_players FOR ALL
  USING (get_user_role() = 'admin');
