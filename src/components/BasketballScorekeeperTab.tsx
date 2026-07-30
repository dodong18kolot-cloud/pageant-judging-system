"use client";

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BasketballGame, BasketballTeam } from '@/utils/basketballDb';

interface BasketballScorekeeperTabProps {
  games: BasketballGame[];
  teams: BasketballTeam[];
  onUpdateScore: (game: BasketballGame) => void;
}

export const BasketballScorekeeperTab = ({ games, teams, onUpdateScore }: BasketballScorekeeperTabProps) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-white">Live Match Scorekeeper</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {games.map(g => {
          const teamA = teams.find(t => t.id === g.teamAId);
          const teamB = teams.find(t => t.id === g.teamBId);

          return (
            <Card key={g.id} className="bg-slate-950 border-slate-800 text-white shadow-md p-4 space-y-4">
              <div className="flex justify-between items-center text-xs font-mono text-slate-400 border-b border-slate-800 pb-2">
                <span>Round {g.roundNumber} - Match #{g.matchNumber}</span>
                <span className={`font-bold ${g.status === 'finished' ? 'text-emerald-400' : 'text-yellow-400'}`}>
                  {g.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-3 bg-slate-900 rounded-xl space-y-1">
                  <span className="text-xs font-bold text-indigo-400">{teamA ? teamA.name : 'TBD'}</span>
                  <div className="text-2xl font-black font-mono">{teamA ? g.scoreA : '-'}</div>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl space-y-1">
                  <span className="text-xs font-bold text-indigo-400">{teamB ? teamB.name : 'BYE / TBD'}</span>
                  <div className="text-2xl font-black font-mono">{teamB ? g.scoreB : '-'}</div>
                </div>
              </div>

              <Button 
                onClick={() => onUpdateScore(g)}
                disabled={!g.teamAId || !g.teamBId}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-9"
              >
                Update Game Score
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default BasketballScorekeeperTab;