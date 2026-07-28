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
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Official Jury Panel</h3>
            <p className="text-muted-foreground text-xs">Manage active states, add new credentials, or remove judges from the certified panel.</p>
          </div>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-1.5 self-stretch sm:self-auto h-11 sm:h-10 text-xs sm:text-sm justify-center">
                <Plus className="h-4 w-4" /> Add Official Judge
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[92vw] max-w-md rounded-xl max-h-[90vh] overflow-y-auto p-5 sm:p-6">
              <DialogHeader>
                <DialogTitle className="text-base sm:text-lg">Add New Official Judge</DialogTitle>
                <DialogDescription className="text-xs">Create credentials and security password for a certified panelist.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                <div className="space-y-1">
                  <Label htmlFor="judgeName" className="text-xs sm:text-sm">Full Name & Title</Label>
                  <Input 
                    id="judgeName" 
                    placeholder="Ms. Tyra Banks" 
                    required 
                    value={newJudge.fullName}
                    onChange={(e) => setNewJudge({...newJudge, fullName: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="judgeUsername" className="text-xs sm:text-sm">Username / Sign-in PIN</Label>
                  <Input 
                    id="judgeUsername" 
                    placeholder="judge1" 
                    required 
                    value={newJudge.username}
                    onChange={(e) => setNewJudge({...newJudge, username: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="judgePassword" className="text-xs sm:text-sm">Password / Secure Access Code</Label>
                  <Input 
                    id="judgePassword" 
                    placeholder="secret123" 
                    required 
                    type="text"
                    value={newJudge.password}
                    onChange={(e) => setNewJudge({...newJudge, password: e.target.value})}
                  />
                </div>
                <DialogFooter className="pt-2 flex flex-row justify-end space-x-2">
                  <Button type="button" variant="ghost" onClick={() => setIsOpen(false)} className="text-xs sm:text-sm h-10 px-3">Cancel</Button>
                  <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs sm:text-sm h-10 px-4">Register Judge</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Judges List Table */}
        <Card className="shadow-md overflow-hidden">
          <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b py-3 px-4">
            <CardTitle className="text-xs sm:text-sm font-bold flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-indigo-600" /> Active Panel Members
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto w-full block scrollbar-thin">
            <Table className="min-w-[700px] w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="font-bold text-xs">Official Name</TableHead>
                  <TableHead className="font-bold text-xs">Username PIN</TableHead>
                  <TableHead className="font-bold text-xs">Access Password</TableHead>
                  <TableHead className="text-center font-bold text-xs">Submission Status</TableHead>
                  <TableHead className="text-center font-bold text-xs">Active Status</TableHead>
                  <TableHead className="text-right font-bold w-32 text-xs">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {judges.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-6 text-slate-500 text-xs sm:text-sm">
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
                        <TableCell className="font-extrabold text-slate-800 dark:text-slate-100 text-xs sm:text-sm">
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
                              className="h-6 w-6 text-slate-500 shrink-0"
                            >
                              {showPasswords[judge.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {hasSubmittedAll ? (
                            <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[11px] bg-emerald-50 px-2.5 py-1 rounded-full whitespace-nowrap">
                              <CheckCircle2 className="h-3 w-3" /> Complete ({judgeSubs}/{activeContestants})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-600 font-bold text-[11px] bg-amber-50 px-2.5 py-1 rounded-full whitespace-nowrap">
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
                              className="text-slate-500 hover:text-indigo-600 hover:bg-slate-100 h-8 w-8"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => onDeleteJudge(judge.id)}
                              className="text-red-500 hover:bg-red-50 hover:text-red-700 h-8 w-8"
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
      </div>

      {/* Edit Judge Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="w-[92vw] max-w-md rounded-xl max-h-[90vh] overflow-y-auto p-5 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">Edit Judge Profile</DialogTitle>
            <DialogDescription className="text-xs">Modify panelist official details or sign-in credentials.</DialogDescription>
          </DialogHeader>
          {editingJudge && (
            <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
              <div className="space-y-1">
                <Label htmlFor="editJudgeName" className="text-xs sm:text-sm">Full Name</Label>
                <Input 
                  id="editJudgeName" 
                  required 
                  value={editingJudge.fullName}
                  onChange={(e) => setEditingJudge({...editingJudge, fullName: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="editJudgeUsername" className="text-xs sm:text-sm">Username PIN</Label>
                <Input 
                  id="editJudgeUsername" 
                  required 
                  value={editingJudge.username}
                  onChange={(e) => setEditingJudge({...editingJudge, username: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="editJudgePassword" className="text-xs sm:text-sm">Password Access Key</Label>
                <Input 
                  id="editJudgePassword" 
                  required 
                  value={editingJudge.password}
                  onChange={(e) => setEditingJudge({...editingJudge, password: e.target.value})}
                />
              </div>
              <DialogFooter className="pt-2 flex flex-row justify-end space-x-2">
                <Button type="button" variant="ghost" onClick={() => setIsEditOpen(false)} className="text-xs sm:text-sm h-10 px-3">Cancel</Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs sm:text-sm h-10 px-4">Save Changes</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Cross-Tabulations sheet */}
      <Card className="shadow-lg border-2 border-indigo-500/10 overflow-hidden">
        <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg">Cross-Tabulated Tabulations Sheet</CardTitle>
          <CardDescription className="text-xs">
            Shows each judge&apos;s finalized weighted score for each contestant. Click &apos;Reopen&apos; to unlock a submission.
          </CardDescription>
        </CardHeader>
        <div className="overflow-x-auto w-full block scrollbar-thin">
          <Table className="min-w-[650px] w-full">
            <TableHeader>
              <TableRow className="bg-slate-100/50">
                <TableHead className="font-extrabold text-slate-800 text-xs">Contestant</TableHead>
                {judges.filter(j => j.isActive).map(j => (
                  <TableHead key={j.id} className="text-center font-extrabold text-slate-800 min-w-[150px] text-xs">
                    {j.fullName}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {contestants.filter(c => c.isActive).map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-extrabold text-slate-900 text-xs sm:text-sm whitespace-nowrap">
                    <span className="text-indigo-600 font-black mr-2">#{c.number}</span>
                    {c.name}
                  </TableCell>
                  {judges.filter(j => j.isActive).map(j => {
                    const val = getMatrixScore(j.id, c.id);
                    const isFinal = submissions.some(s => s.judgeId === j.id && s.contestantId === c.id && s.isFinal);

                    return (
                      <TableCell key={j.id} className="text-center">
                        <div className="flex flex-col items-center gap-1.5 justify-center">
                          <span className={`font-mono text-xs sm:text-sm font-black ${isFinal ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {val}
                          </span>
                          {isFinal && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => onUnlockScores(j.id, c.id)}
                              className="h-6 text-[10px] font-bold text-amber-600 border-amber-500/35 hover:bg-amber-50 whitespace-nowrap"
                            >
                              <Unlock className="h-2.5 w-2.5 mr-1 shrink-0" /> Reopen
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
        </div>
      </Card>
    </div>
  );
};