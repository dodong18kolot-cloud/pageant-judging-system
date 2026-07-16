import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { User, Contestant, Criteria, Score, Comment, Submission, AuditLog, getDBData, saveDBData, addAuditLog, initializeDB } from '@/utils/db';
import { showSuccess, showError } from '@/utils/toast';
import { SchemaDocumentation } from './SchemaDocumentation';
import { 
  Trophy, Users, Sliders, BarChart3, ShieldAlert, History, Plus, Edit, Trash2, 
  RefreshCw, CheckCircle2, Lock, Unlock, Settings, GraduationCap, ArrowUpDown, Info
} from 'lucide-react';

interface AdminDashboardProps {
  currentUser: User;
  onLogout: () => void;
}

export const AdminDashboard = ({ currentUser, onLogout }: AdminDashboardProps) => {
  // Database tables
  const [contestants, setContestants] = useState<Contestant[]>([]);
  const [criteria, setCriteria] = useState<Criteria[]>([]);
  const [judges, setJudges] = useState<User[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);

  // Selected tab state
  const [activeTab, setActiveTab] = useState('rankings');

  // Form States
  const [isAddContestantOpen, setIsAddContestantOpen] = useState(false);
  const [newContestant, setNewContestant] = useState({ number: 0, name: '', age: 18, municipality: '', photo: '' });

  const [isAddJudgeOpen, setIsAddJudgeOpen] = useState(false);
  const [newJudge, setNewJudge] = useState({ username: '', fullName: '' });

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

  // Live rankings calculations with tiebreaker logic
  const calculateRankings = () => {
    const activeContestants = contestants.filter(c => c.isActive);
    const activeCriteria = criteria.filter(cr => cr.isActive);
    const activeJudges = judges.filter(j => j.isActive);

    if (activeContestants.length === 0 || activeCriteria.length === 0 || activeJudges.length === 0) {
      return [];
    }

    const primaryCriteria = activeCriteria.find(cr => cr.isPrimary) || activeCriteria[0];

    const results = activeContestants.map(contestant => {
      let grandWeightedTotal = 0;
      let primaryCriteriaSum = 0;
      let totalSubmittedJudgesCount = 0;

      activeJudges.forEach(judge => {
        // Only count if submission is complete
        const isSubmitted = submissions.some(
          s => s.judgeId === judge.id && s.contestantId === contestant.id && s.isFinal
        );

        if (isSubmitted) {
          totalSubmittedJudgesCount++;
          
          // Calculate weighted score from this judge
          let judgeWeightedSum = 0;
          activeCriteria.forEach(cr => {
            const scoreObj = scores.find(
              s => s.judgeId === judge.id && s.contestantId === contestant.id && s.criteriaId === cr.id
            );
            const scoreVal = scoreObj ? scoreObj.score : 0;
            judgeWeightedSum += scoreVal * (cr.percentage / 100);

            if (cr.id === primaryCriteria.id) {
              primaryCriteriaSum += scoreVal;
            }
          });

          grandWeightedTotal += judgeWeightedSum;
        }
      });

      // Calculate averages to avoid penalty if not all judges submitted
      const averageWeightedScore = totalSubmittedJudgesCount > 0 
        ? grandWeightedTotal / totalSubmittedJudgesCount 
        : 0;
      
      const averagePrimaryScore = totalSubmittedJudgesCount > 0
        ? primaryCriteriaSum / totalSubmittedJudgesCount
        : 0;

      return {
        contestant,
        averageWeightedScore: parseFloat(averageWeightedScore.toFixed(3)),
        averagePrimaryScore: parseFloat(averagePrimaryScore.toFixed(3)),
        submittedCount: totalSubmittedJudgesCount
      };
    });

    // Sort: 1st by averageWeightedScore (desc), 2nd (tiebreaker) by averagePrimaryScore (desc)
    return results.sort((a, b) => {
      if (b.averageWeightedScore !== a.averageWeightedScore) {
        return b.averageWeightedScore - a.averageWeightedScore;
      }
      // Tie breaker applied
      return b.averagePrimaryScore - a.averagePrimaryScore;
    });
  };

  // Add Contestant
  const handleAddContestant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContestant.name || !newContestant.municipality || newContestant.number <= 0) {
      showError('Please key in valid contestant information.');
      return;
    }

    const currentList = getDBData<Contestant>('pageant_contestants');
    
    // Check duplication of candidate number
    if (currentList.some(c => c.number === Number(newContestant.number))) {
      showError(`Candidate number ${newContestant.number} is already taken!`);
      return;
    }

    const created: Contestant = {
      id: 'c_' + Date.now(),
      number: Number(newContestant.number),
      name: newContestant.name,
      photo: newContestant.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      age: Number(newContestant.age),
      municipality: newContestant.municipality,
      isActive: true
    };

    const updated = [...currentList, created];
    saveDBData('pageant_contestants', updated);
    addAuditLog(currentUser.id, currentUser.fullName, 'ADD_CONTESTANT', `Registered Candidate #${created.number} - ${created.name}`);
    showSuccess(`Registered Candidate #${created.number} successfully!`);
    
    setNewContestant({ number: 0, name: '', age: 18, municipality: '', photo: '' });
    setIsAddContestantOpen(false);
    loadAllData();
  };

  // Toggle Contestant Status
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

  // Delete Contestant
  const handleDeleteContestant = (id: string) => {
    const list = getDBData<Contestant>('pageant_contestants');
    const filtered = list.filter(c => c.id !== id);
    saveDBData('pageant_contestants', filtered);
    addAuditLog(currentUser.id, currentUser.fullName, 'DELETE_CONTESTANT', `Removed contestant record for candidate with id: ${id}`);
    loadAllData();
    showSuccess('Contestant deleted from registry.');
  };

  // Add Judge
  const handleAddJudge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJudge.fullName || !newJudge.username) {
      showError('Please fill in judge credentials.');
      return;
    }

    const allUsers = getDBData<User>('pageant_users');
    if (allUsers.some(u => u.username.toLowerCase() === newJudge.username.trim().toLowerCase())) {
      showError('Username is already taken by another system user.');
      return;
    }

    const created: User = {
      id: 'j_' + Date.now(),
      username: newJudge.username.toLowerCase().trim(),
      fullName: newJudge.fullName,
      role: 'judge',
      isActive: true
    };

    saveDBData('pageant_users', [...allUsers, created]);
    addAuditLog(currentUser.id, currentUser.fullName, 'ADD_JUDGE', `Created new Official Judge account: ${created.fullName} (${created.username})`);
    showSuccess(`Official Judge account successfully created!`);
    
    setNewJudge({ username: '', fullName: '' });
    setIsAddJudgeOpen(false);
    loadAllData();
  };

  // Toggle Judge Status
  const handleToggleJudge = (id: string, active: boolean) => {
    const list = getDBData<User>('pageant_users');
    const matched = list.find(u => u.id === id);
    if (!matched) return;

    matched.isActive = active;
    saveDBData('pageant_users', list);
    addAuditLog(currentUser.id, currentUser.fullName, 'TOGGLE_JUDGE', `Toggled active status of judge ${matched.fullName} to ${active}`);
    loadAllData();
    showSuccess(`Updated Judge status: ${matched.fullName}`);
  };

  // Criteria Editing Percentage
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

  // Open / Reopen scores for editing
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

  // Factory System Reset
  const handleSystemReset = () => {
    if (confirm('CRITICAL WARNING: This will factory reset all custom configurations, deleting all criteria adjustments, judge custom logs, candidate additions, and finalized scorings. Are you sure?')) {
      initializeDB(true);
      addAuditLog(currentUser.id, currentUser.fullName, 'FACTORY_RESET', 'Initiated system factory reset. All databases rolled back to initial configurations.');
      showSuccess('System factory reset completed.');
      loadAllData();
    }
  };

  // Compute live matrix values
  const getMatrixScore = (judgeId: string, contestantId: string) => {
    const isSubmitted = submissions.some(
      s => s.judgeId === judgeId && s.contestantId === contestantId && s.isFinal
    );
    if (!isSubmitted) return '-';

    let weightedSum = 0;
    criteria.filter(cr => cr.isActive).forEach(cr => {
      const scoreObj = scores.find(
        s => s.judgeId === judgeId && s.contestantId === contestantId && s.criteriaId === cr.id
      );
      const scoreValue = scoreObj ? scoreObj.score : 0;
      weightedSum += scoreValue * (cr.percentage / 100);
    });

    return weightedSum.toFixed(2) + '%';
  };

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

      <div className="max-w-7xl mx-auto px-4 py-8">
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
          <TabsContent value="rankings" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Leaderboard */}
              <div className="lg:col-span-8 space-y-6">
                <Card className="shadow-lg border-2 border-indigo-500/20">
                  <CardHeader className="bg-indigo-50 dark:bg-slate-950/40 border-b">
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-xl flex items-center gap-2">
                          <Trophy className="h-5 w-5 text-amber-500" /> Pageant Live Leaderboard Rankings
                        </CardTitle>
                        <CardDescription>
                          Averages computed dynamically in real-time. Ties broken by the chosen primary criteria.
                        </CardDescription>
                      </div>
                      <Badge className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-2.5">
                        Tiebreaker Model Active
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader className="bg-slate-100/70">
                        <TableRow>
                          <TableHead className="w-16 text-center font-bold">Rank</TableHead>
                          <TableHead className="font-bold">Candidate</TableHead>
                          <TableHead className="font-bold">Municipality</TableHead>
                          <TableHead className="text-center font-bold">Judges In</TableHead>
                          <TableHead className="text-right font-bold text-amber-600">Tiebreaker Score</TableHead>
                          <TableHead className="text-right font-bold text-indigo-600">Weighted Average</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(() => {
                          const list = calculateRankings();
                          if (list.length === 0) {
                            return (
                              <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                  No scoring submissions registered yet. Waiting for judges to submit locked scores.
                                </TableCell>
                              </TableRow>
                            );
                          }

                          return list.map((item, index) => {
                            const isTop3 = index < 3;
                            const colors = ['bg-amber-400 text-slate-950 font-black border border-amber-300', 'bg-slate-300 text-slate-950 font-bold', 'bg-amber-700 text-white font-bold'];

                            return (
                              <TableRow key={item.contestant.id} className="hover:bg-slate-50/50">
                                <TableCell className="text-center">
                                  {isTop3 ? (
                                    <span className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-xs ${colors[index]}`}>
                                      {index + 1}
                                    </span>
                                  ) : (
                                    <span className="font-mono text-slate-500">{index + 1}</span>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    <span className="font-black text-sm text-indigo-600">#{item.contestant.number}</span>
                                    <span className="font-extrabold text-slate-900 dark:text-slate-100">{item.contestant.name}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="font-medium text-slate-600">{item.contestant.municipality}</TableCell>
                                <TableCell className="text-center">
                                  <Badge variant="secondary" className="font-mono">
                                    {item.submittedCount} / {judges.filter(j => j.isActive).length}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right font-semibold text-slate-600">
                                  {item.averagePrimaryScore}%
                                </TableCell>
                                <TableCell className="text-right font-black text-indigo-600 text-base">
                                  {item.averageWeightedScore}%
                                </TableCell>
                              </TableRow>
                            );
                          });
                        })()}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              {/* Matrix Panel Quick Overview */}
              <div className="lg:col-span-4 space-y-6">
                <Card className="shadow-lg">
                  <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b">
                    <CardTitle className="text-lg">Real-time Matrix Status</CardTitle>
                    <CardDescription>Overview of judges submission logs and progress ratios.</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    {judges.map(judge => {
                      const totalC = contestants.filter(c => c.isActive).length;
                      const judgeSubs = submissions.filter(s => s.judgeId === judge.id && s.isFinal).length;
                      const percent = totalC > 0 ? Math.round((judgeSubs / totalC) * 100) : 0;

                      return (
                        <div key={judge.id} className="space-y-1.5 border-b pb-3 last:border-none last:pb-0">
                          <div className="flex justify-between text-sm">
                            <span className="font-bold text-slate-800 dark:text-slate-100">{judge.fullName}</span>
                            <span className="font-semibold text-indigo-600 font-mono">{judgeSubs}/{totalC} ({percent}%)</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full transition-all duration-500 ${
                                percent === 100 ? 'bg-emerald-500' : percent > 0 ? 'bg-indigo-600' : 'bg-slate-300'
                              }`} 
                              style={{ width: `${percent}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: Contestants Management (CRUD) */}
          <TabsContent value="contestants" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Contestant Registry</h3>
                <p className="text-muted-foreground text-xs">Registered beautiful profiles and active flags representing target sectors.</p>
              </div>

              <Dialog open={isAddContestantOpen} onOpenChange={setIsAddContestantOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-1.5">
                    <Plus className="h-4 w-4" /> Add Candidate
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Pageant Candidate</DialogTitle>
                    <DialogDescription>Create contestant profile inside the registry database.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddContestant} className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <Label htmlFor="candidateNumber">Number</Label>
                        <Input 
                          id="candidateNumber" 
                          type="number" 
                          placeholder="1"
                          required 
                          value={newContestant.number || ''}
                          onChange={(e) => setNewContestant({...newContestant, number: Number(e.target.value)})}
                        />
                      </div>
                      <div className="col-span-2 space-y-1">
                        <Label htmlFor="candidateAge">Age</Label>
                        <Input 
                          id="candidateAge" 
                          type="number" 
                          placeholder="22"
                          required 
                          value={newContestant.age || ''}
                          onChange={(e) => setNewContestant({...newContestant, age: Number(e.target.value)})}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="candidateName">Full Name</Label>
                      <Input 
                        id="candidateName" 
                        placeholder="Cassandra Sterling" 
                        required 
                        value={newContestant.name}
                        onChange={(e) => setNewContestant({...newContestant, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="candidateMunicipality">Municipality / Province</Label>
                      <Input 
                        id="candidateMunicipality" 
                        placeholder="Metro Manila" 
                        required 
                        value={newContestant.municipality}
                        onChange={(e) => setNewContestant({...newContestant, municipality: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="candidatePhoto">Profile Image URL (Optional)</Label>
                      <Input 
                        id="candidatePhoto" 
                        placeholder="https://..." 
                        value={newContestant.photo}
                        onChange={(e) => setNewContestant({...newContestant, photo: e.target.value})}
                      />
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="ghost" onClick={() => setIsAddContestantOpen(false)}>Cancel</Button>
                      <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold">Save Candidate</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="shadow-md">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16 text-center">No.</TableHead>
                      <TableHead>Photo</TableHead>
                      <TableHead>Full Name</TableHead>
                      <TableHead>Municipality / Sector</TableHead>
                      <TableHead className="text-center">Age</TableHead>
                      <TableHead className="text-center">Active Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contestants.map(c => (
                      <TableRow key={c.id}>
                        <TableCell className="text-center font-black text-indigo-600">#{c.number}</TableCell>
                        <TableCell>
                          <img src={c.photo} alt={c.name} className="w-10 h-10 object-cover rounded-full border border-slate-300" />
                        </TableCell>
                        <TableCell className="font-extrabold text-slate-800 dark:text-slate-100">{c.name}</TableCell>
                        <TableCell className="font-medium text-slate-600">{c.municipality}</TableCell>
                        <TableCell className="text-center font-semibold">{c.age}</TableCell>
                        <TableCell className="text-center">
                          <Switch 
                            checked={c.isActive} 
                            onCheckedChange={(checked) => handleToggleContestant(c.id, checked)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteContestant(c.id)}
                            className="text-red-500 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 3: Judges Overview Matrix & Audit overrides */}
          <TabsContent value="judges" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Official Jury Matrix</h3>
                <p className="text-muted-foreground text-xs">Manage judging panels and bypass security score locks to reopen submissions.</p>
              </div>

              <Dialog open={isAddJudgeOpen} onOpenChange={setIsAddJudgeOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-1.5">
                    <Plus className="h-4 w-4" /> Add Official Judge
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Official Judge</DialogTitle>
                    <DialogDescription>Create standard credentials for a certified panelist.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddJudge} className="space-y-4">
                    <div className="space-y-1">
                      <Label htmlFor="judgeName">Full Name & Title</Label>
                      <Input 
                        id="judgeName" 
                        placeholder="Ms. Tyra Banks" 
                        required 
                        value={newJudge.fullName}
                        onChange={(e) => setNewJudge({...newJudge, fullName: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="judgeUsername">Username / Sign-in Pin</Label>
                      <Input 
                        id="judgeUsername" 
                        placeholder="judge6" 
                        required 
                        value={newJudge.username}
                        onChange={(e) => setNewJudge({...newJudge, username: e.target.value})}
                      />
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="ghost" onClick={() => setIsAddJudgeOpen(false)}>Cancel</Button>
                      <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold">Register Judge</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Complete Cross Tabulated Scorecard Matrix */}
            <Card className="shadow-lg border-2 border-indigo-500/10 overflow-hidden">
              <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b">
                <CardTitle className="text-lg">Cross-Tabulated Tabulations Sheet</CardTitle>
                <CardDescription>
                  Shows each judge's finalized weighted score for each contestant. Click &apos;Unlock&apos; to reopen a locked submission.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-100/50">
                      <TableHead className="font-extrabold text-slate-800">Contestant</TableHead>
                      {judges.map(j => (
                        <TableHead key={j.id} className="text-center font-extrabold text-slate-800 min-w-[150px]">
                          {j.fullName} {!j.isActive && '(Inactive)'}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contestants.filter(c => c.isActive).map(c => (
                      <TableRow key={c.id}>
                        <TableCell className="font-extrabold text-slate-900">
                          <span className="text-indigo-600 font-black mr-2">#{c.number}</span>
                          {c.name}
                        </TableCell>
                        {judges.map(j => {
                          const val = getMatrixScore(j.id, c.id);
                          const isFinal = submissions.some(s => s.judgeId === j.id && s.contestantId === c.id && s.isFinal);

                          return (
                            <TableCell key={j.id} className="text-center">
                              <div className="flex flex-col items-center gap-1.5 justify-center">
                                <span className={`font-mono text-sm font-black ${isFinal ? 'text-emerald-600' : 'text-slate-400'}`}>
                                  {val}
                                </span>
                                {isFinal && (
                                  <Button 
                                    size="xs" 
                                    variant="outline" 
                                    onClick={() => handleUnlockScores(j.id, c.id)}
                                    className="h-6 text-[10px] font-bold text-amber-600 border-amber-500/35 hover:bg-amber-50"
                                  >
                                    <Unlock className="h-2.5 w-2.5 mr-1" /> Reopen
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 4: Criteria Management Formulas */}
          <TabsContent value="criteria" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-6">
                <Card className="shadow-lg">
                  <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b">
                    <CardTitle className="text-lg">Formulas & Weights Configuration</CardTitle>
                    <CardDescription>
                      Assign relative weights to judging criteria. The total sum of weights MUST exactly equal 100%.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    <div className="space-y-4">
                      {criteria.map((cr) => (
                        <div key={cr.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200">
                          <div className="space-y-1">
                            <span className="font-extrabold text-slate-800 dark:text-slate-100">{cr.name}</span>
                            <div className="flex items-center gap-2">
                              {cr.isPrimary ? (
                                <Badge className="bg-amber-100 dark:bg-amber-950/50 text-amber-700 border-none font-semibold text-xs">
                                  Primary Tiebreaker criteria
                                </Badge>
                              ) : (
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => handleSetPrimaryCriteria(cr.id)}
                                  className="h-5 text-xs text-indigo-600 p-0 hover:bg-transparent"
                                >
                                  Make Primary Tiebreaker
                                </Button>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 self-end sm:self-auto">
                            <Input 
                              type="number" 
                              value={cr.percentage} 
                              onChange={(e) => handleCriteriaWeightChange(cr.id, e.target.value)}
                              className="w-20 text-right font-bold text-indigo-600"
                            />
                            <span className="font-bold text-slate-500">%</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t">
                      <div className="text-sm font-semibold">
                        Total Sum: {' '}
                        <span className={`font-black text-lg ${criteria.reduce((s, c) => s + c.percentage, 0) === 100 ? 'text-emerald-600' : 'text-red-500'}`}>
                          {criteria.reduce((s, c) => s + c.percentage, 0)}%
                        </span>
                        <span className="text-xs text-muted-foreground block">Required sum of active weights is 100%</span>
                      </div>
                      
                      <Button onClick={handleSaveCriteriaWeights} className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold">
                        Save Weights Configuration
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Developer Documentation */}
                <SchemaDocumentation />
              </div>

              {/* Maintenance Actions Panel */}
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
          <TabsContent value="logs" className="space-y-6">
            <Card className="shadow-lg border-2 border-indigo-500/10">
              <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b flex flex-row justify-between items-center">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <History className="h-5 w-5 text-indigo-600" /> Complete Audit Security Trail
                  </CardTitle>
                  <CardDescription>
                    Permanent auditable log of administrative bypasses, score lockouts, logins, and settings shifts.
                  </CardDescription>
                </div>
                <Button variant="outline" size="xs" onClick={() => { setLogs(getDBData<AuditLog>('pageant_logs')); }} className="gap-1.5 h-8 font-bold border-slate-300">
                  <RefreshCw className="h-3 w-3" /> Refresh Logs
                </Button>
              </CardHeader>
              <CardContent className="p-0 max-h-[500px] overflow-y-auto">
                <Table>
                  <TableHeader className="bg-slate-100/50 sticky top-0">
                    <TableRow>
                      <TableHead className="w-44 font-bold">Timestamp</TableHead>
                      <TableHead className="w-52 font-bold">Triggered By</TableHead>
                      <TableHead className="w-48 font-bold">Action Event</TableHead>
                      <TableHead className="font-bold">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map(log => (
                      <TableRow key={log.id} className="hover:bg-slate-50/50">
                        <TableCell className="font-mono text-xs text-slate-500">
                          {new Date(log.timestamp).toLocaleString()}
                        </TableCell>
                        <TableCell className="font-extrabold text-slate-800 dark:text-slate-100 text-xs">
                          {log.userFullName}
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-slate-100 border-none text-slate-700 hover:bg-slate-100 font-mono font-bold text-[10px]">
                            {log.action}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-slate-600 leading-relaxed font-medium">
                          {log.details}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};