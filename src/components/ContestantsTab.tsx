"use client";

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Contestant } from '@/utils/db';
import { Plus, Trash2 } from 'lucide-react';

interface ContestantsTabProps {
  contestants: Contestant[];
  onAddContestant: (contestant: { number: number; name: string; age: number; municipality: string; photo: string }) => void;
  onToggleContestant: (id: string, active: boolean) => void;
  onDeleteContestant: (id: string) => void;
}

export const ContestantsTab = ({
  contestants,
  onAddContestant,
  onToggleContestant,
  onDeleteContestant,
}: ContestantsTabProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newContestant, setNewContestant] = useState({ number: 0, name: '', age: 18, municipality: '', photo: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddContestant(newContestant);
    setNewContestant({ number: 0, name: '', age: 18, municipality: '', photo: '' });
    setIsOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Contestant Registry</h3>
          <p className="text-muted-foreground text-xs">Registered profiles and active flags representing target sectors.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-1.5">
              <Plus className="h-4 w-4" /> Add Candidate
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Pageant Candidate</DialogTitle>
              <DialogDescription>Create contestant profile inside the registry database.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="candidateNumber">Number</Label>
                  <Input 
                    id="candidateNumber" 
                    type="number" 
                    placeholder="1"
                    required 
                    value={newContestant.number || ''}
                    onChange={(e) => setNewContestant({...newContestant, number: Number(e.target.value)})}
                  />
                </div>
                <div className="col-span-2 space-y-1">
                  <Label htmlFor="candidateAge">Age</Label>
                  <Input 
                    id="candidateAge" 
                    type="number" 
                    placeholder="22"
                    required 
                    value={newContestant.age || ''}
                    onChange={(e) => setNewContestant({...newContestant, age: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="candidateName">Full Name</Label>
                <Input 
                  id="candidateName" 
                  placeholder="Cassandra Sterling" 
                  required 
                  value={newContestant.name}
                  onChange={(e) => setNewContestant({...newContestant, name: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="candidateMunicipality">Municipality / Province</Label>
                <Input 
                  id="candidateMunicipality" 
                  placeholder="Metro Manila" 
                  required 
                  value={newContestant.municipality}
                  onChange={(e) => setNewContestant({...newContestant, municipality: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="candidatePhoto">Profile Image URL (Optional)</Label>
                <Input 
                  id="candidatePhoto" 
                  placeholder="https://..." 
                  value={newContestant.photo}
                  onChange={(e) => setNewContestant({...newContestant, photo: e.target.value})}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold">Save Candidate</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-md">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 text-center">No.</TableHead>
                <TableHead>Photo</TableHead>
                <TableHead>Full Name</TableHead>
                <TableHead>Municipality / Sector</TableHead>
                <TableHead className="text-center">Age</TableHead>
                <TableHead className="text-center">Active Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contestants.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="text-center font-black text-indigo-600">#{c.number}</TableCell>
                  <TableCell>
                    <img src={c.photo} alt={c.name} className="w-10 h-10 object-cover rounded-full border border-slate-300" />
                  </TableCell>
                  <TableCell className="font-extrabold text-slate-800 dark:text-slate-100">{c.name}</TableCell>
                  <TableCell className="font-medium text-slate-600">{c.municipality}</TableCell>
                  <TableCell className="text-center font-semibold">{c.age}</TableCell>
                  <TableCell className="text-center">
                    <Switch 
                      checked={c.isActive} 
                      onCheckedChange={(checked) => onToggleContestant(c.id, checked)}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => onDeleteContestant(c.id)}
                      className="text-red-500 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};