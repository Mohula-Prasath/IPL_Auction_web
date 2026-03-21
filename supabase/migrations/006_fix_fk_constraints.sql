-- Fix FK constraints broken by multi-room migration
-- current_highest_team_id was pointing to the old `teams` table
-- but now stores room_teams.id — drop old FK and add correct one.

-- 1. Drop the old FK on current_highest_team_id (references teams)
ALTER TABLE auction_sessions
  DROP CONSTRAINT IF EXISTS auction_sessions_current_highest_team_id_fkey;

-- 2. Add correct FK pointing to room_teams
ALTER TABLE auction_sessions
  ADD CONSTRAINT fk_auction_sessions_room_team
  FOREIGN KEY (current_highest_team_id) REFERENCES room_teams(id) ON DELETE SET NULL;
