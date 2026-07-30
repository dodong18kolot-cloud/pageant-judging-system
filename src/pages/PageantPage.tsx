"use client";

import React, { useState, useEffect } from 'react';
import { User, getActiveSession, setActiveSession, initializeDB } from '@/utils/db';
import { LoginScreen } from '@/components/LoginScreen';
import { JudgeDashboard } from '@/components/JudgeDashboard';
import { AdminDashboard } from '@/components/AdminDashboard';
import { startRealtimeSync } from '@/utils/sync';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const PageantPage = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [, setForceUpdate] = useState(0);

  useEffect(() => {
    initializeDB();
    const session = getActiveSession();
    if (session) {
      setCurrentUser(session);
    }

    const stopRealtimeSync = startRealtimeSync();

    const handleSyncChange = () => {
      setForceUpdate(prev => prev + 1);
      const updatedSession = getActiveSession();
      if (updatedSession) {
        setCurrentUser(updatedSession);
      }
    };

    window.addEventListener('crowncast-db-sync', handleSyncChange);

    return () => {
      stopRealtimeSync.then(cleanup => cleanup && cleanup());
      window.removeEventListener('crowncast-db-sync', handleSyncChange);
    };
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setActiveSession(null);
    setCurrentUser(null);
  };

  if (!currentUser) {
    return (
      <div className="relative">
        <div className="absolute top-4 left-4 z-50">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="text-white/80 hover:text-white hover:bg-white/10 gap-2 font-bold text-xs"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Event Hub
          </Button>
        </div>
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  if (currentUser.role === 'admin') {
    return <AdminDashboard currentUser={currentUser} onLogout={handleLogout} />;
  }

  return <JudgeDashboard currentUser={currentUser} onLogout={handleLogout} />;
};

export default PageantPage;