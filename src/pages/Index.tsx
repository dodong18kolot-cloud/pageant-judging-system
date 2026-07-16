"use client";

import React, { useState, useEffect } from 'react';
import { User, getActiveSession, setActiveSession, initializeDB } from '@/utils/db';
import { LoginScreen } from '@/components/LoginScreen';
import { JudgeDashboard } from '@/components/JudgeDashboard';
import { AdminDashboard } from '@/components/AdminDashboard';

const Index = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Initialise LocalStorage Database and credentials on first mount
    initializeDB();
    const session = getActiveSession();
    if (session) {
      setCurrentUser(session);
    }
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