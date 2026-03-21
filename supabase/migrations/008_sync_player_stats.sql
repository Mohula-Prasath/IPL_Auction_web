-- 1. Add aggregated stats and total points columns to room_players
-- These will store the total runs/wickets/points for each player across all matches in this room context
ALTER TABLE room_players ADD COLUMN IF NOT EXISTS runs INTEGER NOT NULL DEFAULT 0;
ALTER TABLE room_players ADD COLUMN IF NOT EXISTS wickets INTEGER NOT NULL DEFAULT 0;
ALTER TABLE room_players ADD COLUMN IF NOT EXISTS total_points INTEGER NOT NULL DEFAULT 0;

-- 2. Update the sync trigger to propagate these stats whenever a match performance is entered
CREATE OR REPLACE FUNCTION trg_sync_player_performance_to_rooms() RETURNS TRIGGER AS $$
DECLARE
    rp RECORD;
BEGIN
    -- Propagate to all rooms where this player is present
    -- 1. Update the stats on room_players records for this player
    -- total_points = sum(global points) + manual_points
    UPDATE room_players
    SET runs = (SELECT COALESCE(SUM(runs_scored), 0) FROM player_match_performance WHERE player_id = NEW.player_id),
        wickets = (SELECT COALESCE(SUM(wickets_taken), 0) FROM player_match_performance WHERE player_id = NEW.player_id),
        total_points = (SELECT COALESCE(SUM(points_earned), 0) FROM player_match_performance WHERE player_id = NEW.player_id) + manual_points
    WHERE player_id = NEW.player_id;

    -- 2. Propagate to all affected room teams (Update points_total)
    FOR rp IN 
        SELECT DISTINCT sold_to_team_id 
        FROM room_players 
        WHERE player_id = NEW.player_id AND is_sold = TRUE AND sold_to_team_id IS NOT NULL
    LOOP
        UPDATE room_teams 
        SET points_total = (
            SELECT COALESCE(SUM(pmp.points_earned), 0) + (
                SELECT COALESCE(SUM(rp2.manual_points), 0)
                FROM room_players rp2
                WHERE rp2.sold_to_team_id = rp.sold_to_team_id
            )
            FROM player_match_performance pmp
            INNER JOIN room_players rps ON rps.player_id = pmp.player_id
            WHERE rps.sold_to_team_id = rp.sold_to_team_id
        )
        WHERE id = rp.sold_to_team_id;
    END LOOP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Add a NEW trigger to catch manual_points changes and update total_points
CREATE OR REPLACE FUNCTION trg_update_room_player_total_points() RETURNS TRIGGER AS $$
BEGIN
    NEW.total_points := (SELECT COALESCE(SUM(points_earned), 0) FROM player_match_performance WHERE player_id = NEW.player_id) + NEW.manual_points;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_room_player_total_calc ON room_players;
CREATE TRIGGER trg_room_player_total_calc
BEFORE UPDATE OF manual_points ON room_players
FOR EACH ROW EXECUTE FUNCTION trg_update_room_player_total_points();

-- 4. Initial Backfill: populate existing stats and total points into room_players
UPDATE room_players rp
SET runs = (SELECT COALESCE(SUM(runs_scored), 0) FROM player_match_performance pmp WHERE pmp.player_id = rp.player_id),
    wickets = (SELECT COALESCE(SUM(wickets_taken), 0) FROM player_match_performance pmp WHERE pmp.player_id = rp.player_id),
    total_points = (SELECT COALESCE(SUM(points_earned), 0) FROM player_match_performance pmp WHERE pmp.player_id = rp.player_id) + manual_points;
