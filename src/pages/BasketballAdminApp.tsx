"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BasketballUser, BasketballTeam, BasketballPlayer, BasketballGame, 
  getBasketballDBData, saveBasketballDBData, getActiveBasketballSession, 
  setActiveBasketballSession, initializeBasketballDB, generateSingleEliminationBracket, 
  updateBasketballGameScore 
} from '@/utils/basketballDb';
import { showSuccess, showError } from '@/utils/toast';
import { Dribbble, KeyRound, ArrowLeft, RefreshCw, Calendar } from 'lucide-react';

import BasketballAdminNavbar from '@/components/BasketballAdminNavbar';
import BasketballTeamsTab from '@/components/BasketballTeamsTab';
import BasketballPlayersTab from '@/components/BasketballPlayersTab';
import BasketballScorekeeperTab from '@/components/BasketballScorekeeperTab';
import BasketballScheduleTab from '@/components/BasketballScheduleTab';
import BasketballGameDialog from '@/components/BasketballGameDialog';

export const BasketballAdminApp = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<BasketballUser | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [teams, setTeams] = useState<BasketballTeam[]>([]);
  const [players, setPlayers] = useState<BasketballPlayer[]>([]);
  const [games, setGames] = useState<BasketballGame[]>([]);
  const [activeTab, setActiveTab] = useState('schedule');
  const [editingGame, setEditingGame] = useState<BasketballGame | null>(null);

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
           u.password === password && u.isActive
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

  const onAddTeam = (info: { name: string; shortCode: string; department: string; color: string }) => {
    const created: BasketballTeam = {
      id: 'team_' + Date.now(),
      name: info.name,
      shortCode: info.shortCode.toUpperCase(),
      department: info.department,
      color: info.color,
      wins: 0, losses: 0, pointsFor: 0, pointsAgainst: 0
    };
    const updated = [...teams, created];
    saveBasketballDBData('basketball_teams', updated);
    const newSchedule = generateSingleEliminationBracket(updated);
    saveBasketballDBData('basketball_games', newSchedule);
    setTeams(updated);
    setGames(newSchedule);
    showSuccess('Team registered and bracket regenerated!');
  };

  const onDeleteTeam = (id: string) => {
    const filtered = teams.filter(t => t.id !== id);
    saveBasketballDBData('basketball_teams', filtered);
    const newSchedule = generateSingleEliminationBracket(filtered);
    saveBasketballDBData('basketball_games', newSchedule);
    setTeams(filtered);
    setGames(newSchedule);
    showSuccess('Team removed.');
  };

  const onAddPlayer = (info: { teamId: string; name: string; jerseyNumber: number; position: string }) => {
    const created: BasketballPlayer = {
      id: 'p_' + Date.now(),
      ...info,
      points: 0, rebounds: 0, assists: 0
    };
    const updated = [...players, created];
    saveBasketballDBData('basketball_players', updated);
    setPlayers(updated);
    showSuccess('Player added.');
  };

  const onDeletePlayer = (id: string) => {
    const filtered = players.filter(p => p.id !== id);
    saveBasketballDBData('basketball_players', filtered);
    setPlayers(filtered);
    showSuccess('Player removed.');
  };

  const onSaveGame = (gameId: string, data: any) => {
    updateBasketballGameScore(
      gameId, 
      data.scoreA, 
      data.scoreB, 
      data.status, 
      data.quarter, 
      '00:00', 
      data.scheduledDate, 
      data.time, 
      data.quarterScores
    );
    setEditingGame(null);
    loadData();
    showSuccess('Match result and schedule saved successfully.');
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4">
        <Button variant="ghost" onClick={() => navigate('/')} className="absolute top-4 left-4 text-white hover:bg-white/10 gap-2 font-bold text-xs">
          <ArrowLeft className="h-4 w-4" /> Back to Hub
        </Button>
        <Card className="w-full max-w-md bg-slate-950 border-slate-800 text-white shadow-2xl">
          <CardHeader className="text-center">
            <Dribbble className="h-10 w-10 text-indigo-400 mx-auto mb-2" />
            <CardTitle className="text-2xl font-black">HOOPCAST CONSOLE</CardTitle>
            <CardDescription className="text-slate-400 text-xs">Official Scorekeeper & Admin Login</CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Username</Label>
                <Input value={username} onChange={e => setUsername(e.target.value)} className="bg-slate-900 border-slate-800" placeholder="hoopadmin" required />
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input type="password" value={password} onChange={e => setPassword(e.target.value)} className="bg-slate-900 border-slate-800" placeholder="••••••••" required />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 font-bold">Sign In</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-12">
      <BasketballAdminNavbar currentUser={currentUser} onLogout={handleLogout} />
      <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex justify-between items-center gap-2 flex-wrap">
            <TabsList className="bg-transparent gap-2 flex-wrap">
              <TabsTrigger value="schedule" className="font-bold text-xs text-indigo-400">
                <Calendar className="h-3.5 w-3.5 mr-1" /> Schedule ({games.length})
              </TabsTrigger>
              <TabsTrigger value="teams" className="font-bold text-xs">
                Teams ({teams.length})
              </TabsTrigger>
              <TabsTrigger value="players" className="font-bold text-xs">
                Players ({players.length})
              </TabsTrigger>
              <TabsTrigger value="scorekeeper" className="font-bold text-xs">
                Scorekeeper
              </TabsTrigger>
            </TabsList>
            <Button variant="outline" size="sm" onClick={loadData} className="gap-1 border-slate-700 text-xs font-bold">
              <RefreshCw className="h-3.5 w-3.5" /> Sync
            </Button>
          </div>

          <TabsContent value="schedule">
            <BasketballScheduleTab games={games} teams={teams} onRefresh={loadData} />
          </TabsContent>

          <TabsContent value="teams">
            <BasketballTeamsTab teams={teams} onAddTeam={onAddTeam} onDeleteTeam={onDeleteTeam} />
          </TabsContent>

          <TabsContent value="players">
            <BasketballPlayersTab players={players} teams={teams} onAddPlayer={onAddPlayer} onDeletePlayer={onDeletePlayer} />
          </TabsContent>

          <TabsContent value="scorekeeper">
            <BasketballScorekeeperTab games={games} teams={teams} onUpdateScore={setEditingGame} />
          </TabsContent>
        </Tabs>
      </div>
      <BasketballGameDialog game={editingGame} onClose={() => setEditingGame(null)} onSave={onSaveGame} />
    </div>
  );
};

export default BasketballAdminApp;