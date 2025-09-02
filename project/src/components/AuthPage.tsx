import React, { useState } from 'react';
import { ArrowLeft, User, Mail, MapPin, Lock, UserCheck } from 'lucide-react';
import { User as UserType } from '../types';

interface AuthPageProps {
  onAuth: (user: UserType) => void;
  onBack: () => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onAuth, onBack }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    location: ''
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setIsError(false);

    // Registration flow: ensure unique username/email and persist in localStorage
    if (!isLogin) {
      try {
        const rawUsers = localStorage.getItem('users');
        const users: Array<{ username: string; email: string; name?: string; location?: string }> = rawUsers ? JSON.parse(rawUsers) : [];

        const usernameToCheck = (formData.username || '').trim().toLowerCase();
        const emailToCheck = (formData.email || '').trim().toLowerCase();

        const exists = Array.isArray(users) && users.some(u =>
          (u.username || '').toLowerCase() === usernameToCheck ||
          (u.email || '').toLowerCase() === emailToCheck
        );

        if (exists) {
          setStatusMessage('User already exists');
          setIsError(true);
          return; // Do not register again
        }

        const newUserEntry = {
          name: formData.name,
          username: formData.username,
          email: formData.email,
          location: formData.location
        };

        const updatedUsers = Array.isArray(users) ? [...users, newUserEntry] : [newUserEntry];
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        // Ask the user to sign in after successful registration
        setStatusMessage('Account created successfully. Please sign in.');
        setIsError(false);
        setIsLogin(true);
        return;
      } catch (error) {
        // If parsing fails, initialize with the new user
        const fallbackUsers = [{ name: formData.name, username: formData.username, email: formData.email, location: formData.location }];
        localStorage.setItem('users', JSON.stringify(fallbackUsers));
        setStatusMessage('Account created successfully. Please sign in.');
        setIsError(false);
        setIsLogin(true);
        return;
      }
    }

    // Sign-in flow: require existing account
    if (isLogin) {
      try {
        const rawUsers = localStorage.getItem('users');
        const users: Array<{ username: string; email: string; name?: string; location?: string }> = rawUsers ? JSON.parse(rawUsers) : [];
        const emailToCheck = (formData.email || '').trim().toLowerCase();
        const found = Array.isArray(users) ? users.find(u => (u.email || '').toLowerCase() === emailToCheck) : undefined;

        if (!found) {
          setStatusMessage('No account found for this email. Please sign up first.');
          setIsError(true);
          return;
        }

        // Calculate real donation count from localStorage
        const donatedItems = JSON.parse(localStorage.getItem('donatedItems') || '[]');
        const userDonations = donatedItems.filter((item: any) => item.donorId === '1' || item.donorName === found.name).length;
        
        // Calculate credits based on donations (10 credits per donation)
        const userCredits = userDonations * 10;
        
        // Build badges based on actual achievements
        const userBadges = [];
        if (userDonations >= 1) {
          userBadges.push({
            id: '1',
            name: 'First Donation',
            icon: '🎉',
            description: 'Made your first donation',
            earnedDate: new Date().toISOString().split('T')[0]
          });
        }
        if (userDonations >= 5) {
          userBadges.push({
            id: '2',
            name: 'Generous Giver',
            icon: '💝',
            description: 'Donated 5+ items',
            earnedDate: new Date().toISOString().split('T')[0]
          });
        }
        if (userDonations >= 10) {
          userBadges.push({
            id: '3',
            name: 'Community Helper',
            icon: '🤝',
            description: 'Donated 10+ items',
            earnedDate: new Date().toISOString().split('T')[0]
          });
        }

        // Build the authenticated user using stored profile and real data
        const user: UserType = {
          id: '1',
          name: found.name || formData.name || 'User',
          email: found.email,
          username: found.username || formData.username || 'user',
          location: found.location || formData.location || 'Mumbai, Maharashtra',
          donations: userDonations,
          credits: userCredits,
          badges: userBadges,
          joinedDate: new Date().toISOString().split('T')[0]
        };

        localStorage.setItem('currentUser', JSON.stringify(user));
        onAuth(user);
        return;
      } catch (error) {
        setStatusMessage('An error occurred while signing in. Please try again.');
        setIsError(true);
        return;
      }
    }

    // Fallback: simulate authentication (should not generally reach here now)
    const user: UserType = {
      id: '1',
      name: formData.name || 'John Doe',
      email: formData.email || 'john@example.com',
      username: formData.username || 'johndoe',
      location: formData.location || 'Mumbai, Maharashtra',
      donations: 23,
      credits: 1250,
      badges: [
        {
          id: '1',
          name: 'Eco Hero',
          icon: '🌱',
          description: 'Donated 20+ items',
          earnedDate: '2024-12-15'
        },
        {
          id: '2',
          name: 'Food Saver',
          icon: '🍎',
          description: 'Prevented food waste 10+ times',
          earnedDate: '2024-12-10'
        }
      ],
      joinedDate: '2024-11-15'
    };
    
    // Save user details to localStorage
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    onAuth(user);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <button
            onClick={onBack}
            className="mb-6 flex items-center text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Home
          </button>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              {isLogin ? 'Welcome Back' : 'Join Reshare'}
            </h2>
            <p className="text-gray-600">
              {isLogin ? 'Sign in to continue your journey' : 'Start making a difference today'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {statusMessage && (
              <div className={`${isError ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'} border rounded-xl px-4 py-3 text-sm`}>
                {statusMessage}
              </div>
            )}
            {!isLogin && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                  required
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                required
              />
            </div>

            {!isLogin && (
              <div className="relative">
                <UserCheck className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  name="username"
                  placeholder="Username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                  required
                />
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                required
              />
            </div>

            {!isLogin && (
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  name="location"
                  placeholder="Location (City, State) - e.g., Mumbai, Maharashtra"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="ml-2 text-green-600 font-semibold hover:text-green-700 transition-colors"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;