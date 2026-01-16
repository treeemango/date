"use client";

import { useState, useEffect } from "react";
import { DatingHeader } from "@/features/matching/components/DatingHeader";
import { DatingStories } from "@/features/matching/components/DatingStories";
import { DatingGrid } from "@/features/matching/components/DatingGrid";
import { DatingSidebar } from "@/features/matching/components/DatingSidebar";
import { VideoInviteOverlay } from "@/features/matching/components/VideoInviteOverlay";
import { useRandomVideoInvite } from "@/features/video/hooks/useRandomVideoInvite";
import { BottomNav } from "@/components/layout/BottomNav";
import { ResponsiveLayout } from "@/components/layout/ResponsiveLayout";
import { MobileDiscovery } from "@/features/mobile-ui/views/MobileDiscovery";
import { Spinner } from "@/components/ui/Spinner";

export default function DiscoveryPage() {
    const [isLoading, setIsLoading] = useState(true);
    const videoInvite = useRandomVideoInvite(45000); // Show invite every 45 seconds

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 1500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <ResponsiveLayout
            desktop={
                <div className="min-h-screen bg-theme-secondary flex flex-col">
                    <DatingHeader />

                    <div className="flex-1 flex overflow-hidden relative">
                        {isLoading && (
                            <div className="absolute inset-0 z-50 flex items-center justify-center bg-theme-secondary/20 backdrop-blur-[1px] pointer-events-none">
                                <Spinner size="lg" className="text-accent" />
                            </div>
                        )}

                        {/* Main Content Area */}
                        <main className="flex-1 overflow-y-auto no-scrollbar pb-20 lg:pb-0">
                            <DatingStories isLoading={isLoading} />
                            <DatingGrid isLoading={isLoading} />
                        </main>

                        {/* Sidebar */}
                        <DatingSidebar />
                    </div>

                    {!isLoading && (
                        <VideoInviteOverlay
                            profile={videoInvite.profile}
                            isVisible={videoInvite.isVisible}
                            onDismiss={videoInvite.dismiss}
                        />
                    )}

                    {/* Mobile Nav fallback */}
                    <div className="lg:hidden">
                        <BottomNav />
                    </div>
                </div>
            }
            mobile={<MobileDiscovery />}
        />
    );
}
