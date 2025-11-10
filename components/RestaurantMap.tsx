'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon, LatLngTuple } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Restaurant } from '@/lib/types';

interface RestaurantMapProps {
  restaurants: Restaurant[];
}

export default function RestaurantMap({ restaurants }: RestaurantMapProps) {
  const [isMounted, setIsMounted] = useState(false);

  // Only render map on client side (Leaflet requires window object)
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-full min-h-[600px] bg-gray-50 rounded-lg">
        <div className="text-gray-500">Loading map...</div>
      </div>
    );
  }

  // Filter restaurants that have coordinates
  const geocodedRestaurants = restaurants.filter(
    (r) => r.latitude !== undefined && r.longitude !== undefined
  );

  if (geocodedRestaurants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[600px] bg-gray-50 rounded-lg p-8">
        <div className="text-6xl mb-4">🗺️</div>
        <div className="text-gray-700 font-medium mb-2">No Map Data Available</div>
        <div className="text-gray-500 text-sm text-center max-w-md">
          We couldn&apos;t geocode the restaurant locations. Try switching to grid view to see the results.
        </div>
      </div>
    );
  }

  // Calculate center of map (average of all coordinates)
  const avgLat =
    geocodedRestaurants.reduce((sum, r) => sum + (r.latitude || 0), 0) /
    geocodedRestaurants.length;
  const avgLng =
    geocodedRestaurants.reduce((sum, r) => sum + (r.longitude || 0), 0) /
    geocodedRestaurants.length;
  const center: LatLngTuple = [avgLat, avgLng];

  // Custom marker icon (using emoji)
  const customIcon = new Icon({
    iconUrl: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <circle cx="16" cy="16" r="15" fill="#EF4444" stroke="white" stroke-width="2"/>
        <text x="16" y="22" font-size="18" text-anchor="middle" fill="white">🍽️</text>
      </svg>
    `),
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });

  return (
    <div className="h-full min-h-[600px] rounded-lg overflow-hidden shadow-lg">
      <MapContainer
        center={center}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {geocodedRestaurants.map((restaurant, index) => (
          <Marker
            key={`${restaurant.name}-${index}`}
            position={[restaurant.latitude!, restaurant.longitude!]}
            icon={customIcon}
          >
            <Popup maxWidth={300} className="restaurant-popup">
              <div className="p-2">
                <h3 className="font-bold text-lg mb-1">{restaurant.name}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <span>{restaurant.cuisine}</span>
                  <span>•</span>
                  <span className="text-green-600 font-medium">{restaurant.price}</span>
                </div>
                <div className="text-sm text-gray-500 mb-2">
                  📍 {restaurant.neighborhood}
                </div>
                <p className="text-sm text-gray-700 mb-2">{restaurant.description}</p>
                {restaurant.website && (
                  <a
                    href={restaurant.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Visit Website
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </a>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {geocodedRestaurants.length < restaurants.length && (
        <div className="absolute bottom-4 right-4 bg-yellow-100 border border-yellow-300 rounded-lg p-3 shadow-lg max-w-xs">
          <div className="text-sm text-yellow-800">
            ⚠️ {restaurants.length - geocodedRestaurants.length} restaurant(s) couldn&apos;t be mapped
          </div>
        </div>
      )}
    </div>
  );
}
