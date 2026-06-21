import { useState, useEffect } from 'react';
import { MERU_CENTER } from '@/utils/areas';

export const useGeolocation = () => {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const request = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setPosition(MERU_CENTER);
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoading(false);
      },
      () => {
        setError('Could not get location — showing Meru Town');
        setPosition(MERU_CENTER);
        setLoading(false);
      },
      { timeout: 8000 }
    );
  };

  useEffect(() => {
    request();
  }, []);

  return {
    position: position || MERU_CENTER,
    error,
    loading,
    refresh: request,
  };
};
