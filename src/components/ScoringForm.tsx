"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Save, FileSignature, CheckCircle2, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Criteria } from '@/utils/db';

interface ScoringFormProps {
  criteria: Criteria[];
  tempScores: Record<string, number>;
  tempComment: string;
  isLocked: boolean;
  isSubmitOpen: boolean;
  setIsSubmitOpen: (open: boolean) => void;
  handleScoreChange: (id: string, value: string | number) => void;
  handleSaveComment: (val: string) => void;
  handleManualSaveDraft: () => void;
  handleFinalSubmit: () => void;
  candidateNumber: number;
  candidateName: string;
  onPrevContestant: () => void;
  onNextContestant: () => void;
}

export const ScoringForm: React.FC<ScoringFormProps> = ({
  criteria,
  tempScores,
  tempComment,
  isLocked,
  isSubmitOpen,
  setIsSubmitOpen,
  handleScoreChange,
  handleSaveComment,
  handleManualSaveDraft,
  handleFinalSubmit,
  candidateNumber,
  candidateName,
  onPrevContestant,
  onNextContestant,
}) => {
  const computedTotal = (() => {
    let sum = 0;
    criteria.forEach(c => {
      const max = c.maxScore || 100;
      // Normalize score to 100 for weighted average calculation
      const scoreNormalized = ((tempScores[c.id] || 0) / max) * 100;
      sum += scoreNormalized * (c.percentage / 100);
    });
    return sum.toFixed(2);
  })();

  return (
    <div className="space-y-4">
      {/* Quick Navigation Panel */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-950 p-3 rounded-xl border shadow-sm">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onPrevContestant}
          className="gap-1 font-bold border-slate-200"
        >
          <ChevronLeft className="h-4 w-4" /> Previous Candidate
        </Button>
        <span className="font-extrabold text-sm text-slate-500">
          Now Scoring: #{candidateNumber}
        </span>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onNextContestant}
          className="gap-1 font-bold border-slate-200"
        >
          Next Candidate <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <Card className="shadow-lg border-t-4 border-indigo-600">
        <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b flex flex-row justify-between items-center">
          <div>
            <CardTitle className="text-lg">Evaluations & Criteria Ratings</CardTitle>
            <CardDescription>Provide professional scores according to definitions.</CardDescription>
          </div>
          {isLocked && (
            <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-1 px-3">
              Locked & Submitted
            </Badge>
          )}
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {criteria.map((cr) => {
            const max = cr.maxScore || 100;
            return (
              <div key={cr.id} className="p-4 bg-slate-100/55 dark:bg-slate-900/50 rounded-xl space-y-3 border border-slate-200/50 dark:border-slate-800/50">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1">
                  <div className="flex items-center gap-2">
                    <Label className="text-base font-bold text-slate-950 dark:text-slate-100">
                      {cr.name}
                    </Label>
                    <Badge className="bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border-none font-semibold text-xs">
                      Weight: {cr.percentage}%
                    </Badge>
                    {cr.isPrimary && (
                      <Badge className="bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 border-none font-semibold text-xs">
                        Tiebreaker
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <Input
                      type="number"
                      min="0"
                      max={max}
                      step="1"
                      placeholder="0"
                      value={tempScores[cr.id] !== undefined ? tempScores[cr.id] : ''}
                      onChange={(e) => handleScoreChange(cr.id, e.target.value)}
                      disabled={isLocked}
                      className="w-24 text-right font-black text-lg text-indigo-600 bg-white border-slate-300"
                    />
                    <span className="font-extrabold text-slate-500">/ {max}</span>
                  </div>
                </div>
                
                {!isLocked && (
                  <div className="flex items-center gap-4 pt-1">
                    <input
                      type="range"
                      min="0"
                      max={max}
                      step="1"
                      value={tempScores[cr.id] || 0}
                      onChange={(e) => handleScoreChange(cr.id, Number(e.target.value))}
                      className="w-full accent-indigo-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                    />
                    <span className="text-xs text-muted-foreground min-w-[40px] text-right font-mono">
                      {tempScores[cr.id] || 0} pts
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          <div className="space-y-2 pt-4 border-t">
            <Label htmlFor="comments" className="font-bold text-slate-800 dark:text-slate-100">
              Official Qualitative Comments (Optional)
            </Label>
            <Textarea
              id="comments"
              rows={3}
              placeholder="Add optional commentary explaining decision points, notes on elegance, posture, poise etc..."
              value={tempComment}
              onChange={(e) => handleSaveComment(e.target.value)}
              disabled={isLocked}
              className="bg-white border-slate-300 text-slate-900"
            />
          </div>
        </CardContent>

        <CardFooter className="bg-slate-50 dark:bg-slate-950/30 p-6 flex flex-col sm:flex-row justify-between items-center gap-4 border-t">
          <div className="text-center sm:text-left">
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">
              Weighted Total Calculated
            </p>
            <p className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
              {computedTotal}%
            </p>
          </div>

          {!isLocked ? (
            <div className="flex gap-2 w-full sm:w-auto">
              <Button 
                variant="outline" 
                onClick={handleManualSaveDraft}
                className="font-bold gap-1 flex-1 sm:flex-none border-slate-300"
              >
                <Save className="h-4 w-4" /> Save Draft
              </Button>

              <Dialog open={isSubmitOpen} onOpenChange={setIsSubmitOpen}>
                <DialogTrigger asChild>
                  <Button className="font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white gap-1 flex-1 sm:flex-none">
                    <FileSignature className="h-4 w-4" /> Submit & Lock Score
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-amber-600">
                      <AlertTriangle className="h-5 w-5" /> Double-Check Submission Details
                    </DialogTitle>
                    <DialogDescription>
                      Are you absolutely sure you want to finalize and lock the scores for Candidate #{candidateNumber}, {candidateName}?
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg text-sm border">
                    <div className="flex justify-between font-bold border-b pb-2">
                      <span>Candidate:</span>
                      <span className="text-indigo-600">#{candidateNumber} {candidateName}</span>
                    </div>
                    <div className="space-y-1">
                      {criteria.map(cr => {
                        const max = cr.maxScore || 100;
                        return (
                          <div key={cr.id} className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                            <span>{cr.name}:</span>
                            <span className="font-mono font-bold">{tempScores[cr.id] || 0} / {max} pts ({cr.percentage}%)</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between font-black text-base border-t pt-2">
                      <span>Weighted Total:</span>
                      <span className="text-emerald-600">
                        {computedTotal}%
                      </span>
                    </div>
                  </div>
                  <DialogFooter className="gap-2 sm:gap-0">
                    <Button variant="ghost" onClick={() => setIsSubmitOpen(false)} className="font-bold">
                      Cancel
                    </Button>
                    <Button onClick={handleFinalSubmit} className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold">
                      Lock Score Permanently
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          ) : (
            <Button 
              variant="outline" 
              disabled 
              className="bg-slate-100 border-none font-bold text-slate-500 gap-1"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Scoring Complete & Locked
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
};

export default ScoringForm;