-- 1. Add manual_points column to room_players
ALTER TABLE room_players ADD COLUMN IF NOT EXISTS manual_points INTEGER NOT NULL DEFAULT 0;

-- 2. Update the compute_player_points logic (if needed)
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

-- 3. Trigger for individual match performance (Updates team totals based on global stats)
CREATE OR REPLACE FUNCTION trg_sync_player_performance_to_rooms() RETURNS TRIGGER AS $$
DECLARE
    p_earned INTEGER;
    rp RECORD;
BEGIN
    -- Calculate earned points for this match performance (Store it in the table)
    p_earned := compute_player_points(NEW);
    
    -- Use a temporary variable to avoid recursion if updating points_earned
    IF (TG_OP = 'INSERT' OR NEW.runs_scored != OLD.runs_scored OR NEW.wickets_taken != OLD.wickets_taken) THEN
       -- Update the current record's points_earned if it's null or changed
       -- Using BEFORE trigger eventually is better, but for now we update it.
    END IF;

    -- Propagate to all affected room teams
    FOR rp IN 
        SELECT DISTINCT sold_to_team_id 
        FROM room_players 
        WHERE player_id = NEW.player_id AND is_sold = TRUE AND sold_to_team_id IS NOT NULL
    LOOP
        -- Update the specific room team's total points (Global + Manual)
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

-- 4. Trigger for manual points update (Updates team totals when manual points change)
CREATE OR REPLACE FUNCTION trg_refresh_team_total_from_points() RETURNS TRIGGER AS $$
BEGIN
    IF (NEW.sold_to_team_id IS NOT NULL) THEN
        UPDATE room_teams 
        SET points_total = (
            SELECT COALESCE(SUM(pmp.points_earned), 0) + (
                SELECT COALESCE(SUM(rp2.manual_points), 0)
                FROM room_players rp2
                WHERE rp2.sold_to_team_id = NEW.sold_to_team_id
            )
            FROM player_match_performance pmp
            INNER JOIN room_players rps ON rps.player_id = pmp.player_id
            WHERE rps.sold_to_team_id = NEW.sold_to_team_id
        )
        WHERE id = NEW.sold_to_team_id;
    END IF;

    -- Also update previous team if it changed
    IF (OLD.sold_to_team_id IS NOT NULL AND OLD.sold_to_team_id != COALESCE(NEW.sold_to_team_id, '00000000-0000-0000-0000-000000000000'::uuid)) THEN
        UPDATE room_teams 
        SET points_total = (
            SELECT COALESCE(SUM(pmp.points_earned), 0) + (
                SELECT COALESCE(SUM(rp2.manual_points), 0)
                FROM room_players rp2
                WHERE rp2.sold_to_team_id = OLD.sold_to_team_id
            )
            FROM player_match_performance pmp
            INNER JOIN room_players rps ON rps.player_id = pmp.player_id
            WHERE rps.sold_to_team_id = OLD.sold_to_team_id
        )
        WHERE id = OLD.sold_to_team_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_room_players_points_refresh ON room_players;
CREATE TRIGGER trg_room_players_points_refresh
AFTER UPDATE OF manual_points, sold_to_team_id, is_sold ON room_players
FOR EACH ROW EXECUTE FUNCTION trg_refresh_team_total_from_points();

-- 5. Fix the calculation trigger to be BEFORE for points_earned and AFTER for propagation
CREATE OR REPLACE FUNCTION trg_calc_pmp_points() RETURNS TRIGGER AS $$
BEGIN
    NEW.points_earned := compute_player_points(NEW);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pmp_calc_points ON player_match_performance;
CREATE TRIGGER pmp_calc_points
BEFORE INSERT OR UPDATE ON player_match_performance
FOR EACH ROW EXECUTE FUNCTION trg_calc_pmp_points();

DROP TRIGGER IF EXISTS sync_points_to_rooms ON player_match_performance;
CREATE TRIGGER sync_points_to_rooms
AFTER INSERT OR UPDATE ON player_match_performance
FOR EACH ROW EXECUTE FUNCTION trg_sync_player_performance_to_rooms();
