"use client";

import { ReactNode, useEffect, useState } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

interface ResponsiveLayoutProps {
    desktop: ReactNode;
    mobile: ReactNode;
}

export function ResponsiveLayout({ desktop, mobile }: ResponsiveLayoutProps) {
    const isMobile = useIsMobile();
    const [mounted, setMounted] = useState(false);

    // Prevent hydration mismatch
    useEffect(() => {
        setMounted(true);
    }, []);

    // Show a lightweight skeleton during hydration instead of blank
    if (!mounted) {
        return (
            <div className="min-h-screen bg-theme-secondary animate-pulse">
                <div className="h-16 bg-theme-card/50" />
                <div className="p-4 space-y-4">
                    <div className="h-32 bg-theme-card/30 rounded-xl" />
                    <div className="grid grid-cols-2 gap-3">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="aspect-[4/5] bg-theme-card/30 rounded-xl" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return isMobile ? <>{mobile}</> : <>{desktop}</>;
}
