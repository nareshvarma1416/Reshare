import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Heart, 
  MessageCircle,
  Star,
  Zap,
  SlidersHorizontal,
  Phone,
  Mail,
  X,
  Bell
} from 'lucide-react';
import { DonationItem } from '../../types';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: DonationItem | null;
}

const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose, item }) => {
  if (!isOpen || !item) return null;

  const handleCall = () => {
    window.open(`tel:${item.contact}`, '_self');
  };

  const handleMail = () => {
    window.open(`mailto:${item.email}?subject=Inquiry about ${item.title}`, '_self');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800">Contact Owner</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="space-y-4 mb-6">
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
            <Phone className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-sm text-gray-600">Phone</p>
              <p className="font-medium text-gray-800">{item.contact}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
            <Mail className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-medium text-gray-800">{item.email}</p>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={handleCall}
            className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 flex items-center justify-center space-x-2"
          >
            <Phone className="w-4 h-4" />
            <span>Call</span>
          </button>
          <button
            onClick={handleMail}
            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center justify-center space-x-2"
          >
            <Mail className="w-4 h-4" />
            <span>Mail</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchTerm: string;
  onSubscribe: (email: string) => void;
}

const NotificationModal: React.FC<NotificationModalProps> = ({ isOpen, onClose, searchTerm, onSubscribe }) => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      onSubscribe(email);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
        <div className="text-center mb-6">
          <Bell className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">Get Notified!</h3>
          <p className="text-gray-600">
            We'll notify you when items matching "{searchTerm}" become available.
          </p>
        </div>
        
        <form onSubmit={handleSubscribe} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
              required
            />
          </div>
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition-all duration-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300"
            >
              Subscribe
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const BrowsePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedUrgency, setSelectedUrgency] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [contactModal, setContactModal] = useState<{ isOpen: boolean; item: DonationItem | null }>({
    isOpen: false,
    item: null
  });
  const [notificationModal, setNotificationModal] = useState<{ isOpen: boolean; searchTerm: string }>({
    isOpen: false,
    searchTerm: ''
  });
  const [items, setItems] = useState<DonationItem[]>([]);
  const [newItems, setNewItems] = useState<Set<string>>(new Set());
  const [showNewItemNotification, setShowNewItemNotification] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [isAddingItem, setIsAddingItem] = useState(false);

  const categories = [
    { id: 'all', name: 'All Items', icon: '📦' },
    { id: 'food', name: 'Food', icon: '🍎' },
    { id: 'clothes', name: 'Clothes', icon: '👕' },
    { id: 'books', name: 'Books', icon: '📚' },
    { id: 'electronics', name: 'Electronics', icon: '📱' },
    { id: 'plastics', name: 'Plastics', icon: '♻️' },
    { id: 'scrap', name: 'Scrap', icon: '🔧' }
  ];

  const mockItems: DonationItem[] = [
    {
      id: '1',
      title: 'MacBook Pro 13" (2021)',
      description: 'Gently used laptop, perfect for students. Includes charger and case.',
      category: 'electronics',
      price: 30000,
      isFree: false,
      location: 'Mumbai, Maharashtra',
      contact: '+91-98765-43210',
      email: 'priya@email.com',
      images: ['https://images.pexels.com/photos/205421/pexels-photo-205421.jpeg'],
      urgency: 'medium',
      status: 'available',
      donorId: '2',
      donorName: 'Priya Sharma',
      createdAt: '2025-01-15',
      coordinates: { lat: 19.0760, lng: 72.8777 }
    },
    {
      id: '2',
      title: 'Fresh Organic Vegetables',
      description: 'Homegrown tomatoes, lettuce, and carrots. Must pick up today!',
      category: 'food',
      price: 0,
      isFree: true,
      location: 'Delhi, Delhi',
      contact: '+91-98765-43211',
      email: 'rahul@email.com',
      images: ['https://images.pexels.com/photos/1300972/pexels-photo-1300972.jpeg'],
      urgency: 'high',
      status: 'available',
      donorId: '3',
      donorName: 'Rahul Kumar',
      createdAt: '2025-01-15',
      coordinates: { lat: 28.7041, lng: 77.1025 }
    },
    {
      id: '3',
      title: 'Winter Clothing Collection',
      description: 'Coats, sweaters, and warm accessories. Various sizes available.',
      category: 'clothes',
      price: 0,
      isFree: true,
      location: 'Bangalore, Karnataka',
      contact: '+91-98765-43212',
      email: 'anjali@email.com',
      images: ['https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg'],
      urgency: 'medium',
      status: 'available',
      donorId: '4',
      donorName: 'Anjali Patel',
      createdAt: '2025-01-14',
      coordinates: { lat: 12.9716, lng: 77.5946 }
    },
    {
      id: '4',
      title: 'Programming Books Collection',
      description: 'JavaScript, React, Python books. Great for beginners and intermediate developers.',
      category: 'books',
      price: 450,
      isFree: false,
      location: 'Chennai, Tamil Nadu',
      contact: '+91-98765-43213',
      email: 'david@email.com',
      images: ['https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg'],
      urgency: 'low',
      status: 'available',
      donorId: '5',
      donorName: 'David Singh',
      createdAt: '2025-01-14',
      coordinates: { lat: 13.0827, lng: 80.2707 }
    },
    {
      id: '5',
      title: 'Plastic Containers & Bottles',
      description: 'Clean plastic containers perfect for food storage or gardening.',
      category: 'plastics',
      price: 0,
      isFree: true,
      location: 'Hyderabad, Telangana',
      contact: '+91-98765-43214',
      email: 'lisa@email.com',
      images: ['https://images.pexels.com/photos/3683107/pexels-photo-3683107.jpeg'],
      urgency: 'low',
      status: 'available',
      donorId: '6',
      donorName: 'Lisa Reddy',
      createdAt: '2025-01-13',
      coordinates: { lat: 17.3850, lng: 78.4867 }
    }
  ];

  // Load items from localStorage and listen for updates
  useEffect(() => {
    // Load initial items
    const loadItems = () => {
      try {
        const storedItems = JSON.parse(localStorage.getItem('donatedItems') || '[]');
        const allItems = [...mockItems, ...storedItems];
        
        // Sort items by creation date (newest first)
        const sortedItems = allItems.sort((a, b) => {
          const dateA = new Date(a.createdAt).getTime();
          const dateB = new Date(b.createdAt).getTime();
          return dateB - dateA;
        });
        
        setItems(sortedItems);
        console.log('Loaded items:', sortedItems.length, 'Total:', sortedItems.length);
      } catch (error) {
        console.error('Error loading items:', error);
        setItems(mockItems);
      }
    };

    loadItems();

    // Listen for storage changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'donatedItems') {
        console.log('Storage changed, reloading items');
        loadItems();
      }
    };

    // Listen for custom events from the same tab
    const handleItemsUpdate = (e: CustomEvent) => {
      if (e.detail?.items) {
        console.log('New items received:', e.detail.items);
        setIsAddingItem(true);
        
        // Simulate a small delay for better UX
        setTimeout(() => {
          loadItems(); // Reload all items to get the updated list
          
          // Highlight new items
          const newItemIds = e.detail.items.map((item: DonationItem) => item.id);
          setNewItems(new Set(newItemIds));
          
          // Show notification for new items
          if (e.detail.items.length > 0) {
            const latestItem = e.detail.items[0];
            setNewItemTitle(latestItem.title);
            setShowNewItemNotification(true);
            
            // Hide notification after 4 seconds
            setTimeout(() => {
              setShowNewItemNotification(false);
            }, 4000);
          }
          
          // Remove highlight after 5 seconds
          setTimeout(() => {
            setNewItems(new Set());
          }, 5000);
          
          setIsAddingItem(false);
        }, 500);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('donatedItemsUpdated', handleItemsUpdate as EventListener);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('donatedItemsUpdated', handleItemsUpdate as EventListener);
    };
  }, []);

  const handleChatClick = (item: DonationItem) => {
    // Store the owner ID in localStorage for the chat page
    localStorage.setItem('selectedChatOwnerId', item.donorId);
    localStorage.setItem('selectedChatOwnerName', item.donorName);
    localStorage.setItem('selectedChatItemId', item.id);
    localStorage.setItem('selectedChatItemTitle', item.title);
    
    // Dispatch custom event to navigate to chat
    const event = new CustomEvent('navigateToChat', { 
      detail: { 
        ownerId: item.donorId, 
        ownerName: item.donorName,
        itemId: item.id,
        itemTitle: item.title
      } 
    });
    window.dispatchEvent(event);
  };

  const handleRequestClick = (item: DonationItem) => {
    setContactModal({ isOpen: true, item });
  };

  const handleSubscribeNotification = (email: string) => {
    // Here you would typically send this to your backend
    console.log(`Subscribing ${email} for notifications about "${notificationModal.searchTerm}"`);
    // You can implement actual subscription logic here
    
    // Store subscription in localStorage for demo purposes
    const subscriptions = JSON.parse(localStorage.getItem('itemSubscriptions') || '[]');
    subscriptions.push({
      email,
      searchTerm: notificationModal.searchTerm,
      subscribedAt: new Date().toISOString()
    });
    localStorage.setItem('itemSubscriptions', JSON.stringify(subscriptions));
    
    alert(`You've been subscribed to notifications for "${notificationModal.searchTerm}"! We'll notify you when matching items become available.`);
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesUrgency = selectedUrgency === 'all' || item.urgency === selectedUrgency;
    
    return matchesSearch && matchesCategory && matchesUrgency;
  });

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-orange-600 bg-orange-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const aiSuggestions = [
    'Winter clothing based on your location',
    'Electronics for your interests',
    'Books matching your reading history'
  ];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Browse Items</h1>
        <p className="text-gray-600">Discover items from your community and find exactly what you need</p>
      </div>

      {/* AI Suggestions */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center mb-4">
          <Zap className="w-6 h-6 mr-2" />
          <h2 className="text-xl font-bold">AI Suggestions for You</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {aiSuggestions.map((suggestion, index) => (
            <button
              key={index}
              className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm hover:bg-white/30 transition-all duration-300"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search for items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
            />
            {/* Show active subscriptions */}
            {(() => {
              const subscriptions = JSON.parse(localStorage.getItem('itemSubscriptions') || '[]');
              const activeSubscriptions = subscriptions.filter((sub: any) => 
                sub.searchTerm.toLowerCase().includes(searchTerm.toLowerCase()) && searchTerm.length > 0
              );
              return activeSubscriptions.length > 0 ? (
                <div className="absolute top-full left-0 right-0 mt-2 bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center space-x-2 text-sm text-green-700">
                    <Bell className="w-4 h-4" />
                    <span>You're subscribed to notifications for similar items</span>
                  </div>
                </div>
              ) : null;
            })()}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300"
          >
            <SlidersHorizontal className="w-5 h-5" />
            <span>Filters</span>
          </button>
        </div>

        {showFilters && (
          <div className="mt-6 p-6 bg-gray-50 rounded-xl grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Urgency</label>
              <select
                value={selectedUrgency}
                onChange={(e) => setSelectedUrgency(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="all">All Urgency Levels</option>
                <option value="high">High - Urgent</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="md:col-span-2 lg:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">Distance</label>
              <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent">
                <option>Within 5 miles</option>
                <option>Within 10 miles</option>
                <option>Within 25 miles</option>
                <option>Any distance</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-bold text-gray-800">
              {filteredItems.length} Items Found
            </h2>
            {/* Total items counter */}
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span>Total: {items.length}</span>
              {newItems.size > 0 && (
                <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
                  +{newItems.size} new
                </span>
              )}
              {isAddingItem && (
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <span>Adding...</span>
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>Updated just now</span>
            {/* Real-time indicator */}
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-600 font-medium">Live</span>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div 
              key={item.id} 
              className={`border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 group ${
                newItems.has(item.id) 
                  ? 'border-green-400 shadow-lg shadow-green-100 bg-green-50/30' 
                  : 'border-gray-200'
              }`}
            >
              {/* New item indicator */}
              {newItems.has(item.id) && (
                <div className="absolute top-2 left-2 z-10 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium animate-pulse">
                  ✨ New
                </div>
              )}
              <div className="relative">
                <img
                  src={item.images[0] || 'https://images.pexels.com/photos/205421/pexels-photo-205421.jpeg'}
                  alt={item.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    // Fallback to default image if upload fails
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://images.pexels.com/photos/205421/pexels-photo-205421.jpeg';
                  }}
                />
                <div className="absolute top-4 left-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getUrgencyColor(item.urgency)}`}>
                    {item.urgency} urgency
                  </span>
                </div>
                <div className="absolute top-4 right-4">
                  <button className="bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-all duration-300">
                    <Heart className="w-4 h-4 text-gray-600 hover:text-red-500" />
                  </button>
                </div>
                {/* Show multiple images indicator if more than 1 image */}
                {item.images.length > 1 && (
                  <div className="absolute bottom-4 right-4 bg-black/70 text-white px-2 py-1 rounded-full text-xs">
                    +{item.images.length - 1} more
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-gray-800 group-hover:text-green-600 transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm text-gray-600">4.8</span>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{item.description}</p>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <MapPin className="w-4 h-4" />
                    <span>{item.location}</span>
                  </div>
                  <div className="text-lg font-bold text-green-600">
                    {item.isFree ? 'FREE' : `₹${item.price}`}
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {item.donorName.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-800">{item.donorName}</div>
                      <div className="text-xs text-gray-500">
                        {item.id.startsWith('donated-') ? 'New donor' : 'Verified donor'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-500">{item.createdAt}</span>
                    {item.id.startsWith('donated-') && (
                      <div className="text-xs text-blue-600 font-medium">Just added</div>
                    )}
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button 
                    onClick={() => handleRequestClick(item)}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-2 px-4 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 text-sm"
                  >
                    Request Item
                  </button>
                  <button 
                    onClick={() => handleChatClick(item)}
                    className="p-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300"
                    title="Chat with owner"
                  >
                    <MessageCircle className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No items found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search terms or filters</p>
            <button
              onClick={() => setNotificationModal({ isOpen: true, searchTerm })}
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 flex items-center mx-auto space-x-2"
            >
              <Bell className="w-4 h-4" />
              <span>Notify Me</span>
            </button>
          </div>
        )}
      </div>

      {/* Categories Quick Filter */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Browse by Category</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`p-4 rounded-xl text-center transition-all duration-300 ${
                selectedCategory === category.id
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                  : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
              }`}
            >
              <div className="text-2xl mb-2">{category.icon}</div>
              <div className="text-sm font-medium">{category.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Modals */}
      <ContactModal
        isOpen={contactModal.isOpen}
        onClose={() => setContactModal({ isOpen: false, item: null })}
        item={contactModal.item}
      />
      
              <NotificationModal
          isOpen={notificationModal.isOpen}
          onClose={() => setNotificationModal({ isOpen: false, searchTerm: '' })}
          searchTerm={notificationModal.searchTerm}
          onSubscribe={handleSubscribeNotification}
        />

        {/* New Item Notification */}
        {showNewItemNotification && (
          <div className="fixed top-4 right-4 bg-blue-500 text-white p-4 rounded-xl shadow-lg z-50 flex items-center space-x-2 animate-slide-in">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <span>New item added: <strong>{newItemTitle}</strong> 🎉</span>
          </div>
        )}
      </div>
    );
  };

export default BrowsePage;