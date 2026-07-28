"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { User, Contestant, Criteria, Score, Comment, Submission, getDBData, saveDBData, addAuditLog, getEventInfo } from '@/utils/db';
import { showSuccess, showError } from '@/utils/toast';
import { ArrowLeft, RefreshCw, Sparkles, Calendar, MapPin } from 'lucide-react';

import JudgeNavbar from './JudgeNavbar';
import ContestantGrid from './ContestantGrid';
import ContestantProfileCard from './ContestantProfileCard';
import ScoringForm from './ScoringForm';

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
  const [eventInfo, setEventInfo] = useState({ title: '', theme: '', branch: '', venue: '', date: '' });

  // Score states for currently selected contestant
  const [tempScores, setTempScores] = useState<Record<string, number>>({});
  const [tempComment, setTempComment] = useState('');
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const activeContestants = getDBData<Contestant>('pageant_contestants').filter(c => c.isActive);
    setContestants(activeContestants);
    setCriteria(getDBData<Criteria>('pageant_criteria').filter(cr => cr.isActive));
    setScores(getDBData<Score>('pageant_scores'));
    setComments(getDBData<Comment>('pageant_comments'));
    setSubmissions(getDBData<Submission>('pageant_submissions'));
    setEventInfo(getEventInfo());
  };

  const getContestantStatus = (contestantId: string) => {
    const sub = submissions.find(s => s.judgeId === currentUser.id && s.contestantId === contestantId);
    if (sub && sub.isFinal) return 'SUBMITTED';
    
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
    const activeCriteria = getDBData<Criteria>('pageant_criteria').filter(cr => cr.isActive);
    activeCriteria.forEach(c => {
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

  const handlePrevContestant = () => {
    if (!selectedContestant || contestants.length === 0) return;
    const currentIndex = contestants.findIndex(c => c.id === selectedContestant.id);
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) prevIndex = contestants.length - 1; // wrap around
    handleSelectContestant(contestants[prevIndex]);
  };

  const handleNextContestant = () => {
    if (!selectedContestant || contestants.length === 0) return;
    const currentIndex = contestants.findIndex(c => c.id === selectedContestant.id);
    let nextIndex = currentIndex + 1;
    if (nextIndex >= contestants.length) nextIndex = 0; // wrap around
    handleSelectContestant(contestants[nextIndex]);
  };

  const handleScoreChange = (criteriaId: string, value: string | number) => {
    let numeric = typeof value === 'number' ? value : parseFloat(value);
    if (isNaN(numeric)) numeric = 0;
    if (numeric < 0) numeric = 0;
    
    // Get max score for criteria
    const spec = criteria.find(c => c.id === criteriaId);
    const max = spec?.maxScore || 100;
    if (numeric > max) numeric = max;
    
    const updated = { ...tempScores, [criteriaId]: numeric };
    setTempScores(updated);
    
    // Auto save draft logic
    autoSaveDraft(criteriaId, numeric);
  };

  const autoSaveDraft = (criteriaId: string, val: number) => {
    if (!selectedContestant) return;
    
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
      const max = c.maxScore || 100;
      
      // Normalize score to 100 for weighted average calculation
      const scoreNormalized = (scoreValue / max) * 100;
      weightedSum += scoreNormalized * (c.percentage / 100);
    });

    return parseFloat(weightedSum.toFixed(2));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-12">
      <JudgeNavbar currentUser={currentUser} onLogout={onLogout} />

      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 space-y-6">
        
        {/* Event Information Block - responsive padding, theme, venue info */}
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-4 sm:p-6 rounded-xl sm:rounded-2xl text-white shadow-md border border-indigo-500/10 space-y-2 sm:space-y-3">
          <div className="flex items-center gap-1.5 text-indigo-300 uppercase tracking-widest text-[10px] sm:text-xs font-black">
            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Live Event Briefing
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black">{eventInfo.title}</h2>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">Theme: {eventInfo.theme}</p>
          </div>
          <div className="flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-2 pt-3 border-t border-indigo-500/20 text-[10px] sm:text-xs text-slate-300 font-semibold">
            <div className="flex items-center gap-1"><MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-indigo-400" /> Venue: {eventInfo.venue}</div>
            <div className="flex items-center gap-1"><Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-indigo-400" /> Date: {eventInfo.date}</div>
            <div className="bg-indigo-600/35 border border-indigo-500/30 px-1.5 py-0.5 rounded text-white font-mono uppercase text-[9px] sm:text-[10px]">Branch: {eventInfo.branch}</div>
          </div>
        </div>

        {!selectedContestant ? (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-950 p-4 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Welcome, Honorable Judge
                </h2>
                <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
                  Select a candidate from the roster below to score or edit draft evaluations in real-time.
                </p>
              </div>
              <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between">
                <Button variant="outline" size="sm" onClick={loadData} className="gap-1 font-bold border-slate-300 h-9 sm:h-8 text-xs">
                  <RefreshCw className="h-3.5 w-3.5" /> Sync Lists
                </Button>
                <div className="bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  Scored: {submissions.filter(s => s.judgeId === currentUser.id && s.isFinal).length} / {contestants.length}
                </div>
              </div>
            </div>

            <ContestantGrid 
              contestants={contestants}
              getContestantStatus={getContestantStatus}
              calculateTotalWeighted={calculateTotalWeighted}
              onSelectContestant={handleSelectContestant}
            />
          </div>
        ) : (
          <div className="space-y-6">
            <Button 
              variant="outline" 
              onClick={() => { setSelectedContestant(null); loadData(); }} 
              className="gap-2 text-slate-700 font-bold hover:bg-slate-100 h-10 text-xs sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" /> Return to Roster Selection
            </Button>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              <div className="lg:col-span-4">
                <ContestantProfileCard contestant={selectedContestant} />
              </div>

              <div className="lg:col-span-8">
                {(() => {
                  const subState = getContestantStatus(selectedContestant.id);
                  const isLocked = subState === 'SUBMITTED';

                  return (
                    <ScoringForm 
                      criteria={criteria}
                      tempScores={tempScores}
                      tempComment={tempComment}
                      isLocked={isLocked}
                      isSubmitOpen={isSubmitOpen}
                      setIsSubmitOpen={setIsSubmitOpen}
                      handleScoreChange={handleScoreChange}
                      handleSaveComment={handleSaveComment}
                      handleManualSaveDraft={handleManualSaveDraft}
                      handleFinalSubmit={handleFinalSubmit}
                      candidateNumber={selectedContestant.number}
                      candidateName={selectedContestant.name}
                      onPrevContestant={handlePrevContestant}
                      onNextContestant={handleNextContestant}
                    />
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

export default JudgeDashboard;