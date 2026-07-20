"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Contestant, getDBData, getEventInfo } from '@/utils/db';
import { getGlobalVotingStatus, getGlobalVotes, recordGlobalVote, isSupabaseConfigured, supabase } from '@/utils/sync';
import { showSuccess, showError } from '@/utils/toast';
import { Trophy, CheckCircle, Sparkles, AlertTriangle, Calendar, MapPin, Database } from 'lucide-react';

export const VotePage = () => {
  const [contestants, setContestants] = useState<Contestant[]>([]);
  const [votingOpen, setVotingOpen] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [eventInfo, setEventInfo] = useState({ title: '', theme: '', branch: '', venue: '', date: '' });
  const [isLoading, setIsLoading] = useState(true);
  
  // Dialog controls
  const [selectedContestant, setSelectedContestant] = useState<Contestant | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [voteSubmitted, setVoteSubmitted] = useState(false);

  // People's Choice results (shown when closed)
  const [peopleChoiceWinner, setPeopleChoiceWinner] = useState<Contestant | null>(null);
  const [winnerVotes, setWinnerVotes] = useState(0);

  useEffect(() => {
    loadVotingState();

    // Setup real-time postgres changes subscription on pageant_settings
    const channel = supabase
      .channel('public:pageant_settings_vote_page')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pageant_settings' }, () => {
        syncVotingStatus();
      })
      .subscribe();

    // Polling interval (every 3 seconds) to ensure cellphone stays perfectly synced even without replication active
    const pollInterval = setInterval(() => {
      syncVotingStatus();
    }, 3000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(pollInterval);
    };
  }, []);

  const loadVotingState = async () => {
    setIsLoading(true);
    const activeContestants = getDBData<Contestant>('pageant_contestants').filter(c => c.isActive);
    setContestants(activeContestants);
    setEventInfo(getEventInfo());

    // Check device local storage for vote restriction (one vote per device)
    const deviceVoted = localStorage.getItem('pageant_device_voted');
    if (deviceVoted) {
      setHasVoted(true);
    }

    try {
      await syncVotingStateWithVotes(activeContestants);
    } catch (e) {
      console.warn("Initial voting status fetch failed:", e);
    }
    setIsLoading(false);
  };

  const syncVotingStatus = async () => {
    try {
      const activeContestants = getDBData<Contestant>('pageant_contestants').filter(c => c.isActive);
      await syncVotingStateWithVotes(activeContestants);
    } catch (e) {
      console.warn("Polling status update error:", e);
    }
  };

  const syncVotingStateWithVotes = async (activeContestants: Contestant[]) => {
    if (!isSupabaseConfigured) {
      setVotingOpen(false);
      return;
    }
    try {
      const status = await getGlobalVotingStatus();
      setVotingOpen(status === 'open');

      // If closed, let's compute People's Choice Winner to showcase on this page!
      if (status === 'closed') {
        const votes = await getGlobalVotes();
        if (votes.length > 0) {
          const sorted = [...votes].sort((a, b) => b.votes - a.votes);
          const top = sorted[0];
          if (top && top.votes > 0) {
            const winnerContestant = activeContestants.find(c => c.id === top.contestantId);
            if (winnerContestant) {
              setPeopleChoiceWinner(winnerContestant);
              setWinnerVotes(top.votes);
            }
          }
        } else {
          setPeopleChoiceWinner(null);
          setWinnerVotes(0);
        }
      } else {
        // Clear winner highlight if voting was reopened
        setPeopleChoiceWinner(null);
        setWinnerVotes(0);
      }
    } catch (e) {
      console.error("Failed to sync status centrally:", e);
    }
  };

  const handleVoteClick = (c: Contestant) => {
    if (!isSupabaseConfigured) {
      showError("Central database is not configured. Cannot process votes.");
      return;
    }
    if (hasVoted) {
      showError("You have already voted. Thank you for participating.");
      return;
    }
    setSelectedContestant(c);
    setShowConfirm(true);
  };

  const handleConfirmVote = async () => {
    if (!selectedContestant) return;
    
    // Verify voting status is still open globally before proceeding
    try {
      const currentStatus = await getGlobalVotingStatus();
      if (currentStatus !== 'open') {
        showError("Sorry, voting has just been closed by the Pageant Director.");
        setVotingOpen(false);
        setShowConfirm(false);
        return;
      }

      // Save vote directly to the shared Supabase database
      await recordGlobalVote(selectedContestant.id);

      // Lock device locally (only to enforce the one-device restriction)
      localStorage.setItem('pageant_device_voted', 'true');
      setHasVoted(true);

      showSuccess(`Your vote for Candidate No. ${selectedContestant.number} has been recorded successfully!`);
      setShowConfirm(false);
      setVoteSubmitted(true);
    } catch (e) {
      showError("Submission failed. Your vote was NOT saved. Please check your internet connection and try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-16">
      {/* Mini App Bar Banner */}
      <nav className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-950 text-white shadow-md py-4 px-6 sticky top-0 z-40 text-center">
        <div className="max-w-7xl mx-auto flex justify-center items-center gap-2">
          <Trophy className="h-5 w-5 text-yellow-400" />
          <span className="font-extrabold text-sm tracking-widest uppercase font-mono">CrownCast People's Choice Portal</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        
        {/* Database Status Warning */}
        {!isSupabaseConfigured && (
          <Card className="bg-amber-950/40 border-amber-500/30 text-amber-300 p-4 rounded-xl text-center flex flex-col items-center gap-2">
            <Database className="h-6 w-6 text-amber-400" />
            <p className="text-xs font-semibold">
              Central Database Not Configured. Please configure the Supabase integration inside the administrator panel first.
            </p>
          </Card>
        )}

        {/* Event Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-indigo-500/25 shadow-2xl text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-yellow-400 uppercase tracking-widest text-xs font-black">
            <Sparkles className="h-4 w-4" /> Official People's Choice Award
          </div>
          <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-100 via-yellow-300 to-yellow-100 uppercase font-serif tracking-tight">
            {eventInfo.title}
          </h1>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">{eventInfo.theme}</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-1.5 pt-3 border-t border-indigo-500/10 text-xs text-slate-300 font-semibold">
            <div className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-indigo-400" /> {eventInfo.venue}</div>
            <div className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-indigo-400" /> {eventInfo.date}</div>
            <div className="bg-indigo-600/35 border border-indigo-500/30 px-2 py-0.5 rounded text-white font-mono uppercase">Branch: {eventInfo.branch}</div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500 mx-auto mb-4"></div>
            <p className="text-slate-400 text-sm">Accessing central pageant registry...</p>
          </div>
        ) : !votingOpen ? (
          <div className="space-y-6">
            <Card className="bg-slate-950 border-red-500/20 text-white p-8 text-center space-y-4 shadow-xl border">
              <div className="inline-flex p-3 bg-red-500/10 rounded-full text-red-500 border border-red-500/20">
                <AlertTriangle className="h-10 w-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-100">Voting is now CLOSED</h3>
                <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
                  Thank you for participating! The voting portal has been safely closed by the Pageant Director.
                </p>
              </div>
            </Card>

            {/* Showcase the People's Choice Winner directly on the public page when closed! */}
            {peopleChoiceWinner && (
              <Card className="relative overflow-hidden bg-gradient-to-b from-yellow-950/40 via-slate-950 to-slate-950 border-2 border-yellow-500/40 shadow-2xl rounded-2xl max-w-md mx-auto">
                <div className="absolute top-0 inset-x-0 bg-yellow-500 text-slate-950 text-center font-black py-1 text-xs uppercase tracking-widest flex items-center justify-center gap-1">
                  <Trophy className="h-3 w-3" /> People's Choice Award Winner
                </div>
                <div className="pt-8 text-center space-y-4 p-6">
                  <div className="relative h-64 w-64 mx-auto rounded-full overflow-hidden border-4 border-yellow-500/50 shadow-2xl bg-slate-900">
                    <img 
                      src={peopleChoiceWinner.photo} 
                      alt={peopleChoiceWinner.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs uppercase font-bold text-yellow-400">Candidate #{peopleChoiceWinner.number}</span>
                    <h2 className="text-2xl font-black">{peopleChoiceWinner.name}</h2>
                    <p className="text-sm text-slate-400 font-semibold">{peopleChoiceWinner.municipality}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-800/80">
                    <span className="text-xs text-slate-400 uppercase tracking-wider block font-bold">Audited Votes Recorded</span>
                    <span className="text-3xl font-black text-yellow-400">{winnerVotes} Votes</span>
                  </div>
                </div>
              </Card>
            )}
          </div>
        ) : voteSubmitted || hasVoted ? (
          <Card className="bg-slate-950 border-emerald-500/20 text-white p-8 text-center space-y-4 shadow-xl border">
            <div className="inline-flex p-3 bg-emerald-500/10 rounded-full text-emerald-400 border border-emerald-500/20">
              <CheckCircle className="h-10 w-10" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-100">You have already voted</h3>
              <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
                Thank you for participating! Your vote has been successfully locked and saved in our secure central database.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center">
              <h2 className="text-xl font-bold">Cast Your Vote</h2>
              <p className="text-slate-400 text-xs mt-1">Select your favorite bank candidate below. Each employee is limited to exactly 1 vote.</p>
            </div>

            {/* Contestant Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {contestants.map((c) => (
                <Card 
                  key={c.id} 
                  className="bg-slate-950 border-slate-800 text-white overflow-hidden shadow-lg border-2 border-transparent hover:border-indigo-500/20 flex flex-col justify-between rounded-xl"
                >
                  <div>
                    <div className="relative h-64 bg-slate-900 overflow-hidden">
                      <img 
                        src={c.photo} 
                        alt={c.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3 bg-indigo-950/90 text-white font-black text-lg px-3 py-1.5 rounded-full border border-indigo-500/30 shadow-lg">
                        #{c.number}
                      </div>
                    </div>
                    <CardContent className="pt-4">
                      <span className="text-xs uppercase font-extrabold tracking-widest text-indigo-400">
                        {c.municipality}
                      </span>
                      <h3 className="text-xl font-black mt-1">{c.name}</h3>
                      <p className="text-xs text-slate-400 font-medium">Age: {c.age} years old</p>
                    </CardContent>
                  </div>
                  <div className="p-4 pt-0">
                    <Button 
                      onClick={() => handleVoteClick(c)}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase text-xs h-11 tracking-widest rounded-lg"
                    >
                      Vote for Candidate #{c.number}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        {selectedContestant && (
          <DialogContent className="bg-slate-950 border-slate-800 text-white">
            <DialogHeader>
              <DialogTitle className="text-xl font-black text-indigo-400 flex items-center gap-2">
                <Sparkles className="h-5 w-5" /> Confirm Vote
              </DialogTitle>
              <DialogDescription className="text-slate-400 pt-2 text-sm leading-relaxed">
                Are you sure you want to vote for <strong className="text-white font-bold">Candidate No. {selectedContestant.number} - {selectedContestant.name}</strong> of <strong className="text-white font-bold">{selectedContestant.municipality}</strong>?
                <span className="block mt-2 text-xs text-yellow-400 font-semibold text-center py-2 bg-yellow-950/20 border border-yellow-500/20 rounded-lg">⚠️ Once confirmed, your choice is final and cannot be modified.</span>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-0 mt-4 border-t border-slate-800/80 pt-4">
              <Button 
                variant="ghost" 
                onClick={() => setShowConfirm(false)}
                className="text-slate-400 hover:text-white"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleConfirmVote} 
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-black"
              >
                Confirm Vote
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
};

export default VotePage;