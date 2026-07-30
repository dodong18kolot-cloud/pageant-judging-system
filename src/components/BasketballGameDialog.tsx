"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BasketballGame, QuarterScores } from '@/utils/basketballDb';

interface BasketballGameDialogProps {
  game: BasketballGame | null;
  onClose: () => void;
  onSave: (gameId: string, data: { scoreA: number, scoreB: number, status: any, quarter: string, scheduledDate?: string, time?: string, quarterScores?: QuarterScores }) => void;
}

export const BasketballGameDialog = ({ game, onClose, onSave }: BasketballGameDialogProps) => {
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [quarter, setQuarter] = useState('FINAL');
  const [status, setStatus] = useState<'upcoming' | 'live' | 'finished'>('finished');
  const [scheduledDate, setScheduledDate] = useState('');
  const [time, setTime] = useState('06:00 PM');

  // Quarter breakdowns
  const [q1A, setQ1A] = useState(0); const [q1B, setQ1B] = useState(0);
  const [q2A, setQ2A] = useState(0); const [q2B, setQ2B] = useState(0);
  const [q3A, setQ3A] = useState(0); const [q3B, setQ3B] = useState(0);
  const [q4A, setQ4A] = useState(0); const [q4B, setQ4B] = useState(0);

  useEffect(() => {
    if (game) {
      setScoreA(game.scoreA);
      setScoreB(game.scoreB);
      setQuarter(game.quarter || 'FINAL');
      setStatus(game.status || 'finished');
      setScheduledDate(game.scheduledDate || new Date().toISOString().split('T')[0]);
      setTime(game.time || '06:00 PM');

      const qs = game.quarterScores;
      setQ1A(qs?.q1A ?? 0); setQ1B(qs?.q1B ?? 0);
      setQ2A(qs?.q2A ?? 0); setQ2B(qs?.q2B ?? 0);
      setQ3A(qs?.q3A ?? 0); setQ3B(qs?.q3B ?? 0);
      setQ4A(qs?.q4A ?? 0); setQ4B(qs?.q4B ?? 0);
    }
  }, [game]);

  const handleSave = () => {
    if (game) {
      const quarterScores: QuarterScores = {
        q1A, q1B, q2A, q2B, q3A, q3B, q4A, q4B
      };
      onSave(game.id, { scoreA, scoreB, status, quarter, scheduledDate, time, quarterScores });
    }
  };

  return (
    <Dialog open={game !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-slate-950 border-slate-800 text-white w-[92vw] max-w-lg rounded-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Update Match Score & Schedule</DialogTitle>
        </DialogHeader>
        {game && (
          <div className="space-y-4 pt-2 text-xs">
            
            {/* Date & Time Settings */}
            <div className="grid grid-cols-2 gap-4 bg-slate-900 p-3 rounded-lg border border-slate-800">
              <div className="space-y-1">
                <Label className="text-xs text-slate-300">Scheduled Date</Label>
                <Input type="date" value={scheduledDate} onChange={e => setScheduledDate(e.target.value)} className="bg-slate-950 border-slate-800 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-slate-300">Game Time</Label>
                <Input value={time} onChange={e => setTime(e.target.value)} placeholder="06:00 PM" className="bg-slate-950 border-slate-800 text-xs" />
              </div>
            </div>

            {/* Total Score Inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-indigo-400">Team A Total Score</Label>
                <Input type="number" value={scoreA} onChange={e => setScoreA(Number(e.target.value))} className="bg-slate-900 border-slate-800 text-lg font-mono font-bold" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold text-indigo-400">Team B Total Score</Label>
                <Input type="number" value={scoreB} onChange={e => setScoreB(Number(e.target.value))} className="bg-slate-900 border-slate-800 text-lg font-mono font-bold" />
              </div>
            </div>

            {/* Quarter Scores Breakdown */}
            <div className="space-y-2 bg-slate-900 p-3 rounded-lg border border-slate-800">
              <Label className="font-bold text-slate-300 block">Quarter Scores Breakdown</Label>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <span className="text-[10px] text-slate-400 block font-mono">Q1 (A / B)</span>
                  <div className="flex gap-1 mt-1">
                    <Input type="number" value={q1A} onChange={e => setQ1A(Number(e.target.value))} className="bg-slate-950 h-8 px-1 text-center font-mono text-xs" />
                    <Input type="number" value={q1B} onChange={e => setQ1B(Number(e.target.value))} className="bg-slate-950 h-8 px-1 text-center font-mono text-xs" />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-mono">Q2 (A / B)</span>
                  <div className="flex gap-1 mt-1">
                    <Input type="number" value={q2A} onChange={e => setQ2A(Number(e.target.value))} className="bg-slate-950 h-8 px-1 text-center font-mono text-xs" />
                    <Input type="number" value={q2B} onChange={e => setQ2B(Number(e.target.value))} className="bg-slate-950 h-8 px-1 text-center font-mono text-xs" />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-mono">Q3 (A / B)</span>
                  <div className="flex gap-1 mt-1">
                    <Input type="number" value={q3A} onChange={e => setQ3A(Number(e.target.value))} className="bg-slate-950 h-8 px-1 text-center font-mono text-xs" />
                    <Input type="number" value={q3B} onChange={e => setQ3B(Number(e.target.value))} className="bg-slate-950 h-8 px-1 text-center font-mono text-xs" />
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-mono">Q4 (A / B)</span>
                  <div className="flex gap-1 mt-1">
                    <Input type="number" value={q4A} onChange={e => setQ4A(Number(e.target.value))} className="bg-slate-950 h-8 px-1 text-center font-mono text-xs" />
                    <Input type="number" value={q4B} onChange={e => setQ4B(Number(e.target.value))} className="bg-slate-950 h-8 px-1 text-center font-mono text-xs" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs">Quarter Status</Label>
                <select value={quarter} onChange={e => setQuarter(e.target.value)} className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-xs text-white">
                  <option value="Q1">Q1</option>
                  <option value="Q2">Q2</option>
                  <option value="Q3">Q3</option>
                  <option value="Q4">Q4</option>
                  <option value="OT">Overtime</option>
                  <option value="FINAL">FINAL</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Game Status</Label>
                <select value={status} onChange={e => setStatus(e.target.value as any)} className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-xs text-white">
                  <option value="upcoming">Upcoming</option>
                  <option value="live">Live</option>
                  <option value="finished">Finished</option>
                </select>
              </div>
            </div>

            <DialogFooter className="pt-4 border-t border-slate-800">
              <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold w-full">
                Save Match Result
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BasketballGameDialog;