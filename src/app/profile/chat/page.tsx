"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { ResponsiveLayout } from "@/components/layout/ResponsiveLayout";
import { MobileProfileDetail } from "@/features/mobile-ui/views/MobileProfileDetail";

import { DatingHeader } from "@/features/matching/components/DatingHeader";
import { DatingSidebar } from "@/features/matching/components/DatingSidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { GiftSelectionModal } from "@/features/matching/components/GiftSelectionModal";
import { PaymentDetailModal } from "@/features/matching/components/PaymentDetailModal";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { Spinner } from "@/components/ui/Spinner";

export default function ProfileChatPage() {
    const searchParams = useSearchParams();
    const profileId = searchParams.get("id");
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!profileId) {
                setIsLoading(false);
                return;
            }
            try {
                const data = await profileService.getProfile(profileId);
                setProfile(data);
            } catch (error) {
                console.error("Error fetching chat profile:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, [profileId]);

    const [suggestions, setSuggestions] = useState<Profile[]>([]);

    const [message, setMessage] = useState("");
    const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [selectedGift, setSelectedGift] = useState<any>(null);
    const [hoveredGiftId, setHoveredGiftId] = useState<string | null>(null);

    // Fetch suggestions (similar profiles)
    useEffect(() => {
        const fetchSuggestions = async () => {
            try {
                const data = await profileService.getDiscoveryProfiles(4);
                setSuggestions(data);
            } catch (error) {
                console.error("Error fetching suggestions:", error);
            }
        };
        fetchSuggestions();
    }, []);

    // Dynamic data mapping (no more mock fallbacks)
    const name = profile?.first_name || "User";
    const age = profile?.birth_date ? profileService.calculateAge(profile.birth_date) : 25;
    const image = profile?.photos?.[0] || "/assets/default_avatar.png";
    const description = profile?.bio || "No bio available";
    const photos = profile?.photos || [image];
    const interests = profile?.interests?.map((label, id) => ({
        id: `int-${id}`,
        label,
        icon: "⭐",
        color: "bg-rose-500"
    })) || [];
    const location = typeof profile?.location === 'string' ? profile.location : (profile?.location ? "On Map" : "Unknown");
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
                            <div className="max-w-[1400px] mx-auto p-4 flex flex-col xl:flex-row gap-6">

                                {/* LEFT COLUMN: Profile Header & Info */}
                                <div className="flex-1 space-y-6">
                                    {/* Profile Hero Card */}
                                    <div className="bg-theme-card rounded-3xl overflow-hidden shadow-sm border border-theme">
                                        {/* Banner */}
                                        <div className="relative h-64 bg-gray-900">
                                            <img src="https://images.unsplash.com/photo-1464802686167-b939a67e0b24" alt="Banner" className="w-full h-full object-cover opacity-60" />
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
                                                <div className="relative w-32 h-32 rounded-3xl border-4 border-white shadow-xl overflow-hidden group">
                                                    <img src={image} alt={name} className="w-full h-full object-cover" />
                                                    <div className="absolute top-2 right-2 bg-orange-500 text-white p-1 rounded-lg">
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
                                                            <path fillRule="evenodd" d="M12.964 3.698a.75.75 0 0 0-1.928 0l-1.03 3.483a.41.41 0 0 1-.295.295l-3.483 1.03a.75.75 0 0 0 0 1.928l3.483 1.03c.133.04.24.145.28.278l1.03 3.483a.75.75 0 0 0 1.928 0l1.03-3.483a.41.41 0 0 1 .295-.295l3.483-1.03a.75.75 0 0 0 0-1.928l-3.483-1.03a.41.41 0 0 1-.295-.295l-1.03-3.483Z" clipRule="evenodd" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                <div className="pb-4 text-white drop-shadow-md">
                                                    <div className="flex items-center gap-2">
                                                        <h1 className="text-3xl font-bold">{name}, {age}</h1>
                                                        <div className="bg-sky-400 p-1 rounded-full border-2 border-white">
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
                                                    <div key={i} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer border border-gray-100">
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
                                                <button className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors uppercase text-sm tracking-wider shadow-lg shadow-emerald-100">
                                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /></svg>
                                                    Chat Now
                                                </button>
                                                <button
                                                    onClick={() => setIsGiftModalOpen(true)}
                                                    className="flex-1 bg-white border border-gray-200 hover:border-rose-300 text-gray-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all uppercase text-sm tracking-wider shadow-sm"
                                                >
                                                    <svg className="w-5 h-5 text-rose-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clipRule="evenodd" /><path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z" /></svg>
                                                    Send Virtual Gift
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-center pt-2">
                                                <button
                                                    onClick={() => setIsGiftModalOpen(true)}
                                                    className="text-[10px] font-bold text-gray-400 bg-gray-50 px-4 py-1.5 rounded-full border border-gray-100 hover:bg-gray-100 transition-colors uppercase flex items-center gap-2"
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
                                                <div key={p.user_id} className="bg-theme-card rounded-2xl overflow-hidden shadow-sm border border-theme group cursor-pointer transition-transform hover:-translate-y-1">
                                                    <div className="relative aspect-[4/5]">
                                                        <img src={p.photos?.[0] || "/placeholder-avatar.png"} alt={p.first_name} className="w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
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
                                <div className="w-full xl:min-w-[400px] xl:w-[450px] flex flex-col bg-theme-card rounded-3xl overflow-hidden shadow-sm border border-theme h-[800px] sticky top-[80px]">
                                    {/* Chat Header */}
                                    <div className="px-6 py-4 border-b border-theme flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-gray-100 flex-shrink-0">
                                                <img src={image} alt={name} className="w-full h-full object-cover" />
                                                <div className="absolute top-0 left-0 w-2.5 h-2.5 bg-sky-400 border-2 border-white rounded-full" />
                                            </div>
                                            <div>
                                                <h2 className="text-sm font-bold text-gray-900">{name}</h2>
                                                <div className="flex items-center gap-1">
                                                    <div className="bg-white p-0.5 rounded shadow-sm border border-gray-50">
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-2.5 h-2.5 text-orange-400">
                                                            <path fillRule="evenodd" d="M12.964 3.698a.75.75 0 0 0-1.928 0l-1.03 3.483a.41.41 0 0 1-.295.295l-3.483 1.03a.75.75 0 0 0 0 1.928l3.483 1.03c.133.04.24.145.28.278l1.03 3.483a.75.75 0 0 0 1.928 0l1.03-3.483a.41.41 0 0 1 .295-.295l3.483-1.03a.75.75 0 0 0 0-1.928l-3.483-1.03a.41.41 0 0 1-.295-.295l-1.03-3.483Z" clipRule="evenodd" />
                                                        </svg>
                                                    </div>
                                                    <div className="bg-sky-400 p-0.5 rounded shadow-sm">
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-2.5 h-2.5 text-white">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                        </svg>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button className="bg-sky-400 hover:bg-sky-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-2 transition-colors">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                                    <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" />
                                                </svg>
                                                START VIDEO CHAT
                                            </button>
                                            <button className="text-gray-300 hover:text-gray-500">
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                                                </svg>
                                            </button>
                                            <div className="w-1.5 h-1.5 bg-gray-200 rounded-full" />
                                            <div className="w-1.5 h-1.5 bg-gray-200 rounded-full" />
                                            <div className="w-1.5 h-1.5 bg-gray-200 rounded-full" />
                                            <button className="text-gray-300 hover:text-gray-500 ml-2">
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Chat Messages */}
                                    <div className="flex-1 bg-theme-card relative">
                                        {/* Large Watermark Background */}
                                        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                                            <img src="/logo-large.png" alt="Watermark" className="w-[300px] h-[300px] object-contain rotate-[345deg]" />
                                        </div>
                                        <div className="absolute inset-0 flex items-center justify-center p-8">
                                            <div className="relative w-[300px] h-[400px]">
                                                <div className="absolute top-0 right-0 w-32 h-44 bg-pink-100 rounded-full blur-3xl opacity-30" />
                                                <div className="absolute bottom-0 left-0 w-44 h-32 bg-rose-100 rounded-full blur-3xl opacity-30" />
                                                {/* Mock Floating Balloon Hearts */}
                                                <div className="absolute inset-0 flex flex-col items-center justify-center text-rose-200 opacity-40">
                                                    <svg className="w-48 h-48" viewBox="0 0 24 24" fill="currentColor">
                                                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                                    </svg>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="absolute bottom-4 inset-x-4">
                                            {/* Premium Gift Row */}
                                            <div className="flex justify-center items-end gap-6 mb-4">
                                                {CHAT_GIFTS.map(gift => (
                                                    <div
                                                        key={gift.id}
                                                        onClick={() => setIsGiftModalOpen(true)}
                                                        onMouseEnter={() => setHoveredGiftId(gift.id)}
                                                        onMouseLeave={() => setHoveredGiftId(null)}
                                                        className="flex flex-col items-center gap-1 cursor-pointer group transition-all duration-300"
                                                    >
                                                        <div className="relative w-14 h-14 flex items-center justify-center group-hover:scale-125 transition-all duration-300">
                                                            <img
                                                                src={gift.image}
                                                                alt={gift.name}
                                                                className="w-12 h-12 object-contain drop-shadow-[0_5px_15px_rgba(0,0,0,0.3)] brightness-95 group-hover:brightness-110"
                                                            />
                                                        </div>
                                                        {hoveredGiftId === gift.id && (
                                                            <span className="text-[10px] font-black text-theme bg-white/10 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10 animate-in fade-in slide-in-from-bottom-1 duration-200">
                                                                {gift.cost} Credits
                                                            </span>
                                                        )}
                                                    </div>
                                                ))}
                                                <button className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all ml-2">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Input Area */}
                                    <div className="p-4 bg-theme-card border-t border-theme">
                                        <div className="flex gap-4 items-center mb-4 text-[10px] font-bold text-gray-400 overflow-x-auto no-scrollbar whitespace-nowrap px-2">
                                            <button className="text-emerald-500 flex items-center gap-1.5 group">
                                                <div className="w-4 h-4 rounded-full border border-emerald-500 bg-emerald-50 text-[8px] flex items-center justify-center">💬</div>
                                                <span>Chat</span>
                                            </button>
                                            <button className="flex items-center gap-1.5 hover:text-gray-600">
                                                <div className="w-2 h-2 rounded-full border border-gray-300" />
                                                <span>Email</span>
                                            </button>
                                            <div className="flex-1" />
                                            <button className="flex items-center gap-1.5 hover:text-gray-600">
                                                <div className="w-2 h-2 rounded-full border border-gray-300" />
                                                <span>Photo/Video/Audio</span>
                                            </button>
                                            <button className="flex items-center gap-1.5 hover:text-gray-600">
                                                <span>😃 Smiles</span>
                                            </button>
                                        </div>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={message}
                                                onChange={(e) => setMessage(e.target.value)}
                                                placeholder="Type your message..."
                                                className="w-full bg-theme-input border border-theme rounded-xl px-4 py-3 text-sm text-theme focus:outline-none focus:ring-1 focus:ring-sky-400/50 pr-20 transition-all placeholder:text-theme-muted"
                                            />
                                            <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors">
                                                SEND
                                            </button>
                                        </div>
                                    </div>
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
            mobile={<MobileProfileDetail profile={profile} />}
        />
    );
}

