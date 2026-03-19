-- Enable Row Level Security
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE ipl_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE auction_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_match_performance ENABLE ROW LEVEL SECURITY;

-- Utility to get current user role
CREATE OR REPLACE FUNCTION get_user_role() RETURNS text AS $$
  SELECT role FROM public.users WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER;

-- Teams RLS
CREATE POLICY "Anyone can view teams" ON teams FOR SELECT USING (true);
CREATE POLICY "Admin can insert teams" ON teams FOR INSERT WITH CHECK (get_user_role() = 'admin');
CREATE POLICY "Admin can update all teams" ON teams FOR UPDATE USING (get_user_role() = 'admin');
CREATE POLICY "Users can update their own team" ON teams FOR UPDATE USING (id IN (SELECT team_id FROM users WHERE id = auth.uid()));

-- Users RLS
CREATE POLICY "Anyone can view users" ON users FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admin can update all users" ON users FOR UPDATE USING (get_user_role() = 'admin');

-- IPL Players RLS
CREATE POLICY "Anyone can view players" ON ipl_players FOR SELECT USING (true);
CREATE POLICY "Admin can manage players" ON ipl_players FOR ALL USING (get_user_role() = 'admin');

-- Auction Sessions RLS
CREATE POLICY "Anyone can view auction sessions" ON auction_sessions FOR SELECT USING (true);
CREATE POLICY "Admin can manage auction sessions" ON auction_sessions FOR ALL USING (get_user_role() = 'admin');

-- Bids RLS
CREATE POLICY "Anyone can view bids" ON bids FOR SELECT USING (true);
CREATE POLICY "Admin can manage bids" ON bids FOR ALL USING (get_user_role() = 'admin');

-- Match Scores RLS
CREATE POLICY "Anyone can view match scores" ON match_scores FOR SELECT USING (true);
CREATE POLICY "Admin can manage match scores" ON match_scores FOR ALL USING (get_user_role() = 'admin');

-- Player Match Performance RLS
CREATE POLICY "Anyone can view player match performance" ON player_match_performance FOR SELECT USING (true);
CREATE POLICY "Admin can manage player match performance" ON player_match_performance FOR ALL USING (get_user_role() = 'admin');
