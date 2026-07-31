"use client";

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { BasketballGame, BasketballTeam, saveBasketballDBData, deleteBasketballGame } from '@/utils/basketballDb';
import { showSuccess, showError } from '@/utils/toast';
import { Plus, Pencil, Trash2, Calendar, Clock, MapPin, AlertCircle, CheckCircle2 } from 'lucide-react';

interface BasketballScheduleTabProps {
  games: BasketballGame[];
  teams: BasketballTeam[];
  onRefresh: () => void;
}

export const BasketballScheduleTab: React.FC<BasketballScheduleTabProps> = ({ games, teams, onRefresh }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<BasketballGame | null>(null);

  // Form states
  const [teamAId, setTeamAId] = useState<string>('');
  const [teamBId, setTeamBId] = useState<string>('');
  const [scheduledDate, setScheduledDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState<string>('06:00 PM');
  const [venue, setVenue] = useState<string>('Main Gymnasium Court A');
  const [stageLabel, setStageLabel] = useState<string>('Round 1');
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [matchNumber, setMatchNumber] = useState<number>(games.length + 1);

  const getTeamName = (id: string | null) => {
    const t = teams.find(team => team.id === id);
    return t ? t.name : 'TBD';
  };

  const resetForm = () => {
    setEditingGame(null);
    setTeamAId('');
    setTeamBId('');
    setScheduledDate(new Date().toISOString().split('T')[0]);
    setTime('06:00 PM');
    setVenue('Main Gymnasium Court A');
    setStageLabel('Round 1');
    setRoundNumber(1);
    setMatchNumber(games.length + 1);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsOpen(true);
  };

  const handleOpenEdit = (game: BasketballGame) => {
    setEditingGame(game);
    setTeamAId(game.teamAId || '');
    setTeamBId(game.teamBId || '');
    setScheduledDate(game.scheduledDate || new Date().toISOString().split('T')[0]);
    setTime(game.time || '06:00 PM');
    setVenue(game.venue || 'Main Gymnasium Court A');
    setStageLabel(game.stageLabel || `Round ${game.roundNumber}`);
    setRoundNumber(game.roundNumber || 1);
    setMatchNumber(game.matchNumber || 1);
    setIsOpen(true);
  };

  /**
   * VALIDATION RULES:
   * 1. Team A cannot equal Team B
   * 2. Prevent the same team playing two different games at the exact same date & time
   */
  const validateSchedule = (gameIdToIgnore?: string): string | null => {
    if (!teamAId || !teamBId) {
      return "Please select both Team A and Team B for the matchup.";
    }

    if (teamAId === teamBId) {
      return "A team cannot play against itself. Please select two different teams.";
    }

    if (!scheduledDate || !time.trim()) {
      return "Please specify a valid scheduled date and time.";
    }

    const teamAName = getTeamName(teamAId);
    const teamBName = getTeamName(teamBId);

    // Check conflict for Team A or Team B in other scheduled games at exact same date & time
    const conflictGame = games.find(g => {
      if (g.id === gameIdToIgnore) return false;

      const sameDateTime = g.scheduledDate === scheduledDate && g.time.trim().toLowerCase() === time.trim().toLowerCase();
      if (!sameDateTime) return false;

      const involvesTeamA = g.teamAId === teamAId || g.teamBId === teamAId;
      const involvesTeamB = g.teamAId === teamBId || g.teamBId === teamBId;

      return involvesTeamA || involvesTeamB;
    });

    if (conflictGame) {
      const conflictTeam = (conflictGame.teamAId === teamAId || conflictGame.teamBId === teamAId) 
        ? teamAName 
        : teamBName;
      return `Schedule Conflict: "${conflictTeam}" is already scheduled to play Match #${conflictGame.matchNumber} on ${scheduledDate} at ${time}.`;
    }

    return null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateSchedule(editingGame?.id);
    if (validationError) {
      showError(validationError);
      return;
    }

    let updatedGames = [...games];

    if (editingGame) {
      // Edit existing game
      const idx = updatedGames.findIndex(g => g.id === editingGame.id);
      if (idx !== -1) {
        updatedGames[idx] = {
          ...updatedGames[idx],
          teamAId,
          teamBId,
          scheduledDate,
          time,
          venue,
          stageLabel,
          roundNumber: Number(roundNumber),
          matchNumber: Number(matchNumber),
          scheduledAt: `${stageLabel} - Match #${matchNumber}`
        };
      }
    } else {
      // Create new scheduled game
      const newGame: BasketballGame = {
        id: `game_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        roundNumber: Number(roundNumber),
        matchNumber: Number(matchNumber),
        stageLabel,
        teamAId,
        teamBId,
        scoreA: 0,
        scoreB: 0,
        winnerTeamId: null,
        status: 'upcoming',
        quarter: 'Q1',
        timeRemaining: '10:00',
        venue,
        scheduledAt: `${stageLabel} - Match #${matchNumber}`,
        scheduledDate,
        time,
        nextGameId: null,
        nextGameSlot: null
      };

      updatedGames.push(newGame);
    }

    try {
      // Save directly to localStorage & Supabase write-through
      saveBasketballDBData('basketball_games', updatedGames);
      showSuccess(editingGame ? 'Match schedule updated successfully!' : 'New game scheduled successfully!');
      setIsOpen(false);
      resetForm();
      onRefresh();
    } catch (err: any) {
      showError(`Failed to persist schedule to database: ${err.message}`);
    }
  };

  const handleDelete = async (gameId: string) => {
    const matched = games.find(g => g.id === gameId);
    if (!matched) return;

    if (confirm(`Are you sure you want to delete Match #${matched.matchNumber} (${getTeamName(matched.teamAId)} vs ${getTeamName(matched.teamBId)})?`)) {
      try {
        deleteBasketballGame(gameId);
        showSuccess(`Match #${matched.matchNumber} deleted successfully.`);
        onRefresh();
      } catch (err: any) {
        showError(`Failed to delete game: ${err.message}`);
      }
    }
  };

  // Sort games by date and time
  const sortedGames = [...games].sort((a, b) => {
    if (a.scheduledDate !== b.scheduledDate) {
      return a.scheduledDate.localeCompare(b.scheduledDate);
    }
    return a.matchNumber - b.matchNumber;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Calendar className="h-5 w-5 text-indigo-400" /> Schedule Management
          </h3>
          <p className="text-slate-400 text-xs">
            Manually create, edit, reschedule or remove match schedules. Edits immediately update public schedule views.
          </p>
        </div>

        <Button 
          onClick={handleOpenCreate} 
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold gap-1.5 self-stretch sm:self-auto h-10 text-xs sm:text-sm"
        >
          <Plus className="h-4 w-4" /> Create Scheduled Game
        </Button>
      </div>

      {/* Schedule Table */}
      <Card className="bg-slate-950 border-slate-800 text-white overflow-hidden shadow-xl">
        <div className="overflow-x-auto w-full block scrollbar-thin">
          <Table className="min-w-[700px] w-full">
            <TableHeader className="bg-slate-900">
              <TableRow className="border-slate-800">
                <TableHead className="text-slate-400 font-bold text-xs w-20 text-center">Match #</TableHead>
                <TableHead className="text-slate-400 font-bold text-xs w-32">Stage / Round</TableHead>
                <TableHead className="text-slate-400 font-bold text-xs w-36">Date & Time</TableHead>
                <TableHead className="text-slate-400 font-bold text-xs">Matchup (Team A vs Team B)</TableHead>
                <TableHead className="text-slate-400 font-bold text-xs text-center w-28">Status</TableHead>
                <TableHead className="text-slate-400 font-bold text-xs text-right pr-6 w-28">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedGames.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500 text-xs sm:text-sm">
                    No scheduled games found. Click &quot;Create Scheduled Game&quot; above to schedule a match.
                  </TableCell>
                </TableRow>
              ) : (
                sortedGames.map(game => {
                  const teamA = teams.find(t => t.id === game.teamAId);
                  const teamB = teams.find(t => t.id === game.teamBId);

                  return (
                    <TableRow key={game.id} className="border-slate-800/60 hover:bg-slate-900/40">
                      <TableCell className="text-center font-mono font-bold text-indigo-400 text-xs">
                        #{game.matchNumber}
                      </TableCell>
                      <TableCell className="font-semibold text-xs text-slate-300">
                        <Badge variant="outline" className="border-slate-700 text-slate-300 text-[10px]">
                          {game.stageLabel || `Round ${game.roundNumber}`}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-mono text-slate-300">
                        <div className="space-y-0.5">
                          <span className="block font-bold text-white">{game.scheduledDate}</span>
                          <span className="text-[10px] text-indigo-300 flex items-center gap-1">
                            <Clock className="h-2.5 w-2.5" /> {game.time}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 text-indigo-300">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: teamA?.color || '#6366f1' }}></span>
                            {teamA ? teamA.name : 'TBD'}
                          </span>
                          <span className="text-slate-500 font-mono text-[10px] uppercase font-black">vs</span>
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: teamB?.color || '#f59e0b' }}></span>
                            {teamB ? teamB.name : 'BYE / TBD'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {game.status === 'live' ? (
                          <Badge className="bg-red-500 text-white font-extrabold text-[10px] animate-pulse">
                            LIVE
                          </Badge>
                        ) : game.status === 'finished' ? (
                          <Badge className="bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-bold text-[10px]">
                            Finished ({game.scoreA} - {game.scoreB})
                          </Badge>
                        ) : (
                          <Badge className="bg-slate-800 text-slate-400 text-[10px]">
                            Upcoming
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleOpenEdit(game)}
                            className="text-slate-400 hover:text-indigo-400 hover:bg-slate-800 h-8 w-8"
                            title="Edit schedule"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDelete(game.id)}
                            className="text-red-400 hover:bg-red-950/40 h-8 w-8"
                            title="Delete game"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Create / Edit Schedule Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="bg-slate-950 border border-slate-800 text-white w-[92vw] max-w-md rounded-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg font-bold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-400" />
              {editingGame ? 'Edit Scheduled Match' : 'Schedule New Match'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              Configure teams, scheduled date/time, and stage labels. Changes save directly to Supabase.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 pt-2">
            
            {/* Team A Selection */}
            <div className="space-y-1">
              <Label className="text-xs font-bold text-indigo-300">Team A (Home)</Label>
              <select 
                required 
                value={teamAId} 
                onChange={e => setTeamAId(e.target.value)} 
                className="w-full bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-xs text-white font-medium"
              >
                <option value="">-- Choose Team A --</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.department})
                  </option>
                ))}
              </select>
            </div>

            {/* Team B Selection */}
            <div className="space-y-1">
              <Label className="text-xs font-bold text-amber-300">Team B (Away)</Label>
              <select 
                required 
                value={teamBId} 
                onChange={e => setTeamBId(e.target.value)} 
                className="w-full bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-xs text-white font-medium"
              >
                <option value="">-- Choose Team B --</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.department})
                  </option>
                ))}
              </select>
            </div>

            {/* Date & Time Inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-slate-300">Scheduled Date</Label>
                <Input 
                  type="date" 
                  required 
                  value={scheduledDate} 
                  onChange={e => setScheduledDate(e.target.value)} 
                  className="bg-slate-900 border-slate-800 text-xs" 
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold text-slate-300">Game Time</Label>
                <Input 
                  required 
                  value={time} 
                  onChange={e => setTime(e.target.value)} 
                  placeholder="06:00 PM" 
                  className="bg-slate-900 border-slate-800 text-xs" 
                />
              </div>
            </div>

            {/* Stage Label & Venue */}
            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-300">Stage / Round Label</Label>
              <Input 
                value={stageLabel} 
                onChange={e => setStageLabel(e.target.value)} 
                placeholder="e.g. Quarterfinal, Semifinal, Finals, Round 1" 
                className="bg-slate-900 border-slate-800 text-xs" 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-slate-300">Match Number</Label>
                <Input 
                  type="number" 
                  min="1" 
                  value={matchNumber} 
                  onChange={e => setMatchNumber(Number(e.target.value))} 
                  className="bg-slate-900 border-slate-800 text-xs font-mono" 
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-bold text-slate-300">Round Order</Label>
                <Input 
                  type="number" 
                  min="1" 
                  value={roundNumber} 
                  onChange={e => setRoundNumber(Number(e.target.value))} 
                  className="bg-slate-900 border-slate-800 text-xs font-mono" 
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-bold text-slate-300">Venue Location</Label>
              <Input 
                value={venue} 
                onChange={e => setVenue(e.target.value)} 
                className="bg-slate-900 border-slate-800 text-xs" 
              />
            </div>

            <DialogFooter className="pt-3 border-t border-slate-800 flex flex-row justify-end gap-2">
              <Button 
                type="button" 
                variant="ghost" 
                onClick={() => setIsOpen(false)} 
                className="text-xs h-10 text-slate-400 hover:text-white"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs h-10 px-4"
              >
                {editingGame ? 'Save Changes' : 'Schedule Match'}
              </Button>
            </DialogFooter>

          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BasketballScheduleTab;