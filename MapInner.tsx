'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  MapContainer, TileLayer, Marker, Popup, 
  Polyline, Circle, useMap, useMapEvents 
} from 'react-leaflet';
import L from 'leaflet';
import { Volume2 } from 'lucide-react';

// Fix Leaflet icons
if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  });
}

interface MapInnerProps {
  userPos: [number, number] | null;
  setUserPos: (pos: [number, number]) => void;
  locateTrigger: number;
  route: [number, number][];
  noisePoints: any[];
  destination: string;
  showRoute: boolean;
  getColor: (level: number) => string;
  onMapClick: (lat: number, lng: number) => void;
  googleApiKey?: string;
}

function MapController({ userPos, setUserPos, locateTrigger, route, onMapClick }: { 
  userPos: [number, number] | null, 
  setUserPos: (pos: [number, number]) => void, 
  locateTrigger: number, 
  route?: [number, number][],
  onMapClick: (lat: number, lng: number) => void
}) {
  const map = useMap();

  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
    locationfound(e) {
      const pos: [number, number] = [e.latlng.lat, e.latlng.lng];
      setUserPos(pos);
      if (!route || route.length === 0) {
        map.flyTo(e.latlng, 16);
      }
    },
    locationerror(e) {
      console.warn("Location access failed:", e.message);
    }
  });

  useEffect(() => {
    map.locate();
  }, [map, locateTrigger]);

  useEffect(() => {
    if (route && route.length > 1) {
      const bounds = L.latLngBounds(route);
      map.fitBounds(bounds, { padding: [70, 70], animate: true });
    }
  }, [map, route]);

  return null;
}

export default function MapInner({
  userPos, setUserPos, locateTrigger, route, 
  noisePoints, destination, showRoute, getColor,
  onMapClick, googleApiKey
}: MapInnerProps) {
  
  const userIcon = useMemo(() => L.divIcon({
    className: 'custom-user-icon',
    html: `<div class="w-6 h-6 bg-blue-500 rounded-full border-4 border-white shadow-xl relative">
            <div class="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-20"></div>
           </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  }), []);

  const destIcon = useMemo(() => L.divIcon({
    className: 'dest-icon',
    html: `<div class="bg-red-500 p-1.5 rounded-lg text-white shadow-lg border-2 border-white">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
           </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32]
  }), []);

  return (
    <MapContainer 
      center={userPos || [48.0196, 66.9237]} 
      zoom={userPos ? 13 : 4} 
      scrollWheelZoom={true}
      className="w-full h-full z-0"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; CARTO'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      
      <MapController 
        userPos={userPos} 
        setUserPos={setUserPos} 
        locateTrigger={locateTrigger} 
        route={route} 
        onMapClick={onMapClick}
      />
      
      {userPos && (
        <Marker position={userPos} icon={userIcon}>
          <Popup>Вы здесь</Popup>
        </Marker>
      )}

      {showRoute && route.length > 1 && (
        <>
          <Polyline positions={route} pathOptions={{ color: '#065f46', weight: 10, opacity: 0.15 }} />
          <Polyline positions={route} pathOptions={{ color: '#10b981', weight: 6, opacity: 0.9 }} />
          <Marker position={route[route.length - 1]} icon={destIcon}>
            <Popup>Цель: {destination}</Popup>
          </Marker>
        </>
      )}

      {noisePoints.map((point) => (
        <Circle
          key={point.id}
          center={point.pos}
          pathOptions={{ 
            fillColor: getColor(point.level), 
            color: getColor(point.level),
            fillOpacity: 0.15,
            weight: 1
          }}
          radius={450}
        >
          <Popup>
            <div className="p-2 min-w-[140px]">
              <p className="font-bold text-sm mb-1 text-gray-800">{point.name}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Volume2 size={14} className={point.level > 70 ? 'text-red-500' : 'text-emerald-500'} />
                  <span className="text-xs font-bold">{point.level} дБ</span>
                </div>
              </div>
            </div>
          </Popup>
        </Circle>
      ))}
    </MapContainer>
  );
}
