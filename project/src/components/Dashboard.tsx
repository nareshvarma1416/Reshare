import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import BrowsePage from './pages/BrowsePage';
import DonatePage from './pages/DonatePage';
import ChatPage from './pages/ChatPage';
import MapPage from './pages/MapPage';
import BlogPage from './pages/BlogPage';
import DeliveryPartnerPage from './pages/DeliveryPartnerPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ProfileViewPage from './pages/ProfileViewPage';
import { User } from '../types';

interface DashboardProps {
  user: User | null;
  onLogout: () => void;
  onUpdateDonations: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, onUpdateDonations }) => {
  const [currentPage, setCurrentPage] = useState<string>('home');

  useEffect(() => {
    // Listen for navigation events from BrowsePage
    const handleNavigateToChat = (event: CustomEvent) => {
      setCurrentPage('chat');
    };

    window.addEventListener('navigateToChat', handleNavigateToChat as EventListener);

    return () => {
      window.removeEventListener('navigateToChat', handleNavigateToChat as EventListener);
    };
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage user={user} onPageChange={setCurrentPage} />;
      case 'dashboard':
        return <DashboardPage user={user} onPageChange={setCurrentPage} onUpdateDonations={onUpdateDonations} />;
      case 'browse':
        return <BrowsePage />;
      case 'donate':
        return <DonatePage user={user} onUpdateDonations={onUpdateDonations} />;
      case 'chat':
        return <ChatPage user={user} />;
      case 'map':
        return <MapPage />;
      case 'blog':
        return <BlogPage />;
      case 'delivery':
        return <DeliveryPartnerPage user={user} />;
      case 'leaderboard':
        return <LeaderboardPage user={user} />;
      case 'profile':
        return <ProfileViewPage user={user} />;
      default:
        return <HomePage user={user} onPageChange={setCurrentPage} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar 
        currentPage={currentPage} 
        onPageChange={setCurrentPage} 
        user={user}
        onLogout={onLogout}
      />
      <main className="flex-1 overflow-auto">
        {renderPage()}
      </main>
    </div>
  );
};

export default Dashboard;