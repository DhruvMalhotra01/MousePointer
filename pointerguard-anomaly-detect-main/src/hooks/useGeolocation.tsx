
import { useState, useEffect } from 'react';

interface GeolocationData {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  city: string | null;
  country: string | null;
  error: string | null;
  loading: boolean;
}

export const useGeolocation = () => {
  const [location, setLocation] = useState<GeolocationData>({
    latitude: null,
    longitude: null,
    accuracy: null,
    city: null,
    country: null,
    error: null,
    loading: true
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation(prev => ({
        ...prev,
        error: 'Geolocation is not supported by this browser',
        loading: false
      }));
      return;
    }

    const successHandler = async (position: GeolocationPosition) => {
      const { latitude, longitude, accuracy } = position.coords;
      
      try {
        // Reverse geocoding to get city and country
        const response = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
        );
        const data = await response.json();
        
        setLocation({
          latitude,
          longitude,
          accuracy,
          city: data.city || data.locality || 'Unknown',
          country: data.countryName || 'Unknown',
          error: null,
          loading: false
        });
      } catch (error) {
        setLocation({
          latitude,
          longitude,
          accuracy,
          city: 'Unknown',
          country: 'Unknown',
          error: null,
          loading: false
        });
      }
    };

    const errorHandler = (error: GeolocationPositionError) => {
      setLocation(prev => ({
        ...prev,
        error: error.message,
        loading: false
      }));
    };

    navigator.geolocation.getCurrentPosition(successHandler, errorHandler, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 600000
    });
  }, []);

  return location;
};
