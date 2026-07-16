"use client";

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { Contestant } from '@/utils/db';

interface ContestantProfileCardProps {
  contestant: Contestant;
}

export const ContestantProfileCard: React.FC<ContestantProfileCardProps> = ({ contestant }) => {
  return (
    <div className="space-y-6">
      <Card className="overflow-hidden shadow-md">
        <div className="relative h-80 bg-slate-100">
          <img 
            src={contestant.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'} 
            alt={contestant.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 left-4 bg-slate-950/90 text-white font-black text-2xl px-4 py-2 rounded-full border border-white/25 shadow-2xl">
            #{contestant.number}
          </div>
        </div>
        <CardHeader className="bg-white dark:bg-slate-950 border-t">
          <div className="text-xs uppercase font-extrabold tracking-widest text-indigo-600 dark:text-indigo-400">
            Now Scoring
          </div>
          <CardTitle className="text-2xl font-black">{contestant.name}</CardTitle>
          <CardDescription className="text-slate-500 font-medium">
            Representing: {contestant.municipality} • Age: {contestant.age}
          </CardDescription>
        </CardHeader>
      </Card>

      <Alert className="bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/30 text-amber-800 dark:text-amber-300">
        <AlertTriangle className="h-5 w-5" />
        <AlertTitle className="font-bold">Important Scoring Guideline</AlertTitle>
        <AlertDescription className="text-xs">
          Please key in values from 0.0 to 100.0. Real-time auto-saving occurs. Once scores are submitted, changes are locked out unless unlocked by the Pageant Director.
        </AlertDescription>
      </Alert>
    </div>
  );
};

export default ContestantProfileCard;