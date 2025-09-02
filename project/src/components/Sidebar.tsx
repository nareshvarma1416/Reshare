import React from 'react';
import { 
  Home, 
  BarChart3, 
  Search, 
  Heart, 
  MessageCircle, 
  Map, 
  BookOpen, 
  Truck,
  Trophy,
  LogOut,
  Recycle,
  Award
} from 'lucide-react';
import { User } from '../types';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  user: User | null;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onPageChange, user, onLogout }) => {
  const menuItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'browse', label: 'Browse Items', icon: Search },
    { id: 'donate', label: 'Donate', icon: Heart },
    { id: 'chat', label: 'Chat', icon: MessageCircle },
    { id: 'map', label: 'Map', icon: Map },
    { id: 'blog', label: 'Blog', icon: BookOpen },
    { id: 'delivery', label: 'Delivery Partner', icon: Truck },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  return (
    <div className="w-64 h-screen bg-white shadow-lg border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl flex items-center justify-center">
            <Recycle className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            Reshare
          </span>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-6 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {user?.name.charAt(0) || 'U'}
          </div>
          <div className="flex-1">
            <button
              onClick={() => onPageChange('profile')}
              className="font-semibold text-gray-800 hover:text-green-600 transition-colors cursor-pointer text-left"
            >
              {user?.name}
            </button>
            <div className="text-sm text-gray-500 flex items-center">
              <Award className="w-4 h-4 mr-1" />
              {user?.credits} credits
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onPageChange(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-200 flex-shrink-0">
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-300 border-2 border-red-200 hover:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-300"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;