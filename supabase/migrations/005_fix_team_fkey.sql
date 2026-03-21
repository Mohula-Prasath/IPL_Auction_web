-- Fix for Foreign Key Violation when placing a bid
-- The current_highest_team_id in auction_sessions was still pointing to teams(id) from the legacy format.
-- Since the multi-room update, it needs to point to room_teams(id).

ALTER TABLE auction_sessions DROP CONSTRAINT IF EXISTS auction_sessions_current_highest_team_id_fkey;
ALTER TABLE auction_sessions ADD CONSTRAINT auction_sessions_current_highest_team_id_fkey FOREIGN KEY (current_highest_team_id) REFERENCES room_teams(id) ON DELETE SET NULL;
