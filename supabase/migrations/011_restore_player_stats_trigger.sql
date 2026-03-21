-- Restore the player stats update logic that was accidentally overwritten by 010_fix_points_trigger.sql

CREATE OR REPLACE FUNCTION trg_sync_player_performance_to_rooms() RETURNS TRIGGER AS $$
DECLARE
    p_earned INTEGER;
    rp RECORD;
BEGIN
    p_earned := compute_player_points(NEW);

    -- 1. Restore the missing logic: Update the individual stats (runs, wickets, total_points) on room_players
    UPDATE room_players
    SET runs = (SELECT COALESCE(SUM(runs_scored), 0) FROM player_match_performance WHERE player_id = NEW.player_id),
        wickets = (SELECT COALESCE(SUM(wickets_taken), 0) FROM player_match_performance WHERE player_id = NEW.player_id),
        total_points = (SELECT COALESCE(SUM(points_earned), 0) FROM player_match_performance WHERE player_id = NEW.player_id) + manual_points
    WHERE player_id = NEW.player_id;

    -- 2. Propagate the sum to ALL rooms where this player is sold
    FOR rp IN 
        SELECT DISTINCT sold_to_team_id 
        FROM room_players 
        WHERE player_id = NEW.player_id AND is_sold = TRUE AND sold_to_team_id IS NOT NULL
    LOOP
        UPDATE room_teams 
        SET points_total = (
            SELECT COALESCE(SUM(pmp.points_earned), 0)
            FROM player_match_performance pmp
            INNER JOIN room_players rps ON rps.player_id = pmp.player_id
            WHERE rps.sold_to_team_id = rp.sold_to_team_id
        ) + (
            SELECT COALESCE(SUM(rp2.manual_points), 0)
            FROM room_players rp2
            WHERE rp2.sold_to_team_id = rp.sold_to_team_id
        )
        WHERE id = rp.sold_to_team_id;
    END LOOP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Backfill total_points for all room_players to fix the 0 points currently showing
UPDATE room_players rp
SET runs = COALESCE((SELECT SUM(runs_scored) FROM player_match_performance pmp WHERE pmp.player_id = rp.player_id), 0),
    wickets = COALESCE((SELECT SUM(wickets_taken) FROM player_match_performance pmp WHERE pmp.player_id = rp.player_id), 0),
    total_points = COALESCE((SELECT SUM(points_earned) FROM player_match_performance pmp WHERE pmp.player_id = rp.player_id), 0) + COALESCE(rp.manual_points, 0);
