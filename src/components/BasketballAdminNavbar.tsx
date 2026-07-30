"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { BasketballUser } from '@/utils/basketballDb';
import { Dribbble, LogOut } from 'lucide-react';

interface BasketballAdminNavbarProps {
  currentUser: BasketballUser;
  onLogout: () => void;
}

export const BasketballAdminNavbar = ({ currentUser, onLogout }: BasketballAdminNavbarProps) => {
  return (
    <nav className="bg-gradient-to-r from-indigo-950 via-slate-950 to-slate-900 border-b border-indigo-500/20 py-4 px-6 flex justify-between items-center sticky top-0 z-40">
      <div className="flex items-center gap-2">
        <Dribbble className="h-6 w-6 text-indigo-400" />
        <h1 className="font-extrabold text-base tracking-wider font-mono">HOOPCAST CONSOLE</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-bold text-white">{currentUser.fullName}</p>
          <p className="text-xs text-indigo-400 font-mono">Role: {currentUser.role}</p>
        </div>
        <Button variant="destructive" size="sm" onClick={onLogout} className="bg-red-600 hover:bg-red-700 font-bold text-xs">
          <LogOut className="h-3.5 w-3.5 mr-1" /> Log Out
        </Button>
      </div>
    </nav>
  );
};

export default BasketballAdminNavbar;