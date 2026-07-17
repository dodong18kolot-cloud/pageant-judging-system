import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, getDBData, setActiveSession } from '@/utils/db';
import { showSuccess, showError } from '@/utils/toast';
import { Trophy, KeyRound } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginScreen = ({ onLoginSuccess }: LoginProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getDBData<User>('pageant_users');
    
    // Strict authentication check (matching both username and password)
    const matchedUser = users.find(
      (u) => 
        u.username.toLowerCase() === username.trim().toLowerCase() && 
        u.isActive &&
        u.password === password
    );

    if (matchedUser) {
      setActiveSession(matchedUser);
      onLoginSuccess(matchedUser);
      showSuccess(`Welcome back, ${matchedUser.fullName}!`);
    } else {
      showError('Invalid credentials or inactive account.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 flex flex-col justify-center items-center p-4">
      <div className="absolute top-4 right-4 text-xs text-white/40 font-mono">v1.3.0-strict-auth</div>
      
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
      </div>
    </div>
  );
};