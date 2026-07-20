-- ======================================================================
-- CROWNCAST SUPABASE DATABASE SCHEMA MIGRATION
-- Paste this script directly inside your Supabase SQL Editor
-- ======================================================================

-- Drop existing tables if they already exist (for clean installation)
DROP TABLE IF EXISTS pageant_votes CASCADE;
DROP TABLE IF EXISTS pageant_logs CASCADE;
DROP TABLE IF EXISTS pageant_submissions CASCADE;
DROP TABLE IF EXISTS pageant_comments CASCADE;
DROP TABLE IF EXISTS pageant_scores CASCADE;
DROP TABLE IF EXISTS pageant_criteria CASCADE;
DROP TABLE IF EXISTS pageant_contestants CASCADE;
DROP TABLE IF EXISTS pageant_users CASCADE;
DROP TABLE IF EXISTS pageant_event_info CASCADE;
DROP TABLE IF EXISTS pageant_voting_status CASCADE;

-- 1. Create Pageant Settings / Voting Status Table
CREATE TABLE pageant_voting_status (
    id VARCHAR(50) PRIMARY KEY,
    status VARCHAR(20) NOT NULL DEFAULT 'closed'
);

-- Initialize default state
INSERT INTO pageant_voting_status (id, status) VALUES ('global', 'closed') ON CONFLICT (id) DO NOTHING;

-- 2. Create Event Info Table
CREATE TABLE pageant_event_info (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    theme VARCHAR(255) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    venue VARCHAR(100) NOT NULL,
    date VARCHAR(100) NOT NULL
);

-- 3. Create Users (Admin & Judges) Table
CREATE TABLE pageant_users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    fullName VARCHAR(150) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'judge')),
    isActive BOOLEAN NOT NULL DEFAULT TRUE,
    password VARCHAR(100) NOT NULL
);

-- 4. Create Contestants Table
CREATE TABLE pageant_contestants (
    id VARCHAR(50) PRIMARY KEY,
    number INTEGER NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    photo TEXT NOT NULL,
    age INTEGER NOT NULL,
    municipality VARCHAR(150) NOT NULL, -- Map to Department in UI
    isActive BOOLEAN NOT NULL DEFAULT TRUE
);

-- 5. Create Criteria Table
CREATE TABLE pageant_criteria (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    percentage INTEGER NOT NULL,
    isActive BOOLEAN NOT NULL DEFAULT TRUE,
    isPrimary BOOLEAN NOT NULL DEFAULT FALSE,
    maxScore INTEGER DEFAULT 100
);

-- 6. Create Scores Table
CREATE TABLE pageant_scores (
    id VARCHAR(50) PRIMARY KEY,
    judgeId VARCHAR(50) NOT NULL REFERENCES pageant_users(id) ON DELETE CASCADE,
    contestantId VARCHAR(50) NOT NULL REFERENCES pageant_contestants(id) ON DELETE CASCADE,
    criteriaId VARCHAR(50) NOT NULL REFERENCES pageant_criteria(id) ON DELETE CASCADE,
    score NUMERIC NOT NULL,
    UNIQUE(judgeId, contestantId, criteriaId)
);

-- 7. Create Comments Table
CREATE TABLE pageant_comments (
    id VARCHAR(50) PRIMARY KEY,
    judgeId VARCHAR(50) NOT NULL REFERENCES pageant_users(id) ON DELETE CASCADE,
    contestantId VARCHAR(50) NOT NULL REFERENCES pageant_contestants(id) ON DELETE CASCADE,
    comment TEXT NOT NULL,
    UNIQUE(judgeId, contestantId)
);

-- 8. Create Submissions Table (Locks scores)
CREATE TABLE pageant_submissions (
    id VARCHAR(50) PRIMARY KEY,
    judgeId VARCHAR(50) NOT NULL REFERENCES pageant_users(id) ON DELETE CASCADE,
    contestantId VARCHAR(50) NOT NULL REFERENCES pageant_contestants(id) ON DELETE CASCADE,
    isFinal BOOLEAN NOT NULL DEFAULT TRUE,
    submittedAt TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(judgeId, contestantId)
);

-- 9. Create Audit Logs Table
CREATE TABLE pageant_logs (
    id VARCHAR(50) PRIMARY KEY,
    userId VARCHAR(50) NOT NULL,
    userFullName VARCHAR(150) NOT NULL,
    action VARCHAR(100) NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    details TEXT NOT NULL
);

-- 10. Create Public/People's Choice Votes Table
CREATE TABLE pageant_votes (
    contestantId VARCHAR(50) PRIMARY KEY REFERENCES pageant_contestants(id) ON DELETE CASCADE,
    votes INTEGER NOT NULL DEFAULT 0
);

-- ======================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ======================================================================

-- Enable RLS for all tables
ALTER TABLE pageant_voting_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE pageant_event_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE pageant_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE pageant_contestants ENABLE ROW LEVEL SECURITY;
ALTER TABLE pageant_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE pageant_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE pageant_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE pageant_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE pageant_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE pageant_votes ENABLE ROW LEVEL SECURITY;

-- Anonymous/Public access policies (Voters read access)
CREATE POLICY "Allow public read-only of voting status" ON pageant_voting_status FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of event info" ON pageant_event_info FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of contestants" ON pageant_contestants FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of criteria" ON pageant_criteria FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of scores" ON pageant_scores FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of comments" ON pageant_comments FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of submissions" ON pageant_submissions FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of user profiles" ON pageant_users FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of votes" ON pageant_votes FOR SELECT USING (true);

-- Allow public to increment/upsert votes inside pageant_votes
CREATE POLICY "Allow public upsert of vote records" ON pageant_votes FOR ALL USING (true) WITH CHECK (true);

-- Allow full permissions for all tables (for app client sync requests)
-- Note: Under client-to-Supabase direct API models using Anon key, all actions operate via these policies.
CREATE POLICY "Allow full operations on settings" ON pageant_voting_status FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on event info" ON pageant_event_info FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on contestants" ON pageant_contestants FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on criteria" ON pageant_criteria FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on scores" ON pageant_scores FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on comments" ON pageant_comments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on submissions" ON pageant_submissions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on users" ON pageant_users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on logs" ON pageant_logs FOR ALL USING (true) WITH CHECK (true);