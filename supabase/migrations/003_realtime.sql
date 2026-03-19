-- Enable Realtime for key auction tables
-- This adds the tables to the supabase_realtime publication
-- allowing the frontend to listen for 'postgres_changes' events.

-- First check if publication exists, then add tables
-- If it doesn't exist, we create it
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        CREATE PUBLICATION supabase_realtime;
    END IF;
END $$;

-- Add tables to the publication
-- We use individual ALTER statements to avoid errors if some are already present
ALTER PUBLICATION supabase_realtime ADD TABLE auction_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE teams;
ALTER PUBLICATION supabase_realtime ADD TABLE ipl_players;
ALTER PUBLICATION supabase_realtime ADD TABLE bids;
