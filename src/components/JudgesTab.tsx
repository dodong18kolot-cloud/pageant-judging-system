"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { User, Contestant, Criteria, Score, Submission } from '@/utils/db';
import { Plus, Unlock, Trash2, Shield, Eye, EyeOff, Pencil, CheckCircle2, AlertCircle } from 'lucide-react';

interface JudgesTabProps {
  judges: User[];
  contestants: Contestant[];
  criteria: Criteria[];
  scores: Score[];
  submissions: Submission[];
  onAddJudge: (judge: { username: string; fullName: string; password?: string }) => void;
  onEditJudge: (id: string, judge: { username: string; fullName: string; password?: string }) => void;
  onUnlockScores: (judgeId: string, contestantId: string) => void;
  onToggleJudge: (id: string, active: boolean) => void;
  onDeleteJudge: (id: string) => void;
}

export const JudgesTab = ({
  judges,
  contestants,
  criteria,
  scores,
  submissions,
  onAddJudge,
  onEditJudge,
  onUnlockScores,
  onToggleJudge,
  onDeleteJudge,
}: JudgesTabProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [newJudge, setNewJudge] = useState({ username: '', fullName: '', password: '' });
  const [editingJudge, setEditingJudge] = useState<{ id: string; username: string; fullName: string; password?: string } | null>(null);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddJudge(newJudge);
    setNewJudge({ username: '', fullName: '', password: '' });
    setIsOpen(false);
  };

  const handleEditClick = (j: User) => {
    setEditingJudge({
      id: j.id,
      username: j.username,
      fullName: j.fullName,
      password: j.password || ''
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJudge) return;
    onEditJudge(editingJudge.id, editingJudge);
    setIsEditOpen(false);
    setEditingJudge(null);
  };

  const togglePasswordVisibility = (judgeId: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [judgeId]: !prev[judgeId]
    }));
  };

  const getMatrixScore = (judgeId: string, contestantId: string) => {
    const isSubmitted = submissions.some(
      s => s.judgeId === judgeId && s.contestantId === contestantId && s.isFinal
    );
    if (!isSubmitted) return '-';

    let weightedSum = 0;
    criteria.filter(cr => cr.isActive).forEach(cr => {
      const scoreObj = scores.find(
        s => s.judgeId === judgeId && s.contestantId === contestantId && s.criteriaId === cr.id
      );
      const scoreValue = scoreObj ? scoreObj.score : 0;
      weightedSum += scoreValue * (cr.percentage / 100);
    });

    return weightedSum.toFixed(2) + '%';
  };

  return (
    <div className="space-y-8">
      {/* Top Header & Panel Registry Management */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Official Jury Panel</h3>
            <p className="text-muted-foreground text-xs">Manage active states, add new credentials, or remove judges from the certified panel.</p>
          </div>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-1.5">
                <Plus className="h-4 w-4" /> Add Official Judge
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Official Judge</DialogTitle>
                <DialogDescription>Create credentials and security password for a certified panelist.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="judgeName">Full Name & Title</Label>
                  <Input 
                    id="judgeName" 
                    placeholder="Ms. Tyra Banks" 
                    required 
                    value={newJudge.fullName}
                    onChange={(e) => setNewJudge({...newJudge, fullName: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="judgeUsername">Username / Sign-in PIN</Label>
                  <Input 
                    id="judgeUsername" 
                    placeholder="judge1" 
                    required 
                    value={newJudge.username}
                    onChange={(e) => setNewJudge({...newJudge, username: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="judgePassword">Password / Secure Access Code</Label>
                  <Input 
                    id="judgePassword" 
                    placeholder="secret123" 
                    required 
                    type="text"
                    value={newJudge.password}
                    onChange={(e) => setNewJudge({...newJudge, password: e.target.value})}
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
                  <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold">Register Judge</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Judges List Table */}
        <Card className="shadow-md overflow-hidden">
          <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b py-3 px-4">
            <CardTitle className="text-sm font-bold flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-indigo-600" /> Active Panel Members
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-bold">Official Name</TableHead>
                  <TableHead className="font-bold">Username PIN</TableHead>
                  <TableHead className="font-bold">Access Password</TableHead>
                  <TableHead className="text-center font-bold">Submission Status</TableHead>
                  <TableHead className="text-center font-bold">Active Status</TableHead>
                  <TableHead className="text-right font-bold w-32">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {judges.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-6 text-slate-500 text-sm">
                      No official judges registered yet. Click &quot;Add Official Judge&quot; to register.
                    </TableCell>
                  </TableRow>
                ) : (
                  judges.map(judge => {
                    const activeContestants = contestants.filter(c => c.isActive).length;
                    const judgeSubs = submissions.filter(s => s.judgeId === judge.id && s.isFinal).length;
                    const hasSubmittedAll = activeContestants > 0 && judgeSubs === activeContestants;

                    return (
                      <TableRow key={judge.id}>
                        <TableCell className="font-extrabold text-slate-800 dark:text-slate-100">
                          {judge.fullName}
                        </TableCell>
                        <TableCell className="font-mono text-xs font-semibold text-slate-500">
                          {judge.username}
                        </TableCell>
                        <TableCell className="font-mono text-xs font-semibold text-slate-600">
                          <div className="flex items-center gap-2">
                            <span>
                              {showPasswords[judge.id] ? judge.password || 'N/A' : '••••••••'}
                            </span>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => togglePasswordVisibility(judge.id)}
                              className="h-6 w-6 text-slate-500"
                            >
                              {showPasswords[judge.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {hasSubmittedAll ? (
                            <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-50 px-2.5 py-1 rounded-full">
                              <CheckCircle2 className="h-3 w-3" /> Complete ({judgeSubs}/{activeContestants})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-600 font-bold text-xs bg-amber-50 px-2.5 py-1 rounded-full">
                              <AlertCircle className="h-3 w-3" /> In Progress ({judgeSubs}/{activeContestants})
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <Switch 
                            checked={judge.isActive} 
                            onCheckedChange={(checked) => onToggleJudge(judge.id, checked)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => handleEditClick(judge)}
                              className="text-slate-500 hover:text-indigo-600 hover:bg-slate-100"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => onDeleteJudge(judge.id)}
                              className="text-red-500 hover:bg-red-50 hover:text-red-700"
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
          </CardContent>
        </Card>
      </div>

      {/* Edit Judge Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Judge Profile</DialogTitle>
            <DialogDescription>Modify panelist official details or sign-in credentials.</DialogDescription>
          </DialogHeader>
          {editingJudge && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="editJudgeName">Full Name</Label>
                <Input 
                  id="editJudgeName" 
                  required 
                  value={editingJudge.fullName}
                  onChange={(e) => setEditingJudge({...editingJudge, fullName: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="editJudgeUsername">Username PIN</Label>
                <Input 
                  id="editJudgeUsername" 
                  required 
                  value={editingJudge.username}
                  onChange={(e) => setEditingJudge({...editingJudge, username: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="editJudgePassword">Password Access Key</Label>
                <Input 
                  id="editJudgePassword" 
                  required 
                  value={editingJudge.password}
                  onChange={(e) => setEditingJudge({...editingJudge, password: e.target.value})}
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

      {/* Cross-Tabulations sheet */}
      <Card className="shadow-lg border-2 border-indigo-500/10 overflow-hidden">
        <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b">
          <CardTitle className="text-lg">Cross-Tabulated Tabulations Sheet</CardTitle>
          <CardDescription>
            Shows each judge&apos;s finalized weighted score for each contestant. Click &apos;Reopen&apos; to unlock a submission.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-100/50">
                <TableHead className="font-extrabold text-slate-800">Contestant</TableHead>
                {judges.filter(j => j.isActive).map(j => (
                  <TableHead key={j.id} className="text-center font-extrabold text-slate-800 min-w-[150px]">
                    {j.fullName}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {contestants.filter(c => c.isActive).map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-extrabold text-slate-900">
                    <span className="text-indigo-600 font-black mr-2">#{c.number}</span>
                    {c.name}
                  </TableCell>
                  {judges.filter(j => j.isActive).map(j => {
                    const val = getMatrixScore(j.id, c.id);
                    const isFinal = submissions.some(s => s.judgeId === j.id && s.contestantId === c.id && s.isFinal);

                    return (
                      <TableCell key={j.id} className="text-center">
                        <div className="flex flex-col items-center gap-1.5 justify-center">
                          <span className={`font-mono text-sm font-black ${isFinal ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {val}
                          </span>
                          {isFinal && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => onUnlockScores(j.id, c.id)}
                              className="h-6 text-[10px] font-bold text-amber-600 border-amber-500/35 hover:bg-amber-50"
                            >
                              <Unlock className="h-2.5 w-2.5 mr-1" /> Reopen
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};