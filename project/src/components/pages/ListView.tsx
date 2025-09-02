import React from 'react';
import { MapPin, Navigation, Star, Phone, Map as MapIcon } from 'lucide-react';

interface LatLng {
  lat: number;
  lng: number;
}

interface Item {
  id: string;
  title: string;
  category?: string;
  location: string;
  distance?: string;
  price: number;
  isFree: boolean;
  urgency: string;
  coordinates: LatLng;
  donor: string;
  rating: number;
  phone?: string;
  email?: string;
}

interface ListViewProps {
  userLocation: LatLng | null;
  items: Item[];
  distanceKm: (a: LatLng, b: LatLng) => number;
  getUrgencyColor: (urgency: string) => string;
  getCategoryIcon: (category: string) => string;
  openGoogleMapsDirections: (lat: number, lng: number, title: string) => void;
}

const ListView: React.FC<ListViewProps> = ({ userLocation, items, distanceKm, getUrgencyColor, getCategoryIcon, openGoogleMapsDirections }) => {
  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="flex flex-col space-y-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
            <div className="flex items-start space-x-4">
              <div className="text-3xl">{getCategoryIcon(item.category || 'others')}</div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{item.title}</h3>

                <div className="flex items-center flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500 mb-4">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{item.location}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Navigation className="w-4 h-4" />
                    <span>
                      {userLocation
                        ? `${distanceKm(userLocation, item.coordinates).toFixed(1)} km`
                        : item.distance || '—'}
                    </span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getUrgencyColor(item.urgency)}`}>
                    {item.urgency} urgency
                  </span>
                  <span className="text-sm text-gray-600">By {item.donor}</span>
                </div>

                <div className="flex items-center justify-between mb-3">
                  <div className="text-2xl font-bold text-green-600">
                    {item.isFree ? 'FREE' : `₹${item.price}`}
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm text-gray-600">{item.rating}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => openGoogleMapsDirections(item.coordinates.lat, item.coordinates.lng, item.title)}
                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 text-sm flex items-center space-x-2"
                  >
                    <MapIcon className="w-4 h-4" />
                    <span>Get Directions</span>
                  </button>
                  {item.phone ? (
                    <a href={`tel:${item.phone}`} className="border border-gray-300 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 transition-all duration-300 text-sm flex items-center space-x-2">
                      <Phone className="w-4 h-4" />
                      <span>Contact</span>
                    </a>
                  ) : (
                    <button onClick={() => alert(`Contact donor: ${item.donor}`)} className="border border-gray-300 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 transition-all duration-300 text-sm flex items-center space-x-2">
                      <Phone className="w-4 h-4" />
                      <span>Contact</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ListView;


