"use client";

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BasketballUser, getBasketballDBData, getActiveBasketballSession, setActiveBasketballSession, initializeBasketballDB } from '@/utils/basketballDb';
import { showSuccess, showError } from '@/utils/toast';
import { Dribbble, KeyRound, ArrowLeft, Shield, LogOut } from 'lucide-react';

export const BasketballAdminApp = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<BasketballUser | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    initializeBasketballDB();
    const session = getActiveBasketballSession();
    if (session) setCurrentUser(session);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = getBasketballDBData<BasketballUser>('basketball_users');
    const matched = users.find(
      u => u.username.toLowerCase() === username.trim().toLowerCase() && 
           u.password === password && 
           u.isActive
    );

    if (matched) {
      setActiveBasketballSession(matched);
      setCurrentUser(matched);
      showSuccess(`Welcome back, ${matched.fullName}!`);
    } else {
      showError('Invalid credentials or inactive account.');
    }
  };

  const handleLogout = () => {
    setActiveBasketballSession(null);
    setCurrentUser(null);
  };

  if (currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 text-white">
        <nav className="bg-gradient-to-r from-indigo-950 via-slate-950 to-slate-900 border-b border-indigo-500/20 py-4 px-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Dribbble className="h-6 w-6 text-indigo-400" />
            <h1 className="font-extrabold text-base tracking-wider font-mono">HOOPCAST BASKETBALL SCORING CONSOLE</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold">{currentUser.fullName}</p>
              <p className="text-xs text-indigo-400 font-mono">Role: {currentUser.role}</p>
            </div>
            <Button variant="destructive" size="sm" onClick={handleLogout} className="bg-red-600 hover:bg-red-700 font-bold">
              <LogOut className="h-4 w-4 mr-1" /> Log Out
            </Button>
          </div>
        </nav>

        <div className="max-w-4xl mx-auto p-6 space-y-6">
          <Card className="bg-slate-950 border-slate-800 text-white p-6 shadow-xl">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-xl font-black text-indigo-400">Basketball Scorekeeper Dashboard</CardTitle>
              <CardDescription className="text-slate-400 text-xs">
                Manage basketball matches, quarter timers, team rosters, and point logs.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 pt-4 border-t border-slate-800">
              <div className="p-8 text-center bg-slate-900/50 rounded-xl border border-slate-800 space-y-2">
                <Dribbble className="h-12 w-12 text-indigo-400 mx-auto animate-bounce" />
                <h3 className="text-lg font-bold">Basketball Tournament Manager Ready</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Your dedicated basketball event database is isolated from the pageant system. Ready for scorekeeper functionality.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 flex flex-col justify-center items-center p-4 relative">
      <div className="absolute top-4 left-4">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="text-white/80 hover:text-white hover:bg-white/10 gap-2 font-bold text-xs"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Event Hub
        </Button>
      </div>

      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center bg-indigo-500/10 p-3 rounded-full text-indigo-400 border border-indigo-500/20 mb-2">
            <Dribbble className="h-10 w-10" />
          </div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-indigo-400 to-indigo-200 tracking-tight">
            HOOPCAST ADMIN
          </h1>
          <p className="text-xs text-slate-300">
            Basketball Official & Scorekeeper Portal
          </p>
        </div>

        <Card className="border-slate-800 bg-slate-950/90 text-white shadow-2xl">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-indigo-400" /> Sign In Credentials
            </CardTitle>
            <CardDescription className="text-slate-400 text-xs">
              Default demo admin: <code className="text-indigo-300 font-mono">hoopadmin</code> / <code className="text-indigo-300 font-mono">admin</code>
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bball-username" className="text-slate-300 text-xs">Username</Label>
                <Input
                  id="bball-username"
                  placeholder="hoopadmin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 text-white"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bball-password" className="text-slate-300 text-xs">Password</Label>
                <Input
                  id="bball-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 text-white"
                  required
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold tracking-wide">
                Sign In to Basketball Console
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default BasketballAdminApp;