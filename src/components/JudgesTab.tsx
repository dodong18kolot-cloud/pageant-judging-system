"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { User, Contestant, Criteria, Score, Submission } from '@/utils/db';
import { Plus, Unlock } from 'lucide-react';

interface JudgesTabProps {
  judges: User[];
  contestants: Contestant[];
  criteria: Criteria[];
  scores: Score[];
  submissions: Submission[];
  onAddJudge: (judge: { username: string; fullName: string }) => void;
  onUnlockScores: (judgeId: string, contestantId: string) => void;
}

export const JudgesTab = ({
  judges,
  contestants,
  criteria,
  scores,
  submissions,
  onAddJudge,
  onUnlockScores,
}: JudgesTabProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newJudge, setNewJudge] = useState({ username: '', fullName: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddJudge(newJudge);
    setNewJudge({ username: '', fullName: '' });
    setIsOpen(false);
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Official Jury Matrix</h3>
          <p className="text-muted-foreground text-xs">Manage judging panels and bypass security score locks to reopen submissions.</p>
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
              <DialogDescription>Create credentials for a certified panelist.</DialogDescription>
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
                <Label htmlFor="judgeUsername">Username / Sign-in Pin</Label>
                <Input 
                  id="judgeUsername" 
                  placeholder="judge6" 
                  required 
                  value={newJudge.username}
                  onChange={(e) => setNewJudge({...newJudge, username: e.target.value})}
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
                {judges.map(j => (
                  <TableHead key={j.id} className="text-center font-extrabold text-slate-800 min-w-[150px]">
                    {j.fullName} {!j.isActive && '(Inactive)'}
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
                  {judges.map(j => {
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
                              className="h-6 text-[10px] font-bold text-amber-600 border-amber-500/35 hover:bg-amber-50 px-2 py-0"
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