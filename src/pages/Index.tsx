"use client";

import React, { useState, useEffect } from 'react';
import { User, getActiveSession, setActiveSession, initializeDB } from '@/utils/db';
import { LoginScreen } from '@/components/LoginScreen';
import { JudgeDashboard } from '@/components/JudgeDashboard';
import { AdminDashboard } from '@/components/AdminDashboard';
import { startRealtimeSync } from '@/utils/sync';

const Index = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [, setForceUpdate] = useState(0);

  useEffect(() => {
    // Initialise LocalStorage Database and credentials on first mount
    initializeDB();
    const session = getActiveSession();
    if (session) {
      setCurrentUser(session);
    }

    // Start background Supabase realtime push-sync engine
    const stopRealtimeSync = startRealtimeSync();

    // Re-render whenever a change broadcasts from another device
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
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  if (currentUser.role === 'admin') {
    return <AdminDashboard currentUser={currentUser} onLogout={handleLogout} />;
  }

  return <JudgeDashboard currentUser={currentUser} onLogout={handleLogout} />;
};

export default Index;