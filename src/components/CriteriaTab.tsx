"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Criteria } from '@/utils/db';

interface CriteriaTabProps {
  criteria: Criteria[];
  onWeightChange: (id: string, value: string) => void;
  onSaveWeights: () => void;
  onSetPrimaryCriteria: (id: string) => void;
}

export const CriteriaTab = ({
  criteria,
  onWeightChange,
  onSaveWeights,
  onSetPrimaryCriteria,
}: CriteriaTabProps) => {
  const total = criteria.reduce((sum, cr) => sum + cr.percentage, 0);

  return (
    <Card className="shadow-lg">
      <CardHeader className="bg-slate-50 dark:bg-slate-950/40 border-b">
        <CardTitle className="text-lg text-slate-900 dark:text-slate-100">Formulas & Weights Configuration</CardTitle>
        <CardDescription>
          Assign weights to judging criteria. The total sum of weights MUST exactly equal 100%.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div className="space-y-4">
          {criteria.map((cr) => (
            <div key={cr.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200">
              <div className="space-y-1">
                <span className="font-extrabold text-slate-800 dark:text-slate-100">{cr.name}</span>
                <div className="flex items-center gap-2">
                  {cr.isPrimary ? (
                    <Badge className="bg-amber-100 dark:bg-amber-950/50 text-amber-700 border-none font-semibold text-xs">
                      Primary Tiebreaker criteria
                    </Badge>
                  ) : (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => onSetPrimaryCriteria(cr.id)}
                      className="h-5 text-xs text-indigo-600 p-0 hover:bg-transparent"
                    >
                      Make Primary Tiebreaker
                    </Button>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <Input 
                  type="number" 
                  value={cr.percentage} 
                  onChange={(e) => onWeightChange(cr.id, e.target.value)}
                  className="w-20 text-right font-bold text-indigo-600"
                />
                <span className="font-bold text-slate-500">%</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-sm font-semibold">
            Total Sum: {' '}
            <span className={`font-black text-lg ${total === 100 ? 'text-emerald-600' : 'text-red-500'}`}>
              {total}%
            </span>
            <span className="text-xs text-muted-foreground block">Required sum of active weights is 100%</span>
          </div>
          
          <Button onClick={onSaveWeights} className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold">
            Save Weights Configuration
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};