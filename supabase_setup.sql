-- ======================================================================
-- CROWNCAST PRODUCTION SUPABASE DATABASE SCHEMA MIGRATION & SEED
-- Paste this script directly inside your Supabase SQL Editor and click RUN
-- ======================================================================

-- Cleanup existing tables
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

-- 2. Create Event Info Table
CREATE TABLE pageant_event_info (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    theme VARCHAR(255) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    venue VARCHAR(100) NOT NULL,
    date VARCHAR(100) NOT NULL
);

-- 3. Create Users (Admin & Judges) Table (Using double-quoted camelCase to match TS objects perfectly)
CREATE TABLE pageant_users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    "fullName" VARCHAR(150) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'judge')),
    "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
    password VARCHAR(100) NOT NULL
);

-- 4. Create Contestants Table
CREATE TABLE pageant_contestants (
    id VARCHAR(50) PRIMARY KEY,
    number INTEGER NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    photo TEXT NOT NULL,
    age INTEGER NOT NULL,
    municipality VARCHAR(150) NOT NULL, -- Maps to "Department" in UI
    "isActive" BOOLEAN NOT NULL DEFAULT TRUE
);

-- 5. Create Criteria Table
CREATE TABLE pageant_criteria (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    percentage INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "isPrimary" BOOLEAN NOT NULL DEFAULT FALSE,
    "maxScore" INTEGER DEFAULT 100
);

-- 6. Create Scores Table
CREATE TABLE pageant_scores (
    id VARCHAR(50) PRIMARY KEY,
    "judgeId" VARCHAR(50) NOT NULL REFERENCES pageant_users(id) ON DELETE CASCADE,
    "contestantId" VARCHAR(50) NOT NULL REFERENCES pageant_contestants(id) ON DELETE CASCADE,
    "criteriaId" VARCHAR(50) NOT NULL REFERENCES pageant_criteria(id) ON DELETE CASCADE,
    score NUMERIC NOT NULL,
    UNIQUE("judgeId", "contestantId", "criteriaId")
);

-- 7. Create Comments Table
CREATE TABLE pageant_comments (
    id VARCHAR(50) PRIMARY KEY,
    "judgeId" VARCHAR(50) NOT NULL REFERENCES pageant_users(id) ON DELETE CASCADE,
    "contestantId" VARCHAR(50) NOT NULL REFERENCES pageant_contestants(id) ON DELETE CASCADE,
    comment TEXT NOT NULL,
    UNIQUE("judgeId", "contestantId")
);

-- 8. Create Submissions Table (Locks scores)
CREATE TABLE pageant_submissions (
    id VARCHAR(50) PRIMARY KEY,
    "judgeId" VARCHAR(50) NOT NULL REFERENCES pageant_users(id) ON DELETE CASCADE,
    "contestantId" VARCHAR(50) NOT NULL REFERENCES pageant_contestants(id) ON DELETE CASCADE,
    "isFinal" BOOLEAN NOT NULL DEFAULT TRUE,
    "submittedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE("judgeId", "contestantId")
);

-- 9. Create Audit Logs Table
CREATE TABLE pageant_logs (
    id VARCHAR(50) PRIMARY KEY,
    "userId" VARCHAR(50) NOT NULL,
    "userFullName" VARCHAR(150) NOT NULL,
    action VARCHAR(100) NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    details TEXT NOT NULL
);

-- 10. Create Public/People's Choice Votes Table
CREATE TABLE pageant_votes (
    "contestantId" VARCHAR(50) PRIMARY KEY REFERENCES pageant_contestants(id) ON DELETE CASCADE,
    votes INTEGER NOT NULL DEFAULT 0
);

-- ======================================================================
-- SEED DEFAULT PAGEANT SYSTEM DATA
-- ======================================================================

-- Seed default global settings (Voting starts closed)
INSERT INTO pageant_voting_status (id, status) VALUES ('global', 'closed');

-- Seed event info
INSERT INTO pageant_event_info (id, title, theme, branch, venue, date) 
VALUES ('global', 'Bank Pageant 2026', 'Synergy and Excellence in Financial Service', 'Main HQ Branch', 'Grand Corporate Ballroom', 'December 18, 2026');

-- Seed initial admin user account
INSERT INTO pageant_users (id, username, "fullName", role, "isActive", password) 
VALUES ('admin1', 'admin', 'Pageant Director (Admin)', 'admin', TRUE, 'admin');

-- Seed contestants
INSERT INTO pageant_contestants (id, number, name, photo, age, municipality, "isActive") VALUES
('c1', 1, 'Cassandra Sterling', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400', 22, 'Human Resources', TRUE),
('c2', 2, 'Gabriela Vasquez', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400', 24, 'Marketing & PR', TRUE),
('c3', 3, 'Aaliyah Jenkins', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400', 21, 'Engineering', TRUE),
('c4', 4, 'Seraphina Rose', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400', 23, 'Sales & BD', TRUE),
('c5', 5, 'Isabella Zhang', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400', 20, 'Operations', TRUE),
('c6', 6, 'Natasha Romanov', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400', 25, 'Finance', TRUE),
('c7', 7, 'Elena Gilbert', 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=400', 22, 'Customer Success', TRUE),
('c8', 8, 'Chloe Bourgeois', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=400', 19, 'R & D', TRUE),
('c9', 9, 'Penelope Featherington', 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&q=80&w=400', 21, 'Legal', TRUE),
('c10', 10, 'Diana Prince', 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&q=80&w=400', 24, 'Product Management', TRUE);

-- Seed initial criteria
INSERT INTO pageant_criteria (id, name, percentage, "isActive", "isPrimary", "maxScore") VALUES
('cr1', 'Production Number', 25, TRUE, TRUE, 100),
('cr2', 'Corporate Attire', 25, TRUE, FALSE, 100),
('cr3', 'Talent', 25, TRUE, FALSE, 100),
('cr4', 'Question and Answer', 25, TRUE, FALSE, 100);

-- Seed pageant votes table with zero base counts for contestants
INSERT INTO pageant_votes ("contestantId", votes) VALUES
('c1', 0), ('c2', 0), ('c3', 0), ('c4', 0), ('c5', 0),
('c6', 0), ('c7', 0), ('c8', 0), ('c9', 0), ('c10', 0);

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

-- Anonymous client-side direct access (anon read-only rules)
CREATE POLICY "Allow public read-only of voting status" ON pageant_voting_status FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of event info" ON pageant_event_info FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of contestants" ON pageant_contestants FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of criteria" ON pageant_criteria FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of scores" ON pageant_scores FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of comments" ON pageant_comments FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of submissions" ON pageant_submissions FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of user profiles" ON pageant_users FOR SELECT USING (true);
CREATE POLICY "Allow public read-only of votes" ON pageant_votes FOR SELECT USING (true);

-- Allow public anonymous voters to insert and update vote counts
CREATE POLICY "Allow public upsert of vote records" ON pageant_votes FOR ALL USING (true) WITH CHECK (true);

-- Client write permission bypass (anon authorization role edits)
CREATE POLICY "Allow full operations on settings" ON pageant_voting_status FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on event info" ON pageant_event_info FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on contestants" ON pageant_contestants FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on criteria" ON pageant_criteria FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on scores" ON pageant_scores FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on comments" ON pageant_comments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on submissions" ON pageant_submissions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on users" ON pageant_users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow full operations on logs" ON pageant_logs FOR ALL USING (true) WITH CHECK (true);