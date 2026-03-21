-- Fix the trigger calculating team total points to handle cases where 
-- players have manual points but NO global matches (INNER JOIN returned 0 rows)

CREATE OR REPLACE FUNCTION trg_refresh_team_total_from_points() RETURNS TRIGGER AS $$
BEGIN
    IF (NEW.sold_to_team_id IS NOT NULL) THEN
        UPDATE room_teams 
        SET points_total = (
            SELECT COALESCE(SUM(pmp.points_earned), 0)
            FROM player_match_performance pmp
            INNER JOIN room_players rps ON rps.player_id = pmp.player_id
            WHERE rps.sold_to_team_id = NEW.sold_to_team_id
        ) + (
            SELECT COALESCE(SUM(rp2.manual_points), 0)
            FROM room_players rp2
            WHERE rp2.sold_to_team_id = NEW.sold_to_team_id
        )
        WHERE id = NEW.sold_to_team_id;
    END IF;

    -- Also update previous team if it changed
    IF (OLD.sold_to_team_id IS NOT NULL AND OLD.sold_to_team_id != COALESCE(NEW.sold_to_team_id, '00000000-0000-0000-0000-000000000000'::uuid)) THEN
        UPDATE room_teams 
        SET points_total = (
            SELECT COALESCE(SUM(pmp.points_earned), 0)
            FROM player_match_performance pmp
            INNER JOIN room_players rps ON rps.player_id = pmp.player_id
            WHERE rps.sold_to_team_id = OLD.sold_to_team_id
        ) + (
            SELECT COALESCE(SUM(rp2.manual_points), 0)
            FROM room_players rp2
            WHERE rp2.sold_to_team_id = OLD.sold_to_team_id
        )
        WHERE id = OLD.sold_to_team_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION trg_sync_player_performance_to_rooms() RETURNS TRIGGER AS $$
DECLARE
    p_earned INTEGER;
    rp RECORD;
BEGIN
    p_earned := compute_player_points(NEW);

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
