import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, getDBData, setActiveSession } from '@/utils/db';
import { showSuccess, showError } from '@/utils/toast';
import { Sparkles, Trophy, ShieldAlert, KeyRound } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginScreen = ({ onLoginSuccess }: LoginProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getDBData<User>('pageant_users');
    
    // Simplistic secure validation simulation
    const matchedUser = users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.isActive
    );

    if (matchedUser) {
      setActiveSession(matchedUser);
      onLoginSuccess(matchedUser);
      showSuccess(`Welcome back, ${matchedUser.fullName}!`);
    } else {
      showError('Invalid login credentials or inactive account.');
    }
  };

  const triggerQuickLogin = (role: 'admin' | 'judge', name: string) => {
    const users = getDBData<User>('pageant_users');
    const matched = users.find((u) => u.role === role && u.username.includes(name));
    if (matched) {
      setActiveSession(matched);
      onLoginSuccess(matched);
      showSuccess(`Logged in as ${matched.fullName} (Demo Mode)`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 flex flex-col justify-center items-center p-4">
      <div className="absolute top-4 right-4 text-xs text-white/40 font-mono">v1.2.0-secure-simulation</div>
      
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center bg-amber-500/10 p-3 rounded-full text-amber-400 border border-amber-500/20 mb-2 animate-pulse">
            <Trophy className="h-10 w-10" />
          </div>
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 tracking-tight">
            CROWNCAST
          </h1>
          <p className="text-sm text-slate-300">
            Professional Real-time Beauty Pageant Scoring & Auditing System
          </p>
        </div>

        <Card className="border-slate-800 bg-slate-950/80 backdrop-blur-md text-white shadow-2xl">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-amber-400" /> System Authentication
            </CardTitle>
            <CardDescription className="text-slate-400">
              Please enter your designated security credentials.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-slate-300">Username</Label>
                <Input
                  id="username"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 text-white placeholder:text-slate-500"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-300">Password / Security PIN</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 text-white placeholder:text-slate-500"
                  required
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-bold tracking-wide">
                Secure Entry
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Demo Fast Login Accoutments */}
        <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-lg p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400/80 flex items-center gap-1.5 justify-center">
            <Sparkles className="h-3 w-3" /> Quick Access Sandbox Credentials
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <Button
              onClick={() => triggerQuickLogin('admin', 'admin')}
              variant="outline"
              className="border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-900 hover:text-white justify-start"
            >
              <span className="w-2 h-2 rounded-full bg-rose-500 mr-2"></span>
              Admin Control (admin)
            </Button>
            <Button
              onClick={() => triggerQuickLogin('judge', '1')}
              variant="outline"
              className="border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-900 hover:text-white justify-start"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
              Judge Sophia Loren
            </Button>
            <Button
              onClick={() => triggerQuickLogin('judge', '2')}
              variant="outline"
              className="border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-900 hover:text-white justify-start col-span-2"
            >
              <span className="w-2 h-2 rounded-full bg-sky-500 mr-2"></span>
              Judge George Clooney (judge2)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};