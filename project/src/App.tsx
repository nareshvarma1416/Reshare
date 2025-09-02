import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import { User } from './types';

function App() {
  const [currentPage, setCurrentPage] = useState<'landing' | 'auth' | 'dashboard'>('landing');
  const [user, setUser] = useState<User | null>(() => {
    // Load user from localStorage on app start
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        return null;
      }
    }
    return null;
  });

  const handleAuth = (userData: User) => {
    setUser(userData);
    // Save user to localStorage
    localStorage.setItem('currentUser', JSON.stringify(userData));
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    // Clear user from localStorage
    localStorage.removeItem('currentUser');
    setCurrentPage('landing');
  };

  const updateUserDonations = () => {
    if (user) {
      try {
        const donatedItems = JSON.parse(localStorage.getItem('donatedItems') || '[]');
        const userDonations = donatedItems.filter((item: any) => item.donorId === user.id).length;
        const updatedUser = { ...user, donations: userDonations };
        setUser(updatedUser);
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      } catch (error) {
        console.error('Error updating user donations:', error);
      }
    }
  };

  // Auto-navigate to dashboard if user is already logged in
  useEffect(() => {
    if (user && currentPage === 'landing') {
      setCurrentPage('dashboard');
    }
  }, [user, currentPage]);

  if (currentPage === 'landing') {
    return <LandingPage onGetStarted={() => setCurrentPage('auth')} />;
  }

  if (currentPage === 'auth') {
    return <AuthPage onAuth={handleAuth} onBack={() => setCurrentPage('landing')} />;
  }

  return <Dashboard user={user} onLogout={handleLogout} onUpdateDonations={updateUserDonations} />;
}

export default App;