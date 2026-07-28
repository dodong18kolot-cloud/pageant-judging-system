"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { User, Contestant, Criteria, Score, Comment, Submission, AuditLog, EventInfo, getDBData, saveDBData, deleteDBItem, addAuditLog, initializeDB, getEventInfo, saveEventInfo } from '@/utils/db';
import { getGlobalVotingStatus, setGlobalVotingStatus, getGlobalVotes, resetGlobalVotes, isSupabaseConfigured, supabase } from '@/utils/sync';
import { showSuccess, showError } from '@/utils/toast';
import { RankingsTab } from './RankingsTab';
import { ContestantsTab } from './ContestantsTab';
import { JudgesTab } from './JudgesTab';
import { CriteriaTab } from './CriteriaTab';
import { AuditTrailTab } from './AuditTrailTab';
import { 
  Trophy, Users, Sliders, BarChart3, ShieldAlert, History, Lock, RefreshCw, Landmark, CheckSquare, QrCode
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

  // Voting specific states
  const [votingStatus, setVotingStatusState] = useState<'open' | 'closed'>('closed');
  const [currentVotes, setCurrentVotes] = useState<any[]>([]);
  const [isLoadingVotes, setIsLoadingVotes] = useState(false);

  // Event information state
  const [eventDetails, setEventDetails] = useState<EventInfo>({
    title: 'Bank Pageant 2026',
    theme: 'Synergy and Excellence in Financial Service',
    branch: 'Main HQ Branch',
    venue: 'Grand Corporate Ballroom',
    date: 'December 18, 2026'
  });

  useEffect(() => {
    loadAllData();

    // Setup Postgres changes listener
    const settingsChannel = supabase
      .channel('public:pageant_settings_admin')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pageant_settings' }, () => {
        syncVotingAndVotesData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pageant_votes' }, () => {
        syncVotingAndVotesData();
      })
      .subscribe();

    // Polling fallback (every 3 seconds) to ensure synchronization is perfectly seamless
    const pollInterval = setInterval(() => {
      syncVotingAndVotesData();
    }, 3000);

    return () => {
      supabase.removeChannel(settingsChannel);
      clearInterval(pollInterval);
    };
  }, []);

  const loadAllData = async () => {
    setContestants(getDBData<Contestant>('pageant_contestants'));
    setCriteria(getDBData<Criteria>('pageant_criteria'));
    setJudges(getDBData<User>('pageant_users').filter(u => u.role === 'judge'));
    setScores(getDBData<Score>('pageant_scores'));
    setComments(getDBData<Comment>('pageant_comments'));
    setSubmissions(getDBData<Submission>('pageant_submissions'));
    setLogs(getDBData<AuditLog>('pageant_logs'));
    setEventDetails(getEventInfo());
    
    // Sync shared variables
    await syncVotingAndVotesData();
  };

  const syncVotingAndVotesData = async () => {
    try {
      const status = await getGlobalVotingStatus();
      setVotingStatusState(status);
      const votes = await getGlobalVotes();
      setCurrentVotes(votes);
    } catch (e) {
      console.warn("Real-time database sync failed:", e);
    }
  };

  const handleUpdateEventInfo = (e: React.FormEvent) => {
    e.preventDefault();
    saveEventInfo(eventDetails);
    addAuditLog(currentUser.id, currentUser.fullName, 'UPDATE_EVENT_INFO', `Updated event configuration: ${eventDetails.title}`);
    showSuccess('Successfully saved event brief information!');
    loadAllData();
  };

  const handleOpenVoting = async () => {
    setIsLoadingVotes(true);
    try {
      await setGlobalVotingStatus('open');
      setVotingStatusState('open');
      addAuditLog(currentUser.id, currentUser.fullName, 'OPEN_VOTING', "Opened People's Choice Award Online Voting page.");
      showSuccess("People's Choice Award voting is now OPEN!");
    } catch (e) {
      showError("Failed to update status. Please try again.");
    }
    setIsLoadingVotes(false);
  };

  const handleCloseVoting = async () => {
    setIsLoadingVotes(true);
    try {
      await setGlobalVotingStatus('closed');
      setVotingStatusState('closed');
      addAuditLog(currentUser.id, currentUser.fullName, 'CLOSE_VOTING', "Closed People's Choice Award Online Voting page.");
      showSuccess("People's Choice Award voting is now CLOSED!");
    } catch (e) {
      showError("Failed to update status. Please try again.");
    }
    setIsLoadingVotes(false);
  };

  const handleResetVotes = async () => {
    if (confirm("Are you absolutely sure you want to reset all People's Choice Award vote counts? This action will permanently wipe out employee vote records.")) {
      setIsLoadingVotes(true);
      try {
        await resetGlobalVotes();
        localStorage.removeItem('pageant_device_voted'); // Reset lock on own device
        addAuditLog(currentUser.id, currentUser.fullName, 'RESET_VOTES', "Wiped and reset all People's Choice Award votes.");
        showSuccess("All People's Choice Award votes successfully reset!");
        await syncVotingAndVotesData();
      } catch (e) {
        showError("Failed to wipe records. Please try again.");
      }
      setIsLoadingVotes(false);
    }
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
    try {
      deleteDBItem('pageant_contestants', 'id', id);
      addAuditLog(currentUser.id, currentUser.fullName, 'DELETE_CONTESTANT', `Removed contestant record for candidate with id: ${id}`);
      loadAllData();
      showSuccess('Contestant deleted from registry.');
    } catch (e) {
      showError('Failed to delete contestant from the central server.');
    }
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
    const matched = judges.find(u => u.id === id);
    if (!matched) return;

    try {
      deleteDBItem('pageant_users', 'id', id);
      addAuditLog(currentUser.id, currentUser.fullName, 'DELETE_JUDGE', `Removed judge account for: ${matched.fullName}`);
      loadAllData();
      showSuccess(`Judge ${matched.fullName} deleted from panel.`);
    } catch (e) {
      showError('Failed to remove judge from the central server.');
    }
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
    const matched = criteria.find(cr => cr.id === id);
    if (!matched) return;

    try {
      // Handle setting primary tiebreaker to something else before deletion
      const list = getDBData<Criteria>('pageant_criteria');
      const remaining = list.filter(cr => cr.id !== id);
      if (matched.isPrimary && remaining.length > 0) {
        remaining[0].isPrimary = true;
        saveDBData('pageant_criteria', remaining);
      }

      deleteDBItem('pageant_criteria', 'id', id);
      addAuditLog(currentUser.id, currentUser.fullName, 'DELETE_CRITERIA', `Removed criteria "${matched.name}"`);
      showSuccess(`Successfully removed "${matched.name}" criteria.`);
      loadAllData();
    } catch (e) {
      showError('Failed to remove criteria from the central server.');
    }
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

  // Live vote tabulation sorting logic
  const sortedVotesList = contestants.map(c => {
    const found = currentVotes.find(v => v.contestantId === c.id);
    return {
      contestant: c,
      votes: found ? found.votes : 0
    };
  }).sort((a, b) => b.votes - a.votes);

  const peopleChoiceWinner = sortedVotesList.length > 0 && sortedVotesList[0].votes > 0 ? sortedVotesList[0] : null;
  const totalVotesCastSum = currentVotes.reduce((sum, v) => sum + v.votes, 0);

  // Helper variables for Dashboard Statistics widget
  const statTotalContestants = contestants.length;
  const statTotalJudges = judges.length;
  const statTotalDepartments = Array.from(new Set(contestants.map(c => c.municipality.trim()))).filter(Boolean).length;
  const statTotalSubmissions = submissions.filter(s => s.isFinal).length;

  // Set the QR Code and copy URL
  const publicVoteUrl = window.location.origin + '/vote';
  const qrCodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(publicVoteUrl)}`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-12">
      {/* Navbar - Responsive paddings */}
      <nav className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white shadow-md py-4 px-4 sm:px-6 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Trophy className="h-5.5 w-5.5 text-amber-400 shrink-0" />
            <h1 className="font-extrabold text-sm sm:text-lg tracking-wider font-mono">CROWNCAST ADMINISTRATIVE DECK</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold">{currentUser.fullName}</p>
              <p className="text-xs text-amber-400 font-mono font-semibold">Authorized System Director</p>
            </div>
            <Button variant="destructive" size="sm" onClick={onLogout} className="bg-red-600 hover:bg-red-700 font-semibold px-2.5 sm:px-3 text-xs sm:text-sm h-8 sm:h-9">
              Log Out
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6">
        
        {/* Real-time Summary Dashboard Cards - Responsively flow: 1 col on mobile, 2 on tablet, 4 on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-white border shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest">Contestants</p>
                <h3 className="text-2xl sm:text-3xl font-black text-indigo-600 mt-1">{statTotalContestants}</h3>
              </div>
              <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center shrink-0">
                <Users className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest">Panel Judges</p>
                <h3 className="text-2xl sm:text-3xl font-black text-indigo-600 mt-1">{statTotalJudges}</h3>
              </div>
              <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center shrink-0">
                <Lock className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest">Departments</p>
                <h3 className="text-2xl sm:text-3xl font-black text-indigo-600 mt-1">{statTotalDepartments}</h3>
              </div>
              <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center shrink-0">
                <Landmark className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest">Submissions</p>
                <h3 className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1">{statTotalSubmissions}</h3>
              </div>
              <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
                <CheckSquare className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          
          {/* Tabs Container - Features a smooth horizontal swipeable scroll container on mobile devices to preserve horizontal space! */}
          <div className="bg-white dark:bg-slate-950 p-2 sm:p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3">
            <div className="overflow-x-auto w-full md:w-auto -mx-2 px-2 scrollbar-none">
              <TabsList className="flex md:grid md:grid-cols-6 w-max md:w-auto bg-transparent p-0 gap-1 select-none">
                <TabsTrigger value="rankings" className="font-bold px-3 py-1.5 text-xs h-9">
                  <BarChart3 className="h-3.5 w-3.5 mr-1" /> Rankings
                </TabsTrigger>
                <TabsTrigger value="contestants" className="font-bold px-3 py-1.5 text-xs h-9">
                  <Landmark className="h-3.5 w-3.5 mr-1" /> Contestants
                </TabsTrigger>
                <TabsTrigger value="judges" className="font-bold px-3 py-1.5 text-xs h-9">
                  <Lock className="h-3.5 w-3.5 mr-1" /> Judges Matrix
                </TabsTrigger>
                <TabsTrigger value="voting" className="font-bold px-3 py-1.5 text-xs h-9 text-indigo-600">
                  <QrCode className="h-3.5 w-3.5 mr-1" /> Online Voting
                </TabsTrigger>
                <TabsTrigger value="criteria" className="font-bold px-3 py-1.5 text-xs h-9">
                  <Sliders className="h-3.5 w-3.5 mr-1" /> Configuration
                </TabsTrigger>
                <TabsTrigger value="logs" className="font-bold px-3 py-1.5 text-xs h-9">
                  <History className="h-3.5 w-3.5 mr-1" /> Audit Trail
                </TabsTrigger>
              </TabsList>
            </div>
            
            <Button variant="outline" size="sm" onClick={loadAllData} className="gap-1 text-slate-700 font-bold h-9 text-xs justify-center md:self-auto w-full md:w-auto border-slate-300">
              <RefreshCw className="h-3.5 w-3.5" /> Sync Records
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

          {/* Tab 3.5: Online Voting tab */}
          <TabsContent value="voting" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              
              {/* Controls Column */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Voting Status Panel */}
                <Card className="shadow-md border">
                  <CardHeader className="bg-slate-50 border-b p-4">
                    <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-1.5">
                      <QrCode className="h-4.5 w-4.5 text-indigo-600" /> Voting Configuration
                    </CardTitle>
                    <CardDescription className="text-xs">Toggle people's choice voting or wipe vote counts.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 space-y-4">
                    <div className="flex justify-between items-center bg-slate-100 p-3 sm:p-3.5 rounded-xl border">
                      <span className="font-bold text-slate-600 text-xs sm:text-sm font-mono">VOTING STATUS:</span>
                      {votingStatus === 'open' ? (
                        <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs px-2 py-0.5 sm:px-2.5 sm:py-1">
                          🟢 OPEN
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500 hover:bg-red-600 text-white font-black text-xs px-2 py-0.5 sm:px-2.5 sm:py-1">
                          🔴 CLOSED
                        </Badge>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                      {votingStatus === 'closed' ? (
                        <Button 
                          onClick={handleOpenVoting} 
                          disabled={isLoadingVotes}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold gap-1 text-xs sm:text-sm h-11"
                        >
                          Open Voting Portal
                        </Button>
                      ) : (
                        <Button 
                          onClick={handleCloseVoting} 
                          disabled={isLoadingVotes}
                          className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold gap-1 text-xs sm:text-sm h-11"
                        >
                          Close Voting Portal
                        </Button>
                      )}
                      
                      <Button 
                        variant="outline" 
                        onClick={handleResetVotes} 
                        disabled={isLoadingVotes}
                        className="w-full border-slate-300 font-bold gap-1 text-red-600 hover:bg-red-50 hover:text-red-700 text-xs sm:text-sm h-10"
                      >
                        Reset Votes
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* QR Code Card Panel */}
                {votingStatus === 'open' && (
                  <Card className="shadow-md border border-indigo-500/10 overflow-hidden text-center">
                    <CardHeader className="bg-indigo-50/50 border-b p-4">
                      <CardTitle className="text-xs sm:text-sm font-bold text-indigo-900">QR Code Scanner</CardTitle>
                      <CardDescription className="text-[11px]">Have bank employees scan this QR Code to vote on their mobile phones!</CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6 flex flex-col items-center justify-center space-y-4">
                      {qrCodeImageUrl && (
                        <div className="bg-white p-3 rounded-2xl shadow border border-slate-200">
                          <img 
                            src={qrCodeImageUrl} 
                            alt="Online Voting QR Code" 
                            className="w-40 h-40 sm:w-48 sm:h-48"
                          />
                        </div>
                      )}
                      <div className="text-[10px] sm:text-xs font-mono bg-slate-100 p-2 rounded text-slate-500 select-all font-semibold max-w-full truncate">
                        {publicVoteUrl}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Leaderboard/Realtime Monitor Column */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Highlight People's Choice Winner */}
                {peopleChoiceWinner && (
                  <Card className="relative overflow-hidden bg-gradient-to-r from-yellow-50 to-amber-100/10 border-2 border-yellow-500 shadow-md">
                    <div className="absolute top-0 right-0 bg-yellow-500 text-slate-950 text-center font-black py-1 px-3 text-[9px] sm:text-xs uppercase tracking-widest rounded-bl-lg">
                      🏆 Leading
                    </div>
                    <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-left">
                      <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full overflow-hidden border-2 border-yellow-500 shadow-lg bg-slate-200 shrink-0">
                        <img 
                          src={peopleChoiceWinner.contestant.photo} 
                          alt={peopleChoiceWinner.contestant.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] sm:text-xs text-yellow-700 font-extrabold uppercase">Candidate #{peopleChoiceWinner.contestant.number}</span>
                        <h3 className="text-lg sm:text-xl font-black">{peopleChoiceWinner.contestant.name}</h3>
                        <p className="text-xs text-slate-500 font-semibold">{peopleChoiceWinner.contestant.municipality}</p>
                      </div>
                      <div className="sm:ml-auto text-center sm:text-right pt-2 sm:pt-0 border-t sm:border-0 w-full sm:w-auto">
                        <span className="text-[10px] sm:text-xs text-slate-400 block font-bold uppercase">Audited Votes</span>
                        <span className="text-2xl sm:text-3xl font-black text-yellow-600">{peopleChoiceWinner.votes}</span>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Audit Monitor Standings Table */}
                <Card className="shadow-md border overflow-hidden">
                  <CardHeader className="bg-slate-50 border-b p-4">
                    <CardTitle className="text-sm sm:text-base font-bold flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                      <span>Live Audit Vote Standings</span>
                      <Badge className="bg-slate-200 text-slate-700 font-mono hover:bg-slate-200 border-none font-bold text-xs py-0.5 px-2 self-start sm:self-auto">
                        Total Cast: {totalVotesCastSum} votes
                      </Badge>
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Ranking computed instantly in real-time. This table is strictly visible ONLY to authorized system admin.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0 overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-slate-100/50">
                        <TableRow>
                          <TableHead className="w-16 text-center font-bold text-xs">Rank</TableHead>
                          <TableHead className="w-20 text-center font-bold text-xs">No.</TableHead>
                          <TableHead className="font-bold text-xs">Full Name</TableHead>
                          <TableHead className="font-bold text-xs">Department</TableHead>
                          <TableHead className="text-right font-bold text-indigo-600 pr-6 text-xs">Total Votes</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sortedVotesList.map((item, index) => (
                          <TableRow key={item.contestant.id}>
                            <TableCell className="text-center font-black text-slate-500 text-xs">#{index + 1}</TableCell>
                            <TableCell className="text-center font-extrabold text-indigo-600 font-mono text-xs">#{item.contestant.number}</TableCell>
                            <TableCell className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">{item.contestant.name}</TableCell>
                            <TableCell className="font-medium text-slate-500 text-xs">{item.contestant.municipality}</TableCell>
                            <TableCell className="text-right font-black text-sm sm:text-base text-indigo-600 pr-6 font-mono">{item.votes} Votes</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

            </div>
          </TabsContent>

          {/* Tab 4: Configuration & Formulas */}
          <TabsContent value="criteria" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              <div className="lg:col-span-8 space-y-6">
                
                {/* Event Information Configuration Form */}
                <Card className="shadow-lg border">
                  <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b p-4">
                    <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-1.5 text-slate-950">
                      <Landmark className="h-4.5 w-4.5 text-indigo-600 shrink-0" /> Event Information Settings
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Customize the branding, venue, branch and dates appearing on results sheets and judge portal headers.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 pt-6">
                    <form onSubmit={handleUpdateEventInfo} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label htmlFor="eventTitle" className="font-bold text-xs sm:text-sm">Pageant Title</Label>
                          <Input 
                            id="eventTitle" 
                            value={eventDetails.title}
                            onChange={(e) => setEventDetails({...eventDetails, title: e.target.value})}
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="eventBranch" className="font-bold text-xs sm:text-sm">Company / Branch</Label>
                          <Input 
                            id="eventBranch" 
                            value={eventDetails.branch}
                            onChange={(e) => setEventDetails({...eventDetails, branch: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="eventTheme" className="font-bold text-xs sm:text-sm">Branding / Theme tagline</Label>
                        <Input 
                          id="eventTheme" 
                          value={eventDetails.theme}
                          onChange={(e) => setEventDetails({...eventDetails, theme: e.target.value})}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label htmlFor="eventVenue" className="font-bold text-xs sm:text-sm">Venue Location</Label>
                          <Input 
                            id="eventVenue" 
                            value={eventDetails.venue}
                            onChange={(e) => setEventDetails({...eventDetails, venue: e.target.value})}
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="eventDate" className="font-bold text-xs sm:text-sm">Event Date</Label>
                          <Input 
                            id="eventDate" 
                            value={eventDetails.date}
                            onChange={(e) => setEventDetails({...eventDetails, date: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      <div className="pt-4 border-t flex justify-end">
                        <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-6 w-full sm:w-auto h-11 sm:h-10 text-xs sm:text-sm">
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
                  <CardHeader className="bg-red-50/50 dark:bg-slate-950/40 border-b p-4">
                    <CardTitle className="text-red-600 text-sm sm:text-base flex items-center gap-1.5 font-bold">
                      <ShieldAlert className="h-4.5 w-4.5 shrink-0" /> Maintenance & Diagnostics
                    </CardTitle>
                    <CardDescription className="text-xs">Actions regarding cleanups or system restarts.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 pt-6 space-y-4">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      To restart simulations, mock users, default scores, or purge local database storages, trigger a factory system reset.
                    </p>
                    <Button 
                      variant="destructive" 
                      onClick={handleSystemReset}
                      className="w-full bg-red-600 hover:bg-red-700 font-bold h-11 text-xs sm:text-sm"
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