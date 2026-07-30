"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { BasketballTeam } from '@/utils/basketballDb';
import { Plus, Trash2 } from 'lucide-react';

interface BasketballTeamsTabProps {
  teams: BasketballTeam[];
  onAddTeam: (team: { name: string; shortCode: string; department: string; color: string }) => void;
  onDeleteTeam: (id: string) => void;
}

export const BasketballTeamsTab = ({ teams, onAddTeam, onDeleteTeam }: BasketballTeamsTabProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newTeam, setNewTeam] = useState({ name: '', shortCode: '', department: '', color: '#6366f1' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTeam(newTeam);
    setNewTeam({ name: '', shortCode: '', department: '', color: '#6366f1' });
    setIsOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-white">Tournament Teams</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs gap-1">
              <Plus className="h-4 w-4" /> Register New Team
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-950 border-slate-800 text-white">
            <DialogHeader>
              <DialogTitle>Register Basketball Team</DialogTitle>
              <DialogDescription className="text-slate-400 text-xs">This will regenerate the tournament bracket.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div className="space-y-1">
                <Label>Team Name</Label>
                <Input required value={newTeam.name} onChange={e => setNewTeam({...newTeam, name: e.target.value})} className="bg-slate-900 border-slate-800" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Short Code</Label>
                  <Input maxLength={3} required value={newTeam.shortCode} onChange={e => setNewTeam({...newTeam, shortCode: e.target.value})} className="bg-slate-900 border-slate-800 uppercase" />
                </div>
                <div className="space-y-1">
                  <Label>Department</Label>
                  <Input required value={newTeam.department} onChange={e => setNewTeam({...newTeam, department: e.target.value})} className="bg-slate-900 border-slate-800" />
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
              <TableHead className="text-slate-400 font-bold text-xs text-center">Record</TableHead>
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
                  <Button variant="ghost" size="icon" onClick={() => onDeleteTeam(t.id)} className="text-red-400 hover:bg-red-950/40 h-8 w-8">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
};

export default BasketballTeamsTab;