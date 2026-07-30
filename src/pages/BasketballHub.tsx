"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dribbble, ArrowLeft, Trophy, Calendar, MapPin, Shield, Lock } from 'lucide-react';
import { BasketballTeam, getBasketballDBData, getBasketballEventInfo, initializeBasketballDB } from '@/utils/basketballDb';

export const BasketballHub = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<BasketballTeam[]>([]);
  const [eventInfo, setEventInfo] = useState({ title: '', theme: '', branch: '', venue: '', date: '' });

  useEffect(() => {
    initializeBasketballDB();
    setTeams(getBasketballDBData<BasketballTeam>('basketball_teams'));
    setEventInfo(getBasketballEventInfo());
  }, []);

  const sortedTeams = [...teams].sort((a, b) => b.wins - a.wins);

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-16">
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-950 text-white shadow-md py-4 px-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="text-slate-300 hover:text-white hover:bg-slate-800 gap-2 font-bold text-xs"
          >
            <ArrowLeft className="h-4 w-4" /> Event Hub
          </Button>

          <div className="flex items-center gap-2">
            <Dribbble className="h-5 w-5 text-indigo-400" />
            <span className="font-extrabold text-xs sm:text-sm tracking-widest uppercase font-mono">HOOPCAST BASKETBALL PORTAL</span>
          </div>

          <Button 
            onClick={() => navigate('/basketball/admin')}
            variant="outline"
            size="sm"
            className="border-indigo-500/40 text-indigo-300 hover:bg-indigo-950 font-bold gap-1 text-xs"
          >
            <Lock className="h-3.5 w-3.5" /> Official Login
          </Button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-indigo-500/25 shadow-2xl text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-indigo-400 uppercase tracking-widest text-xs font-black">
            <Dribbble className="h-4 w-4" /> Official Corporate Basketball League
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 via-indigo-300 to-indigo-100 font-serif">
            {eventInfo.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">{eventInfo.theme}</p>
          
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 pt-3 border-t border-indigo-500/10 text-xs text-slate-300 font-semibold">
            <div className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-indigo-400" /> {eventInfo.venue}</div>
            <div className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-indigo-400" /> {eventInfo.date}</div>
            <div className="bg-indigo-600/35 border border-indigo-500/30 px-2 py-0.5 rounded text-white font-mono uppercase text-[10px]">League: {eventInfo.branch}</div>
          </div>
        </div>

        {/* Live Standings Table */}
        <Card className="bg-slate-950 border-slate-800 text-white shadow-xl rounded-2xl overflow-hidden">
          <CardHeader className="bg-slate-900/60 border-b border-slate-800 p-4 sm:p-6">
            <CardTitle className="text-lg font-black flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-400" /> Department Team Standings
            </CardTitle>
            <CardDescription className="text-slate-400 text-xs">
              Real-time wins and losses leaderboard for the tournament.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-900">
                <TableRow className="border-slate-800">
                  <TableHead className="text-slate-400 font-bold text-xs w-16 text-center">Rank</TableHead>
                  <TableHead className="text-slate-400 font-bold text-xs">Team</TableHead>
                  <TableHead className="text-slate-400 font-bold text-xs">Department</TableHead>
                  <TableHead className="text-slate-400 font-bold text-xs text-center w-20">Wins</TableHead>
                  <TableHead className="text-slate-400 font-bold text-xs text-center w-20">Losses</TableHead>
                  <TableHead className="text-slate-400 font-bold text-xs text-right pr-6 w-24">Win %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTeams.map((team, idx) => {
                  const totalGames = team.wins + team.losses;
                  const winPct = totalGames > 0 ? ((team.wins / totalGames) * 100).toFixed(0) : '0';

                  return (
                    <TableRow key={team.id} className="border-slate-800/60 hover:bg-slate-900/40">
                      <TableCell className="text-center font-mono font-bold text-slate-400 text-xs">#{idx + 1}</TableCell>
                      <TableCell className="font-black text-sm text-indigo-300">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: team.color }}></span>
                          <span>{team.name}</span>
                          <span className="text-[10px] font-mono text-slate-500">({team.shortCode})</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-slate-400 font-medium">{team.department}</TableCell>
                      <TableCell className="text-center font-bold text-emerald-400 font-mono text-sm">{team.wins}</TableCell>
                      <TableCell className="text-center font-bold text-red-400 font-mono text-sm">{team.losses}</TableCell>
                      <TableCell className="text-right font-black text-indigo-400 pr-6 font-mono text-sm">{winPct}%</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default BasketballHub;