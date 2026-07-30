"use client";

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BasketballGame, BasketballTeam } from '@/utils/basketballDb';
import { BasketballMatchDetailsDialog } from './BasketballMatchDetailsDialog';
import { Calendar, Clock, MapPin, CheckCircle2, Trophy, ChevronRight, AlertCircle } from 'lucide-react';

interface BasketballScheduleViewProps {
  games: BasketballGame[];
  teams: BasketballTeam[];
}

export const BasketballScheduleView: React.FC<BasketballScheduleViewProps> = ({ games, teams }) => {
  const [selectedGame, setSelectedGame] = useState<BasketballGame | null>(null);

  const getTeam = (id: string | null) => teams.find(t => t.id === id);

  const maxRounds = games.length > 0 ? Math.max(...games.map(g => g.roundNumber)) : 1;

  const getRoundLabel = (round: number) => {
    if (round === maxRounds) return 'Finals';
    if (round === maxRounds - 1) return 'Semi-Finals';
    if (round === maxRounds - 2) return 'Quarter-Finals';
    return `Round ${round}`;
  };

  // Helper date strings (ISO format YYYY-MM-DD)
  const getISOString = (dateObj: Date) => dateObj.toISOString().split('T')[0];

  const todayStr = getISOString(new Date());

  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrowStr = getISOString(tomorrowObj);

  // Filter games into 3 sections:
  // 1. Today's Games (scheduledDate === todayStr OR status === 'live')
  const todaysGames = games.filter(g => 
    g.status === 'live' || g.scheduledDate === todayStr
  );

  // 2. Tomorrow's Games (scheduledDate === tomorrowStr AND status !== 'finished')
  const tomorrowsGames = games.filter(g => 
    g.scheduledDate === tomorrowStr && g.status !== 'finished' && g.status !== 'live'
  );

  // 3. Previous / Finished Games (status === 'finished' OR date < todayStr), sorted most recent first
  const previousGames = games
    .filter(g => g.status === 'finished' && g.id !== (todaysGames.find(tg => tg.id === g.id)?.id))
    .sort((a, b) => {
      if (b.scheduledDate && a.scheduledDate) {
        return new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime();
      }
      return b.matchNumber - a.matchNumber;
    });

  // Empty state check
  const totalGamesCount = games.length;

  if (totalGamesCount === 0) {
    return (
      <Card className="bg-slate-950 border-slate-800 text-white p-8 text-center space-y-4 rounded-2xl shadow-xl my-6">
        <div className="inline-flex p-4 bg-indigo-500/10 rounded-full text-indigo-400 border border-indigo-500/20">
          <AlertCircle className="h-10 w-10" />
        </div>
        <div className="space-y-2 max-w-md mx-auto">
          <h3 className="text-xl font-bold text-white">No Match Schedule Generated Yet</h3>
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
            The tournament schedule will appear here once the League Director registers teams and generates the official match schedule.
          </p>
        </div>
      </Card>
    );
  }

  const renderGameCard = (game: BasketballGame) => {
    const teamA = getTeam(game.teamAId);
    const teamB = getTeam(game.teamBId);
    const isFinished = game.status === 'finished';
    const isLive = game.status === 'live';

    return (
      <Card 
        key={game.id}
        onClick={() => setSelectedGame(game)}
        className={`bg-slate-950 border-2 transition-all duration-300 shadow-lg cursor-pointer hover:scale-[1.01] hover:border-indigo-500 rounded-xl overflow-hidden ${
          isLive 
            ? 'border-red-500/80 shadow-red-500/10' 
            : isFinished 
            ? 'border-slate-800/80 hover:border-slate-600' 
            : 'border-indigo-500/30'
        }`}
      >
        {/* Card Header Meta Bar */}
        <div className="bg-slate-900/90 px-4 py-2 flex justify-between items-center text-xs border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Badge className="bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono">
              {getRoundLabel(game.roundNumber)}
            </Badge>
            <span className="text-slate-400 font-mono text-[11px]">Match #{game.matchNumber}</span>
          </div>

          <div>
            {isLive ? (
              <Badge className="bg-red-500 text-white font-extrabold text-[10px] animate-pulse">
                🔴 LIVE • {game.quarter}
              </Badge>
            ) : isFinished ? (
              <span className="text-emerald-400 font-bold text-[11px] flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> FINAL SCORE
              </span>
            ) : (
              <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1">
                <Clock className="h-3 w-3 text-indigo-400" /> {game.time || 'TBD'}
              </span>
            )}
          </div>
        </div>

        {/* Teams & Score Row */}
        <CardContent className="p-4 space-y-3">
          <div className="grid grid-cols-12 items-center gap-2">
            
            {/* Team A */}
            <div className="col-span-5 flex items-center gap-2.5 truncate">
              <span 
                className="w-3 h-3 rounded-full shrink-0 shadow-sm" 
                style={{ backgroundColor: teamA?.color || '#6366f1' }}
              ></span>
              <div className="truncate">
                <h4 className="font-extrabold text-xs sm:text-sm text-white truncate">
                  {teamA ? teamA.name : 'TBD'}
                </h4>
                <p className="text-[10px] text-slate-400 truncate">{teamA?.department || ''}</p>
              </div>
            </div>

            {/* Score / VS Center Column */}
            <div className="col-span-2 text-center">
              {isFinished || isLive ? (
                <div className="font-black font-mono text-base sm:text-lg text-yellow-400 bg-slate-900 py-1 px-2 rounded-lg border border-slate-800">
                  {game.scoreA} - {game.scoreB}
                </div>
              ) : (
                <span className="text-xs font-black text-slate-500 font-mono">VS</span>
              )}
            </div>

            {/* Team B */}
            <div className="col-span-5 flex items-center justify-end gap-2.5 truncate text-right">
              <div className="truncate">
                <h4 className="font-extrabold text-xs sm:text-sm text-white truncate">
                  {teamB ? teamB.name : 'BYE / TBD'}
                </h4>
                <p className="text-[10px] text-slate-400 truncate">{teamB?.department || ''}</p>
              </div>
              <span 
                className="w-3 h-3 rounded-full shrink-0 shadow-sm" 
                style={{ backgroundColor: teamB?.color || '#f59e0b' }}
              ></span>
            </div>

          </div>

          {/* Footer Info & Tap Action prompt */}
          <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-[11px] text-slate-400">
            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-indigo-400 shrink-0" />
              <span className="truncate max-w-[180px] sm:max-w-none">{game.venue}</span>
            </div>
            <span className="text-indigo-400 font-bold flex items-center hover:underline">
              View Summary <ChevronRight className="h-3 w-3" />
            </span>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* 1. TODAY'S GAMES SECTION */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-indigo-500/30 pb-2">
          <Calendar className="h-5 w-5 text-indigo-400" />
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-wide text-white">
            Today's Games
          </h2>
          <Badge className="bg-indigo-600 text-white font-mono text-xs ml-auto">
            {todaysGames.length} Scheduled
          </Badge>
        </div>

        {todaysGames.length === 0 ? (
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 text-center text-xs text-slate-400">
            No games scheduled for today. Check tomorrow's schedule below!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {todaysGames.map(g => renderGameCard(g))}
          </div>
        )}
      </div>

      {/* 2. TOMORROW'S GAMES SECTION */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-2 border-b border-indigo-500/30 pb-2">
          <Clock className="h-5 w-5 text-yellow-400" />
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-wide text-white">
            Tomorrow's Games
          </h2>
          <Badge className="bg-slate-800 text-slate-300 font-mono text-xs ml-auto">
            {tomorrowsGames.length} Scheduled
          </Badge>
        </div>

        {tomorrowsGames.length === 0 ? (
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 text-center text-xs text-slate-400">
            No games currently listed for tomorrow.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tomorrowsGames.map(g => renderGameCard(g))}
          </div>
        )}
      </div>

      {/* 3. PREVIOUS / PAST GAMES SECTION */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
          <Trophy className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg sm:text-xl font-black uppercase tracking-wide text-white">
            Previous Games
          </h2>
          <Badge className="bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-mono text-xs ml-auto">
            {previousGames.length} Completed
          </Badge>
        </div>

        {previousGames.length === 0 ? (
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 text-center text-xs text-slate-400">
            No previous games played yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {previousGames.map(g => renderGameCard(g))}
          </div>
        )}
      </div>

      {/* Match Details Dialog View */}
      <BasketballMatchDetailsDialog 
        game={selectedGame}
        teams={teams}
        maxRounds={maxRounds}
        onClose={() => setSelectedGame(null)}
      />
    </div>
  );
};

export default BasketballScheduleView;