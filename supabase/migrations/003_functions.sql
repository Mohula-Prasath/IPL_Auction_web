-- Auto-compute points trigger function
CREATE OR REPLACE FUNCTION compute_points_fn()
RETURNS TRIGGER AS $$
BEGIN
    NEW.points_earned := 
        (NEW.runs_scored * 1) + 
        (NEW.wickets_taken * 20) + 
        (NEW.maidens * 20) + 
        (CASE WHEN NEW.is_hatrick THEN 20 ELSE 0 END) + 
        (CASE WHEN NEW.is_century THEN 20 ELSE 0 END) + 
        (CASE WHEN NEW.is_duck THEN -20 ELSE 0 END) + 
        (CASE WHEN NEW.runs_given >= 50 THEN -20 ELSE 0 END);
        
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_compute_points ON player_match_performance;

CREATE TRIGGER trg_compute_points
BEFORE INSERT OR UPDATE ON player_match_performance
FOR EACH ROW
EXECUTE FUNCTION compute_points_fn();

-- Trigger to update team total points
CREATE OR REPLACE FUNCTION update_team_total_points_fn()
RETURNS TRIGGER AS $$
BEGIN
    -- This handles INSERT/UPDATE
    IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') THEN
        UPDATE teams 
        SET points_total = (
            SELECT COALESCE(SUM(pmp.points_earned), 0)
            FROM player_match_performance pmp
            JOIN ipl_players ip ON pmp.player_id = ip.id
            WHERE ip.sold_to_team_id = (SELECT sold_to_team_id FROM ipl_players WHERE id = NEW.player_id)
        )
        WHERE id = (SELECT sold_to_team_id FROM ipl_players WHERE id = NEW.player_id);
    END IF;
    
    -- This handles DELETE
    IF (TG_OP = 'DELETE') THEN
        UPDATE teams 
        SET points_total = (
            SELECT COALESCE(SUM(pmp.points_earned), 0)
            FROM player_match_performance pmp
            JOIN ipl_players ip ON pmp.player_id = ip.id
            WHERE ip.sold_to_team_id = (SELECT sold_to_team_id FROM ipl_players WHERE id = OLD.player_id)
        )
        WHERE id = (SELECT sold_to_team_id FROM ipl_players WHERE id = OLD.player_id);
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_team_total_points ON player_match_performance;

CREATE TRIGGER trg_update_team_total_points
AFTER INSERT OR UPDATE OR DELETE ON player_match_performance
FOR EACH ROW
EXECUTE FUNCTION update_team_total_points_fn();
