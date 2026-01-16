"use client";

import { useState, useCallback, useEffect } from "react";

// Default location for development (Nairobi, Kenya)
const DEV_FALLBACK_LOCATION = {
    latitude: -1.2921,
    longitude: 36.8219,
};

export function useLocation() {
    const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true); // Start as loading

    const getLocation = useCallback(() => {
        if (!navigator.geolocation) {
            // Fallback for development
            if (process.env.NODE_ENV === 'development') {
                console.warn('Geolocation not supported, using dev fallback location');
                setLocation(DEV_FALLBACK_LOCATION);
                setLoading(false);
                return;
            }
            setError("Geolocation is not supported by your browser");
            setLoading(false);
            return;
        }

        setLoading(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                });
                setError(null);
                setLoading(false);
            },
            (err) => {
                console.warn('Geolocation error:', err.message);
                // In development, fall back to mock location
                if (process.env.NODE_ENV === 'development') {
                    console.warn('Using dev fallback location (Nairobi, Kenya)');
                    setLocation(DEV_FALLBACK_LOCATION);
                    setError(null);
                } else {
                    setError(err.message);
                }
                setLoading(false);
            },
            {
                timeout: 10000, // 10 second timeout
                maximumAge: 60000, // Accept cached position up to 1 minute old
                enableHighAccuracy: false, // Don't require GPS, network is fine
            }
        );
    }, []);

    // Automatically attempt to get location on mount
    useEffect(() => {
        getLocation();
    }, [getLocation]);

    return { location, error, loading, getLocation };
}
