"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BasketballGame } from '@/utils/basketballDb';

interface BasketballGameDialogProps {
  game: BasketballGame | null;
  onClose: () => void;
  onSave: (gameId: string, data: { scoreA: number, scoreB: number, status: any, quarter: string }) => void;
}

export const BasketballGameDialog = ({ game, onClose, onSave }: BasketballGameDialogProps) => {
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [quarter, setQuarter] = useState('FINAL');
  const [status, setStatus] = useState<'upcoming' | 'live' | 'finished'>('finished');

  useEffect(() => {
    if (game) {
      setScoreA(game.scoreA);
      setScoreB(game.scoreB);
      setQuarter(game.quarter || 'FINAL');
      setStatus(game.status || 'finished');
    }
  }, [game]);

  const handleSave = () => {
    if (game) {
      onSave(game.id, { scoreA, scoreB, status, quarter });
    }
  };

  return (
    <Dialog open={game !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-slate-950 border-slate-800 text-white">
        <DialogHeader>
          <DialogTitle>Update Match Score</DialogTitle>
        </DialogHeader>
        {game && (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-indigo-400">Team A Score</Label>
                <Input type="number" value={scoreA} onChange={e => setScoreA(Number(e.target.value))} className="bg-slate-900 border-slate-800 text-lg font-mono font-bold" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold text-indigo-400">Team B Score</Label>
                <Input type="number" value={scoreB} onChange={e => setScoreB(Number(e.target.value))} className="bg-slate-900 border-slate-800 text-lg font-mono font-bold" />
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