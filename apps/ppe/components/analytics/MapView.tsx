import React, { useState, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';

interface PastureLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  currentCapacity: number;
  maxCapacity: number;
  animalCount: number;
  utilizationPercentage: number;
  status: 'optimal' | 'overgrazed' | 'underused';
}

interface MapViewProps {
  pastures: PastureLocation[];
}

const mapContainerStyle = {
  width: '100%',
  height: '100%',
};

// Default center (center of US)
const defaultCenter = {
  lat: 39.8283,
  lng: -98.5795,
};

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: true,
  fullscreenControl: false,
};

export default function MapView({ pastures }: MapViewProps) {
  const [selectedPasture, setSelectedPasture] = useState<PastureLocation | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);

  // Calculate map center and zoom based on pastures
  const getMapCenter = useCallback(() => {
    if (pastures.length === 0) return defaultCenter;
    
    const lats = pastures.map(p => p.latitude);
    const lngs = pastures.map(p => p.longitude);
    return {
      lat: (Math.min(...lats) + Math.max(...lats)) / 2,
      lng: (Math.min(...lngs) + Math.max(...lngs)) / 2,
    };
  }, [pastures]);

  const onLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
    
    // If we have pastures, fit bounds to show all markers
    if (pastures.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      pastures.forEach(pasture => {
        bounds.extend({
          lat: pasture.latitude,
          lng: pasture.longitude,
        });
      });
      map.fitBounds(bounds);
    }
  }, [pastures]);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  const getMarkerIcon = (status: string) => {
    let color = '#6B7280'; // gray for underused
    switch (status) {
      case 'optimal':
        color = '#10B981'; // green
        break;
      case 'overgrazed':
        color = '#F59E0B'; // yellow
        break;
      case 'underused':
        color = '#6B7280'; // gray
        break;
    }

    return {
      path: window.google.maps.SymbolPath.CIRCLE,
      fillColor: color,
      fillOpacity: 1,
      strokeColor: '#FFFFFF',
      strokeWeight: 2,
      scale: 8,
    };
  };

  return (
    <div className="w-full h-full">
      <LoadScript
        googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}
        loadingElement={
          <div className="w-full h-full bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-gray-500">Loading map...</span>
          </div>
        }
      >
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={getMapCenter()}
          zoom={pastures.length > 0 ? 10 : 6}
          onLoad={onLoad}
          onUnmount={onUnmount}
          options={mapOptions}
        >
          {pastures.map((pasture) => (
            <Marker
              key={pasture.id}
              position={{
                lat: pasture.latitude,
                lng: pasture.longitude,
              }}
              icon={getMarkerIcon(pasture.status)}
              onClick={() => setSelectedPasture(pasture)}
            />
          ))}

          {selectedPasture && (
            <InfoWindow
              position={{
                lat: selectedPasture.latitude,
                lng: selectedPasture.longitude,
              }}
              onCloseClick={() => setSelectedPasture(null)}
            >
              <div className="p-2 max-w-xs">
                <div className="font-semibold text-sm mb-2">{selectedPasture.name}</div>
                <div className="space-y-1 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>Active Animals</span>
                    <span className="font-medium">{selectedPasture.animalCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Female Animals</span>
                    <span className="font-medium">{Math.floor(selectedPasture.animalCount * 0.7)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Male Animals</span>
                    <span className="font-medium">{Math.floor(selectedPasture.animalCount * 0.3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Utilization</span>
                    <span className="font-medium">{selectedPasture.utilizationPercentage.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Capacity</span>
                    <span className="font-medium">{selectedPasture.currentCapacity}/{selectedPasture.maxCapacity}</span>
                  </div>
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </LoadScript>
    </div>
  );
}
