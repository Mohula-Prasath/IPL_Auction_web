-- Create tables

CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_name TEXT NOT NULL UNIQUE,
    team_code TEXT NOT NULL UNIQUE,
    total_budget INTEGER NOT NULL DEFAULT 10000, -- in Lakhs (10000 = 100 Cr)
    spent_budget INTEGER NOT NULL DEFAULT 0,
    points_total INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY, -- References auth.users
    email TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
    role TEXT NOT NULL DEFAULT 'participant' CHECK (role IN ('admin', 'participant')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ipl_players (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_name TEXT NOT NULL,
    ipl_team TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper')),
    base_price INTEGER NOT NULL DEFAULT 200, -- in Lakhs
    recommended_bid INTEGER NOT NULL DEFAULT 200,
    image_url TEXT,
    is_sold BOOLEAN NOT NULL DEFAULT FALSE,
    sold_to_team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
    sold_price INTEGER,
    auction_order INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE auction_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'paused', 'completed')),
    current_player_id UUID REFERENCES ipl_players(id) ON DELETE SET NULL,
    current_highest_bid INTEGER,
    current_highest_team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
    bid_timer_end TIMESTAMPTZ,
    timer_duration INTEGER NOT NULL DEFAULT 15,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE bids (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auction_session_id UUID NOT NULL REFERENCES auction_sessions(id) ON DELETE CASCADE,
    player_id UUID NOT NULL REFERENCES ipl_players(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    bid_amount INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE match_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_name TEXT NOT NULL,
    match_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE player_match_performance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_score_id UUID NOT NULL REFERENCES match_scores(id) ON DELETE CASCADE,
    player_id UUID NOT NULL REFERENCES ipl_players(id) ON DELETE CASCADE,
    runs_scored INTEGER NOT NULL DEFAULT 0,
    wickets_taken INTEGER NOT NULL DEFAULT 0,
    maidens INTEGER NOT NULL DEFAULT 0,
    is_hatrick BOOLEAN NOT NULL DEFAULT FALSE,
    is_century BOOLEAN NOT NULL DEFAULT FALSE,
    is_duck BOOLEAN NOT NULL DEFAULT FALSE,
    runs_given INTEGER NOT NULL DEFAULT 0,
    points_earned INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(match_score_id, player_id)
);
