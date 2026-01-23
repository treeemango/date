"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { useRandomVideoInvite } from "@/features/video/hooks/useRandomVideoInvite";
import { Spinner } from "@/components/ui/Spinner";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { LoginReminder } from "@/features/auth/components/LoginReminder";

// Dynamic imports for heavy components - these won't block initial page load
const MobileHeader = dynamic(() => import("../components/MobileHeader").then(m => ({ default: m.MobileHeader })));
const MobileCategoryBar = dynamic(() => import("../components/MobileCategoryBar").then(m => ({ default: m.MobileCategoryBar })));
const MobileSideNav = dynamic(() => import("../components/MobileSideNav").then(m => ({ default: m.MobileSideNav })));
const MobileFilterDrawer = dynamic(() => import("../components/MobileFilterDrawer").then(m => ({ default: m.MobileFilterDrawer })));
const DatingStories = dynamic(() => import("@/features/matching/components/DatingStories").then(m => ({ default: m.DatingStories })));
const MobileGrid = dynamic(() => import("../components/MobileGrid").then(m => ({ default: m.MobileGrid })));
const VideoInviteOverlay = dynamic(() => import("@/features/matching/components/VideoInviteOverlay").then(m => ({ default: m.VideoInviteOverlay })));
const ChatRequestsModal = dynamic(() => import("../components/MobileModals").then(m => ({ default: m.ChatRequestsModal })));
const CreditPaywallModal = dynamic(() => import("../components/MobileModals").then(m => ({ default: m.CreditPaywallModal })));
const AccountProfileModal = dynamic(() => import("../components/MobileModals").then(m => ({ default: m.AccountProfileModal })));

export function MobileDiscovery() {
    const [isRequestsOpen, setIsRequestsOpen] = useState(false);
    const [isCreditsOpen, setIsCreditsOpen] = useState(false);
    const [isAccountOpen, setIsAccountOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [user, setUser] = useState<User | null>(null);
    const videoInvite = useRandomVideoInvite(45000);

    useEffect(() => {
        const fetchProfiles = async () => {
            try {
                // Also check auth status
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();
                setUser(user);

                const data = await profileService.getDiscoveryProfiles();
                setProfiles(data);
            } catch (error) {
                console.error("Error fetching profiles:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfiles();
    }, []);

    return (
        <div className="min-h-screen bg-theme-secondary flex flex-col">
            <MobileHeader
                onOpenMenu={() => setIsMenuOpen(true)}
                onOpenProfile={() => setIsAccountOpen(true)}
            />

            <MobileCategoryBar
                onOpenSearch={() => console.log("Search")}
                onOpenFilters={() => setIsFiltersOpen(true)}
            />

            <div className="flex-1 overflow-y-auto no-scrollbar relative">
                {isLoading && (
                    <div className="absolute inset-x-0 top-0 bottom-0 z-50 flex items-center justify-center bg-theme-secondary/20 backdrop-blur-[2px] pointer-events-none">
                        <Spinner size="lg" className="text-accent" />
                    </div>
                )}

                {/* Stories Bar */}
                <DatingStories isLoading={isLoading} />

                {/* Discovery Grid */}
                <MobileGrid profiles={profiles} isLoading={isLoading} />

                {/* Video Invite Overlay (Floating) */}
                {!isLoading && (
                    <div className="fixed bottom-24 right-4 z-40 transform scale-75 origin-bottom-right">
                        <VideoInviteOverlay
                            profile={videoInvite.profile}
                            isVisible={videoInvite.isVisible}
                            onDismiss={videoInvite.dismiss}
                        />
                    </div>
                )}
            </div>

            {/* Modals & Drawers */}
            <MobileSideNav isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
            <MobileFilterDrawer isOpen={isFiltersOpen} onClose={() => setIsFiltersOpen(false)} />
            <ChatRequestsModal isOpen={isRequestsOpen} onClose={() => setIsRequestsOpen(false)} />
            <CreditPaywallModal isOpen={isCreditsOpen} onClose={() => setIsCreditsOpen(false)} />
            <AccountProfileModal isOpen={isAccountOpen} onClose={() => setIsAccountOpen(false)} />

            {!user && <LoginReminder />}
        </div>
    );
}
