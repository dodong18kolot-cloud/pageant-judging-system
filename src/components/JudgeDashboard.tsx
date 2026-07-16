"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { User, Contestant, Criteria, Score, Comment, Submission, getDBData, saveDBData, addAuditLog } from '@/utils/db';
import { showSuccess, showError } from '@/utils/toast';
import { CheckCircle2, AlertTriangle, HelpCircle, Save, FileSignature, ArrowLeft, Trophy, FileText, UserSquare2, RefreshCw } from 'lucide-react';

interface JudgeDashboardProps {
  currentUser: User;
  onLogout: () => void;
}

export const JudgeDashboard = ({ currentUser, onLogout }: JudgeDashboardProps) => {
  const [contestants, setContestants] = useState<Contestant[]>([]);
  const [criteria, setCriteria] = useState<Criteria[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedContestant, setSelectedContestant] = useState<Contestant | null>(null);

  // Score states for currently selected contestant
  const [tempScores, setTempScores] = useState<Record<string, number>>({});
  const [tempComment, setTempComment] = useState('');
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setContestants(getDBData<Contestant>('pageant_contestants').filter(c => c.isActive));
    setCriteria(getDBData<Criteria>('pageant_criteria').filter(cr => cr.isActive));
    setScores(getDBData<Score>('pageant_scores'));
    setComments(getDBData<Comment>('pageant_comments'));
    setSubmissions(getDBData<Submission>('pageant_submissions'));
  };

  const getContestantStatus = (contestantId: string) => {
    const sub = submissions.find(s => s.judgeId === currentUser.id && s.contestantId === contestantId);
    if (sub && sub.isFinal) return 'SUBMITTED';
    
    // Check if there are saved drafts
    const savedScores = scores.filter(s => s.judgeId === currentUser.id && s.contestantId === contestantId);
    if (savedScores.length > 0) return 'DRAFT';
    return 'NOT_STARTED';
  };

  const handleSelectContestant = (contestant: Contestant) => {
    setSelectedContestant(contestant);
    
    // Load existing scores
    const existingScores = scores.filter(
      s => s.judgeId === currentUser.id && s.contestantId === contestant.id
    );
    const scoreMap: Record<string, number> = {};
    criteria.forEach(c => {
      const found = existingScores.find(s => s.criteriaId === c.id);
      scoreMap[c.id] = found ? found.score : 0;
    });
    setTempScores(scoreMap);

    // Load existing comment
    const existingComment = comments.find(
      c => c.judgeId === currentUser.id && c.contestantId === contestant.id
    );
    setTempComment(existingComment ? existingComment.comment : '');
  };

  const handleScoreChange = (criteriaId: string, value: string | number) => {
    let numeric = typeof value === 'number' ? value : parseFloat(value);
    if (isNaN(numeric)) numeric = 0;
    if (numeric < 0) numeric = 0;
    if (numeric > 100) numeric = 100;
    
    const updated = { ...tempScores, [criteriaId]: numeric };
    setTempScores(updated);
    
    // Auto save draft logic
    autoSaveDraft(criteriaId, numeric);
  };

  const autoSaveDraft = (criteriaId: string, val: number) => {
    if (!selectedContestant) return;
    
    // Double check that it's not locked
    const isLocked = submissions.some(
      s => s.judgeId === currentUser.id && s.contestantId === selectedContestant.id && s.isFinal
    );
    if (isLocked) return;

    const allScores = getDBData<Score>('pageant_scores');
    const existingIndex = allScores.findIndex(
      s => s.judgeId === currentUser.id && 
           s.contestantId === selectedContestant.id && 
           s.criteriaId === criteriaId
    );

    const scoreData: Score = {
      id: existingIndex >= 0 ? allScores[existingIndex].id : 'sc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      judgeId: currentUser.id,
      contestantId: selectedContestant.id,
      criteriaId,
      score: val
    };

    if (existingIndex >= 0) {
      allScores[existingIndex] = scoreData;
    } else {
      allScores.push(scoreData);
    }

    saveDBData('pageant_scores', allScores);
    setScores(allScores);
  };

  const handleSaveComment = (val: string) => {
    setTempComment(val);
    if (!selectedContestant) return;

    const allComments = getDBData<Comment>('pageant_comments');
    const existingIndex = allComments.findIndex(
      c => c.judgeId === currentUser.id && c.contestantId === selectedContestant.id
    );

    const commentData: Comment = {
      id: existingIndex >= 0 ? allComments[existingIndex].id : 'cm_' + Date.now(),
      judgeId: currentUser.id,
      contestantId: selectedContestant.id,
      comment: val
    };

    if (existingIndex >= 0) {
      allComments[existingIndex] = commentData;
    } else {
      allComments.push(commentData);
    }

    saveDBData('pageant_comments', allComments);
    setComments(allComments);
  };

  const handleManualSaveDraft = () => {
    showSuccess('All scoring updates and comments successfully saved as draft!');
    addAuditLog(currentUser.id, currentUser.fullName, 'SAVE_DRAFT', `Saved draft scores for Candidate #${selectedContestant?.number} ${selectedContestant?.name}`);
    loadData();
  };

  const handleFinalSubmit = () => {
    if (!selectedContestant) return;

    // Validate that all criteria have been scored (above 0 or explicitly entered)
    const activeCriteria = criteria.filter(c => c.isActive);
    const missingScore = activeCriteria.some(c => (tempScores[c.id] || 0) <= 0);

    if (missingScore) {
      showError('Please assign a score greater than 0 to all criteria before final submission.');
      setIsSubmitOpen(false);
      return;
    }

    const allSubmissions = getDBData<Submission>('pageant_submissions');
    const existingIndex = allSubmissions.findIndex(
      s => s.judgeId === currentUser.id && s.contestantId === selectedContestant.id
    );

    const submissionData: Submission = {
      id: existingIndex >= 0 ? allSubmissions[existingIndex].id : 'sub_' + Date.now(),
      judgeId: currentUser.id,
      contestantId: selectedContestant.id,
      isFinal: true,
      submittedAt: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      allSubmissions[existingIndex] = submissionData;
    } else {
      allSubmissions.push(submissionData);
    }

    saveDBData('pageant_submissions', allSubmissions);
    setSubmissions(allSubmissions);

    addAuditLog(
      currentUser.id,
      currentUser.fullName,
      'SCORE_SUBMIT',
      `Submitted finalized scores for Candidate #${selectedContestant.number} - Total weighted score recalculated instantly.`
    );

    showSuccess(`Scores successfully locked and submitted for ${selectedContestant.name}!`);
    setIsSubmitOpen(false);
    setSelectedContestant(null);
    loadData();
  };

  const calculateTotalWeighted = (contestantId: string) => {
    const activeCriteria = criteria.filter(c => c.isActive);
    const totalPercentage = activeCriteria.reduce((sum, c) => sum + c.percentage, 0);
    if (totalPercentage === 0) return 0;

    let weightedSum = 0;
    activeCriteria.forEach(c => {
      const scoreObj = scores.find(
        s => s.judgeId === currentUser.id && s.contestantId === contestantId && s.criteriaId === c.id
      );
      const scoreValue = scoreObj ? scoreObj.score : 0;
      weightedSum += scoreValue * (c.percentage / 100);
    });

    return parseFloat(weightedSum.toFixed(2));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-12">
      {/* Navigation Header */}
      <nav className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-950 text-white shadow-md py-4 px-6 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-400" />
            <h1 className="font-extrabold text-lg tracking-wider">CROWNCAST JUDGING PORTAL</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:block text-right">
              <p className="text-sm font-semibold">{currentUser.fullName}</p>
              <p className="text-xs text-yellow-400 font-mono">Role: Official Pageant Judge</p>
            </div>
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={onLogout}
              className="bg-red-600 hover:bg-red-700 font-semibold"
            >
              Log Out
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {!selectedContestant ? (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-950 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Welcome, Honorable Judge
                </h2>
                <p className="text-muted-foreground text-sm">
                  Select a candidate from the roster below to score or edit draft evaluations in real-time.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={loadData} className="gap-1">
                  <RefreshCw className="h-4 w-4" /> Refresh Lists
                </Button>
                <div className="bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Scored: {submissions.filter(s => s.judgeId === currentUser.id && s.isFinal).length} / {contestants.length}
                </div>
              </div>
            </div>

            {/* Grid of Contestants */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {contestants.map((c) => {
                const status = getContestantStatus(c.id);
                const scoreValue = calculateTotalWeighted(c.id);

                return (
                  <Card 
                    key={c.id} 
                    className="overflow-hidden hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-indigo-500/20 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-56 bg-slate-100 overflow-hidden">
                        <img 
                          src={c.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'} 
                          alt={c.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 bg-slate-950/80 text-white font-black text-lg px-3 py-1.5 rounded-full shadow-lg border border-white/20">
                          #{c.number}
                        </div>
                        <div className="absolute top-3 right-3">
                          {status === 'SUBMITTED' && (
                            <Badge className="bg-emerald-500 hover:bg-emerald-600 border-none text-white font-bold py-1 px-2.5">
                              Submitted
                            </Badge>
                          )}
                          {status === 'DRAFT' && (
                            <Badge className="bg-amber-500 hover:bg-amber-600 border-none text-white font-bold py-1 px-2.5">
                              Draft Saved
                            </Badge>
                          )}
                          {status === 'NOT_STARTED' && (
                            <Badge className="bg-slate-400 hover:bg-slate-500 border-none text-white font-bold py-1 px-2.5">
                              Not Started
                            </Badge>
                          )}
                        </div>
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-12 text-white">
                          <p className="text-xs uppercase font-extrabold tracking-widest text-yellow-400">
                            Candidate Profile
                          </p>
                          <h3 className="text-xl font-bold line-clamp-1">{c.name}</h3>
                          <p className="text-xs text-slate-300 line-clamp-1">{c.municipality}</p>
                        </div>
                      </div>
                      <CardContent className="pt-4 pb-2 text-sm space-y-2">
                        <div className="flex justify-between text-muted-foreground">
                          <span>Age:</span>
                          <span className="font-semibold text-slate-900 dark:text-white">{c.age} Years Old</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground border-t pt-2">
                          <span>Weighted Score:</span>
                          <span className="font-extrabold text-indigo-600 dark:text-indigo-400 text-base">
                            {scoreValue > 0 ? `${scoreValue}%` : 'N/A'}
                          </span>
                        </div>
                      </CardContent>
                    </div>
                    <CardFooter className="pt-2">
                      <Button 
                        onClick={() => handleSelectContestant(c)}
                        className={`w-full font-bold ${
                          status === 'SUBMITTED' 
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700' 
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        }`}
                      >
                        {status === 'SUBMITTED' ? 'View Final Score Sheet' : 'Evaluate & Score Candidate'}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Back Navigation Bar */}
            <Button 
              variant="outline" 
              onClick={() => { setSelectedContestant(null); loadData(); }} 
              className="gap-2 text-slate-700 font-bold hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4" /> Return to Roster Selection
            </Button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Contestant Details Card */}
              <div className="lg:col-span-4 space-y-6">
                <Card className="overflow-hidden shadow-md">
                  <div className="relative h-80 bg-slate-100">
                    <img 
                      src={selectedContestant.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'} 
                      alt={selectedContestant.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4 bg-slate-950/90 text-white font-black text-2xl px-4 py-2 rounded-full border border-white/25 shadow-2xl">
                      #{selectedContestant.number}
                    </div>
                  </div>
                  <CardHeader className="bg-white dark:bg-slate-950 border-t">
                    <div className="text-xs uppercase font-extrabold tracking-widest text-indigo-600 dark:text-indigo-400">
                      Now Scoring
                    </div>
                    <CardTitle className="text-2xl font-black">{selectedContestant.name}</CardTitle>
                    <CardDescription className="text-slate-500 font-medium">
                      Representing: {selectedContestant.municipality} • Age: {selectedContestant.age}
                    </CardDescription>
                  </CardHeader>
                </Card>

                <Alert className="bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/30 text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="h-5 w-5" />
                  <AlertTitle className="font-bold">Important Scoring Guideline</AlertTitle>
                  <AlertDescription className="text-xs">
                    Please key in values from 0.0 to 100.0. Real-time auto-saving occurs. Once scores are submitted, changes are locked out unless unlocked by the Pageant Director.
                  </AlertDescription>
                </Alert>
              </div>

              {/* Scoring Entry Panel */}
              <div className="lg:col-span-8">
                {(() => {
                  const subState = getContestantStatus(selectedContestant.id);
                  const isLocked = subState === 'SUBMITTED';

                  return (
                    <Card className="shadow-lg border-t-4 border-indigo-600">
                      <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b flex flex-row justify-between items-center">
                        <div>
                          <CardTitle className="text-lg">Evaluations & Criteria Ratings</CardTitle>
                          <CardDescription>Provide professional scores according to definitions.</CardDescription>
                        </div>
                        {isLocked && (
                          <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-1 px-3">
                            Locked & Submitted
                          </Badge>
                        )}
                      </CardHeader>
                      <CardContent className="p-6 space-y-6">
                        {criteria.map((cr) => (
                          <div key={cr.id} className="p-4 bg-slate-100/55 dark:bg-slate-900/50 rounded-xl space-y-3 border border-slate-200/50 dark:border-slate-800/50">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1">
                              <div className="flex items-center gap-2">
                                <Label className="text-base font-bold text-slate-950 dark:text-slate-100">
                                  {cr.name}
                                </Label>
                                <Badge className="bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border-none font-semibold text-xs">
                                  Weight: {cr.percentage}%
                                </Badge>
                                {cr.isPrimary && (
                                  <Badge className="bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 border-none font-semibold text-xs">
                                    Tiebreaker Primary
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2 self-end sm:self-auto">
                                <Input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.1"
                                  placeholder="0.0"
                                  value={tempScores[cr.id] !== undefined ? tempScores[cr.id] : ''}
                                  onChange={(e) => handleScoreChange(cr.id, e.target.value)}
                                  disabled={isLocked}
                                  className="w-24 text-right font-black text-lg text-indigo-600 bg-white border-slate-300"
                                />
                                <span className="font-extrabold text-slate-500">/ 100</span>
                              </div>
                            </div>
                            
                            {/* Visual Slider Slider Assistant for Ease of Tablets */}
                            {!isLocked && (
                              <div className="flex items-center gap-4 pt-1">
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  step="1"
                                  value={tempScores[cr.id] || 0}
                                  onChange={(e) => handleScoreChange(cr.id, Number(e.target.value))}
                                  className="w-full accent-indigo-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                                />
                                <span className="text-xs text-muted-foreground min-w-[40px] text-right font-mono">
                                  {tempScores[cr.id] || 0}%
                                </span>
                              </div>
                            )}
                          </div>
                        ))}

                        {/* Professional Comments Section */}
                        <div className="space-y-2 pt-4 border-t">
                          <Label htmlFor="comments" className="font-bold text-slate-800 dark:text-slate-100">
                            Official Qualitative Comments
                          </Label>
                          <Textarea
                            id="comments"
                            rows={3}
                            placeholder="Add commentary explaining decision points, notes on elegance, posture, poise etc..."
                            value={tempComment}
                            onChange={(e) => handleSaveComment(e.target.value)}
                            disabled={isLocked}
                            className="bg-white border-slate-300 text-slate-900"
                          />
                        </div>
                      </CardContent>

                      <CardFooter className="bg-slate-50 dark:bg-slate-950/30 p-6 flex flex-col sm:flex-row justify-between items-center gap-4 border-t">
                        <div className="text-center sm:text-left">
                          <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">
                            Total Score Computed
                          </p>
                          <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
                            {(() => {
                              const activeCriteria = criteria.filter(c => c.isActive);
                              let sum = 0;
                              activeCriteria.forEach(c => {
                                sum += (tempScores[c.id] || 0) * (c.percentage / 100);
                              });
                              return sum.toFixed(2);
                            })()}%
                          </p>
                        </div>

                        {!isLocked ? (
                          <div className="flex gap-2 w-full sm:w-auto">
                            <Button 
                              variant="outline" 
                              onClick={handleManualSaveDraft}
                              className="font-bold gap-1 flex-1 sm:flex-none border-slate-300"
                            >
                              <Save className="h-4 w-4" /> Save Draft
                            </Button>

                            <Dialog open={isSubmitOpen} onOpenChange={setIsSubmitOpen}>
                              <DialogTrigger asChild>
                                <Button className="font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white gap-1 flex-1 sm:flex-none">
                                  <FileSignature className="h-4 w-4" /> Submit & Lock Score
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                  <DialogTitle className="flex items-center gap-2 text-amber-600">
                                    <AlertTriangle className="h-5 w-5" /> Double-Check Submission Details
                                  </DialogTitle>
                                  <DialogDescription>
                                    Are you absolutely sure you want to finalize and lock the scores for Candidate #{selectedContestant.number}, {selectedContestant.name}?
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg text-sm border">
                                  <div className="flex justify-between font-bold border-b pb-2">
                                    <span>Candidate:</span>
                                    <span className="text-indigo-600">#{selectedContestant.number} {selectedContestant.name}</span>
                                  </div>
                                  <div className="space-y-1">
                                    {criteria.map(cr => (
                                      <div key={cr.id} className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                                        <span>{cr.name}:</span>
                                        <span className="font-mono font-bold">{tempScores[cr.id] || 0} pts ({cr.percentage}%)</span>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="flex justify-between font-black text-base border-t pt-2">
                                    <span>Weighted Total:</span>
                                    <span className="text-emerald-600">
                                      {(() => {
                                        const activeCriteria = criteria.filter(c => c.isActive);
                                        let sum = 0;
                                        activeCriteria.forEach(c => {
                                          sum += (tempScores[c.id] || 0) * (c.percentage / 100);
                                        });
                                        return sum.toFixed(2);
                                      })()}%
                                    </span>
                                  </div>
                                </div>
                                <DialogFooter className="gap-2 sm:gap-0">
                                  <Button variant="ghost" onClick={() => setIsSubmitOpen(false)} className="font-bold">
                                    Cancel
                                  </Button>
                                  <Button onClick={handleFinalSubmit} className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold">
                                    Lock Score Permanently
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          </div>
                        ) : (
                          <Button 
                            variant="outline" 
                            disabled 
                            className="bg-slate-100 border-none font-bold text-slate-500 gap-1"
                          >
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Scoring Complete & Locked
                          </Button>
                        )}
                      </CardFooter>
                    </Card>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};