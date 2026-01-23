"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { Spinner } from "@/components/ui/Spinner";
import { formatLocationDisplay } from "@/lib/locationUtils";
import { getAvatarUrl } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { ChatRoom } from "@/features/chat/components/ChatRoom";
import Link from "next/link";
import { LoginReminder } from "@/features/auth/components/LoginReminder";

// Dynamic imports for heavy components - these won't block initial page load
const ResponsiveLayout = dynamic(() => import("@/components/layout/ResponsiveLayout").then(m => ({ default: m.ResponsiveLayout })), { ssr: false });
const MobileProfileDetail = dynamic(() => import("@/features/mobile-ui/views/MobileProfileDetail").then(m => ({ default: m.MobileProfileDetail })));
const MobileChat = dynamic(() => import("@/features/mobile-ui/views/MobileChat").then(m => ({ default: m.MobileChat })));
const DatingHeader = dynamic(() => import("@/features/matching/components/DatingHeader").then(m => ({ default: m.DatingHeader })));
const DatingSidebar = dynamic(() => import("@/features/matching/components/DatingSidebar").then(m => ({ default: m.DatingSidebar })));
const BottomNav = dynamic(() => import("@/components/layout/BottomNav").then(m => ({ default: m.BottomNav })));
const GiftSelectionModal = dynamic(() => import("@/features/matching/components/GiftSelectionModal").then(m => ({ default: m.GiftSelectionModal })));
const PaymentDetailModal = dynamic(() => import("@/features/matching/components/PaymentDetailModal").then(m => ({ default: m.PaymentDetailModal })));
const InspirationProfileView = dynamic(() => import("@/features/profile/components/InspirationProfile/InspirationProfileView").then(m => ({ default: m.InspirationProfileView })));

export default function ProfileChatPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const profileId = searchParams.get("id");
    const view = searchParams.get("view");
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [matchId, setMatchId] = useState<string | null>(null);
    const [suggestions, setSuggestions] = useState<Profile[]>([]);
    const [message, setMessage] = useState("");
    const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [selectedGift, setSelectedGift] = useState<any>(null);
    const [hoveredGiftId, setHoveredGiftId] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            setCurrentUser(user);

            if (!profileId) {
                setIsLoading(false);
                return;
            }
            try {
                const [profileData, suggestionsData] = await Promise.all([
                    profileService.getProfile(profileId),
                    profileService.getDiscoveryProfiles(4)
                ]);
                setProfile(profileData);
                setSuggestions(suggestionsData);

                if (user && profileData) {
                    const { chatService } = await import("@/features/chat/service");
                    const mId = await chatService.getOrCreateMatch(user.id, profileData.user_id);
                    setMatchId(mId);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [profileId]);

    // Dynamic data mapping (no more mock fallbacks)
    const name = profile?.first_name || "User";
    const age = profile?.birth_date ? profileService.calculateAge(profile.birth_date) : 25;
    const image = profile?.photos?.[0] || getAvatarUrl(name);
    const description = profile?.bio || "No bio available";
    const photos = profile?.photos || [image];
    const interests = profile?.interests?.map((label, id) => ({
        id: `int-${id}`,
        label,
        icon: "⭐",
        color: "bg-rose-500"
    })) || [];
    const location = formatLocationDisplay(profile?.location);
    const education = "Not specified";
    const languages = "Not specified";
    const relationship = "Not specified";
    const zodiac = "Libra"; // Mock zodiac for now

    const CHAT_GIFTS = [
        { id: "g1", name: "Red Rose", cost: 10, image: "/assets/gifts/rose.png" },
        { id: "g2", name: "Diamond Ring", cost: 500, image: "/assets/gifts/ring.png" },
        { id: "g3", name: "Champagne", cost: 100, image: "/assets/gifts/champagne.png" },
        { id: "g4", name: "Private Jet", cost: 5000, image: "/assets/gifts/jet.png" },
        { id: "g5", name: "Luxury Car", cost: 2000, image: "/assets/gifts/car.png" },
        { id: "g6", name: "Luxury Yacht", cost: 10000, image: "/assets/gifts/yacht.png" },
        { id: "g7", name: "Golden Watch", cost: 1500, image: "/assets/gifts/watch.png" },
        { id: "g8", name: "Royal Crown", cost: 800, image: "/assets/gifts/crown.png" },
    ];

    const handleSelectGift = (gift: any) => {
        setSelectedGift(gift);
        setIsGiftModalOpen(false);
        setIsPaymentModalOpen(true);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-theme-secondary flex items-center justify-center">
                <Spinner size="lg" className="text-rose-500" />
            </div>
        );
    }

    return (
        <>
            <ResponsiveLayout
                desktop={
                    profile ? <InspirationProfileView profile={profile} /> : <div className="min-h-screen bg-[#1a0000]" />
                }
                mobile={profile ? (
                    view === 'detail' ? (
                        <MobileProfileDetail profile={profile} />
                    ) : (
                        <MobileChat
                            profile={profile}
                            matchId={matchId || undefined}
                            userId={currentUser?.id}
                        />
                    )
                ) : null}
            />

            {/* Modals */}
            <GiftSelectionModal
                isOpen={isGiftModalOpen}
                onClose={() => setIsGiftModalOpen(false)}
                onSelectGift={handleSelectGift}
            />
            <PaymentDetailModal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                neededCredits={selectedGift?.cost || 999}
            />

            <div className="lg:hidden">
                <BottomNav />
            </div>

            {!currentUser && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] w-[90%] lg:w-auto">
                    <LoginReminder />
                </div>
            )}
        </>
    );
}

