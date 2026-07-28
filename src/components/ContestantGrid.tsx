"use client";

import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Contestant } from '@/utils/db';

interface ContestantGridProps {
  contestants: Contestant[];
  getContestantStatus: (id: string) => 'SUBMITTED' | 'DRAFT' | 'NOT_STARTED';
  calculateTotalWeighted: (id: string) => number;
  onSelectContestant: (c: Contestant) => void;
}

export const ContestantGrid: React.FC<ContestantGridProps> = ({
  contestants,
  getContestantStatus,
  calculateTotalWeighted,
  onSelectContestant,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {contestants.map((c) => {
        const status = getContestantStatus(c.id);
        const scoreValue = calculateTotalWeighted(c.id);

        return (
          <Card 
            key={c.id} 
            className="overflow-hidden hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-indigo-500/20 flex flex-col justify-between rounded-xl"
          >
            <div>
              <div className="relative h-56 bg-slate-100 overflow-hidden">
                <img 
                  src={c.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'} 
                  alt={c.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-slate-950/80 text-white font-black text-base sm:text-lg px-3 py-1.5 rounded-full shadow-lg border border-white/20">
                  #{c.number}
                </div>
                <div className="absolute top-3 right-3">
                  {status === 'SUBMITTED' && (
                    <Badge className="bg-emerald-500 hover:bg-emerald-600 border-none text-white font-bold py-1 px-2.5 text-xs">
                      Submitted
                    </Badge>
                  )}
                  {status === 'DRAFT' && (
                    <Badge className="bg-amber-500 hover:bg-amber-600 border-none text-white font-bold py-1 px-2.5 text-xs">
                      Draft Saved
                    </Badge>
                  )}
                  {status === 'NOT_STARTED' && (
                    <Badge className="bg-slate-400 hover:bg-slate-500 border-none text-white font-bold py-1 px-2.5 text-xs">
                      Not Started
                    </Badge>
                  )}
                </div>
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-12 text-white">
                  <p className="text-[10px] sm:text-xs uppercase font-extrabold tracking-widest text-yellow-400">
                    Candidate Profile
                  </p>
                  <h3 className="text-lg sm:text-xl font-bold line-clamp-1">{c.name}</h3>
                  <p className="text-xs text-slate-300 line-clamp-1">{c.municipality}</p>
                </div>
              </div>
              <CardContent className="pt-4 pb-2 text-xs sm:text-sm space-y-2">
                <div className="flex justify-between text-muted-foreground">
                  <span>Age:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{c.age} Years Old</span>
                </div>
                <div className="flex justify-between text-muted-foreground border-t pt-2">
                  <span>Weighted Score:</span>
                  <span className="font-extrabold text-indigo-600 dark:text-indigo-400 text-sm sm:text-base">
                    {scoreValue > 0 ? `${scoreValue}%` : 'N/A'}
                  </span>
                </div>
              </CardContent>
            </div>
            <CardFooter className="pt-2 pb-4">
              <Button 
                onClick={() => onSelectContestant(c)}
                className={`w-full font-bold h-11 sm:h-10 text-xs sm:text-sm ${
                  status === 'SUBMITTED' 
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {status === 'SUBMITTED' ? 'View Final Score Sheet' : 'Evaluate & Score Candidate'}
              </Button>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
};

export default ContestantGrid;