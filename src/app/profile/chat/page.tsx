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

// Dynamic imports for heavy components - these won't block initial page load
const ResponsiveLayout = dynamic(() => import("@/components/layout/ResponsiveLayout").then(m => ({ default: m.ResponsiveLayout })), { ssr: false });
const MobileProfileDetail = dynamic(() => import("@/features/mobile-ui/views/MobileProfileDetail").then(m => ({ default: m.MobileProfileDetail })));
const MobileChat = dynamic(() => import("@/features/mobile-ui/views/MobileChat").then(m => ({ default: m.MobileChat })));
const DatingHeader = dynamic(() => import("@/features/matching/components/DatingHeader").then(m => ({ default: m.DatingHeader })));
const DatingSidebar = dynamic(() => import("@/features/matching/components/DatingSidebar").then(m => ({ default: m.DatingSidebar })));
const BottomNav = dynamic(() => import("@/components/layout/BottomNav").then(m => ({ default: m.BottomNav })));
const GiftSelectionModal = dynamic(() => import("@/features/matching/components/GiftSelectionModal").then(m => ({ default: m.GiftSelectionModal })));
const PaymentDetailModal = dynamic(() => import("@/features/matching/components/PaymentDetailModal").then(m => ({ default: m.PaymentDetailModal })));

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
        <ResponsiveLayout
            desktop={
                <div className="min-h-screen bg-theme-secondary flex flex-col">
                    <DatingHeader />

                    <div className="flex-1 flex overflow-hidden">
                        {/* Scrollable Content Area */}
                        <div className="flex-1 overflow-y-auto no-scrollbar">
                            <div className="max-w-350 mx-auto p-4 flex flex-col xl:flex-row gap-6">

                                {/* LEFT COLUMN: Profile Header & Info */}
                                <div className="flex-1 space-y-6">
                                    {/* Profile Hero Card */}
                                    <div className="bg-theme-card rounded-3xl overflow-hidden shadow-sm border border-theme">
                                        {/* Banner */}
                                        <div className="relative h-64 bg-gray-900">
                                            <img src={photos?.[0] || image} alt="Banner" className="w-full h-full object-cover opacity-60 blur-sm scale-105" />
                                            <button
                                                onClick={() => window.history.back()}
                                                className="absolute top-4 left-4 bg-black/40 hover:bg-black/60 text-white text-xs font-bold px-4 py-2 rounded-lg backdrop-blur-sm transition-colors flex items-center gap-2"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                                                </svg>
                                                BACK
                                            </button>
                                            <button className="absolute top-4 right-4 w-10 h-10 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition-colors">
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                                                </svg>
                                            </button>

                                            {/* Avatar Overlay */}
                                            <div className="absolute -bottom-12 left-8 flex items-end gap-6">
                                                <div className="relative w-32 h-32 rounded-3xl border-4 border-theme shadow-xl overflow-hidden group bg-theme-secondary">
                                                    <img src={image} alt={name} className="w-full h-full object-cover" />
                                                    <div className="absolute top-2 right-2 bg-accent text-white p-1 rounded-lg">
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
                                                            <path fillRule="evenodd" d="M12.964 3.698a.75.75 0 0 0-1.928 0l-1.03 3.483a.41.41 0 0 1-.295.295l-3.483 1.03a.75.75 0 0 0 0 1.928l3.483 1.03c.133.04.24.145.28.278l1.03 3.483a.75.75 0 0 0 1.928 0l1.03-3.483a.41.41 0 0 1 .295-.295l3.483-1.03a.75.75 0 0 0 0-1.928l-3.483-1.03a.41.41 0 0 1-.295-.295l-1.03-3.483Z" clipRule="evenodd" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                <div className="pb-4 text-white drop-shadow-md">
                                                    <div className="flex items-center gap-2">
                                                        <h1 className="text-3xl font-bold">{name}, {age}</h1>
                                                        <div className="bg-sky-400 p-1 rounded-full border-2 border-theme">
                                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3 text-white">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                            </svg>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm mt-1">
                                                        <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                                                        <span>Online with Cam</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="mt-16 px-8 pb-8 space-y-4">
                                            <div className="flex flex-wrap gap-2 text-xs font-semibold text-rose-500 uppercase">
                                                <span>⚡ {name}</span>
                                                <span className="text-theme-muted mx-1">•</span>
                                                <span className="text-theme normal-case font-medium">{description.slice(0, 100)}...</span>
                                            </div>
                                            <button className="text-sky-500 text-xs font-bold uppercase hover:underline">Continue Reading</button>

                                            {/* Mini Grid */}
                                            <div className="grid grid-cols-5 gap-3 mt-8">
                                                {photos?.map((p: string, i: number) => (
                                                    <div key={i} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer border border-theme-subtle">
                                                        <img src={p} alt="Profile" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                                        {i === 4 && (
                                                            <div className="absolute inset-x-0 bottom-0 bg-black/40 flex items-center justify-center py-1">
                                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-white">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                                                </svg>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Action Buttons from screenshot */}
                                            <div className="flex gap-4 pt-4">
                                                <button className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors uppercase text-sm tracking-wider shadow-lg shadow-emerald-900/40">
                                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /></svg>
                                                    Chat Now
                                                </button>
                                                <button
                                                    onClick={() => setIsGiftModalOpen(true)}
                                                    className="flex-1 bg-theme-secondary border border-theme-subtle hover:bg-theme-hover text-theme font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all uppercase text-sm tracking-wider shadow-xl"
                                                >
                                                    <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clipRule="evenodd" /><path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z" /></svg>
                                                    Send Virtual Gift
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-center pt-2">
                                                <button
                                                    onClick={() => setIsGiftModalOpen(true)}
                                                    className="text-[10px] font-bold text-theme-muted bg-theme-secondary px-4 py-1.5 rounded-full border border-theme-subtle hover:bg-theme-hover transition-colors uppercase flex items-center gap-2"
                                                >
                                                    🎁 Choose Presents
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Details Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {/* Interests */}
                                        <div className="bg-theme-card rounded-3xl p-6 shadow-sm border border-theme">
                                            <h3 className="text-base font-bold text-theme mb-6 uppercase tracking-tight">My Interests</h3>
                                            <div className="grid grid-cols-3 gap-y-6">
                                                {interests?.map((interest: any) => (
                                                    <div key={interest.id} className="flex flex-col items-center gap-2 text-center group cursor-pointer">
                                                        {interest.image ? (
                                                            <div className="w-12 h-12 rounded-full overflow-hidden shadow-sm transition-transform group-hover:scale-110">
                                                                <img src={interest.image} alt={interest.label} className="w-full h-full object-cover" />
                                                            </div>
                                                        ) : (
                                                            <div className={`${interest.color} text-white w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-sm transition-transform group-hover:scale-110`}>
                                                                {interest.icon}
                                                            </div>
                                                        )}
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tight leading-tight px-1">
                                                            {interest.label}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* About Me */}
                                        <div className="bg-theme-card rounded-3xl p-6 shadow-sm border border-theme">
                                            <h3 className="text-base font-bold text-theme mb-6 uppercase tracking-tight">About Me</h3>
                                            <div className="space-y-4 text-xs">
                                                <div className="flex gap-2">
                                                    <span className="text-theme-label">Zodiac sign:</span>
                                                    <span className="font-bold text-rose-500">♎ {zodiac}</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <span className="text-theme-label">Live In:</span>
                                                    <span className="font-bold text-theme">{location}</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <span className="text-theme-label">Education:</span>
                                                    <span className="font-bold text-theme">{education}</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <span className="text-theme-label">Know:</span>
                                                    <span className="font-bold text-theme">{languages}</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <span className="text-theme-label">Relationship:</span>
                                                    <span className="font-bold text-theme">{relationship}</span>
                                                </div>
                                            </div>
                                            <div className="mt-6 pt-6 border-t border-theme text-center">
                                                <button className="text-[10px] text-theme-muted font-bold uppercase hover:underline">Report a Violation</button>
                                            </div>
                                        </div>

                                        {/* I'm Looking For */}
                                        <div className="bg-theme-card rounded-3xl p-6 shadow-sm border border-theme">
                                            <h3 className="text-base font-bold text-theme mb-6 uppercase tracking-tight">I'm Looking for</h3>
                                            <div className="space-y-2">
                                                <p className="text-xs font-bold text-theme">Woman, 18 years and older</p>
                                                <p className="text-xs text-theme-muted leading-relaxed">Ask {name} about their ideal partner</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* bottom section "See more people like..." */}
                                    <div className="space-y-4 pt-8">
                                        <h3 className="text-base font-bold text-theme">See more people like {name}</h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pb-20">
                                            {suggestions.map((p: Profile) => (
                                                <div
                                                    key={p.user_id}
                                                    className="bg-theme-card rounded-2xl overflow-hidden shadow-sm border border-theme group cursor-pointer transition-transform hover:-translate-y-1 hover:shadow-lg relative"
                                                >
                                                    <div
                                                        className="relative aspect-4/5"
                                                        onClick={() => router.push(`/profile/chat?id=${p.user_id}`)}
                                                    >
                                                        <img src={p.photos?.[0] || getAvatarUrl(p.first_name)} alt={p.first_name} className="w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />

                                                        {/* Online Status Badge */}
                                                        <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full">
                                                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                                            <span className="text-[9px] text-white font-medium">Online</span>
                                                        </div>

                                                        {/* Quick Action CTAs */}
                                                        <div className="absolute bottom-12 left-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    router.push(`/profile/chat?id=${p.user_id}&view=chat`);
                                                                }}
                                                                className="bg-emerald-500/90 backdrop-blur-sm p-2 rounded-full shadow-lg hover:bg-emerald-500 transition-colors active:scale-90"
                                                                title="Chat Now"
                                                            >
                                                                <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                                    <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                                                                </svg>
                                                            </button>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    router.push(`/profile/chat?id=${p.user_id}&view=video`);
                                                                }}
                                                                className="bg-sky-500/90 backdrop-blur-sm p-2 rounded-full shadow-lg hover:bg-sky-500 transition-colors active:scale-90"
                                                                title="Video Call"
                                                            >
                                                                <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                                    <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                                                                </svg>
                                                            </button>
                                                        </div>

                                                        <div className="absolute bottom-3 left-3 text-white">
                                                            <p className="font-bold uppercase text-[10px]">{p.first_name}, {p.birth_date ? profileService.calculateAge(p.birth_date) : 25}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* RIGHT COLUMN: Chat Area */}
                                <div className="w-full xl:min-w-100 xl:w-112.5 flex flex-col bg-theme-card rounded-3xl overflow-hidden shadow-sm border border-theme h-200 sticky top-20">
                                    {matchId && currentUser && profile ? (
                                        <ChatRoom
                                            matchId={matchId}
                                            userId={currentUser.id}
                                            recipient={profile as any}
                                        />
                                    ) : (
                                        <div className="flex-1 flex items-center justify-center text-theme-muted p-8 text-center">
                                            <div>
                                                <Spinner className="mx-auto mb-4" />
                                                <p>Initializing secure chat...</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <DatingSidebar />
                    </div>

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
                </div>
            }
            mobile={profile ? (
                view === 'chat' ? (
                    <MobileChat
                        profile={profile}
                        matchId={matchId || undefined}
                        userId={currentUser?.id}
                    />
                ) : (
                    <MobileProfileDetail profile={profile} />
                )
            ) : null}
        />
    );
}

