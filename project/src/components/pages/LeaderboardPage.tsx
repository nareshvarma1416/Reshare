import React, { useEffect, useMemo, useState } from 'react';
import { 
  Trophy, 
  Medal, 
  Star, 
  Award, 
  TrendingUp, 
  Users, 
  Leaf, 
  Target,
  Crown,
  Zap,
  Heart,
  Recycle,
  Calendar,
  Gift
} from 'lucide-react';
import { Achievement, LeaderboardEntry, User } from '../../types';

interface LeaderboardPageProps {
  user?: User | null;
}

const STORAGE_KEYS = {
  leaderboard: 'leaderboardData',
  achievements: 'userAchievements'
};

// Mock leaderboard data
const mockLeaderboard: LeaderboardEntry[] = [
  {
    id: '1',
    name: 'Priya Sharma',
    donations: 45,
    credits: 1250,
    badges: [],
    rank: 1,
    level: 8,
    totalImpact: 89,
    joinedDate: '2023-01-15'
  },
  {
    id: '2',
    name: 'Rahul Kumar',
    donations: 38,
    credits: 980,
    badges: [],
    rank: 2,
    level: 7,
    totalImpact: 76,
    joinedDate: '2023-03-20'
  },
  {
    id: '3',
    name: 'Anjali Patel',
    donations: 32,
    credits: 850,
    badges: [],
    rank: 3,
    level: 6,
    totalImpact: 68,
    joinedDate: '2023-02-10'
  },
  {
    id: '4',
    name: 'Vikram Singh',
    donations: 28,
    credits: 720,
    badges: [],
    rank: 4,
    level: 6,
    totalImpact: 62,
    joinedDate: '2023-04-05'
  },
  {
    id: '5',
    name: 'Sneha Reddy',
    donations: 25,
    credits: 650,
    badges: [],
    rank: 5,
    level: 5,
    totalImpact: 58,
    joinedDate: '2023-05-12'
  }
];

const defaultAchievements: Achievement[] = [
  {
    id: 'ach-1',
    name: 'First Donation',
    description: 'Make your first donation',
    icon: '🎉',
    requirement: 1,
    current: 0,
    unlocked: false,
    category: 'donations'
  },
  {
    id: 'ach-2',
    name: 'Generous Giver',
    description: 'Donate 10 items',
    icon: '💝',
    requirement: 10,
    current: 0,
    unlocked: false,
    category: 'donations'
  },
  {
    id: 'ach-3',
    name: 'Community Hero',
    description: 'Donate 25 items',
    icon: '🦸',
    requirement: 25,
    current: 0,
    unlocked: false,
    category: 'donations'
  },
  {
    id: 'ach-4',
    name: 'Eco Warrior',
    description: 'Donate 50 items',
    icon: '🌱',
    requirement: 50,
    current: 0,
    unlocked: false,
    category: 'environment'
  },
  {
    id: 'ach-5',
    name: 'Credit Collector',
    description: 'Earn 500 credits',
    icon: '⭐',
    requirement: 500,
    current: 0,
    unlocked: false,
    category: 'credits'
  },
  {
    id: 'ach-6',
    name: 'Credit Master',
    description: 'Earn 1000 credits',
    icon: '💎',
    requirement: 1000,
    current: 0,
    unlocked: false,
    category: 'credits'
  },
  {
    id: 'ach-7',
    name: 'Streak Starter',
    description: 'Donate for 3 consecutive days',
    icon: '🔥',
    requirement: 3,
    current: 0,
    unlocked: false,
    category: 'streak'
  },
  {
    id: 'ach-8',
    name: 'Consistent Helper',
    description: 'Donate for 7 consecutive days',
    icon: '⚡',
    requirement: 7,
    current: 0,
    unlocked: false,
    category: 'streak'
  }
];

const readFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const writeToStorage = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const LeaderboardPage: React.FC<LeaderboardPageProps> = ({ user }) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const stored = readFromStorage<LeaderboardEntry[]>(STORAGE_KEYS.leaderboard, []);
    return stored.length > 0 ? stored : mockLeaderboard;
  });
  
  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const stored = readFromStorage<Achievement[]>(STORAGE_KEYS.achievements, []);
    return stored.length > 0 ? stored : defaultAchievements;
  });

  const [selectedTab, setSelectedTab] = useState<'leaderboard' | 'achievements' | 'my-stats'>('leaderboard');

  useEffect(() => {
    writeToStorage(STORAGE_KEYS.leaderboard, leaderboard);
  }, [leaderboard]);

  useEffect(() => {
    writeToStorage(STORAGE_KEYS.achievements, achievements);
  }, [achievements]);

  // Update achievements based on user stats
  useEffect(() => {
    if (!user) return;
    
    setAchievements(prev => prev.map(ach => {
      let current = 0;
      switch (ach.category) {
        case 'donations':
          current = user.donations;
          break;
        case 'credits':
          current = user.credits;
          break;
        case 'streak':
          // Calculate streak based on recent donations
          current = Math.min(user.donations, 7);
          break;
        default:
          current = ach.current;
      }
      
      const unlocked = current >= ach.requirement && !ach.unlocked;
      return {
        ...ach,
        current,
        unlocked: current >= ach.requirement,
        unlockedDate: unlocked ? new Date().toISOString() : ach.unlockedDate
      };
    }));
  }, [user]);

  const currentUserRank = useMemo(() => {
    if (!user) return null;
    
    // Always use the current user's real data, not leaderboard data
    const userEntry: LeaderboardEntry = {
      id: user.id,
      name: user.name,
      donations: user.donations,
      credits: user.credits,
      badges: user.badges,
      rank: leaderboard.length + 1, // User is not in the mock leaderboard, so rank them last
      level: Math.floor(user.donations / 5) + 1,
      totalImpact: user.donations * 2,
      joinedDate: user.joinedDate
    };
    
    return userEntry;
  }, [user, leaderboard]);

  const unlockedAchievements = useMemo(() => achievements.filter(a => a.unlocked), [achievements]);
  const lockedAchievements = useMemo(() => achievements.filter(a => !a.unlocked), [achievements]);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2: return <Medal className="w-6 h-6 text-gray-400" />;
      case 3: return <Award className="w-6 h-6 text-amber-600" />;
      default: return <span className="text-lg font-bold text-gray-600">#{rank}</span>;
    }
  };

  const getLevelColor = (level: number) => {
    if (level >= 8) return 'from-purple-500 to-pink-500';
    if (level >= 6) return 'from-blue-500 to-purple-500';
    if (level >= 4) return 'from-green-500 to-blue-500';
    return 'from-yellow-500 to-orange-500';
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'donations': return <Heart className="w-4 h-4" />;
      case 'credits': return <Star className="w-4 h-4" />;
      case 'streak': return <Zap className="w-4 h-4" />;
      case 'community': return <Users className="w-4 h-4" />;
      case 'environment': return <Leaf className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Leaderboard & Achievements</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setSelectedTab('leaderboard')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              selectedTab === 'leaderboard'
                ? 'bg-green-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Trophy className="w-4 h-4 inline mr-2" />
            Leaderboard
          </button>
          <button
            onClick={() => setSelectedTab('achievements')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              selectedTab === 'achievements'
                ? 'bg-green-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Award className="w-4 h-4 inline mr-2" />
            Achievements
          </button>
          <button
            onClick={() => setSelectedTab('my-stats')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              selectedTab === 'my-stats'
                ? 'bg-green-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <TrendingUp className="w-4 h-4 inline mr-2" />
            My Stats
          </button>
        </div>
      </div>

      {selectedTab === 'leaderboard' && (
        <div className="space-y-6">
          {/* Current User Rank */}
          {currentUserRank && (
            <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold mb-2">Your Current Rank</h2>
                  <div className="flex items-center space-x-4">
                    {getRankIcon(currentUserRank.rank)}
                    <div>
                      <div className="text-2xl font-bold">{currentUserRank.name}</div>
                      <div className="text-green-100">Level {currentUserRank.level} • {currentUserRank.donations} donations</div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{currentUserRank.credits}</div>
                  <div className="text-green-100">Credits</div>
                </div>
              </div>
            </div>
          )}

          {/* Top 3 Podium */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {leaderboard.slice(0, 3).map((entry, index) => (
              <div
                key={entry.id}
                className={`bg-white rounded-xl border-2 p-6 shadow-lg ${
                  index === 0 ? 'border-yellow-400' : index === 1 ? 'border-gray-300' : 'border-amber-600'
                }`}
              >
                <div className="text-center">
                  <div className="flex justify-center mb-4">
                    {getRankIcon(entry.rank)}
                  </div>
                  <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-3">
                    {entry.name.charAt(0)}
                  </div>
                  <h3 className="font-bold text-lg text-gray-800">{entry.name}</h3>
                  <div className="text-sm text-gray-600 mb-2">Level {entry.level}</div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Donations:</span>
                      <span className="font-semibold">{entry.donations}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Credits:</span>
                      <span className="font-semibold">{entry.credits}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Impact:</span>
                      <span className="font-semibold">{entry.totalImpact}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Full Leaderboard */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">Full Leaderboard</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {leaderboard.map((entry) => (
                <div key={entry.id} className="p-4 hover:bg-gray-50 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        {getRankIcon(entry.rank)}
                      </div>
                      <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold">
                        {entry.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-800">{entry.name}</div>
                        <div className="text-sm text-gray-600">Level {entry.level} • {entry.donations} donations</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6">
                      <div className="text-center">
                        <div className="text-lg font-bold text-gray-800">{entry.credits}</div>
                        <div className="text-xs text-gray-500">Credits</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">{entry.totalImpact}</div>
                        <div className="text-xs text-gray-500">Impact</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'achievements' && (
        <div className="space-y-6">
          {/* Achievement Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Award className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-800">{unlockedAchievements.length}</div>
                  <div className="text-sm text-gray-600">Achievements Unlocked</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-800">{lockedAchievements.length}</div>
                  <div className="text-sm text-gray-600">Achievements Locked</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-800">
                    {Math.round((unlockedAchievements.length / achievements.length) * 100)}%
                  </div>
                  <div className="text-sm text-gray-600">Completion Rate</div>
                </div>
              </div>
            </div>
          </div>

          {/* Unlocked Achievements */}
          {unlockedAchievements.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Unlocked Achievements</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unlockedAchievements.map((achievement) => (
                  <div key={achievement.id} className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-200 p-4 shadow-sm">
                    <div className="flex items-start space-x-3">
                      <div className="text-2xl">{achievement.icon}</div>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-800">{achievement.name}</div>
                        <div className="text-sm text-gray-600 mb-2">{achievement.description}</div>
                        <div className="flex items-center space-x-2 text-xs text-green-600">
                          {getCategoryIcon(achievement.category)}
                          <span>Unlocked {achievement.unlockedDate ? new Date(achievement.unlockedDate).toLocaleDateString() : 'Recently'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Locked Achievements */}
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Available Achievements</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {lockedAchievements.map((achievement) => (
                <div key={achievement.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm opacity-75">
                  <div className="flex items-start space-x-3">
                    <div className="text-2xl grayscale">{achievement.icon}</div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">{achievement.name}</div>
                      <div className="text-sm text-gray-600 mb-2">{achievement.description}</div>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        {getCategoryIcon(achievement.category)}
                        <span>{achievement.current}/{achievement.requirement}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min((achievement.current / achievement.requirement) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'my-stats' && currentUserRank && (
        <div className="space-y-6">
          {/* Personal Stats Overview */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl p-6 text-white">
            <h2 className="text-xl font-bold mb-4">Your Impact Summary</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold">{currentUserRank.donations}</div>
                <div className="text-blue-100">Total Donations</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{currentUserRank.credits}</div>
                <div className="text-blue-100">Credits Earned</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{currentUserRank.level}</div>
                <div className="text-blue-100">Current Level</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{currentUserRank.totalImpact}</div>
                <div className="text-blue-100">Impact Score</div>
              </div>
            </div>
          </div>

          {/* Detailed Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Donation History</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">This Month:</span>
                  <span className="font-semibold">{Math.floor(currentUserRank.donations * 0.3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">This Year:</span>
                  <span className="font-semibold">{currentUserRank.donations}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Average per Month:</span>
                  <span className="font-semibold">{Math.floor(currentUserRank.donations / 12)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Environmental Impact</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Items Saved:</span>
                  <span className="font-semibold">{currentUserRank.donations}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">CO2 Reduced (kg):</span>
                  <span className="font-semibold">{currentUserRank.donations * 2.5}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Waste Diverted (kg):</span>
                  <span className="font-semibold">{currentUserRank.donations * 5}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Achievements</h3>
            <div className="space-y-3">
              {unlockedAchievements.slice(0, 3).map((achievement) => (
                <div key={achievement.id} className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <div className="text-xl">{achievement.icon}</div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-800">{achievement.name}</div>
                    <div className="text-sm text-gray-600">{achievement.description}</div>
                  </div>
                  <div className="text-xs text-green-600">
                    {achievement.unlockedDate ? new Date(achievement.unlockedDate).toLocaleDateString() : 'Recently'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeaderboardPage;
