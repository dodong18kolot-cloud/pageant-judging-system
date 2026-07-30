"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BasketballGame, BasketballTeam } from '@/utils/basketballDb';
import { Trophy, Dribbble, CheckCircle2 } from 'lucide-react';

interface BasketballBracketProps {
  games: BasketballGame[];
  teams: BasketballTeam[];
}

export const BasketballBracket: React.FC<BasketballBracketProps> = ({ games, teams }) => {
  const getTeam = (id: string | null) => teams.find(t => t.id === id);

  // Group games by round
  const roundNumbers = Array.from(new Set(games.map(g => g.roundNumber))).sort((a, b) => a - b);
  const maxRound = Math.max(...roundNumbers, 1);

  const getRoundLabel = (round: number, totalRounds: number) => {
    if (round === totalRounds) return '🏆 FINALS';
    if (round === totalRounds - 1) return 'SEMI-FINALS';
    if (round === totalRounds - 2) return 'QUARTER-FINALS';
    return `ROUND ${round}`;
  };

  const finalGame = games.find(g => g.roundNumber === maxRound);
  const championTeam = finalGame && finalGame.status === 'finished' ? getTeam(finalGame.winnerTeamId) : null;

  return (
    <div className="space-y-8">
      {/* Champion Banner if Tournament Finished */}
      {championTeam && (
        <Card className="bg-gradient-to-r from-amber-500/20 via-yellow-500/30 to-amber-500/20 border-2 border-yellow-500 text-white shadow-2xl p-6 text-center rounded-2xl animate-pulse">
          <div className="flex flex-col items-center gap-2">
            <Trophy className="h-12 w-12 text-yellow-400" />
            <Badge className="bg-yellow-500 text-slate-950 font-black text-xs uppercase px-3 py-1">
              TOURNAMENT CHAMPION
            </Badge>
            <h2 className="text-3xl font-black text-yellow-300">{championTeam.name}</h2>
            <p className="text-xs text-slate-300 font-semibold">{championTeam.department}</p>
          </div>
        </Card>
      )}

      {/* Visual Bracket Grid */}
      <div className="overflow-x-auto pb-6 scrollbar-thin">
        <div className="flex gap-6 min-w-[750px] justify-center items-stretch">
          {roundNumbers.map((roundNum) => {
            const roundGames = games
              .filter(g => g.roundNumber === roundNum)
              .sort((a, b) => a.matchNumber - b.matchNumber);

            return (
              <div key={roundNum} className="flex-1 flex flex-col justify-around gap-6 min-w-[220px]">
                {/* Round Header */}
                <div className="text-center pb-2 border-b border-indigo-500/30">
                  <span className="text-xs font-black font-mono tracking-widest uppercase text-indigo-400">
                    {getRoundLabel(roundNum, maxRound)}
                  </span>
                </div>

                {/* Match Cards in this round */}
                <div className="flex flex-col justify-around h-full gap-4">
                  {roundGames.map((game) => {
                    const teamA = getTeam(game.teamAId);
                    const teamB = getTeam(game.teamBId);
                    const isFinished = game.status === 'finished';
                    const isLive = game.status === 'live';

                    return (
                      <Card 
                        key={game.id} 
                        className={`bg-slate-950 border-2 transition-all shadow-md overflow-hidden ${
                          isLive 
                            ? 'border-indigo-500 shadow-indigo-500/20' 
                            : isFinished 
                            ? 'border-slate-800 opacity-90' 
                            : 'border-slate-800'
                        }`}
                      >
                        <div className="bg-slate-900/80 px-3 py-1 flex justify-between items-center text-[10px] font-mono border-b border-slate-800">
                          <span className="text-slate-400">Match #{game.matchNumber}</span>
                          {isLive ? (
                            <Badge className="bg-red-500 text-white font-extrabold text-[9px] animate-pulse py-0 px-1.5">
                              LIVE • {game.quarter}
                            </Badge>
                          ) : isFinished ? (
                            <span className="text-emerald-400 font-bold flex items-center gap-1">
                              <CheckCircle2 className="h-2.5 w-2.5" /> FINAL
                            </span>
                          ) : (
                            <span className="text-slate-500">UPCOMING</span>
                          )}
                        </div>

                        <CardContent className="p-2.5 space-y-2">
                          {/* Team A */}
                          <div className={`flex justify-between items-center p-1.5 rounded-lg text-xs ${
                            game.winnerTeamId === game.teamAId && isFinished ? 'bg-indigo-950/60 font-black text-indigo-300 border border-indigo-500/40' : 'text-slate-300'
                          }`}>
                            <div className="flex items-center gap-1.5 truncate">
                              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: teamA?.color || '#475569' }}></span>
                              <span className="truncate">{teamA ? teamA.name : 'TBD'}</span>
                            </div>
                            <span className="font-mono font-black text-sm ml-2">{teamA ? game.scoreA : '-'}</span>
                          </div>

                          {/* Team B */}
                          <div className={`flex justify-between items-center p-1.5 rounded-lg text-xs ${
                            game.winnerTeamId === game.teamBId && isFinished ? 'bg-indigo-950/60 font-black text-indigo-300 border border-indigo-500/40' : 'text-slate-300'
                          }`}>
                            <div className="flex items-center gap-1.5 truncate">
                              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: teamB?.color || '#475569' }}></span>
                              <span className="truncate">{teamB ? teamB.name : 'BYE / TBD'}</span>
                            </div>
                            <span className="font-mono font-black text-sm ml-2">{teamB ? game.scoreB : '-'}</span>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BasketballBracket;