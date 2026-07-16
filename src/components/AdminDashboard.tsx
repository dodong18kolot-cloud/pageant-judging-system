"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Contestant, Criteria, Score, Comment, Submission, AuditLog, getDBData, saveDBData, addAuditLog, initializeDB } from '@/utils/db';
import { showSuccess, showError } from '@/utils/toast';
import { SchemaDocumentation } from './SchemaDocumentation';
import { RankingsTab } from './RankingsTab';
import { ContestantsTab } from './ContestantsTab';
import { JudgesTab } from './JudgesTab';
import { CriteriaTab } from './CriteriaTab';
import { AuditTrailTab } from './AuditTrailTab';
import { 
  Trophy, Users, Sliders, BarChart3, ShieldAlert, History, Lock, RefreshCw,
  Award, Scale, ShieldCheck
} from 'lucide-react';

interface AdminDashboardProps {
  currentUser: User;
  onLogout: () => void;
}

export const AdminDashboard = ({ currentUser, onLogout }: AdminDashboardProps) => {
  const [contestants, setContestants] = useState<Contestant[]>([]);
  const [criteria, setCriteria] = useState<Criteria[]>([]);
  const [judges, setJudges] = useState<User[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [activeTab, setActiveTab] = useState('rankings');

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = () => {
    setContestants(getDBData<Contestant>('pageant_contestants'));
    setCriteria(getDBData<Criteria>('pageant_criteria'));
    setJudges(getDBData<User>('pageant_users').filter(u => u.role === 'judge'));
    setScores(getDBData<Score>('pageant_scores'));
    setComments(getDBData<Comment>('pageant_comments'));
    setSubmissions(getDBData<Submission>('pageant_submissions'));
    setLogs(getDBData<AuditLog>('pageant_logs'));
  };

  const handleAddContestant = (info: { number: number; name: string; age: number; municipality: string; photo: string }) => {
    const currentList = getDBData<Contestant>('pageant_contestants');
    
    if (currentList.some(c => c.number === info.number)) {
      showError(`Candidate number ${info.number} is already taken!`);
      return;
    }

    const created: Contestant = {
      id: 'c_' + Date.now(),
      number: info.number,
      name: info.name,
      photo: info.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      age: info.age,
      municipality: info.municipality,
      isActive: true
    };

    const updated = [...currentList, created];
    saveDBData('pageant_contestants', updated);
    addAuditLog(currentUser.id, currentUser.fullName, 'ADD_CONTESTANT', `Registered Candidate #${created.number} - ${created.name} in Department: ${created.municipality}`);
    showSuccess(`Registered Candidate #${created.number} successfully!`);
    loadAllData();
  };

  const handleToggleContestant = (id: string, active: boolean) => {
    const list = getDBData<Contestant>('pageant_contestants');
    const matched = list.find(c => c.id === id);
    if (!matched) return;

    matched.isActive = active;
    saveDBData('pageant_contestants', list);
    addAuditLog(currentUser.id, currentUser.fullName, 'TOGGLE_CONTESTANT', `Toggled candidate active status: #${matched.number} ${matched.name} to ${active}`);
    loadAllData();
    showSuccess(`Updated Active status for candidate #${matched.number}`);
  };

  const handleDeleteContestant = (id: string) => {
    const list = getDBData<Contestant>('pageant_contestants');
    const filtered = list.filter(c => c.id !== id);
    saveDBData('pageant_contestants', filtered);
    addAuditLog(currentUser.id, currentUser.fullName, 'DELETE_CONTESTANT', `Removed contestant record for candidate with id: ${id}`);
    loadAllData();
    showSuccess('Contestant deleted from registry.');
  };

  const handleAddJudge = (info: { username: string; fullName: string }) => {
    const allUsers = getDBData<User>('pageant_users');
    if (allUsers.some(u => u.username.toLowerCase() === info.username.trim().toLowerCase())) {
      showError('Username is already taken by another system user.');
      return;
    }

    const created: User = {
      id: 'j_' + Date.now(),
      username: info.username.toLowerCase().trim(),
      fullName: info.fullName,
      role: 'judge',
      isActive: true
    };

    saveDBData('pageant_users', [...allUsers, created]);
    addAuditLog(currentUser.id, currentUser.fullName, 'ADD_JUDGE', `Created new Official Judge account: ${created.fullName} (${created.username})`);
    showSuccess(`Official Judge account successfully created!`);
    loadAllData();
  };

  const handleCriteriaWeightChange = (id: string, value: string) => {
    let numeric = parseInt(value);
    if (isNaN(numeric)) numeric = 0;
    
    const list = getDBData<Criteria>('pageant_criteria');
    const matched = list.find(cr => cr.id === id);
    if (!matched) return;

    matched.percentage = numeric;
    saveDBData('pageant_criteria', list);
    setCriteria(list);
  };

  const handleSaveCriteriaWeights = () => {
    const total = criteria.reduce((sum, cr) => sum + cr.percentage, 0);
    if (total !== 100) {
      showError(`The sum total percentage must equal exactly 100%. Current sum: ${total}%`);
      return;
    }

    const savedList = getDBData<Criteria>('pageant_criteria');
    criteria.forEach(cr => {
      const idx = savedList.findIndex(s => s.id === cr.id);
      if (idx >= 0) {
        savedList[idx].percentage = cr.percentage;
      }
    });

    saveDBData('pageant_criteria', savedList);
    addAuditLog(currentUser.id, currentUser.fullName, 'UPDATE_CRITERIA_WEIGHTS', `Modified judging criteria distribution weights to sum exactly 100%.`);
    showSuccess('Successfully updated judging weights and formulas.');
    loadAllData();
  };

  const handleSetPrimaryCriteria = (id: string) => {
    const list = getDBData<Criteria>('pageant_criteria').map(cr => ({
      ...cr,
      isPrimary: cr.id === id
    }));
    saveDBData('pageant_criteria', list);
    addAuditLog(currentUser.id, currentUser.fullName, 'SET_PRIMARY_CRITERIA', `Selected new primary tiebreaker criteria: ${id}`);
    showSuccess('Primary tiebreaker criteria established.');
    loadAllData();
  };

  const handleUnlockScores = (judgeId: string, contestantId: string) => {
    const allSubmissions = getDBData<Submission>('pageant_submissions');
    const filtered = allSubmissions.filter(s => !(s.judgeId === judgeId && s.contestantId === contestantId));
    saveDBData('pageant_submissions', filtered);

    const targetJudge = judges.find(j => j.id === judgeId);
    const targetContestant = contestants.find(c => c.id === contestantId);

    addAuditLog(
      currentUser.id,
      currentUser.fullName,
      'UNLOCK_SCORECARD',
      `Manually bypassed locks & unlocked scorecard of Judge ${targetJudge?.fullName || judgeId} for Candidate #${targetContestant?.number || contestantId}`
    );

    showSuccess(`Successfully unlocked scorecard back to a saved draft status.`);
    loadAllData();
  };

  const handleSystemReset = () => {
    if (confirm('CRITICAL WARNING: This will factory reset all custom configurations, deleting all criteria adjustments, judge custom logs, candidate additions, and finalized scorings. Are you sure?')) {
      initializeDB(true);
      addAuditLog(currentUser.id, currentUser.fullName, 'FACTORY_RESET', 'Initiated system factory reset. All databases rolled back to initial configurations.');
      showSuccess('System factory reset completed.');
      loadAllData();
    }
  };

  // Stats Computations
  const activeContestantsCount = contestants.filter(c => c.isActive).length;
  const activeJudgesCount = judges.filter(j => j.isActive).length;
  const primaryCriteriaName = criteria.find(cr => cr.isPrimary)?.name || 'None Selected';
  const totalSubmissionsNeeded = activeContestantsCount * activeJudgesCount;
  const totalSubmissionsFinalized = submissions.filter(s => s.isFinal).length;
  const progressRatio = totalSubmissionsNeeded > 0 ? Math.round((totalSubmissionsFinalized / totalSubmissionsNeeded) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-12">
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white shadow-md py-4 px-6 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-amber-400" />
            <h1 className="font-extrabold text-lg tracking-wider">CROWNCAST ADMINISTRATIVE DECK</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:block text-right">
              <p className="text-sm font-semibold">{currentUser.fullName}</p>
              <p className="text-xs text-amber-400 font-mono font-semibold">Authorized System Director</p>
            </div>
            <Button variant="destructive" size="sm" onClick={onLogout} className="bg-red-600 hover:bg-red-700 font-semibold">
              Log Out
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Real-time statistics widgets cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-sm border-l-4 border-l-indigo-600">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                Candidates Registered
                <Award className="h-4 w-4 text-indigo-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-slate-950 dark:text-slate-100">
                {activeContestantsCount} / {contestants.length}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-500">Active candidates on current roster</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-l-4 border-l-purple-600">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                Official Panel Judges
                <Users className="h-4 w-4 text-purple-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-slate-950 dark:text-slate-100">
                {activeJudgesCount} Active
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-500">Authorized official scorecards</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-l-4 border-l-emerald-600">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                Tabulation Completion Ratio
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-slate-950 dark:text-slate-100">
                {progressRatio}%
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5">
                <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${progressRatio}%` }}></div>
              </div>
              <p className="text-[10px] text-slate-500">{totalSubmissionsFinalized} of {totalSubmissionsNeeded} ballots cast</p>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-l-4 border-l-amber-600">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                Tiebreaker Variable
                <Scale className="h-4 w-4 text-amber-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-amber-600 truncate max-w-full">
                {primaryCriteriaName}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-500">Selected tiebreaker primary criteria</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full md:w-auto gap-1">
              <TabsTrigger value="rankings" className="font-bold">
                <BarChart3 className="h-4 w-4 mr-1.5" /> Rankings
              </TabsTrigger>
              <TabsTrigger value="contestants" className="font-bold">
                <Users className="h-4 w-4 mr-1.5" /> Contestants
              </TabsTrigger>
              <TabsTrigger value="judges" className="font-bold">
                <Lock className="h-4 w-4 mr-1.5" /> Judges Matrix
              </TabsTrigger>
              <TabsTrigger value="criteria" className="font-bold">
                <Sliders className="h-4 w-4 mr-1.5" /> Criteria Formula
              </TabsTrigger>
              <TabsTrigger value="logs" className="font-bold">
                <History className="h-4 w-4 mr-1.5" /> Audit Trail
              </TabsTrigger>
            </TabsList>
            
            <Button variant="outline" size="sm" onClick={loadAllData} className="gap-1 text-slate-700 font-bold self-end md:self-auto">
              <RefreshCw className="h-4 w-4" /> Sync Records
            </Button>
          </div>

          {/* Tab 1: Live Rankings & Matrix */}
          <TabsContent value="rankings">
            <RankingsTab 
              contestants={contestants}
              criteria={criteria}
              judges={judges}
              scores={scores}
              submissions={submissions}
            />
          </TabsContent>

          {/* Tab 2: Contestants Management (CRUD) */}
          <TabsContent value="contestants">
            <ContestantsTab 
              contestants={contestants}
              onAddContestant={handleAddContestant}
              onToggleContestant={handleToggleContestant}
              onDeleteContestant={handleDeleteContestant}
            />
          </TabsContent>

          {/* Tab 3: Judges Overview Matrix */}
          <TabsContent value="judges">
            <JudgesTab 
              judges={judges}
              contestants={contestants}
              criteria={criteria}
              scores={scores}
              submissions={submissions}
              onAddJudge={handleAddJudge}
              onUnlockScores={handleUnlockScores}
            />
          </TabsContent>

          {/* Tab 4: Criteria Management Formulas */}
          <TabsContent value="criteria" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-6">
                <CriteriaTab 
                  criteria={criteria}
                  onWeightChange={handleCriteriaWeightChange}
                  onSaveWeights={handleSaveCriteriaWeights}
                  onSetPrimaryCriteria={handleSetPrimaryCriteria}
                />
                <SchemaDocumentation />
              </div>

              <div className="lg:col-span-4 space-y-6">
                <Card className="border-red-500/20 shadow-md">
                  <CardHeader className="bg-red-50/50 dark:bg-slate-950/40 border-b">
                    <CardTitle className="text-red-600 text-base flex items-center gap-1.5 font-bold">
                      <ShieldAlert className="h-5 w-5" /> Maintenance & Diagnostics
                    </CardTitle>
                    <CardDescription>Actions regarding cleanups or system restarts.</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      To restart simulations, mock users, default scores, or purge local database storages, trigger a factory system reset.
                    </p>
                    <Button 
                      variant="destructive" 
                      onClick={handleSystemReset}
                      className="w-full bg-red-600 hover:bg-red-700 font-bold"
                    >
                      Factory Reset System
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Tab 5: Complete Auditable Security Trail */}
          <TabsContent value="logs">
            <AuditTrailTab 
              logs={logs}
              onRefresh={loadAllData}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};