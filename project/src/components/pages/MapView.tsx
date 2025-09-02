import React, { useEffect, useRef } from 'react';

interface LatLng {
  lat: number;
  lng: number;
}

interface MapViewProps {
  userLocation: LatLng | null;
  items: Array<{
    id: string;
    title: string;
    coordinates: LatLng;
  }>;
}

const MapView: React.FC<MapViewProps> = ({ userLocation, items }) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const googleMapRef = useRef<any>(null);

  useEffect(() => {
    const initMap = () => {
      const g = (window as any).google;
      if (!g?.maps || !mapRef.current) return;

      const center = userLocation ?? { lat: 20.5937, lng: 78.9629 };
      const map = new g.maps.Map(mapRef.current, {
        center,
        zoom: userLocation ? 12 : 5,
        gestureHandling: 'greedy'
      });
      googleMapRef.current = map;

      items.forEach((item) => {
        const marker = new g.maps.Marker({
          position: item.coordinates,
          map,
          title: item.title
        });
        const infoWindow = new g.maps.InfoWindow({ content: item.title });
        marker.addListener('click', () => infoWindow.open({ anchor: marker, map }));
      });
    };

    const ensureScriptAndInit = () => {
      const g = (window as any).google;
      if (g?.maps) {
        initMap();
        return;
      }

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
        (window as any).initMap = initMap;
        existing.addEventListener('load', initMap);
      }
    };

    ensureScriptAndInit();

    // Re-render markers when items change
    // If a map already exists, just clear and add markers again
    const g = (window as any).google;
    if (g?.maps && googleMapRef.current && mapRef.current) {
      const map = googleMapRef.current;
      // Optionally: could track created markers and clear them; for simplicity, recreate the map
      initMap();
    }
  }, [userLocation, items]);

  return (
    <div className="h-full relative">
      <div ref={mapRef} style={{ height: '100vh', width: '100%' }} />
    </div>
  );
};

export default MapView;


