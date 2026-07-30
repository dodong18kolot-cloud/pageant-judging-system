-- Isolated Basketball Event Tables for CrownCast / HoopCast System

CREATE TABLE IF NOT EXISTS public.basketball_event_info (
  id TEXT PRIMARY KEY DEFAULT 'global',
  title TEXT NOT NULL,
  theme TEXT,
  branch TEXT,
  venue TEXT,
  date TEXT,
  format TEXT DEFAULT 'single_elimination'
);

CREATE TABLE IF NOT EXISTS public.basketball_users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  fullName TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'scorekeeper',
  isActive BOOLEAN DEFAULT true,
  password TEXT
);

CREATE TABLE IF NOT EXISTS public.basketball_teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  shortCode TEXT NOT NULL,
  logo TEXT,
  department TEXT,
  color TEXT DEFAULT '#6366f1',
  wins INT DEFAULT 0,
  losses INT DEFAULT 0,
  pointsFor INT DEFAULT 0,
  pointsAgainst INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.basketball_players (
  id TEXT PRIMARY KEY,
  teamId TEXT REFERENCES public.basketball_teams(id) ON DELETE CASCADE,
  jerseyNumber INT NOT NULL,
  name TEXT NOT NULL,
  position TEXT,
  points INT DEFAULT 0,
  rebounds INT DEFAULT 0,
  assists INT DEFAULT 0,
  photo TEXT
);

CREATE TABLE IF NOT EXISTS public.basketball_games (
  id TEXT PRIMARY KEY,
  roundNumber INT NOT NULL,
  matchNumber INT NOT NULL,
  teamAId TEXT REFERENCES public.basketball_teams(id) ON DELETE SET NULL,
  teamBId TEXT REFERENCES public.basketball_teams(id) ON DELETE SET NULL,
  scoreA INT DEFAULT 0,
  scoreB INT DEFAULT 0,
  winnerTeamId TEXT REFERENCES public.basketball_teams(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'upcoming', -- 'upcoming', 'live', 'finished'
  quarter TEXT DEFAULT 'Q1',
  timeRemaining TEXT DEFAULT '10:00',
  venue TEXT,
  scheduledAt TEXT,
  nextGameId TEXT,
  nextGameSlot TEXT -- 'A' or 'B'
);

-- Enable RLS for Basketball Tables
ALTER TABLE public.basketball_event_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.basketball_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.basketball_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.basketball_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.basketball_games ENABLE ROW LEVEL SECURITY;

-- Public READ access for public views
CREATE POLICY "Public Read Event Info" ON public.basketball_event_info FOR SELECT USING (true);
CREATE POLICY "Public Read Basketball Teams" ON public.basketball_teams FOR SELECT USING (true);
CREATE POLICY "Public Read Basketball Players" ON public.basketball_players FOR SELECT USING (true);
CREATE POLICY "Public Read Basketball Games" ON public.basketball_games FOR SELECT USING (true);
CREATE POLICY "Public Read Basketball Users" ON public.basketball_users FOR SELECT USING (true);

-- Admin / Scorekeeper ALL access for writes
CREATE POLICY "Admin All Access Event Info" ON public.basketball_event_info FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin All Access Basketball Teams" ON public.basketball_teams FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin All Access Basketball Players" ON public.basketball_players FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin All Access Basketball Games" ON public.basketball_games FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Admin All Access Basketball Users" ON public.basketball_users FOR ALL USING (true) WITH CHECK (true);

-- Realtime Publication for Basketball
ALTER PUBLICATION supabase_realtime ADD TABLE public.basketball_teams;
ALTER PUBLICATION supabase_realtime ADD TABLE public.basketball_players;
ALTER PUBLICATION supabase_realtime ADD TABLE public.basketball_games;
ALTER PUBLICATION supabase_realtime ADD TABLE public.basketball_event_info;