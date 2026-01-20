"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRandomVideoInvite } from "@/features/video/hooks/useRandomVideoInvite";
import { Spinner } from "@/components/ui/Spinner";

// Dynamic imports for heavy components - these won't block initial page load
const ResponsiveLayout = dynamic(() => import("@/components/layout/ResponsiveLayout").then(m => ({ default: m.ResponsiveLayout })), { ssr: false });
const MobileDiscovery = dynamic(() => import("@/features/mobile-ui/views/MobileDiscovery").then(m => ({ default: m.MobileDiscovery })));
const DatingHeader = dynamic(() => import("@/features/matching/components/DatingHeader").then(m => ({ default: m.DatingHeader })));
const DatingStories = dynamic(() => import("@/features/matching/components/DatingStories").then(m => ({ default: m.DatingStories })));
const DatingGrid = dynamic(() => import("@/features/matching/components/DatingGrid").then(m => ({ default: m.DatingGrid })));
const DatingSidebar = dynamic(() => import("@/features/matching/components/DatingSidebar").then(m => ({ default: m.DatingSidebar })));
const VideoInviteOverlay = dynamic(() => import("@/features/matching/components/VideoInviteOverlay").then(m => ({ default: m.VideoInviteOverlay })));
const BottomNav = dynamic(() => import("@/components/layout/BottomNav").then(m => ({ default: m.BottomNav })));

export default function DiscoveryPage() {
    const [isLoading, setIsLoading] = useState(false);
    const videoInvite = useRandomVideoInvite(45000); // Show invite every 45 seconds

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
