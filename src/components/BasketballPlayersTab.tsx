"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { BasketballPlayer, BasketballTeam } from '@/utils/basketballDb';
import { Plus, Trash2 } from 'lucide-react';

interface BasketballPlayersTabProps {
  players: BasketballPlayer[];
  teams: BasketballTeam[];
  onAddPlayer: (player: { teamId: string; name: string; jerseyNumber: number; position: string }) => void;
  onDeletePlayer: (id: string) => void;
}

export const BasketballPlayersTab = ({ players, teams, onAddPlayer, onDeletePlayer }: BasketballPlayersTabProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newPlayer, setNewPlayer] = useState({ teamId: '', name: '', jerseyNumber: 0, position: 'Guard' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddPlayer(newPlayer);
    setNewPlayer({ teamId: '', name: '', jerseyNumber: 0, position: 'Guard' });
    setIsOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-white">Player Rosters</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs gap-1">
              <Plus className="h-4 w-4" /> Add Player
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-950 border-slate-800 text-white">
            <DialogHeader><DialogTitle>Add Player to Roster</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div className="space-y-1">
                <Label>Select Team</Label>
                <select required value={newPlayer.teamId} onChange={e => setNewPlayer({...newPlayer, teamId: e.target.value})} className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-xs text-white">
                  <option value="">-- Choose Team --</option>
                  {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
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
              <DialogFooter><Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 font-bold">Add Player</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-slate-950 border-slate-800 text-white overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-900">
            <TableRow className="border-slate-800">
              <TableHead className="text-slate-400 font-bold text-xs w-16 text-center">#</TableHead>
              <TableHead className="text-slate-400 font-bold text-xs">Name</TableHead>
              <TableHead className="text-slate-400 font-bold text-xs">Team</TableHead>
              <TableHead className="text-slate-400 font-bold text-xs text-right pr-6">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {players.map(p => {
              const team = teams.find(t => t.id === p.teamId);
              return (
                <TableRow key={p.id} className="border-slate-800/60">
                  <TableCell className="text-center font-mono font-bold text-indigo-400 text-sm">#{p.jerseyNumber}</TableCell>
                  <TableCell className="font-bold text-sm">{p.name}</TableCell>
                  <TableCell className="text-xs text-slate-300">{team ? team.name : 'Unassigned'}</TableCell>
                  <TableCell className="text-right pr-6">
                    <Button variant="ghost" size="icon" onClick={() => onDeletePlayer(p.id)} className="text-red-400 hover:bg-red-950/40 h-8 w-8"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
};

export default BasketballPlayersTab;