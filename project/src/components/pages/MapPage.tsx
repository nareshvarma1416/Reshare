import React, { useState, useEffect, useRef } from 'react';
import MapView from './MapView';
import ListView from './ListView';
import { 
  MapPin, 
  Navigation, 
  Filter, 
  Layers, 
  Compass,
  Search,
  Heart,
  Star,
  Clock,
  Phone,
  X,
  Map as MapIcon
} from 'lucide-react';

const MapPage: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [filterCategory, setFilterCategory] = useState('all');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationPermission, setLocationPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [mapZoom, setMapZoom] = useState(1);
  const mapRef = useRef<HTMLDivElement | null>(null);
  const googleMapRef = useRef<any>(null);
  const infoWindowRef = useRef<any>(null);

  // Load Google Maps JS API dynamically and initialize map
  useEffect(() => {
    const initMap = () => {
      const googleObj = (window as any).google;
      if (!googleObj || !mapRef.current) return;

      const map = new googleObj.maps.Map(mapRef.current, {
        center: { lat: 20.5937, lng: 78.9629 },
        zoom: 5,
        gestureHandling: 'greedy'
      });
      googleMapRef.current = map;

      const locations: Array<{ position: { lat: number; lng: number }; title: string }> = [
        { position: { lat: 13.0827, lng: 80.2707 }, title: 'Product: Chennai' },
        { position: { lat: 19.0760, lng: 72.8777 }, title: 'Product: Mumbai' },
        { position: { lat: 28.7041, lng: 77.1025 }, title: 'Product: Delhi' }
      ];

      locations.forEach(({ position, title }) => {
        const marker = new googleObj.maps.Marker({
          position,
          map,
          title
        });
        const infoWindow = new googleObj.maps.InfoWindow({ content: title });
        marker.addListener('click', () => infoWindow.open({ anchor: marker, map }));
      });
    };

    const ensureScriptAndInit = () => {
      const googleObj = (window as any).google;
      if (googleObj && googleObj.maps) {
        initMap();
        return;
      }

      // If script already present, wait for callback or init when loaded
      const existing = document.querySelector('script[data-gtag="gmaps-api"]') as HTMLScriptElement | null;
      if (!existing) {
        (window as any).initMap = initMap;
        const script = document.createElement('script');
        script.src = 'https://maps.googleapis.com/maps/api/js?key=AIzaSyBU4_OosUyzS0_zpmWRIVcZc_3crvXWVLM&callback=initMap';
        script.async = true;
        script.defer = true;
        script.setAttribute('data-gtag', 'gmaps-api');
        document.head.appendChild(script);
      } else {
        // If the script exists but google isn't ready yet, attach onload
        (window as any).initMap = initMap;
        existing.addEventListener('load', initMap);
      }
    };

    ensureScriptAndInit();
  }, []);

  const focusMapOn = (lat: number, lng: number, title: string) => {
    setViewMode('map');
    setTimeout(() => {
      const googleObj = (window as any).google;
      const map = googleMapRef.current;
      if (!googleObj || !map) return;

      map.panTo({ lat, lng });
      map.setZoom(12);

      const marker = new googleObj.maps.Marker({ position: { lat, lng }, map, title });
      if (!infoWindowRef.current) {
        infoWindowRef.current = new googleObj.maps.InfoWindow();
      }
      infoWindowRef.current.setContent(title);
      infoWindowRef.current.open({ anchor: marker, map });
    }, 0);
  };

  // Get user's current location
  useEffect(() => {
    const getUserLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setUserLocation({ lat: latitude, lng: longitude });
            setLocationPermission('granted');
            console.log('User location obtained:', { lat: latitude, lng: longitude });
          },
          (error) => {
            console.error('Error getting location:', error);
            setLocationPermission('denied');
            
            // Set a default location (can be user's city center)
            setUserLocation({ lat: 19.0760, lng: 72.8777 }); // Mumbai as default
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
          }
        );
      } else {
        console.log('Geolocation not supported');
        setLocationPermission('denied');
        // Set default location
        setUserLocation({ lat: 19.0760, lng: 72.8777 });
      }
    };

    getUserLocation();
  }, []);

  // Initialize map if user switches to Map View and map isn't ready yet
  useEffect(() => {
    if (viewMode !== 'map') return;
    const initOnDemand = () => {
      const g = (window as any).google;
      if (!g?.maps || !mapRef.current || googleMapRef.current) return;
      const map = new g.maps.Map(mapRef.current, {
        center: { lat: 20.5937, lng: 78.9629 },
        zoom: 5,
        gestureHandling: 'greedy'
      });
      googleMapRef.current = map;

      const locations: Array<{ position: { lat: number; lng: number }; title: string }> = [
        { position: { lat: 13.0827, lng: 80.2707 }, title: 'Product: Chennai' },
        { position: { lat: 19.0760, lng: 72.8777 }, title: 'Product: Mumbai' },
        { position: { lat: 28.7041, lng: 77.1025 }, title: 'Product: Delhi' }
      ];
      locations.forEach(({ position, title }) => {
        const marker = new g.maps.Marker({ position, map, title });
        const infoWindow = new g.maps.InfoWindow({ content: title });
        marker.addListener('click', () => infoWindow.open({ anchor: marker, map }));
      });
    };

    const g = (window as any).google;
    if (g?.maps) {
      initOnDemand();
    } else {
      const existing = document.querySelector('script[data-gtag="gmaps-api"]') as HTMLScriptElement | null;
      const onLoad = () => initOnDemand();
      if (existing) {
        existing.addEventListener('load', onLoad);
        return () => existing.removeEventListener('load', onLoad);
      }
    }
  }, [viewMode]);

  // Function to open Google Maps with directions
  const openGoogleMapsDirections = (destinationLat: number, destinationLng: number, _destinationName: string) => {
    if (!userLocation) {
      // If no user location, ask for permission or show error
      if (locationPermission === 'denied') {
        alert('Please enable location access to get directions. You can manually enter your location in Google Maps.');
        // Open Google Maps without origin (user will need to enter manually)
        const url = `https://www.google.com/maps/dir/?api=1&destination=${destinationLat},${destinationLng}&travelmode=driving`;
        window.open(url, '_blank');
      } else {
        alert('Getting your location... Please wait a moment and try again.');
      }
      return;
    }

    // Open Google Maps with directions from user's current location to destination
    const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${destinationLat},${destinationLng}&travelmode=driving`;
    window.open(url, '_blank');
  };

  // Function to request location permission
  const requestLocationPermission = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          setLocationPermission('granted');
          alert('Location access granted! You can now use the Get Directions feature.');
        },
        (error) => {
          console.error('Error getting location:', error);
          setLocationPermission('denied');
          alert('Location access denied. You can still use Get Directions but will need to enter your location manually in Google Maps.');
        }
      );
    }
  };

  const mapItems = [
    {
      id: '1',
      title: 'Fresh Mangoes',
      category: 'food',
      location: 'Chennai, Tamil Nadu',
      distance: '0.8 km',
      price: 0,
      isFree: true,
      urgency: 'high',
      coordinates: { lat: 13.0827, lng: 80.2707 },
      donor: 'Rajesh K.',
      rating: 4.9,
      mapPosition: { x: 45, y: 35 },
      phone: '+91-9876543210',
      email: 'rajesh@example.com'
    },
    {
      id: '2',
      title: 'Traditional Sarees',
      category: 'clothes',
      location: 'Madurai, Tamil Nadu',
      distance: '2.1 km',
      price: 0,
      isFree: true,
      urgency: 'medium',
      coordinates: { lat: 9.9252, lng: 78.1198 },
      donor: 'Lakshmi M.',
      rating: 4.8,
      mapPosition: { x: 35, y: 60 },
      phone: '+91-9876543211',
      email: 'lakshmi@example.com'
    },
    {
      id: '3',
      title: 'Engineering Books',
      category: 'books',
      location: 'Coimbatore, Tamil Nadu',
      distance: '1.5 km',
      price: 120,
      isFree: false,
      urgency: 'low',
      coordinates: { lat: 11.0168, lng: 76.9558 },
      donor: 'Suresh P.',
      rating: 4.7,
      mapPosition: { x: 25, y: 45 },
      phone: '+91-9876543212',
      email: 'suresh@example.com'
    },
    {
      id: '4',
      title: 'Smartphone',
      category: 'electronics',
      location: 'Salem, Tamil Nadu',
      distance: '3.2 km',
      price: 2500,
      isFree: false,
      urgency: 'medium',
      coordinates: { lat: 11.6643, lng: 78.1460 },
      donor: 'Kumar S.',
      rating: 4.6,
      mapPosition: { x: 30, y: 40 },
      phone: '+91-9876543213',
      email: 'kumar@example.com'
    },
    {
      id: '5',
      title: 'Rice & Dal',
      category: 'food',
      location: 'Tirunelveli, Tamil Nadu',
      distance: '4.1 km',
      price: 0,
      isFree: true,
      urgency: 'high',
      coordinates: { lat: 8.7139, lng: 77.7567 },
      donor: 'Meera R.',
      rating: 5.0,
      mapPosition: { x: 40, y: 75 },
      phone: '+91-9876543214',
      email: 'meera@example.com'
    },
    {
      id: '6',
      title: 'Children\'s Toys',
      category: 'toys',
      location: 'Tiruchirappalli, Tamil Nadu',
      distance: '2.8 km',
      price: 0,
      isFree: true,
      urgency: 'medium',
      coordinates: { lat: 10.7905, lng: 78.7047 },
      donor: 'Priya N.',
      rating: 4.9,
      mapPosition: { x: 35, y: 50 },
      phone: '+91-9876543215',
      email: 'priya@example.com'
    },
    {
      id: '7',
      title: 'Medical Supplies',
      category: 'medical',
      location: 'Erode, Tamil Nadu',
      distance: '1.9 km',
      price: 0,
      isFree: true,
      urgency: 'high',
      coordinates: { lat: 11.3410, lng: 77.7172 },
      donor: 'Dr. Anand',
      rating: 4.8,
      mapPosition: { x: 28, y: 42 },
      phone: '+91-9876543216',
      email: 'dranand@example.com'
    },
    {
      id: '8',
      title: 'Furniture',
      category: 'furniture',
      location: 'Thanjavur, Tamil Nadu',
      distance: '3.5 km',
      price: 800,
      isFree: false,
      urgency: 'low',
      coordinates: { lat: 10.7869, lng: 79.1378 },
      donor: 'Vijay K.',
      rating: 4.5,
      mapPosition: { x: 38, y: 55 },
      phone: '+91-9876543217',
      email: 'vijay@example.com'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Items', icon: '📦', color: 'gray' },
    { id: 'food', name: 'Food', icon: '🍎', color: 'green' },
    { id: 'clothes', name: 'Clothes', icon: '👕', color: 'blue' },
    { id: 'books', name: 'Books', icon: '📚', color: 'purple' },
    { id: 'electronics', name: 'Electronics', icon: '📱', color: 'orange' },
    { id: 'toys', name: 'Toys', icon: '🧸', color: 'pink' },
    { id: 'medical', name: 'Medical', icon: '🏥', color: 'red' },
    { id: 'furniture', name: 'Furniture', icon: '🪑', color: 'brown' }
  ];

  const [items, setItems] = useState(mapItems);

  // Load items from localStorage if available (merge multiple sources)
  useEffect(() => {
    try {
      const mergeMaps = new Map();

      // Seed with defaults so we always have content
      mapItems.forEach((it) => mergeMaps.set(it.id, it));

      // Source 1: generic 'donations' (varied schema)
      try {
        const raw = localStorage.getItem('donations');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach((d: any, idx: number) => {
              const lat = Number(d?.lat ?? d?.coordinates?.lat);
              const lng = Number(d?.lng ?? d?.coordinates?.lng);
              if (!isFinite(lat) || !isFinite(lng)) return;
              const id = String(d?.id ?? `don-${idx}`);
              mergeMaps.set(id, {
                id,
                title: String(d?.title ?? d?.name ?? 'Donation Item'),
                category: String(d?.category ?? 'others'),
                location: String(d?.location ?? ''),
                distance: String(d?.distance ?? ''),
                price: Number(d?.price ?? 0),
                isFree: Boolean(d?.isFree ?? d?.price === 0),
                urgency: String(d?.urgency ?? 'low'),
                coordinates: { lat, lng },
                donor: String(d?.donor ?? d?.donorName ?? 'Donor'),
                rating: Number(d?.rating ?? 5),
                phone: d?.phone ?? d?.contact,
                email: d?.email,
              });
            });
          }
        }
      } catch {}

      // Source 2: 'donatedItems' (BrowsePage schema)
      try {
        const raw2 = localStorage.getItem('donatedItems');
        if (raw2) {
          const parsed2 = JSON.parse(raw2);
          if (Array.isArray(parsed2)) {
            parsed2.forEach((d: any, idx: number) => {
              const lat = Number(d?.coordinates?.lat ?? d?.lat);
              const lng = Number(d?.coordinates?.lng ?? d?.lng);
              if (!isFinite(lat) || !isFinite(lng)) return;
              const id = String(d?.id ?? `donated-${idx}`);
              mergeMaps.set(id, {
                id,
                title: String(d?.title ?? 'Donation Item'),
                category: String(d?.category ?? 'others'),
                location: String(d?.location ?? ''),
                distance: String(d?.distance ?? ''),
                price: Number(d?.price ?? 0),
                isFree: Boolean(d?.isFree ?? d?.price === 0),
                urgency: String(d?.urgency ?? 'low'),
                coordinates: { lat, lng },
                donor: String(d?.donorName ?? d?.donor ?? 'Donor'),
                rating: Number(d?.rating ?? 5),
                phone: d?.contact,
                email: d?.email,
              });
            });
          }
        }
      } catch {}

      const merged = Array.from(mergeMaps.values());
      if (merged.length) setItems(merged as typeof mapItems);
    } catch {}
  }, []);

  const filteredItems = items.filter(item => 
    filterCategory === 'all' || item.category === filterCategory
  );

  const toKm = (text: string | undefined) => {
    if (!text) return Number.POSITIVE_INFINITY;
    const n = parseFloat(String(text).replace(/[^0-9.]/g, ''));
    return isFinite(n) ? n : Number.POSITIVE_INFINITY;
  };

  const distanceKm = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
    const R = 6371; // km
    const dLat = (b.lat - a.lat) * Math.PI / 180;
    const dLng = (b.lng - a.lng) * Math.PI / 180;
    const la1 = a.lat * Math.PI / 180;
    const la2 = b.lat * Math.PI / 180;
    const sinDLat = Math.sin(dLat/2);
    const sinDLng = Math.sin(dLng/2);
    const h = sinDLat*sinDLat + Math.cos(la1) * Math.cos(la2) * sinDLng*sinDLng;
    const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1-h));
    return R * c;
  };

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (userLocation) {
      const da = distanceKm(userLocation, a.coordinates);
      const db = distanceKm(userLocation, b.coordinates);
      return da - db;
    }
    return toKm(a.distance) - toKm(b.distance);
  });

  const selectedItemData = items.find(item => item.id === selectedItem);

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-orange-600 bg-orange-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'food': return '🍎';
      case 'clothes': return '👕';
      case 'books': return '📚';
      case 'electronics': return '📱';
      case 'toys': return '🧸';
      case 'medical': return '🏥';
      case 'furniture': return '🪑';
      case 'plastics': return '♻️';
      case 'scrap': return '🔧';
      default: return '📦';
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Explore Nearby</h1>
          
          {/* Location Status */}
          <div className="mb-4 p-3 rounded-xl bg-gray-50 border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-700">
                  {locationPermission === 'granted' ? 'Location Access ✓' : 'Location Access Required'}
                </span>
              </div>
              {locationPermission !== 'granted' && (
                <button
                  onClick={requestLocationPermission}
                  className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 transition-colors"
                >
                  Enable
                </button>
              )}
            </div>
            {userLocation && (
              <p className="text-xs text-gray-500 mt-1">
                Current: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
              </p>
            )}
          </div>
          
          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search locations..."
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
            />
          </div>

          {/* View Toggle */}
          <div className="flex space-x-2 mb-4">
            <button
              onClick={() => setViewMode('map')}
              className={`flex-1 py-2 px-4 rounded-xl transition-all duration-300 ${
                viewMode === 'map' 
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <MapPin className="w-4 h-4 inline mr-2" />
              Map View
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex-1 py-2 px-4 rounded-xl transition-all duration-300 ${
                viewMode === 'list' 
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Layers className="w-4 h-4 inline mr-2" />
              List View
            </button>
          </div>

          {/* Category Filter */}
          <div className="grid grid-cols-2 gap-2">
            {categories.slice(0, 6).map((category) => (
              <button
                key={category.id}
                onClick={() => setFilterCategory(category.id)}
                className={`p-3 rounded-xl text-center transition-all duration-300 ${
                  filterCategory === category.id
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg'
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div className="text-lg mb-1">{category.icon}</div>
                <div className="text-xs font-medium">{category.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">{filteredItems.length} Items Nearby</h3>
            <button className="text-green-600 hover:text-green-700">
              <Filter className="w-4 h-4" />
            </button>
          </div>

          {filteredItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedItem(item.id)}
              className={`w-full p-4 rounded-xl text-left transition-all duration-300 border ${
                selectedItem === item.id
                  ? 'border-green-500 bg-green-50 shadow-lg'
                  : 'border-gray-200 bg-white hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-gray-800 text-sm">{item.title}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(item.urgency)}`}>
                  {item.urgency}
                </span>
              </div>
              
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-bold text-green-600">
                  {item.isFree ? 'FREE' : `₹${item.price}`}
                </span>
                <div className="flex items-center space-x-1">
                  <Star className="w-3 h-3 text-yellow-500 fill-current" />
                  <span className="text-xs text-gray-600">{item.rating}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3" />
                  <span>{item.distance}</span>
                </div>
                <span>{item.donor}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Map/Content Area */}
      <div className="flex-1 relative">
        {viewMode === 'map' ? (
          <MapView userLocation={userLocation} items={sortedItems} />
        ) : (
          <ListView
            userLocation={userLocation}
            items={sortedItems}
            distanceKm={distanceKm}
            getUrgencyColor={getUrgencyColor}
            getCategoryIcon={getCategoryIcon}
            openGoogleMapsDirections={openGoogleMapsDirections}
          />
        )}

        {/* Item Detail Modal */}
        {selectedItemData && (
          <div className="absolute bottom-4 left-4 right-4 bg-white rounded-2xl p-6 shadow-2xl border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-1">{selectedItemData.title}</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{selectedItemData.location}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{selectedItemData.distance} away</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="flex space-x-4">
              <button 
                onClick={() => openGoogleMapsDirections(selectedItemData.coordinates.lat, selectedItemData.coordinates.lng, selectedItemData.title)}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <MapIcon className="w-4 h-4" />
                <span>Get Directions</span>
              </button>
              <button className="flex-1 border border-gray-300 text-gray-700 py-3 px-4 rounded-xl hover:bg-gray-50 transition-all duration-300">
                <Phone className="w-4 h-4 inline mr-2" />
                Contact Donor
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapPage;