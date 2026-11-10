"use client";

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, Dribbble, ArrowRight, ShieldCheck, Vote, Sparkles, Calendar, MapPin } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex flex-col justify-between p-4 sm:p-8">
      
      {/* Header Banner */}
      <header className="max-w-6xl mx-auto w-full pt-4 pb-8 flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="bg-amber-500/10 p-2.5 rounded-2xl border border-amber-500/20 text-amber-400">
            <Trophy className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-200 font-serif">
              RURAL BANK OF MEDINA EVENT PORTAL HUB
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Official Corporate Sports & Cultural Events Management System
            </p>
          </div>
        </div>

        <Badge variant="outline" className="border-indigo-500/30 text-indigo-300 font-mono text-xs px-3 py-1 bg-indigo-950/40">
          v2.0 • Multi-Event Active
        </Badge>
      </header>

      {/* Main Selection Body */}
      <main className="max-w-5xl mx-auto w-full my-auto py-10 space-y-8">
        <div className="text-center space-y-3">
          <Badge className="bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 uppercase tracking-widest text-[10px] sm:text-xs font-bold py-1 px-3">
            Select an Event below
          </Badge>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Which Event would you like to enter?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
            Choose a corporate tournament or pageant below to access live voting, scores, player statistics, or admin scoring portals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
          
          {/* Card 1: Pageant System */}
          <Card className="bg-slate-950/80 border-2 border-indigo-500/30 text-white hover:border-amber-400/80 transition-all duration-300 shadow-2xl flex flex-col justify-between group overflow-hidden rounded-2xl">
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20 group-hover:scale-110 transition-transform">
                  <Trophy className="h-8 w-8" />
                </div>
                <Badge className="bg-amber-500 text-slate-950 font-black text-xs uppercase px-2.5 py-0.5">
                  Pageant Active
                </Badge>
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl sm:text-3xl font-black text-white group-hover:text-amber-300 transition-colors">
                  CrownCast Pageant
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Real-time beauty pageant scoring, live weighted judging matrix, and employee People's Choice online voting.
                </p>
              </div>

              <div className="pt-2 space-y-2 text-xs text-slate-300 font-medium">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>People's Choice Employee Voting</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-indigo-400 shrink-0" />
                  <span>Certified Judge & Admin Portals</span>
                </div>
              </div>
            </div>

            <CardFooter className="bg-slate-900/60 p-6 border-t border-slate-800 flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={() => navigate('/vote')}
                variant="outline"
                className="w-full sm:flex-1 border-amber-500/40 text-amber-300 hover:bg-amber-500/10 font-bold gap-2 text-xs h-11"
              >
                <Vote className="h-4 w-4" /> Cast Public Vote
              </Button>
              <Button 
                onClick={() => navigate('/pageant')}
                className="w-full sm:flex-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-black gap-2 text-xs h-11"
              >
                Pageant Portal <ArrowRight className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>

          {/* Card 2: Basketball Event */}
          <Card className="bg-slate-950/80 border-2 border-indigo-500/30 text-white hover:border-indigo-400/80 transition-all duration-300 shadow-2xl flex flex-col justify-between group overflow-hidden rounded-2xl">
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20 group-hover:scale-110 transition-transform">
                  <Dribbble className="h-8 w-8" />
                </div>
                <Badge className="bg-indigo-600 text-white font-black text-xs uppercase px-2.5 py-0.5">
                  League Active
                </Badge>
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl sm:text-3xl font-black text-white group-hover:text-indigo-300 transition-colors">
                  HoopCast Basketball
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Inter-department corporate basketball league, live game scoreboard, quarter play-by-play, team standings, and player stats.
                </p>
              </div>

              <div className="pt-2 space-y-2 text-xs text-slate-300 font-medium">
                <div className="flex items-center gap-2">
                  <Dribbble className="h-4 w-4 text-indigo-400 shrink-0" />
                  <span>Live Scoreboard & Standings</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Official Scorekeeper Console</span>
                </div>
              </div>
            </div>

            <CardFooter className="bg-slate-900/60 p-6 border-t border-slate-800 flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={() => navigate('/basketball')}
                variant="outline"
                className="w-full sm:flex-1 border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10 font-bold gap-2 text-xs h-11"
              >
                Viewer Standings
              </Button>
              <Button 
                onClick={() => navigate('/basketball/admin')}
                className="w-full sm:flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black gap-2 text-xs h-11"
              >
                Basketball Portal <ArrowRight className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>

        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto w-full pt-8 border-t border-slate-800/80 text-center text-xs text-slate-500">
        CrownCast & HoopCast Events System • Powered by Supabase Realtime Sync
      </footer>
    </div>
  );
};

export default Index;