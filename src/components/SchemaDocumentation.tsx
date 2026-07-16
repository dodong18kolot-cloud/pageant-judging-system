import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Database, FileCode, Server } from 'lucide-react';

export const SchemaDocumentation = () => {
  return (
    <Card className="shadow-lg border-2 border-primary/20">
      <CardHeader className="bg-primary/5 text-primary">
        <div className="flex items-center gap-2">
          <Database className="h-6 w-6" />
          <div>
            <CardTitle className="text-xl">Developer Schema & API Specifications</CardTitle>
            <CardDescription className="text-primary/70">
              Interactive reference for the proposed backend architecture (MySQL & Express)
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <Tabs defaultValue="schema" className="w-full">
          <TabsList className="grid grid-cols-2 max-w-md mb-4">
            <TabsTrigger value="schema" className="flex items-center gap-1">
              <Database className="h-4 w-4" /> SQL Schema
            </TabsTrigger>
            <TabsTrigger value="api" className="flex items-center gap-1">
              <Server className="h-4 w-4" /> REST API Endpoints
            </TabsTrigger>
          </TabsList>

          <TabsContent value="schema" className="space-y-4">
            <div className="bg-slate-900 text-slate-100 rounded-lg p-4 font-mono text-xs overflow-x-auto max-h-[350px] leading-relaxed">
              <span className="text-emerald-400">-- 1. Users Table</span>
              {`\nCREATE TABLE users (
  id VARCHAR(50) PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'judge') NOT NULL DEFAULT 'judge',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);\n\n`}
              <span className="text-emerald-400">-- 2. Contestants Table</span>
              {`\nCREATE TABLE contestants (
  id VARCHAR(50) PRIMARY KEY,
  number INT NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  photo VARCHAR(255) DEFAULT NULL,
  age INT NOT NULL,
  municipality VARCHAR(100) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);\n\n`}
              <span className="text-emerald-400">-- 3. Judging Criteria Table</span>
              {`\nCREATE TABLE judging_criteria (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  percentage INT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);\n\n`}
              <span className="text-emerald-400">-- 4. Scores Table</span>
              {`\nCREATE TABLE scores (
  id VARCHAR(50) PRIMARY KEY,
  judge_id VARCHAR(50) NOT NULL,
  contestant_id VARCHAR(50) NOT NULL,
  criteria_id VARCHAR(50) NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  FOREIGN KEY (judge_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (contestant_id) REFERENCES contestants(id) ON DELETE CASCADE,
  FOREIGN KEY (criteria_id) REFERENCES judging_criteria(id) ON DELETE CASCADE,
  UNIQUE KEY unique_judge_contestant_criteria (judge_id, contestant_id, criteria_id)
);\n\n`}
              <span className="text-emerald-400">-- 5. Score Comments Table</span>
              {`\nCREATE TABLE score_comments (
  id VARCHAR(50) PRIMARY KEY,
  judge_id VARCHAR(50) NOT NULL,
  contestant_id VARCHAR(50) NOT NULL,
  comment TEXT,
  FOREIGN KEY (judge_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (contestant_id) REFERENCES contestants(id) ON DELETE CASCADE,
  UNIQUE KEY unique_judge_contestant_comment (judge_id, contestant_id)
);\n\n`}
              <span className="text-emerald-400">-- 6. Submissions Table</span>
              {`\nCREATE TABLE submissions (
  id VARCHAR(50) PRIMARY KEY,
  judge_id VARCHAR(50) NOT NULL,
  contestant_id VARCHAR(50) NOT NULL,
  is_final BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (judge_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (contestant_id) REFERENCES contestants(id) ON DELETE CASCADE,
  UNIQUE KEY unique_judge_contestant_submission (judge_id, contestant_id)
);\n\n`}
              <span className="text-emerald-400">-- 7. Audit Logs Table</span>
              {`\nCREATE TABLE audit_logs (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50),
  user_full_name VARCHAR(100),
  action VARCHAR(50) NOT NULL,
  details TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`}
            </div>
          </TabsContent>

          <TabsContent value="api" className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="border rounded-md p-3 bg-muted/30">
                <p className="font-semibold text-primary border-b pb-1 mb-2">Auth & Judges</p>
                <div className="space-y-1.5 font-mono text-xs text-muted-foreground">
                  <div><span className="text-emerald-600 font-bold">POST</span> /api/auth/login <span className="text-slate-400">(JWT token)</span></div>
                  <div><span className="text-indigo-600 font-bold">GET</span> /api/judges <span className="text-slate-400">(List all judges)</span></div>
                  <div><span className="text-emerald-600 font-bold">POST</span> /api/judges <span className="text-slate-400">(Add judge)</span></div>
                  <div><span className="text-amber-600 font-bold">PUT</span> /api/judges/:id <span className="text-slate-400">(Edit / toggle)</span></div>
                </div>
              </div>

              <div className="border rounded-md p-3 bg-muted/30">
                <p className="font-semibold text-primary border-b pb-1 mb-2">Contestants & Criteria</p>
                <div className="space-y-1.5 font-mono text-xs text-muted-foreground">
                  <div><span className="text-indigo-600 font-bold">GET</span> /api/contestants <span className="text-slate-400">(Manage active)</span></div>
                  <div><span className="text-emerald-600 font-bold">POST</span> /api/contestants <span className="text-slate-400">(Add new profile)</span></div>
                  <div><span className="text-amber-600 font-bold">PUT</span> /api/criteria/:id <span className="text-slate-400">(Change percentages)</span></div>
                  <div><span className="text-rose-600 font-bold">DELETE</span> /api/contestants/:id <span className="text-slate-400">(Remove profile)</span></div>
                </div>
              </div>

              <div className="border rounded-md p-3 bg-muted/30">
                <p className="font-semibold text-primary border-b pb-1 mb-2">Scoring & Drafts</p>
                <div className="space-y-1.5 font-mono text-xs text-muted-foreground">
                  <div><span className="text-indigo-600 font-bold">GET</span> /api/scores/:judgeId <span className="text-slate-400">(Fetch drafts)</span></div>
                  <div><span className="text-emerald-600 font-bold">POST</span> /api/scores/save-draft <span className="text-slate-400">(Auto-save)</span></div>
                  <div><span className="text-emerald-600 font-bold">POST</span> /api/scores/submit <span className="text-slate-400">(Final submission)</span></div>
                  <div><span className="text-rose-600 font-bold">POST</span> /api/scores/reopen <span className="text-slate-400">(Admin reopen score)</span></div>
                </div>
              </div>

              <div className="border rounded-md p-3 bg-muted/30">
                <p className="font-semibold text-primary border-b pb-1 mb-2">Monitoring & Rankings</p>
                <div className="space-y-1.5 font-mono text-xs text-muted-foreground">
                  <div><span className="text-indigo-600 font-bold">GET</span> /api/results/rankings <span className="text-slate-400">(Live rankings)</span></div>
                  <div><span className="text-indigo-600 font-bold">GET</span> /api/results/matrix <span className="text-slate-400">(Judges scorecard matrix)</span></div>
                  <div><span className="text-indigo-600 font-bold">GET</span> /api/logs <span className="text-slate-400">(Audit trail)</span></div>
                  <div><span className="text-rose-600 font-bold">POST</span> /api/results/reset <span className="text-slate-400">(Factory Reset system)</span></div>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-500 italic mt-2">
              Note: This client-side system leverages a robust mock backend integrated via real-time LocalStorage synchronization so you can experience full end-to-end functionality right now in this live preview!
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};