"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Contestant, Criteria, Score, Comment, Submission, AuditLog, EventInfo, getDBData, saveDBData, addAuditLog, initializeDB, getEventInfo, saveEventInfo } from '@/utils/db';
import { showSuccess, showError } from '@/utils/toast';
import { RankingsTab } from './RankingsTab';
import { ContestantsTab } from './ContestantsTab';
import { JudgesTab } from './JudgesTab';
import { CriteriaTab } from './CriteriaTab';
import { AuditTrailTab } from './AuditTrailTab';
import { 
  Trophy, Users, Sliders, BarChart3, ShieldAlert, History, Lock, RefreshCw, Landmark, HelpCircle, CheckSquare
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

  // Event information state
  const [eventDetails, setEventDetails] = useState<EventInfo>({
    title: 'RURAL BANK OF MEDINA Pageant 2026',
    theme: 'Synergy and Excellence in Financial Service',
    branch: 'Main Branch',
    venue: 'Grand Corporate Ballroom',
    date: 'December 18, 2026'
  });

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
    setEventDetails(getEventInfo());
  };

  const handleUpdateEventInfo = (e: React.FormEvent) => {
    e.preventDefault();
    saveEventInfo(eventDetails);
    addAuditLog(currentUser.id, currentUser.fullName, 'UPDATE_EVENT_INFO', `Updated event configuration: ${eventDetails.title}`);
    showSuccess('Successfully saved event brief information!');
    loadAllData();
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

  const handleEditContestant = (id: string, updatedInfo: { number: number; name: string; age: number; municipality: string; photo: string }) => {
    const list = getDBData<Contestant>('pageant_contestants');
    const index = list.findIndex(c => c.id === id);
    if (index === -1) return;

    // Validate number conflict with other contestants
    const hasConflict = list.some(c => c.id !== id && c.number === updatedInfo.number);
    if (hasConflict) {
      showError(`Candidate number ${updatedInfo.number} is already taken by another contestant!`);
      return;
    }

    list[index] = {
      ...list[index],
      number: updatedInfo.number,
      name: updatedInfo.name,
      age: updatedInfo.age,
      municipality: updatedInfo.municipality,
      photo: updatedInfo.photo
    };

    saveDBData('pageant_contestants', list);
    addAuditLog(currentUser.id, currentUser.fullName, 'EDIT_CONTESTANT', `Updated candidate profile for: #${updatedInfo.number} ${updatedInfo.name}`);
    showSuccess(`Successfully saved changes for ${updatedInfo.name}!`);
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

  const handleAddJudge = (info: { username: string; fullName: string; password?: string }) => {
    const allUsers = getDBData<User>('pageant_users');
    if (allUsers.some(u => u.username.toLowerCase() === info.username.trim().toLowerCase())) {
      showError('Username PIN is already taken by another user.');
      return;
    }

    const created: User = {
      id: 'j_' + Date.now(),
      username: info.username.toLowerCase().trim(),
      fullName: info.fullName,
      role: 'judge',
      isActive: true,
      password: info.password || '123456'
    };

    saveDBData('pageant_users', [...allUsers, created]);
    addAuditLog(currentUser.id, currentUser.fullName, 'ADD_JUDGE', `Created new Official Judge account: ${created.fullName} (${created.username})`);
    showSuccess(`Official Judge account successfully created!`);
    loadAllData();
  };

  const handleEditJudge = (id: string, updatedInfo: { username: string; fullName: string; password?: string }) => {
    const allUsers = getDBData<User>('pageant_users');
    const index = allUsers.findIndex(u => u.id === id);
    if (index === -1) return;

    // Check conflict
    const hasConflict = allUsers.some(u => u.id !== id && u.username.toLowerCase() === updatedInfo.username.trim().toLowerCase());
    if (hasConflict) {
      showError('Username PIN is already registered by another user.');
      return;
    }

    allUsers[index] = {
      ...allUsers[index],
      fullName: updatedInfo.fullName,
      username: updatedInfo.username.trim().toLowerCase(),
      password: updatedInfo.password
    };

    saveDBData('pageant_users', allUsers);
    addAuditLog(currentUser.id, currentUser.fullName, 'EDIT_JUDGE', `Modified details of Judge: ${updatedInfo.fullName}`);
    showSuccess(`Updated profiles changes for judge ${updatedInfo.fullName}`);
    loadAllData();
  };

  const handleToggleJudge = (id: string, active: boolean) => {
    const allUsers = getDBData<User>('pageant_users');
    const matched = allUsers.find(u => u.id === id);
    if (!matched) return;

    matched.isActive = active;
    saveDBData('pageant_users', allUsers);
    addAuditLog(currentUser.id, currentUser.fullName, 'TOGGLE_JUDGE', `Toggled judge active status: ${matched.fullName} to ${active}`);
    loadAllData();
    showSuccess(`Updated status for Judge: ${matched.fullName}`);
  };

  const handleDeleteJudge = (id: string) => {
    const allUsers = getDBData<User>('pageant_users');
    const matched = allUsers.find(u => u.id === id);
    if (!matched) return;

    const filtered = allUsers.filter(u => u.id !== id);
    saveDBData('pageant_users', filtered);
    addAuditLog(currentUser.id, currentUser.fullName, 'DELETE_JUDGE', `Removed judge account for: ${matched.fullName}`);
    loadAllData();
    showSuccess(`Judge ${matched.fullName} deleted from panel.`);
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

  const handleUpdateCriteriaName = (id: string, newName: string, maxScore: number) => {
    const list = getDBData<Criteria>('pageant_criteria');
    const matched = list.find(cr => cr.id === id);
    if (!matched) return;

    const oldName = matched.name;
    matched.name = newName;
    matched.maxScore = maxScore;
    saveDBData('pageant_criteria', list);
    addAuditLog(currentUser.id, currentUser.fullName, 'UPDATE_CRITERIA_DETAILS', `Updated criteria "${oldName}" details (Name: "${newName}", Max score: ${maxScore})`);
    showSuccess(`Saved criteria changes successfully!`);
    loadAllData();
  };

  const handleAddCriteria = (name: string, percentage: number, maxScore: number) => {
    const list = getDBData<Criteria>('pageant_criteria');
    
    const created: Criteria = {
      id: 'cr_' + Date.now(),
      name,
      percentage,
      isActive: true,
      isPrimary: list.length === 0,
      maxScore
    };

    const updated = [...list, created];
    saveDBData('pageant_criteria', updated);
    addAuditLog(currentUser.id, currentUser.fullName, 'ADD_CRITERIA', `Added new criteria "${name}" with weight of ${percentage}%`);
    showSuccess(`Added criteria category "${name}"!`);
    loadAllData();
  };

  const handleDeleteCriteria = (id: string) => {
    const list = getDBData<Criteria>('pageant_criteria');
    const matched = list.find(cr => cr.id === id);
    if (!matched) return;

    const remaining = list.filter(cr => cr.id !== id);
    if (matched.isPrimary && remaining.length > 0) {
      remaining[0].isPrimary = true;
    }

    saveDBData('pageant_criteria', remaining);
    addAuditLog(currentUser.id, currentUser.fullName, 'DELETE_CRITERIA', `Removed criteria "${matched.name}"`);
    showSuccess(`Successfully removed "${matched.name}" criteria.`);
    loadAllData();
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

  // Helper variables for Dashboard Statistics widget
  const statTotalContestants = contestants.length;
  const statTotalJudges = judges.length;
  const statTotalDepartments = Array.from(new Set(contestants.map(c => c.municipality.trim()))).filter(Boolean).length;
  const statTotalSubmissions = submissions.filter(s => s.isFinal).length;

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
        
        {/* Real-time Summary Dashboard Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-white border shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Contestants</p>
                <h3 className="text-3xl font-black text-indigo-600">{statTotalContestants}</h3>
              </div>
              <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                <Users className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Panel Judges</p>
                <h3 className="text-3xl font-black text-indigo-600">{statTotalJudges}</h3>
              </div>
              <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                <Lock className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Departments</p>
                <h3 className="text-3xl font-black text-indigo-600">{statTotalDepartments}</h3>
              </div>
              <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                <Landmark className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Submissions</p>
                <h3 className="text-3xl font-black text-emerald-600">{statTotalSubmissions}</h3>
              </div>
              <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center font-bold">
                <CheckSquare className="h-5 w-5" />
              </div>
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
                <Landmark className="h-4 w-4 mr-1.5" /> Contestants
              </TabsTrigger>
              <TabsTrigger value="judges" className="font-bold">
                <Lock className="h-4 w-4 mr-1.5" /> Judges Matrix
              </TabsTrigger>
              <TabsTrigger value="criteria" className="font-bold">
                <Sliders className="h-4 w-4 mr-1.5" /> Configuration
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
              onEditContestant={handleEditContestant}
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
              onEditJudge={handleEditJudge}
              onUnlockScores={handleUnlockScores}
              onToggleJudge={handleToggleJudge}
              onDeleteJudge={handleDeleteJudge}
            />
          </TabsContent>

          {/* Tab 4: Configuration & Formulas */}
          <TabsContent value="criteria" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-6">
                
                {/* Event Information Configuration Form */}
                <Card className="shadow-lg border">
                  <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b">
                    <CardTitle className="text-base font-bold flex items-center gap-1.5 text-slate-950">
                      <Landmark className="h-5 w-5 text-indigo-600" /> Event Information Settings
                    </CardTitle>
                    <CardDescription>
                      Customize the branding, venue, branch and dates appearing on results sheets and judge portal headers.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <form onSubmit={handleUpdateEventInfo} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label htmlFor="eventTitle" className="font-bold">Pageant Title</Label>
                          <Input 
                            id="eventTitle" 
                            value={eventDetails.title}
                            onChange={(e) => setEventDetails({...eventDetails, title: e.target.value})}
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="eventBranch" className="font-bold">Company / Branch</Label>
                          <Input 
                            id="eventBranch" 
                            value={eventDetails.branch}
                            onChange={(e) => setEventDetails({...eventDetails, branch: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="eventTheme" className="font-bold">Branding / Theme tagline</Label>
                        <Input 
                          id="eventTheme" 
                          value={eventDetails.theme}
                          onChange={(e) => setEventDetails({...eventDetails, theme: e.target.value})}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label htmlFor="eventVenue" className="font-bold">Venue Location</Label>
                          <Input 
                            id="eventVenue" 
                            value={eventDetails.venue}
                            onChange={(e) => setEventDetails({...eventDetails, venue: e.target.value})}
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="eventDate" className="font-bold">Event Date</Label>
                          <Input 
                            id="eventDate" 
                            value={eventDetails.date}
                            onChange={(e) => setEventDetails({...eventDetails, date: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      <div className="pt-4 border-t flex justify-end">
                        <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-6">
                          Save Event Details
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <CriteriaTab 
                  criteria={criteria}
                  onWeightChange={handleCriteriaWeightChange}
                  onUpdateCriteriaName={handleUpdateCriteriaName}
                  onAddCriteria={handleAddCriteria}
                  onDeleteCriteria={handleDeleteCriteria}
                  onSaveWeights={handleSaveCriteriaWeights}
                  onSetPrimaryCriteria={handleSetPrimaryCriteria}
                />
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