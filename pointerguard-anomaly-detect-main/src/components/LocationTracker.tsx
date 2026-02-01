
import { useEffect, useState } from 'react';
import { MapPin, Globe, Wifi, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGeolocation } from '@/hooks/useGeolocation';

interface LocationData {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  timestamp: string;
  accuracy: number;
}

interface LocationTrackerProps {
  onLocationUpdate: (location: LocationData) => void;
}

export const LocationTracker = ({ onLocationUpdate }: LocationTrackerProps) => {
  const location = useGeolocation();
  const [locationHistory, setLocationHistory] = useState<LocationData[]>([]);
  const [riskAssessment, setRiskAssessment] = useState<'low' | 'medium' | 'high'>('low');

  useEffect(() => {
    if (location.latitude && location.longitude && !location.loading) {
      const locationData: LocationData = {
        latitude: location.latitude,
        longitude: location.longitude,
        city: location.city || 'Unknown',
        country: location.country || 'Unknown',
        timestamp: new Date().toISOString(),
        accuracy: location.accuracy || 0
      };

      setLocationHistory(prev => {
        const updated = [...prev, locationData].slice(-10); // Keep last 10 locations
        
        // Risk assessment based on location changes
        if (updated.length > 1) {
          const lastTwo = updated.slice(-2);
          const distance = calculateDistance(
            lastTwo[0].latitude, lastTwo[0].longitude,
            lastTwo[1].latitude, lastTwo[1].longitude
          );
          
          // If user moved more than 100km in short time, flag as suspicious
          if (distance > 100) {
            setRiskAssessment('high');
          } else if (distance > 10) {
            setRiskAssessment('medium');
          } else {
            setRiskAssessment('low');
          }
        }
        
        return updated;
      });

      onLocationUpdate(locationData);
    }
  }, [location, onLocationUpdate]);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-400 border-green-500/50';
      case 'medium': return 'text-yellow-400 border-yellow-500/50';
      case 'high': return 'text-red-400 border-red-500/50';
      default: return 'text-slate-400 border-slate-500/50';
    }
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-white">
          <span className="flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-cyan-400" />
            <span>Location Security</span>
          </span>
          <Badge variant="outline" className={getRiskColor(riskAssessment)}>
            <AlertCircle className="h-3 w-3 mr-1" />
            {riskAssessment.toUpperCase()} RISK
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {location.loading ? (
          <div className="text-center text-slate-400">
            <Wifi className="h-8 w-8 mx-auto mb-2 animate-pulse" />
            <p>Detecting location...</p>
          </div>
        ) : location.error ? (
          <div className="text-center text-red-400">
            <AlertCircle className="h-8 w-8 mx-auto mb-2" />
            <p>{location.error}</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-1">
                <div className="text-slate-400">Current Location</div>
                <div className="text-white flex items-center">
                  <Globe className="h-4 w-4 mr-1 text-cyan-400" />
                  {location.city}, {location.country}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-slate-400">Accuracy</div>
                <div className="text-green-400">±{location.accuracy?.toFixed(0)}m</div>
              </div>
            </div>

            <div className="border-t border-slate-700 pt-3">
              <div className="text-xs text-slate-400 uppercase tracking-wider mb-2">
                Coordinates
              </div>
              <div className="font-mono text-xs text-slate-300">
                <div>Lat: {location.latitude?.toFixed(6)}</div>
                <div>Lng: {location.longitude?.toFixed(6)}</div>
              </div>
            </div>

            {locationHistory.length > 1 && (
              <div className="border-t border-slate-700 pt-3">
                <div className="text-xs text-slate-400 uppercase tracking-wider mb-2">
                  Location History ({locationHistory.length})
                </div>
                <div className="space-y-1 max-h-24 overflow-y-auto">
                  {locationHistory.slice(-3).reverse().map((loc, index) => (
                    <div key={index} className="text-xs text-slate-300 flex justify-between">
                      <span>{loc.city}</span>
                      <span className="text-slate-500">
                        {new Date(loc.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
