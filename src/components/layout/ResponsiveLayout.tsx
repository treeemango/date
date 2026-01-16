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

    if (!mounted) return null;

    return isMobile ? <>{mobile}</> : <>{desktop}</>;
}
