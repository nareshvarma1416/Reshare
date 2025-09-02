import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Heart, 
  TrendingUp, 
  Award, 
  Star, 
  Users, 
  Clock,
  CheckCircle,
  Gift,
  Target
} from 'lucide-react';
import { User, DonationItem } from '../../types';

interface DashboardPageProps {
  user: User | null;
  onPageChange?: (page: string) => void;
  onUpdateDonations?: () => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ user, onPageChange, onUpdateDonations }) => {
  const [recentDonations, setRecentDonations] = useState<DonationItem[]>([]);

  // Load recent donations from localStorage
  useEffect(() => {
    const loadRecentDonations = () => {
      try {
        const donatedItems = JSON.parse(localStorage.getItem('donatedItems') || '[]');
        // Get the 4 most recent donations
        const recent = donatedItems
          .filter((item: DonationItem) => item.donorId === user?.id)
          .sort((a: DonationItem, b: DonationItem) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
          .slice(0, 4);
        setRecentDonations(recent);
      } catch (error) {
        console.error('Error loading recent donations:', error);
        setRecentDonations([]);
      }
    };

    // Load initial data
    loadRecentDonations();

    // Listen for updates when new donations are added
    const handleDonationsUpdate = () => {
      loadRecentDonations();
    };

    window.addEventListener('donatedItemsUpdated', handleDonationsUpdate);

    return () => {
      window.removeEventListener('donatedItemsUpdated', handleDonationsUpdate);
    };
  }, [user?.id]);

  // Update user's donation count when component mounts
  useEffect(() => {
    if (user) {
      try {
        const donatedItems = JSON.parse(localStorage.getItem('donatedItems') || '[]');
        const userDonations = donatedItems.filter((item: DonationItem) => item.donorId === user.id).length;
        if (userDonations !== user.donations) {
          // Update localStorage with correct count
          const updatedUser = { ...user, donations: userDonations };
          localStorage.setItem('currentUser', JSON.stringify(updatedUser));
          // Call the callback to update the user state
          onUpdateDonations?.();
        }
      } catch (error) {
        console.error('Error updating user donations:', error);
      }
    }
  }, [user, onUpdateDonations]);

  const achievements = [
    { title: 'Eco Warrior', progress: 85, max: 100, color: 'green' },
    { title: 'Community Helper', progress: 65, max: 100, color: 'blue' },
    { title: 'Sustainability Expert', progress: 45, max: 100, color: 'purple' }
  ];

  const leaderboard = [
    { rank: 1, name: 'Esha Wilson', donations: 156, credits: 7800 },
    { rank: 2, name: 'Dev Chen', donations: 143, credits: 7150 },
    { rank: 3, name: 'You', donations: user?.donations || 23, credits: user?.credits || 1250 },
    { rank: 4, name: 'Lakshmi Park', donations: 98, credits: 4900 },
    { rank: 5, name: 'Jayesh Brown', donations: 87, credits: 4350 }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'reserved': return 'text-orange-600 bg-orange-100';
      case 'available': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'food': return '🍎';
      case 'clothes': return '👕';
      case 'books': return '📚';
      case 'electronics': return '📱';
      case 'plastics': return '♻️';
      case 'scrap': return '🔧';
      default: return '📦';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getCreditsForDonation = (category: string, urgency: string) => {
    let baseCredits = 0;
    switch (category) {
      case 'food': baseCredits = 25; break;
      case 'clothes': baseCredits = 30; break;
      case 'books': baseCredits = 20; break;
      case 'electronics': baseCredits = 40; break;
      case 'plastics': baseCredits = 15; break;
      case 'scrap': baseCredits = 10; break;
      default: baseCredits = 20;
    }
    
    // Bonus for urgency
    switch (urgency) {
      case 'high': baseCredits += 10; break;
      case 'medium': baseCredits += 5; break;
      default: baseCredits += 0;
    }
    
    return baseCredits;
  };

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Your Impact Dashboard</h1>
        <p className="text-gray-600">Track your contributions and see how you're making a difference</p>
      </div>

      {/* Stats Overview */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <Heart className="w-8 h-8" />
            <TrendingUp className="w-6 h-6 text-green-200" />
          </div>
          <div className="text-3xl font-bold mb-1">{user?.donations || 23}</div>
          <div className="text-green-100">Total Donations</div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <Award className="w-8 h-8" />
            <Star className="w-6 h-6 text-blue-200" />
          </div>
          <div className="text-3xl font-bold mb-1">{user?.credits || 1250}</div>
          <div className="text-blue-100">Green Credits</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <Trophy className="w-8 h-8" />
            <Gift className="w-6 h-6 text-purple-200" />
          </div>
          <div className="text-3xl font-bold mb-1">{user?.badges.length || 2}</div>
          <div className="text-purple-100">Badges Earned</div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <Users className="w-8 h-8" />
            <Target className="w-6 h-6 text-orange-200" />
          </div>
          <div className="text-3xl font-bold mb-1">156</div>
          <div className="text-orange-100">People Helped</div>
        </div>
      </div>

      {/* Progress Tracking */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Achievement Progress</h2>
        <div className="space-y-6">
          {achievements.map((achievement, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-gray-800">{achievement.title}</span>
                <span className="text-sm text-gray-500">{achievement.progress}/{achievement.max}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full bg-gradient-to-r transition-all duration-500 ${
                    achievement.color === 'green' ? 'from-green-500 to-green-600' :
                    achievement.color === 'blue' ? 'from-blue-500 to-blue-600' :
                    'from-purple-500 to-purple-600'
                  }`}
                  style={{ width: `${(achievement.progress / achievement.max) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Donations */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Recent Donations</h2>
            <button 
              onClick={() => onPageChange?.('donate')}
              className="text-green-600 hover:text-green-700 font-medium hover:underline transition-all duration-300"
            >
              View All
            </button>
          </div>
          <div className="space-y-4">
            {recentDonations.length > 0 ? (
              recentDonations.map((donation) => (
                <div key={donation.id} className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-all duration-300">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{getCategoryIcon(donation.category)}</span>
                      <div>
                        <h3 className="font-semibold text-gray-800">{donation.title}</h3>
                        <p className="text-sm text-gray-500">{donation.location}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(donation.status)}`}>
                      {donation.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{formatDate(donation.createdAt)}</span>
                    <span className="text-green-600 font-medium">+{getCreditsForDonation(donation.category, donation.urgency)} credits</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Gift className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg font-medium mb-2">No donations yet</p>
                <p className="text-sm">Start donating items to see them appear here!</p>
              </div>
            )}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Community Leaderboard</h2>
            <Trophy className="w-6 h-6 text-yellow-500" />
          </div>
          <div className="space-y-4">
            {leaderboard.map((member) => (
              <div 
                key={member.rank} 
                className={`p-4 rounded-xl flex items-center justify-between transition-all duration-300 ${
                  member.name === 'You' ? 'bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200' : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    member.rank === 1 ? 'bg-yellow-500 text-white' :
                    member.rank === 2 ? 'bg-gray-400 text-white' :
                    member.rank === 3 ? 'bg-orange-500 text-white' :
                    'bg-gray-200 text-gray-600'
                  }`}>
                    {member.rank}
                  </div>
                  <div>
                    <div className={`font-semibold ${member.name === 'You' ? 'text-green-700' : 'text-gray-800'}`}>
                      {member.name}
                    </div>
                    <div className="text-sm text-gray-500">{member.donations} donations</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-green-600">{member.credits}</div>
                  <div className="text-xs text-gray-500">credits</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Badges Section */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Badges</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {user?.badges.map((badge) => (
            <div key={badge.id} className="text-center p-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl border border-green-200">
              <div className="text-4xl mb-2">{badge.icon}</div>
              <h3 className="font-bold text-gray-800 mb-1">{badge.name}</h3>
              <p className="text-sm text-gray-600 mb-2">{badge.description}</p>
              <p className="text-xs text-gray-500">Earned {badge.earnedDate}</p>
            </div>
          ))}
          
          {/* Locked badges */}
          <div className="text-center p-6 bg-gray-50 rounded-xl border border-gray-200 opacity-75">
            <div className="text-4xl mb-2">🏆</div>
            <h3 className="font-bold text-gray-600 mb-1">Platinum Donor</h3>
            <p className="text-sm text-gray-500 mb-2">Donate 100 items</p>
            <p className="text-xs text-gray-400">77 more to unlock</p>
          </div>
          
          <div className="text-center p-6 bg-gray-50 rounded-xl border border-gray-200 opacity-75">
            <div className="text-4xl mb-2">🌍</div>
            <h3 className="font-bold text-gray-600 mb-1">Global Impact</h3>
            <p className="text-sm text-gray-500 mb-2">Help people in 10 cities</p>
            <p className="text-xs text-gray-400">7 more to unlock</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;