"use client";

import { Profile } from "@/features/profile/types";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import "@/features/monetization/components/GiftIcons.css";
import { formatLocationDisplay } from "@/lib/locationUtils";
import { getAvatarUrl } from "@/lib/utils";
import { profileService } from "@/features/profile/service";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { LoginReminder } from "@/features/auth/components/LoginReminder";
import { MediaLightbox } from "@/features/profile/components/InspirationProfile/MediaLightbox";

// Dynamic imports for heavy gift components
const GiftPicker = dynamic(() => import("@/features/monetization/components/GiftPicker").then(m => ({ default: m.GiftPicker })));
const GiftCelebration = dynamic(() => import("@/features/monetization/components/GiftCelebration").then(m => ({ default: m.GiftCelebration })));

interface MobileProfileDetailProps {
    profile: Profile | null;
}

export function MobileProfileDetail({ profile }: MobileProfileDetailProps) {
    const router = useRouter();
    const [showGifts, setShowGifts] = useState(false);
    const [sentGift, setSentGift] = useState<{ name: string; image: string } | null>(null);
    const [suggestions, setSuggestions] = useState<Profile[]>([]);
    const [user, setUser] = useState<User | null>(null);
    const [selectedMedia, setSelectedMedia] = useState<string | null>(null);

    // Handle null profile
    if (!profile) {
        return (
            <div className="min-h-screen bg-[#1a0000] flex items-center justify-center">
                <Spinner size="lg" className="text-rose-500" />
            </div>
        );
    }

    // Load suggestions and check auth
    useEffect(() => {
        const init = async () => {
            try {
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();
                setUser(user);

                const data = await profileService.getDiscoveryProfiles(4);
                setSuggestions(data.filter(p => p.user_id !== profile.user_id));
            } catch (error) {
                console.error("Error loading profile data:", error);
            }
        };
        init();
    }, [profile.user_id]);

    const name = profile.first_name || "User";
    const age = profile.birth_date ? profileService.calculateAge(profile.birth_date) : 25;
    const fallbackAvatar = getAvatarUrl(name);
    const mainImage = profile.photos?.[0] || fallbackAvatar;
    const photos = profile.photos || [mainImage];

    return (
        <div className="min-h-screen bg-[#1a0000] flex flex-col overflow-hidden">
            {/* Hero Section */}
            <div className="relative h-87.5 shrink-0">
                <img
                    src={mainImage}
                    alt={name}
                    className="w-full h-full object-cover"
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

                {/* Header Actions */}
                <div className="absolute top-4 inset-x-4 flex justify-between items-start z-10">
                    <button
                        onClick={() => window.history.back()}
                        className="bg-black/40 backdrop-blur-sm p-2.5 rounded-xl border border-white/10 active:scale-95 transition-transform"
                    >
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <button className="bg-black/40 backdrop-blur-sm p-2.5 rounded-xl border border-white/10 active:scale-95 transition-transform">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.905c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.905a1 1 0 00.95-.69l1.519-4.674z" />
                        </svg>
                    </button>
                </div>

                {/* Profile Info Overlay */}
                <div className="absolute bottom-0 inset-x-0 p-4">
                    <div className="flex items-end gap-3">
                        <div className="relative shrink-0">
                            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-amber-400 shadow-xl bg-[#4d0000]">
                                <img src={mainImage} alt={name} className="w-full h-full object-cover" />
                            </div>
                            <div className="absolute -top-1 -right-1 bg-gradient-to-br from-amber-400 to-orange-600 text-white p-1 rounded-lg">
                                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            </div>
                        </div>

                        <div className="flex-1 pb-1">
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-black text-white italic tracking-tighter uppercase leading-none">{name}, {age}</h1>
                            </div>
                            <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[10px] uppercase tracking-widest mt-1">
                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                                <span>Exclusive Model</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Tabs */}
            <div className="bg-[#330000] px-4 h-12 flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-black/20 shrink-0">
                {["All Content", "Free Content", "Premium Content"].map((tab, i) => (
                    <button
                        key={tab}
                        className={`text-[11px] font-black uppercase tracking-wider whitespace-nowrap transition-colors h-full ${i === 0 ? "text-white border-b-2 border-amber-400" : "text-gray-400"}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content Body */}
            <div className="flex-1 bg-[#660000] overflow-hidden relative">
                <div className="h-full overflow-y-auto no-scrollbar p-1.5 pb-32">
                    {/* Bio & Attributes Brief */}
                    <div className="px-2 py-4 space-y-4">
                        <p className="text-xs text-white/90 leading-relaxed italic opacity-80 border-l-2 border-amber-400 pl-3">
                            {profile.bio || "Hi, I'm a girl who loves with her whole heart and sees beauty in the simple things..."}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-bold text-amber-400/60 uppercase">
                            <span>Age: {age}</span>
                            <span>Build: Athletic</span>
                            <span>Height: 165cm</span>
                            <span>Gender: Female</span>
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div className="grid grid-cols-2 gap-1.5">
                        {/* Premium Video */}
                        <div
                            onClick={() => setSelectedMedia(photos[0])}
                            className="relative aspect-square bg-white/5 overflow-hidden rounded-lg group border border-white/5 cursor-pointer"
                        >
                            <img src={photos[0]} className="w-full h-full object-cover opacity-60" />
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                                <svg className="w-10 h-10 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>
                                <span className="text-[10px] font-black text-white uppercase tracking-tighter drop-shadow-md">Tied up</span>
                            </div>
                            <div className="absolute top-2 left-2 bg-black/40 backdrop-blur-md px-1.5 py-0.5 rounded text-[7px] font-black text-white uppercase">Video</div>
                            <div className="absolute top-0 right-0 w-16 h-16 overflow-hidden">
                                <div className="absolute top-3 -right-5 w-20 bg-amber-400 text-black text-[7px] font-black text-center py-0.5 rotate-45 uppercase">Premium</div>
                            </div>
                            <div className="absolute bottom-1.5 right-1.5 bg-black/40 px-1 py-0.5 rounded text-[8px] font-bold text-white">01:00</div>
                        </div>

                        {/* Free Photo */}
                        <div
                            onClick={() => setSelectedMedia(photos[1] || photos[0])}
                            className="relative aspect-square bg-white overflow-hidden rounded-lg cursor-pointer"
                        >
                            <img src={photos[1] || photos[0]} className="w-full h-full object-cover" />
                            <div className="absolute top-2 left-2 bg-black/40 backdrop-blur-md px-1.5 py-0.5 rounded text-[7px] font-black text-white uppercase">Photo</div>
                        </div>

                        {/* Premium Album */}
                        <div
                            onClick={() => setSelectedMedia(photos[2] || photos[0])}
                            className="relative aspect-square bg-white/5 overflow-hidden rounded-lg group border border-white/5 cursor-pointer"
                        >
                            <img src={photos[2] || photos[0]} className="w-full h-full object-cover opacity-60" />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <svg className="w-10 h-10 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>
                            </div>
                            <div className="absolute top-2 left-2 bg-black/40 backdrop-blur-md px-1.5 py-0.5 rounded text-[7px] font-black text-white uppercase">Album</div>
                            <div className="absolute bottom-1.5 right-1.5 bg-black/40 px-1.5 py-0.5 rounded text-[8px] font-bold text-white">12 photos</div>
                        </div>

                        {/* Filler */}
                        <div className="relative aspect-square bg-white overflow-hidden rounded-lg">
                            <img src={photos[3] || photos[0]} className="w-full h-full object-cover" />
                        </div>
                    </div>

                    {/* Suggestions Section */}
                    {suggestions.length > 0 && (
                        <div className="mt-8 pb-10">
                            <h3 className="text-[11px] font-black text-white uppercase tracking-wider mb-4 px-2">See more people like {name}</h3>
                            <div className="grid grid-cols-2 gap-2">
                                {suggestions.map((p) => (
                                    <div
                                        key={p.user_id}
                                        className="bg-white/5 rounded-xl overflow-hidden border border-white/5 relative aspect-4/5"
                                        onClick={() => router.push(`/profile/chat?id=${p.user_id}`)}
                                    >
                                        <img src={p.photos?.[0] || getAvatarUrl(p.first_name)} alt={p.first_name} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent" />
                                        <div className="absolute bottom-2 left-2">
                                            <p className="font-black text-white uppercase text-[9px] tracking-tight">{p.first_name}, {p.birth_date ? profileService.calculateAge(p.birth_date) : 25}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Sticky Action Buttons */}
            <div className="fixed bottom-0 inset-x-0 p-4 bg-gradient-to-t from-[#660000] via-[#660000] to-transparent pt-8 z-30 flex gap-3">
                <Link
                    href={user ? `/profile/chat?id=${profile.user_id}&view=chat` : "/sign-in"}
                    className="flex-1 bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-black font-black py-4 rounded-xl flex items-center justify-center gap-2 transition-all uppercase text-[11px] tracking-wider shadow-xl shadow-amber-900/40 active:scale-95"
                >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                    </svg>
                    Send me a message
                </Link>
                <button
                    onClick={() => {
                        if (!user) {
                            router.push("/sign-in");
                            return;
                        }
                        setShowGifts(true);
                    }}
                    className="bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold p-4 rounded-xl flex items-center justify-center transition-colors hover:bg-white/20 active:scale-95"
                >
                    <svg className="w-6 h-6 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clipRule="evenodd" />
                        <path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z" />
                    </svg>
                </button>
            </div>

            {/* Popups & Modals */}
            {showGifts && (
                <GiftPicker
                    onClose={() => setShowGifts(false)}
                    onSend={(gift) => {
                        setShowGifts(false);
                        setSentGift(gift);
                    }}
                />
            )}

            {sentGift && (
                <GiftCelebration
                    gift={sentGift}
                    onComplete={() => setSentGift(null)}
                />
            )}

            <MediaLightbox
                isOpen={!!selectedMedia}
                onClose={() => setSelectedMedia(null)}
                image={selectedMedia || ""}
                profileName={name}
            />

            {!user && <LoginReminder />}
        </div>
    );
}

const Spinner = ({ size = "md", className = "" }: { size?: "sm" | "md" | "lg"; className?: string }) => {
    const sizeClasses = {
        sm: "w-4 h-4",
        md: "w-8 h-8",
        lg: "w-12 h-12"
    };
    return (
        <div className={`animate-spin rounded-full border-t-2 border-b-2 border-amber-400 ${sizeClasses[size]} ${className}`} />
    );
};
