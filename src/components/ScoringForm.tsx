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
      {/* Quick Navigation Panel - Perfect mobile layout adjustments */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-950 p-2 sm:p-3 rounded-xl border shadow-sm gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onPrevContestant}
          className="gap-1 font-bold border-slate-200 h-10 px-2 sm:px-3 text-xs shrink-0"
        >
          <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Previous</span>
        </Button>
        <span className="font-extrabold text-[11px] sm:text-sm text-slate-500 text-center uppercase tracking-wider">
          Candidate #{candidateNumber}
        </span>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onNextContestant}
          className="gap-1 font-bold border-slate-200 h-10 px-2 sm:px-3 text-xs shrink-0"
        >
          <span className="hidden sm:inline">Next</span> <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <Card className="shadow-lg border-t-4 border-indigo-600">
        <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b flex flex-row justify-between items-center p-4 sm:p-6">
          <div>
            <CardTitle className="text-base sm:text-lg">Evaluations & Criteria Ratings</CardTitle>
            <CardDescription className="text-xs">Provide professional scores according to definitions.</CardDescription>
          </div>
          {isLocked && (
            <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-1 px-2.5 text-xs whitespace-nowrap">
              Locked
            </Badge>
          )}
        </CardHeader>
        <CardContent className="p-4 sm:p-6 space-y-5">
          {criteria.map((cr) => {
            const max = cr.maxScore || 100;
            return (
              <div key={cr.id} className="p-3 sm:p-4 bg-slate-100/55 dark:bg-slate-900/50 rounded-xl space-y-3 border border-slate-200/50 dark:border-slate-800/50">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Label className="text-sm sm:text-base font-bold text-slate-950 dark:text-slate-100">
                      {cr.name}
                    </Label>
                    <div className="flex items-center gap-1">
                      <Badge className="bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 border-none font-semibold text-[10px] py-0.5">
                        {cr.percentage}%
                      </Badge>
                      {cr.isPrimary && (
                        <Badge className="bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 border-none font-semibold text-[10px] py-0.5">
                          Tiebreaker
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    <Input
                      type="number"
                      min="0"
                      max={max}
                      step="1"
                      placeholder="0"
                      value={tempScores[cr.id] !== undefined ? tempScores[cr.id] : ''}
                      onChange={(e) => handleScoreChange(cr.id, e.target.value)}
                      disabled={isLocked}
                      className="w-20 sm:w-24 text-right font-black text-sm sm:text-lg text-indigo-600 bg-white border-slate-300 h-9 sm:h-10"
                    />
                    <span className="font-extrabold text-slate-500 text-xs sm:text-sm shrink-0">/ {max}</span>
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
                      className="w-full accent-indigo-600 h-3 bg-slate-200 rounded-lg cursor-pointer py-1"
                    />
                    <span className="text-xs text-muted-foreground min-w-[40px] text-right font-mono font-bold shrink-0">
                      {tempScores[cr.id] || 0} pts
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          <div className="space-y-2 pt-2 border-t">
            <Label htmlFor="comments" className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
              Official Qualitative Comments (Optional)
            </Label>
            <Textarea
              id="comments"
              rows={3}
              placeholder="Add optional commentary explaining decision points, notes on elegance, posture, poise etc..."
              value={tempComment}
              onChange={(e) => handleSaveComment(e.target.value)}
              disabled={isLocked}
              className="bg-white border-slate-300 text-slate-900 text-xs sm:text-sm"
            />
          </div>
        </CardContent>

        <CardFooter className="bg-slate-50 dark:bg-slate-950/30 p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-center gap-4 border-t">
          <div className="text-center sm:text-left">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
              Weighted Total Calculated
            </p>
            <p className="text-2xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400">
              {computedTotal}%
            </p>
          </div>

          {!isLocked ? (
            <div className="flex gap-2 w-full sm:w-auto">
              <Button 
                variant="outline" 
                onClick={handleManualSaveDraft}
                className="font-bold gap-1 flex-1 sm:flex-none border-slate-300 h-11 text-xs"
              >
                <Save className="h-4 w-4" /> Save Draft
              </Button>

              <Dialog open={isSubmitOpen} onOpenChange={setIsSubmitOpen}>
                <DialogTrigger asChild>
                  <Button className="font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white gap-1 flex-1 sm:flex-none h-11 text-xs">
                    <FileSignature className="h-4 w-4" /> Submit Score
                  </Button>
                </DialogTrigger>
                <DialogContent className="w-[92vw] max-w-md rounded-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-1.5 text-amber-600 text-base sm:text-lg">
                      <AlertTriangle className="h-5 w-5 shrink-0" /> Check Submission Details
                    </DialogTitle>
                    <DialogDescription className="text-xs pt-1">
                      Are you absolutely sure you want to finalize and lock the scores for Candidate #{candidateNumber}, {candidateName}?
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 p-3.5 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs border">
                    <div className="flex justify-between font-bold border-b pb-1.5">
                      <span>Candidate:</span>
                      <span className="text-indigo-600">#{candidateNumber} {candidateName}</span>
                    </div>
                    <div className="space-y-1">
                      {criteria.map(cr => {
                        const max = cr.maxScore || 100;
                        return (
                          <div key={cr.id} className="flex justify-between text-slate-600 dark:text-slate-300 text-[11px]">
                            <span>{cr.name}:</span>
                            <span className="font-mono font-bold">{tempScores[cr.id] || 0} / {max} pts ({cr.percentage}%)</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between font-black text-sm sm:text-base border-t pt-1.5">
                      <span>Weighted Total:</span>
                      <span className="text-emerald-600">
                        {computedTotal}%
                      </span>
                    </div>
                  </div>
                  <DialogFooter className="gap-2 sm:gap-0 flex flex-row justify-end space-x-2 pt-2 border-t mt-4">
                    <Button variant="ghost" onClick={() => setIsSubmitOpen(false)} className="font-bold text-xs sm:text-sm h-10 px-3">
                      Cancel
                    </Button>
                    <Button onClick={handleFinalSubmit} className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm h-10 px-4">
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
              className="bg-slate-100 border-none font-bold text-slate-500 gap-1 w-full sm:w-auto h-11 text-xs"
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