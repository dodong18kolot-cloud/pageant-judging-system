"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Trophy } from 'lucide-react';
import { User } from '@/utils/db';

interface JudgeNavbarProps {
  currentUser: User;
  onLogout: () => void;
}

export const JudgeNavbar: React.FC<JudgeNavbarProps> = ({ currentUser, onLogout }) => {
  return (
    <nav className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-950 text-white shadow-md py-4 px-6 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Trophy className="h-6 w-6 text-yellow-400" />
          <h1 className="font-extrabold text-lg tracking-wider">CROWNCAST JUDGING PORTAL</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:block text-right">
            <p className="text-sm font-semibold">{currentUser.fullName}</p>
            <p className="text-xs text-yellow-400 font-mono">Role: Official Pageant Judge</p>
          </div>
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={onLogout}
            className="bg-red-600 hover:bg-red-700 font-semibold"
          >
            Log Out
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default JudgeNavbar;