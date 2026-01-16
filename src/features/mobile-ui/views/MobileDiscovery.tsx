"use client";

import { useState, useEffect } from "react";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { MobileHeader } from "../components/MobileHeader";
import { DatingStories } from "@/features/matching/components/DatingStories";
import { MobileGrid } from "../components/MobileGrid";
import { VideoInviteOverlay } from "@/features/matching/components/VideoInviteOverlay";
import { useRandomVideoInvite } from "@/features/video/hooks/useRandomVideoInvite";
import { ChatRequestsModal, CreditPaywallModal, AccountProfileModal } from "../components/MobileModals";
import { Spinner } from "@/components/ui/Spinner";

export function MobileDiscovery() {
    const [isRequestsOpen, setIsRequestsOpen] = useState(false);
    const [isCreditsOpen, setIsCreditsOpen] = useState(false);
    const [isAccountOpen, setIsAccountOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const videoInvite = useRandomVideoInvite(45000);

    useEffect(() => {
        const fetchProfiles = async () => {
            try {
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
                onOpenSearch={() => console.log("Search")}
                onOpenCredits={() => setIsCreditsOpen(true)}
                onOpenChatRequests={() => setIsRequestsOpen(true)}
                onOpenInbox={() => console.log("Inbox")}
                onOpenProfile={() => setIsAccountOpen(true)}
                creditsCount={12}
                chatRequestsCount={profiles.slice(5, 12).length}
                hasNewInboxMessage={profiles.length > 0}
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

            {/* Modals */}
            <ChatRequestsModal isOpen={isRequestsOpen} onClose={() => setIsRequestsOpen(false)} />
            <CreditPaywallModal isOpen={isCreditsOpen} onClose={() => setIsCreditsOpen(false)} />
            <AccountProfileModal isOpen={isAccountOpen} onClose={() => setIsAccountOpen(false)} />
        </div>
    );
}
