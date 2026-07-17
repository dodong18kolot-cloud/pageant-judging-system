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
import { Plus, Trash2, Pencil, Search } from 'lucide-react';

interface ContestantsTabProps {
  contestants: Contestant[];
  onAddContestant: (contestant: { number: number; name: string; age: number; municipality: string; photo: string }) => void;
  onEditContestant: (id: string, contestant: { number: number; name: string; age: number; municipality: string; photo: string }) => void;
  onToggleContestant: (id: string, active: boolean) => void;
  onDeleteContestant: (id: string) => void;
}

export const ContestantsTab = ({
  contestants,
  onAddContestant,
  onEditContestant,
  onToggleContestant,
  onDeleteContestant,
}: ContestantsTabProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [newContestant, setNewContestant] = useState({ number: 0, name: '', age: 18, municipality: '', photo: '' });
  const [editingContestant, setEditingContestant] = useState<{ id: string; number: number; name: string; age: number; municipality: string; photo: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddContestant(newContestant);
    setNewContestant({ number: 0, name: '', age: 18, municipality: '', photo: '' });
    setIsOpen(false);
  };

  const handleEditClick = (c: Contestant) => {
    setEditingContestant({
      id: c.id,
      number: c.number,
      name: c.name,
      age: c.age,
      municipality: c.municipality,
      photo: c.photo
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContestant) return;
    onEditContestant(editingContestant.id, editingContestant);
    setIsEditOpen(false);
    setEditingContestant(null);
  };

  const filteredContestants = contestants.filter(c => {
    const text = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(text) ||
      c.municipality.toLowerCase().includes(text) ||
      c.number.toString().includes(text)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Contestant Registry</h3>
          <p className="text-muted-foreground text-xs">Registered profiles, active status flags, and department assignments.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-1.5 self-stretch sm:self-auto">
              <Plus className="h-4 w-4" /> Add Candidate
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Pageant Candidate</DialogTitle>
              <DialogDescription>Create contestant profile inside the registry database.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="candidateNumber">Candidate Number</Label>
                  <Input 
                    id="candidateNumber" 
                    type="number" 
                    placeholder="1"
                    required 
                    value={newContestant.number || ''}
                    onChange={(e) => setNewContestant({...newContestant, number: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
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
                <Label htmlFor="candidateMunicipality">Department</Label>
                <Input 
                  id="candidateMunicipality" 
                  placeholder="Marketing & PR / HR" 
                  required 
                  value={newContestant.municipality}
                  onChange={(e) => setNewContestant({...newContestant, municipality: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="candidatePhoto">Profile Image URL</Label>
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

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search by candidate name, number, or department..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 bg-white border-slate-200 dark:border-slate-800"
        />
      </div>

      <Card className="shadow-md">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 text-center">No.</TableHead>
                <TableHead>Photo</TableHead>
                <TableHead>Full Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="text-center">Age</TableHead>
                <TableHead className="text-center">Active Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContestants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6 text-slate-500">No contestants found matching search filters.</TableCell>
                </TableRow>
              ) : (
                filteredContestants.map(c => (
                  <TableRow key={c.id}>
                    <TableCell className="text-center font-black text-indigo-600">#{c.number}</TableCell>
                    <TableCell>
                      <img src={c.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'} alt={c.name} className="w-10 h-10 object-cover rounded-full border border-slate-300" />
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
                      <div className="flex justify-end gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleEditClick(c)}
                          className="text-slate-500 hover:text-indigo-600 hover:bg-slate-100"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => onDeleteContestant(c.id)}
                          className="text-red-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Candidate Dialog Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Candidate Profile</DialogTitle>
            <DialogDescription>Modify demographic data or photo paths for this candidate.</DialogDescription>
          </DialogHeader>
          {editingContestant && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="editCandidateNumber">Candidate Number</Label>
                  <Input 
                    id="editCandidateNumber" 
                    type="number" 
                    required 
                    value={editingContestant.number}
                    onChange={(e) => setEditingContestant({...editingContestant, number: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="editCandidateAge">Age</Label>
                  <Input 
                    id="editCandidateAge" 
                    type="number" 
                    required 
                    value={editingContestant.age}
                    onChange={(e) => setEditingContestant({...editingContestant, age: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="editCandidateName">Full Name</Label>
                <Input 
                  id="editCandidateName" 
                  required 
                  value={editingContestant.name}
                  onChange={(e) => setEditingContestant({...editingContestant, name: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="editCandidateMunicipality">Department</Label>
                <Input 
                  id="editCandidateMunicipality" 
                  required 
                  value={editingContestant.municipality}
                  onChange={(e) => setEditingContestant({...editingContestant, municipality: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="editCandidatePhoto">Photo Image URL</Label>
                <Input 
                  id="editCandidatePhoto" 
                  value={editingContestant.photo}
                  onChange={(e) => setEditingContestant({...editingContestant, photo: e.target.value})}
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold">Save Changes</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};