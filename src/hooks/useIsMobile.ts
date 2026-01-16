"use client";

import { useState, useEffect } from "react";

export function useIsMobile(threshold: number = 1024) {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const mediaQuery = window.matchMedia(`(max-width: ${threshold}px)`);

        // Set initial value
        setIsMobile(mediaQuery.matches);

        // Define listener
        const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);

        // Add listener
        mediaQuery.addEventListener("change", handler);

        // Cleanup
        return () => mediaQuery.removeEventListener("change", handler);
    }, [threshold]);

    return isMobile;
}
