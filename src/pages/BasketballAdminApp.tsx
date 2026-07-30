"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  BasketballUser, BasketballTeam, BasketballPlayer, BasketballGame, 
  getBasketballDBData, saveBasketballDBData, getActiveBasketballSession, 
  setActiveBasketballSession, initializeBasketballDB, generateSingleEliminationBracket, 
  updateBasketballGameScore 
} from '@/utils/basketballDb';
import { showSuccess, showError } from '@/utils/toast';
import { Dribbble, KeyRound, ArrowLeft, LogOut, Plus, Pencil, Trash2, Trophy, RefreshCw, Users, ShieldAlert } from 'lucide-react';

export const BasketballAdminApp = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<BasketballUser | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Data states
  const [teams, setTeams] = useState<BasketballTeam[]>([]);
  const [players, setPlayers] = useState<BasketballPlayer[]>([]);
  const [games, setGames] = useState<BasketballGame[]>([]);
  const [activeTab, setActiveTab] = useState('teams');

  // Form Modals
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  const [newTeam, setNewTeam] = useState({ name: '', shortCode: '', department: '', color: '#6366f1' });

  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [newPlayer, setNewPlayer] = useState({ teamId: '', name: '', jerseyNumber: 0, position: 'Guard' });

  // Scorekeeper Modal State
  const [selectedGame, setSelectedGame] = useState<BasketballGame | null>(null);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [quarter, setQuarter] = useState('FINAL');
  const [status, setStatus] = useState<'upcoming' | 'live' | 'finished'>('finished');

  useEffect(() => {
    initializeBasketballDB();
    const session = getActiveBasketballSession();
    if (session) {
      setCurrentUser(session);
      loadData();
    }
  }, []);

  const loadData = () => {
    setTeams(getBasketballDBData<BasketballTeam>('basketball_teams'));
    setPlayers(getBasketballDBData<BasketballPlayer>('basketball_players'));
    setGames(getBasketballDBData<BasketballGame>('basketball_games'));
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getBasketballDBData<BasketballUser>('basketball_users');
    const matched = users.find(
      u => u.username.toLowerCase() === username.trim().toLowerCase() && 
           u.password === password && 
           u.isActive
    );

    if (matched) {
      setActiveBasketballSession(matched);
      setCurrentUser(matched);
      loadData();
      showSuccess(`Welcome back, ${matched.fullName}!`);
    } else {
      showError('Invalid credentials or inactive account.');
    }
  };

  const handleLogout = () => {
    setActiveBasketballSession(null);
    setCurrentUser(null);
  };

  const handleAddTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeam.name.trim() || !newTeam.shortCode.trim()) return;

    const created: BasketballTeam = {
      id: 'team_' + Date.now(),
      name: newTeam.name.trim(),
      shortCode: newTeam.shortCode.toUpperCase().trim(),
      department: newTeam.department.trim() || 'General Branch',
      color: newTeam.color,
      wins: 0,
      losses: 0,
      pointsFor: 0,
      pointsAgainst: 0
    };

    const updatedTeams = [...teams, created];
    saveBasketballDBData('basketball_teams', updatedTeams);
    setTeams(updatedTeams);

    // Auto update bracket schedule
    const newSchedule = generateSingleEliminationBracket(updatedTeams);
    saveBasketballDBData('basketball_games', newSchedule);
    setGames(newSchedule);

    setNewTeam({ name: '', shortCode: '', department: '', color: '#6366f1' });
    setIsTeamOpen(false);
    showSuccess(`Registered Team ${created.name} & Regenerated Tournament Bracket!`);
  };

  const handleDeleteTeam = (id: string) => {
    const filtered = teams.filter(t => t.id !== id);
    saveBasketballDBData('basketball_teams', filtered);
    setTeams(filtered);

    const newSchedule = generateSingleEliminationBracket(filtered);
    saveBasketballDBData('basketball_games', newSchedule);
    setGames(newSchedule);

    showSuccess('Team removed from tournament.');
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayer.name.trim() || !newPlayer.teamId) return;

    const created: BasketballPlayer = {
      id: 'p_' + Date.now(),
      teamId: newPlayer.teamId,
      jerseyNumber: Number(newPlayer.jerseyNumber),
      name: newPlayer.name.trim(),
      position: newPlayer.position,
      points: 0,
      rebounds: 0,
      assists: 0
    };

    const updated = [...players, created];
    saveBasketballDBData('basketball_players', updated);
    setPlayers(updated);
    setNewPlayer({ teamId: '', name: '', jerseyNumber: 0, position: 'Guard' });
    setIsPlayerOpen(false);
    showSuccess(`Added player #${created.jerseyNumber} ${created.name}!`);
  };

  const handleDeletePlayer = (id: string) => {
    const filtered = players.filter(p => p.id !== id);
    saveBasketballDBData('basketball_players', filtered);
    setPlayers(filtered);
    showSuccess('Player removed from roster.');
  };

  const handleOpenScorekeeper = (game: BasketballGame) => {
    setSelectedGame(game);
    setScoreA(game.scoreA);
    setScoreB(game.scoreB);
    setQuarter(game.quarter || 'FINAL');
    setStatus(game.status || 'finished');
  };

  const handleSaveScore = () => {
    if (!selectedGame) return;
    updateBasketballGameScore(selectedGame.id, Number(scoreA), Number(scoreB), status, quarter, '00:00');
    showSuccess('Game result recorded! Bracket and standings updated.');
    setSelectedGame(null);
    loadData();
  };

  if (currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 text-white pb-12">
        <nav className="bg-gradient-to-r from-indigo-950 via-slate-950 to-slate-900 border-b border-indigo-500/20 py-4 px-6 flex justify-between items-center sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <Dribbble className="h-6 w-6 text-indigo-400" />
            <h1 className="font-extrabold text-base tracking-wider font-mono">HOOPCAST BASKETBALL CONSOLE</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold">{currentUser.fullName}</p>
              <p className="text-xs text-indigo-400 font-mono">Role: {currentUser.role}</p>
            </div>
            <Button variant="destructive" size="sm" onClick={handleLogout} className="bg-red-600 hover:bg-red-700 font-bold text-xs">
              <LogOut className="h-3.5 w-3.5 mr-1" /> Log Out
            </Button>
          </div>
        </nav>

        <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex justify-between items-center gap-2">
              <TabsList className="bg-transparent gap-2">
                <TabsTrigger value="teams" className="font-bold text-xs">Teams Roster ({teams.length})</TabsTrigger>
                <TabsTrigger value="players" className="font-bold text-xs">Player Pool ({players.length})</TabsTrigger>
                <TabsTrigger value="scorekeeper" className="font-bold text-xs text-indigo-400">Scorekeeper Console ({games.length})</TabsTrigger>
              </TabsList>

              <Button variant="outline" size="sm" onClick={loadData} className="gap-1 border-slate-700 text-xs font-bold">
                <RefreshCw className="h-3.5 w-3.5" /> Sync Data
              </Button>
            </div>

            {/* Teams Management */}
            <TabsContent value="teams" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Tournament Teams</h3>
                <Dialog open={isTeamOpen} onOpenChange={setIsTeamOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs gap-1">
                      <Plus className="h-4 w-4" /> Register New Team
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-slate-950 border-slate-800 text-white">
                    <DialogHeader>
                      <DialogTitle>Register Basketball Team</DialogTitle>
                      <DialogDescription className="text-slate-400 text-xs">Adding teams automatically regenerates the single-elimination tournament bracket.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddTeam} className="space-y-4 pt-2">
                      <div className="space-y-1">
                        <Label>Team Name</Label>
                        <Input placeholder="HQ Panthers" required value={newTeam.name} onChange={e => setNewTeam({...newTeam, name: e.target.value})} className="bg-slate-900 border-slate-800" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label>Short Code (3 Letters)</Label>
                          <Input placeholder="PTH" maxLength={3} required value={newTeam.shortCode} onChange={e => setNewTeam({...newTeam, shortCode: e.target.value})} className="bg-slate-900 border-slate-800 uppercase" />
                        </div>
                        <div className="space-y-1">
                          <Label>Department</Label>
                          <Input placeholder="Executive" required value={newTeam.department} onChange={e => setNewTeam({...newTeam, department: e.target.value})} className="bg-slate-900 border-slate-800" />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 font-bold">Save Team</Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <Card className="bg-slate-950 border-slate-800 text-white overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-900">
                    <TableRow className="border-slate-800">
                      <TableHead className="text-slate-400 font-bold text-xs">Team</TableHead>
                      <TableHead className="text-slate-400 font-bold text-xs">Department</TableHead>
                      <TableHead className="text-slate-400 font-bold text-xs text-center">Wins/Losses</TableHead>
                      <TableHead className="text-slate-400 font-bold text-xs text-right pr-6">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teams.map(t => (
                      <TableRow key={t.id} className="border-slate-800/60">
                        <TableCell className="font-bold text-sm">
                          <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: t.color }}></span>
                            <span>{t.name} ({t.shortCode})</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-slate-400">{t.department}</TableCell>
                        <TableCell className="text-center font-mono text-xs">{t.wins}W - {t.losses}L</TableCell>
                        <TableCell className="text-right pr-6">
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteTeam(t.id)} className="text-red-400 hover:bg-red-950/40 h-8 w-8">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>

            {/* Players Management */}
            <TabsContent value="players" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Player Rosters</h3>
                <Dialog open={isPlayerOpen} onOpenChange={setIsPlayerOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs gap-1">
                      <Plus className="h-4 w-4" /> Add Player
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-slate-950 border-slate-800 text-white">
                    <DialogHeader>
                      <DialogTitle>Add Player to Roster</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddPlayer} className="space-y-4 pt-2">
                      <div className="space-y-1">
                        <Label>Select Team</Label>
                        <select 
                          required 
                          value={newPlayer.teamId} 
                          onChange={e => setNewPlayer({...newPlayer, teamId: e.target.value})} 
                          className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-xs text-white"
                        >
                          <option value="">-- Choose Team --</option>
                          {teams.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <Label>Player Name</Label>
                        <Input required value={newPlayer.name} onChange={e => setNewPlayer({...newPlayer, name: e.target.value})} className="bg-slate-900 border-slate-800" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label>Jersey #</Label>
                          <Input type="number" required value={newPlayer.jerseyNumber || ''} onChange={e => setNewPlayer({...newPlayer, jerseyNumber: Number(e.target.value)})} className="bg-slate-900 border-slate-800" />
                        </div>
                        <div className="space-y-1">
                          <Label>Position</Label>
                          <Input value={newPlayer.position} onChange={e => setNewPlayer({...newPlayer, position: e.target.value})} className="bg-slate-900 border-slate-800" />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 font-bold">Add Player</Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <Card className="bg-slate-950 border-slate-800 text-white overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-900">
                    <TableRow className="border-slate-800">
                      <TableHead className="text-slate-400 font-bold text-xs w-16 text-center">Jersey #</TableHead>
                      <TableHead className="text-slate-400 font-bold text-xs">Player Name</TableHead>
                      <TableHead className="text-slate-400 font-bold text-xs">Team</TableHead>
                      <TableHead className="text-slate-400 font-bold text-xs">Position</TableHead>
                      <TableHead className="text-slate-400 font-bold text-xs text-right pr-6">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {players.map(p => {
                      const t = teams.find(team => team.id === p.teamId);
                      return (
                        <TableRow key={p.id} className="border-slate-800/60">
                          <TableCell className="text-center font-mono font-bold text-indigo-400 text-sm">#{p.jerseyNumber}</TableCell>
                          <TableCell className="font-bold text-sm">{p.name}</TableCell>
                          <TableCell className="text-xs text-slate-300">{t ? t.name : 'Unassigned'}</TableCell>
                          <TableCell className="text-xs text-slate-400">{p.position}</TableCell>
                          <TableCell className="text-right pr-6">
                            <Button variant="ghost" size="icon" onClick={() => handleDeletePlayer(p.id)} className="text-red-400 hover:bg-red-950/40 h-8 w-8">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>

            {/* Scorekeeper Console */}
            <TabsContent value="scorekeeper" className="space-y-4">
              <h3 className="text-lg font-bold">Live Match Scorekeeper</h3>
              <p className="text-xs text-slate-400">Click &quot;Update Score&quot; to log match points and advance winners to the next bracket round.</p>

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
                        onClick={() => handleOpenScorekeeper(g)}
                        disabled={!g.teamAId || !g.teamBId}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-9"
                      >
                        Update Game Score
                      </Button>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>

        </div>

        {/* Score Update Dialog */}
        <Dialog open={selectedGame !== null} onOpenChange={open => !open && setSelectedGame(null)}>
          <DialogContent className="bg-slate-950 border-slate-800 text-white">
            <DialogHeader>
              <DialogTitle>Update Match Score</DialogTitle>
            </DialogHeader>
            {selectedGame && (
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
                  <Button onClick={handleSaveScore} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold w-full">
                    Save Match Result
                  </Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 flex flex-col justify-center items-center p-4 relative">
      <div className="absolute top-4 left-4">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="text-white/80 hover:text-white hover:bg-white/10 gap-2 font-bold text-xs"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Event Hub
        </Button>
      </div>

      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center bg-indigo-500/10 p-3 rounded-full text-indigo-400 border border-indigo-500/20 mb-2">
            <Dribbble className="h-10 w-10" />
          </div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-indigo-400 to-indigo-200 tracking-tight">
            HOOPCAST ADMIN
          </h1>
          <p className="text-xs text-slate-300">
            Basketball Official & Scorekeeper Portal
          </p>
        </div>

        <Card className="border-slate-800 bg-slate-950/90 text-white shadow-2xl">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-indigo-400" /> Sign In Credentials
            </CardTitle>
            <CardDescription className="text-slate-400 text-xs">
              Default demo admin: <code className="text-indigo-300 font-mono">hoopadmin</code> / <code className="text-indigo-300 font-mono">admin</code>
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bball-username" className="text-slate-300 text-xs">Username</Label>
                <Input
                  id="bball-username"
                  placeholder="hoopadmin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 text-white"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bball-password" className="text-slate-300 text-xs">Password</Label>
                <Input
                  id="bball-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 text-white"
                  required
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold tracking-wide">
                Sign In to Basketball Console
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default BasketballAdminApp;