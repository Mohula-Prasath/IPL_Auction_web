-- Points propagation for multi-room system

-- 1. Helper function to calculate points (based on ScoreEntryTab logic)
CREATE OR REPLACE FUNCTION compute_player_points(perf RECORD) RETURNS INTEGER AS $$
BEGIN
  RETURN (perf.runs_scored * 1) + 
         (perf.wickets_taken * 20) + 
         (perf.maidens * 20) + 
         (CASE WHEN perf.is_hatrick THEN 20 ELSE 0 END) + 
         (CASE WHEN perf.is_century THEN 20 ELSE 0 END) + 
         (CASE WHEN perf.is_duck THEN -20 ELSE 0 END) + 
         (CASE WHEN perf.runs_given >= 50 THEN -20 ELSE 0 END);
END;
$$ LANGUAGE plpgsql;

-- 2. Trigger function to update room_teams
CREATE OR REPLACE FUNCTION trg_sync_player_performance_to_rooms() RETURNS TRIGGER AS $$
DECLARE
    p_earned INTEGER;
    rp RECORD;
BEGIN
    -- Calculate earned points for this match performance
    p_earned := compute_player_points(NEW);
    UPDATE player_match_performance SET points_earned = p_earned WHERE id = NEW.id;

    -- Propagate to all rooms where this player is sold
    FOR rp IN 
        SELECT sold_to_team_id 
        FROM room_players 
        WHERE player_id = NEW.player_id AND is_sold = TRUE AND sold_to_team_id IS NOT NULL
    LOOP
        -- Update the specific room team's total points
        UPDATE room_teams 
        SET points_total = (
            SELECT COALESCE(SUM(points_earned), 0)
            FROM player_match_performance pmp
            JOIN room_players rps ON rps.player_id = pmp.player_id
            WHERE rps.sold_to_team_id = rp.sold_to_team_id
        )
        WHERE id = rp.sold_to_team_id;
    END LOOP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Attach trigger
DROP TRIGGER IF EXISTS sync_points_to_rooms ON player_match_performance;
CREATE TRIGGER sync_points_to_rooms
AFTER INSERT OR UPDATE ON player_match_performance
FOR EACH ROW EXECUTE FUNCTION trg_sync_player_performance_to_rooms();
