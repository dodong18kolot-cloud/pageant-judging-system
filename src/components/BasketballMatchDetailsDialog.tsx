"use client";

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BasketballGame, BasketballTeam } from '@/utils/basketballDb';
import { Calendar, Clock, MapPin, Trophy, ArrowLeft, CheckCircle2 } from 'lucide-react';

interface BasketballMatchDetailsDialogProps {
  game: BasketballGame | null;
  teams: BasketballTeam[];
  maxRounds: number;
  onClose: () => void;
}

export const BasketballMatchDetailsDialog: React.FC<BasketballMatchDetailsDialogProps> = ({
  game,
  teams,
  maxRounds,
  onClose,
}) => {
  if (!game) return null;

  const teamA = teams.find(t => t.id === game.teamAId);
  const teamB = teams.find(t => t.id === game.teamBId);

  const getRoundLabel = (round: number) => {
    if (round === maxRounds) return 'FINALS Championship';
    if (round === maxRounds - 1) return 'Semi-Finals';
    if (round === maxRounds - 2) return 'Quarter-Finals';
    return `Round ${round}`;
  };

  const isFinished = game.status === 'finished';
  const isLive = game.status === 'live';

  const qs = game.quarterScores;

  return (
    <Dialog open={game !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-slate-950 border border-slate-800 text-white w-[92vw] max-w-lg rounded-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
        <DialogHeader className="border-b border-slate-800 pb-3">
          <div className="flex items-center justify-between">
            <Badge className="bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 uppercase text-[10px] font-mono tracking-wider">
              {getRoundLabel(game.roundNumber)} • Match #{game.matchNumber}
            </Badge>

            {isLive ? (
              <Badge className="bg-red-500 text-white font-extrabold text-xs animate-pulse">
                LIVE • {game.quarter} ({game.timeRemaining})
              </Badge>
            ) : isFinished ? (
              <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-xs flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Final Score
              </Badge>
            ) : (
              <Badge className="bg-slate-800 text-slate-400 font-bold text-xs">
                Upcoming Game
              </Badge>
            )}
          </div>
          <DialogTitle className="text-lg font-black pt-2 text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-indigo-200">
            Game Match Summary
          </DialogTitle>
        </DialogHeader>

        {/* Score Board Header Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 my-2 space-y-4 shadow-inner">
          <div className="grid grid-cols-5 items-center text-center">
            
            {/* Team A */}
            <div className="col-span-2 space-y-2 flex flex-col items-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 flex items-center justify-center bg-slate-950 shadow-lg" style={{ borderColor: teamA?.color || '#6366f1' }}>
                {teamA?.logo ? (
                  <img src={teamA.logo} alt={teamA.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-mono font-black text-lg" style={{ color: teamA?.color || '#fff' }}>
                    {teamA?.shortCode || 'A'}
                  </span>
                )}
              </div>
              <div>
                <h4 className="font-extrabold text-xs sm:text-sm text-white line-clamp-1">{teamA ? teamA.name : 'TBD'}</h4>
                <span className="text-[10px] text-slate-400 font-medium block">{teamA?.department || ''}</span>
              </div>
            </div>

            {/* Score Center */}
            <div className="col-span-1 flex flex-col items-center justify-center">
              {isFinished || isLive ? (
                <div className="space-y-1">
                  <div className="text-xl sm:text-3xl font-black font-mono tracking-tight text-yellow-400">
                    {game.scoreA} - {game.scoreB}
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">{isLive ? game.quarter : 'FINAL'}</span>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="text-xs sm:text-sm font-black text-slate-500 uppercase tracking-widest block">VS</span>
                  <Badge variant="outline" className="border-slate-700 text-[9px] text-slate-400">
                    Not yet played
                  </Badge>
                </div>
              )}
            </div>

            {/* Team B */}
            <div className="col-span-2 space-y-2 flex flex-col items-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 flex items-center justify-center bg-slate-950 shadow-lg" style={{ borderColor: teamB?.color || '#f59e0b' }}>
                {teamB?.logo ? (
                  <img src={teamB.logo} alt={teamB.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-mono font-black text-lg" style={{ color: teamB?.color || '#fff' }}>
                    {teamB?.shortCode || 'B'}
                  </span>
                )}
              </div>
              <div>
                <h4 className="font-extrabold text-xs sm:text-sm text-white line-clamp-1">{teamB ? teamB.name : 'BYE / TBD'}</h4>
                <span className="text-[10px] text-slate-400 font-medium block">{teamB?.department || ''}</span>
              </div>
            </div>

          </div>

          {/* Winner Highlight Banner if Finished */}
          {isFinished && game.winnerTeamId && (
            <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 rounded-lg p-2.5 text-center text-xs font-bold flex items-center justify-center gap-1.5">
              <Trophy className="h-4 w-4 text-yellow-400 shrink-0" />
              <span>Winner: {teams.find(t => t.id === game.winnerTeamId)?.name}</span>
            </div>
          )}
        </div>

        {/* Quarter-by-Quarter Breakdown Table */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Quarter Breakdown</h4>
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden p-3">
            <div className="grid grid-cols-6 text-center text-xs font-mono font-bold text-slate-400 border-b border-slate-800 pb-2">
              <div className="text-left">Team</div>
              <div>Q1</div>
              <div>Q2</div>
              <div>Q3</div>
              <div>Q4</div>
              <div className="text-yellow-400">Total</div>
            </div>

            {/* Team A Quarter Row */}
            <div className="grid grid-cols-6 text-center text-xs font-mono py-2 border-b border-slate-800/50 items-center">
              <div className="text-left font-bold text-slate-200 truncate pr-1">{teamA?.shortCode || 'TEAM A'}</div>
              <div>{qs?.q1A ?? '-'}</div>
              <div>{qs?.q2A ?? '-'}</div>
              <div>{qs?.q3A ?? '-'}</div>
              <div>{qs?.q4A ?? '-'}</div>
              <div className="font-black text-indigo-400 text-sm">{isFinished || isLive ? game.scoreA : '-'}</div>
            </div>

            {/* Team B Quarter Row */}
            <div className="grid grid-cols-6 text-center text-xs font-mono py-2 items-center">
              <div className="text-left font-bold text-slate-200 truncate pr-1">{teamB?.shortCode || 'TEAM B'}</div>
              <div>{qs?.q1B ?? '-'}</div>
              <div>{qs?.q2B ?? '-'}</div>
              <div>{qs?.q3B ?? '-'}</div>
              <div>{qs?.q4B ?? '-'}</div>
              <div className="font-black text-indigo-400 text-sm">{isFinished || isLive ? game.scoreB : '-'}</div>
            </div>
          </div>
        </div>

        {/* Game Date / Time / Venue Meta Details */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-400 shrink-0" />
            <span>Scheduled Date: <strong>{game.scheduledDate || 'To be announced'}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-indigo-400 shrink-0" />
            <span>Game Time: <strong>{game.time || 'TBD'}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
            <span>Location: <strong>{game.venue || 'Main Gymnasium'}</strong></span>
          </div>
        </div>

        <DialogFooter className="pt-2 border-t border-slate-800">
          <Button 
            onClick={onClose} 
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold gap-2 text-xs h-10"
          >
            <ArrowLeft className="h-4 w-4" /> Return to Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BasketballMatchDetailsDialog;