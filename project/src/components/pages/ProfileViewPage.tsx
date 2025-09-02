import React, { useEffect, useState } from 'react';
import { 
  User, 
  Mail, 
  MapPin, 
  Calendar, 
  Heart, 
  Gift, 
  Edit3,
  Eye,
  EyeOff,
  Package
} from 'lucide-react';
import { User as UserType, DonationItem } from '../../types';

interface ProfileViewPageProps {
  user?: UserType | null;
}

interface WishlistItem {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  addedDate: string;
}

const dummyWishlistItems: WishlistItem[] = [
  {
    id: 'wish-1',
    title: 'Vintage Books Collection',
    category: 'books',
    description: 'Looking for classic literature and vintage books',
    image: 'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg',
    addedDate: '2024-01-15'
  },
  {
    id: 'wish-2',
    title: 'Kitchen Appliances',
    category: 'electronics',
    description: 'Need a blender and food processor for home cooking',
    image: 'https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg',
    addedDate: '2024-01-10'
  },
  {
    id: 'wish-3',
    title: 'Winter Clothing',
    category: 'clothes',
    description: 'Looking for warm jackets and sweaters for winter',
    image: 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg',
    addedDate: '2024-01-05'
  },
  {
    id: 'wish-4',
    title: 'Garden Tools',
    category: 'tools',
    description: 'Need basic gardening tools for home garden',
    image: 'https://images.pexels.com/photos/1072824/pexels-photo-1072824.jpeg',
    addedDate: '2024-01-01'
  }
];

const ProfileViewPage: React.FC<ProfileViewPageProps> = ({ user }) => {
  const [donatedItems, setDonatedItems] = useState<DonationItem[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [wishlistItems] = useState<WishlistItem[]>(dummyWishlistItems);

  useEffect(() => {
    // Load user's donated items from localStorage
    const loadDonatedItems = () => {
      try {
        const donatedItemsData = JSON.parse(localStorage.getItem('donatedItems') || '[]');
        const userDonatedItems = donatedItemsData.filter((item: DonationItem) => 
          item.donorId === user?.id || item.donorName === user?.name
        );
        setDonatedItems(userDonatedItems);
      } catch (error) {
        console.error('Error loading donated items:', error);
        setDonatedItems([]);
      }
    };

    if (user) {
      loadDonatedItems();
    }
  }, [user]);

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

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'food': return 'bg-green-100 text-green-800';
      case 'clothes': return 'bg-blue-100 text-blue-800';
      case 'books': return 'bg-purple-100 text-purple-800';
      case 'electronics': return 'bg-gray-100 text-gray-800';
      case 'plastics': return 'bg-yellow-100 text-yellow-800';
      case 'scrap': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!user) {
    return (
      <div className="p-6">
        <div className="text-center text-gray-500">
          <User className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p>No user data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Profile View</h1>
        <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
          <Edit3 className="w-4 h-4" />
          <span>Edit Profile</span>
        </button>
      </div>

      {/* Profile Information */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Personal Information</h2>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">Name</div>
                <div className="font-semibold text-gray-800">{user.name}</div>
              </div>
            </div>

            {/* Username */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">Username</div>
                <div className="font-semibold text-gray-800">@{user.username}</div>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <Mail className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">Email</div>
                <div className="font-semibold text-gray-800">{user.email}</div>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <MapPin className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">Location</div>
                <div className="font-semibold text-gray-800">{user.location}</div>
              </div>
            </div>

            {/* Password */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Eye className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-500">Password</div>
                <div className="flex items-center space-x-2">
                  <div className="font-semibold text-gray-800">
                    {showPassword ? '••••••••' : '••••••••'}
                  </div>
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Join Date */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                <Calendar className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <div className="text-sm text-gray-500">Member Since</div>
                <div className="font-semibold text-gray-800">
                  {new Date(user.joinedDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Donations Made */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Heart className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-semibold text-gray-800">Donations Made</h2>
            <span className="bg-red-100 text-red-800 text-sm px-2 py-1 rounded-full">
              {donatedItems.length}
            </span>
          </div>
        </div>
        <div className="p-6">
          {donatedItems.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No donations made yet</p>
              <p className="text-sm text-gray-400 mt-2">Start donating items to help your community!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {donatedItems.map((item) => (
                <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start space-x-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">
                      {getCategoryIcon(item.category)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 text-sm">{item.title}</h3>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">{item.description}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(item.category)}`}>
                          {item.category}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Wishlist */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Gift className="w-6 h-6 text-green-500" />
            <h2 className="text-xl font-semibold text-gray-800">Wishlist</h2>
            <span className="bg-green-100 text-green-800 text-sm px-2 py-1 rounded-full">
              {wishlistItems.length}
            </span>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wishlistItems.map((item) => (
              <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">
                    {getCategoryIcon(item.category)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 text-sm">{item.title}</h3>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">{item.description}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(item.category)}`}>
                        {item.category}
                      </span>
                      <span className="text-xs text-gray-500">
                        Added {new Date(item.addedDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileViewPage;
