"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dribbble, ArrowLeft, Trophy, Calendar, MapPin, Lock, Users, History, LayoutList } from 'lucide-react';
import { BasketballTeam, BasketballPlayer, BasketballGame, getBasketballDBData, getBasketballEventInfo, initializeBasketballDB } from '@/utils/basketballDb';
import BasketballBracket from '@/components/BasketballBracket';

export const BasketballHub = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<BasketballTeam[]>([]);
  const [players, setPlayers] = useState<BasketballPlayer[]>([]);
  const [games, setGames] = useState<BasketballGame[]>([]);
  const [eventInfo, setEventInfo] = useState({ title: '', theme: '', branch: '', venue: '', date: '' });
  const [activeTab, setActiveTab] = useState('bracket');

  useEffect(() => {
    initializeBasketballDB();
    setTeams(getBasketballDBData<BasketballTeam>('basketball_teams'));
    setPlayers(getBasketballDBData<BasketballPlayer>('basketball_players'));
    setGames(getBasketballDBData<BasketballGame>('basketball_games'));
    setEventInfo(getBasketballEventInfo());
  }, []);

  const sortedTeams = [...teams].sort((a, b) => b.wins - a.wins || (b.pointsFor - b.pointsAgainst) - (a.pointsFor - a.pointsAgainst));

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

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        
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

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex justify-center">
            <TabsList className="bg-transparent gap-2 flex-wrap">
              <TabsTrigger value="bracket" className="font-bold text-xs gap-1">
                <Trophy className="h-3.5 w-3.5" /> Bracket
              </TabsTrigger>
              <TabsTrigger value="schedule" className="font-bold text-xs gap-1">
                <LayoutList className="h-3.5 w-3.5" /> Schedule
              </TabsTrigger>
              <TabsTrigger value="rankings" className="font-bold text-xs gap-1">
                <Trophy className="h-3.5 w-3.5 text-yellow-400" /> Standings
              </TabsTrigger>
              <TabsTrigger value="history" className="font-bold text-xs gap-1">
                <History className="h-3.5 w-3.5" /> Game History
              </TabsTrigger>
              <TabsTrigger value="rosters" className="font-bold text-xs gap-1">
                <Users className="h-3.5 w-3.5" /> Player Rosters
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab 1: Bracket */}
          <TabsContent value="bracket">
            <BasketballBracket games={games} teams={teams} />
          </TabsContent>

          {/* Tab 2: Schedule of Games */}
          <TabsContent value="schedule">
            <Card className="bg-slate-950 border-slate-800 text-white overflow-hidden shadow-xl">
              <CardHeader className="bg-slate-900 border-b border-slate-800">
                <CardTitle className="text-base font-bold">Tournament Schedule & Matchups</CardTitle>
              </CardHeader>
              <Table>
                <TableHeader className="bg-slate-900/80">
                  <TableRow className="border-slate-800">
                    <TableHead className="text-slate-400 font-bold text-xs">Match</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs">Round</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs text-center">Matchup</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs text-right pr-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {games.map(g => {
                    const teamA = teams.find(t => t.id === g.teamAId);
                    const teamB = teams.find(t => t.id === g.teamBId);

                    return (
                      <TableRow key={g.id} className="border-slate-800/60">
                        <TableCell className="font-mono text-xs text-indigo-400 font-bold">Game #{g.matchNumber}</TableCell>
                        <TableCell className="text-xs text-slate-300">Round {g.roundNumber}</TableCell>
                        <TableCell className="text-center font-bold text-xs">
                          <span className="text-indigo-300">{teamA ? teamA.name : 'TBD'}</span>
                          <span className="text-slate-500 mx-2">vs</span>
                          <span className="text-indigo-300">{teamB ? teamB.name : 'BYE / TBD'}</span>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <Badge variant="outline" className={`text-[10px] font-mono ${g.status === 'finished' ? 'border-emerald-500 text-emerald-400' : 'border-slate-700 text-slate-400'}`}>
                            {g.status.toUpperCase()}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Tab 3: Rankings / Standings */}
          <TabsContent value="rankings">
            <Card className="bg-slate-950 border-slate-800 text-white overflow-hidden shadow-xl">
              <CardHeader className="bg-slate-900 border-b border-slate-800">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-400" /> League Standings
                </CardTitle>
              </CardHeader>
              <Table>
                <TableHeader className="bg-slate-900/80">
                  <TableRow className="border-slate-800">
                    <TableHead className="text-slate-400 font-bold text-xs w-16 text-center">Rank</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs">Team</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs">Department</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs text-center">Wins</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs text-center">Losses</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs text-right pr-6">PF / PA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedTeams.map((t, idx) => (
                    <TableRow key={t.id} className="border-slate-800/60">
                      <TableCell className="text-center font-mono font-bold text-slate-400 text-xs">#{idx + 1}</TableCell>
                      <TableCell className="font-bold text-xs text-indigo-300">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color }}></span>
                          <span>{t.name} ({t.shortCode})</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-slate-400">{t.department}</TableCell>
                      <TableCell className="text-center font-mono font-bold text-emerald-400 text-xs">{t.wins}</TableCell>
                      <TableCell className="text-center font-mono font-bold text-red-400 text-xs">{t.losses}</TableCell>
                      <TableCell className="text-right font-mono text-xs pr-6">{t.pointsFor} / {t.pointsAgainst}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Tab 4: Match History */}
          <TabsContent value="history">
            <Card className="bg-slate-950 border-slate-800 text-white overflow-hidden shadow-xl">
              <CardHeader className="bg-slate-900 border-b border-slate-800">
                <CardTitle className="text-base font-bold">Past Game Results</CardTitle>
              </CardHeader>
              <Table>
                <TableHeader className="bg-slate-900/80">
                  <TableRow className="border-slate-800">
                    <TableHead className="text-slate-400 font-bold text-xs">Round</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs">Team A</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs text-center">Score</TableHead>
                    <TableHead className="text-slate-400 font-bold text-xs text-right pr-6">Team B</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {games.filter(g => g.status === 'finished').map(g => {
                    const teamA = teams.find(t => t.id === g.teamAId);
                    const teamB = teams.find(t => t.id === g.teamBId);

                    return (
                      <TableRow key={g.id} className="border-slate-800/60">
                        <TableCell className="text-xs font-mono text-indigo-400">Round {g.roundNumber}</TableCell>
                        <TableCell className="font-bold text-xs">{teamA ? teamA.name : 'BYE'}</TableCell>
                        <TableCell className="text-center font-mono font-black text-sm text-yellow-400">
                          {g.scoreA} - {g.scoreB}
                        </TableCell>
                        <TableCell className="text-right pr-6 font-bold text-xs">{teamB ? teamB.name : 'BYE'}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Tab 5: Player Rosters */}
          <TabsContent value="rosters">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {teams.map(t => {
                const teamPlayers = players.filter(p => p.teamId === t.id);

                return (
                  <Card key={t.id} className="bg-slate-950 border-slate-800 text-white overflow-hidden shadow-md">
                    <CardHeader className="bg-slate-900 border-b border-slate-800 p-4">
                      <CardTitle className="text-sm font-bold flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: t.color }}></span>
                        <span>{t.name} Roster</span>
                      </CardTitle>
                    </CardHeader>
                    <Table>
                      <TableHeader className="bg-slate-900/50">
                        <TableRow className="border-slate-800">
                          <TableHead className="text-slate-400 font-bold text-[10px] w-12 text-center">#</TableHead>
                          <TableHead className="text-slate-400 font-bold text-[10px]">Name</TableHead>
                          <TableHead className="text-slate-400 font-bold text-[10px] text-right pr-4">Position</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {teamPlayers.length === 0 ? (
                          <TableRow><TableCell colSpan={3} className="text-center text-xs text-slate-500 py-4">No players registered.</TableCell></TableRow>
                        ) : (
                          teamPlayers.map(p => (
                            <TableRow key={p.id} className="border-slate-800/40">
                              <TableCell className="text-center font-mono font-bold text-indigo-400 text-xs">#{p.jerseyNumber}</TableCell>
                              <TableCell className="font-bold text-xs">{p.name}</TableCell>
                              <TableCell className="text-right pr-4 text-xs text-slate-400">{p.position}</TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
};

export default BasketballHub;