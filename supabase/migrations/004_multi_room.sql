-- Enable multi-room support

-- 1. Enhance auction_sessions with room metadata
ALTER TABLE auction_sessions ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE auction_sessions ADD COLUMN IF NOT EXISTS password TEXT;
ALTER TABLE auction_sessions ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id);

-- 2. Create room_players table for isolated player status per room
CREATE TABLE IF NOT EXISTS room_players (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES auction_sessions(id) ON DELETE CASCADE,
    player_id UUID NOT NULL REFERENCES ipl_players(id) ON DELETE CASCADE,
    player_name TEXT NOT NULL,
    ipl_team TEXT NOT NULL,
    role TEXT NOT NULL,
    base_price INTEGER NOT NULL,
    image_url TEXT,
    is_sold BOOLEAN NOT NULL DEFAULT FALSE,
    sold_to_team_id UUID, -- Will point to room_teams.id
    sold_price INTEGER,
    auction_order INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Create room_teams table for isolated teams per room
CREATE TABLE IF NOT EXISTS room_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES auction_sessions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    team_name TEXT NOT NULL,
    total_budget INTEGER NOT NULL DEFAULT 10000, -- 100 Cr
    spent_budget INTEGER NOT NULL DEFAULT 0,
    points_total INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(session_id, user_id)
);

-- 4. Add FK from room_players to room_teams
ALTER TABLE room_players ADD CONSTRAINT fk_room_players_sold_to_team FOREIGN KEY (sold_to_team_id) REFERENCES room_teams(id) ON DELETE SET NULL;

-- 5. Update bids table to be room-aware (it already has auction_session_id, but we need it to point to room_teams)
ALTER TABLE bids ADD COLUMN IF NOT EXISTS room_team_id UUID REFERENCES room_teams(id) ON DELETE CASCADE;

-- 6. Enable Realtime for new tables
ALTER PUBLICATION supabase_realtime ADD TABLE room_players;
ALTER PUBLICATION supabase_realtime ADD TABLE room_teams;
