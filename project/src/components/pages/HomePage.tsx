import React from 'react';
import { 
  Heart, 
  Search, 
  MessageCircle, 
  Map, 
  Award, 
  Users, 
  Recycle,
  TrendingUp,
  Star,
  ArrowRight
} from 'lucide-react';
import { User } from '../../types';

interface HomePageProps {
  user: User | null;
  onPageChange?: (page: string) => void;
}

const HomePage: React.FC<HomePageProps> = ({ user, onPageChange }) => {
  const features = [
    {
      icon: Heart,
      title: 'Donate Items',
      description: 'Post items you no longer need and help your community',
      color: 'from-pink-500 to-red-500',
      page: 'donate'
    },
    {
      icon: Search,
      title: 'Browse & Find',
      description: 'Discover items you need with AI-powered suggestions',
      color: 'from-blue-500 to-purple-500',
      page: 'browse'
    },
    {
      icon: MessageCircle,
      title: 'Connect & Chat',
      description: 'Coordinate with donors and recipients seamlessly',
      color: 'from-green-500 to-teal-500',
      page: 'chat'
    },
    {
      icon: Map,
      title: 'Location Finder',
      description: 'Find items and donors near you with interactive maps',
      color: 'from-orange-500 to-yellow-500',
      page: 'map'
    },
    {
      icon: Award,
      title: 'Earn Rewards',
      description: 'Get green credits and badges for your contributions',
      color: 'from-purple-500 to-pink-500',
      page: 'dashboard'
    },
    {
      icon: Recycle,
      title: 'Track Impact',
      description: 'See how your actions contribute to environmental sustainability',
      color: 'from-teal-500 to-green-500',
      page: 'dashboard'
    }
  ];

  const recentActivity = [
    { text: 'Priya donated a laptop', time: '2 hours ago', type: 'donation' },
    { text: 'Rahul requested winter clothes', time: '4 hours ago', type: 'request' },
    { text: 'Anjali completed a book exchange', time: '6 hours ago', type: 'completed' },
    { text: 'Community challenge: 100 items this week!', time: '1 day ago', type: 'challenge' }
  ];

  const handleFeatureClick = (page: string) => {
    if (onPageChange) {
      onPageChange(page);
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl p-8 text-white">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          Welcome back, {user?.name}! 🌱
        </h1>
        <p className="text-xl text-green-100 mb-6">
          Ready to make a difference today? Your next donation could change someone's life.
        </p>
        <div className="flex flex-wrap gap-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-2xl font-bold">{user?.donations}</div>
            <div className="text-green-100 text-sm">Total Donations</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-2xl font-bold">{user?.credits}</div>
            <div className="text-green-100 text-sm">Green Credits</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="text-2xl font-bold">{user?.badges.length}</div>
            <div className="text-green-100 text-sm">Badges Earned</div>
          </div>
        </div>
      </div>

      {/* Platform Features */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Platform Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                onClick={() => handleFeatureClick(feature.page)}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group cursor-pointer"
              >
                <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
                <ArrowRight className="w-5 h-5 text-gray-400 mt-4 group-hover:text-green-500 group-hover:translate-x-1 transition-all duration-300" />
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Global Impact</h3>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-green-600 mb-1">25,847</div>
          <div className="text-gray-500 text-sm">Total Items Donated</div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Community</h3>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-blue-600 mb-1">8,456</div>
          <div className="text-gray-500 text-sm">Active Members</div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">This Week</h3>
            <Star className="w-5 h-5 text-yellow-500" />
          </div>
          <div className="text-2xl font-bold text-yellow-600 mb-1">1,234</div>
          <div className="text-gray-500 text-sm">New Donations</div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">CO₂ Saved</h3>
            <Recycle className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-green-600 mb-1">2.4T</div>
          <div className="text-gray-500 text-sm">Carbon Footprint</div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Recent Community Activity</h2>
        <div className="space-y-4">
          {recentActivity.map((activity, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${
                  activity.type === 'donation' ? 'bg-green-500' :
                  activity.type === 'request' ? 'bg-blue-500' :
                  activity.type === 'completed' ? 'bg-purple-500' : 'bg-orange-500'
                }`}></div>
                <span className="text-gray-800">{activity.text}</span>
              </div>
              <span className="text-gray-500 text-sm">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;