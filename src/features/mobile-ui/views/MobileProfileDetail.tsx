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

// Dynamic imports for heavy gift components
const GiftPicker = dynamic(() => import("@/features/monetization/components/GiftPicker").then(m => ({ default: m.GiftPicker })));
const GiftCelebration = dynamic(() => import("@/features/monetization/components/GiftCelebration").then(m => ({ default: m.GiftCelebration })));

interface MobileProfileDetailProps {
    profile: Profile | null;
}

const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
};

export function MobileProfileDetail({ profile }: MobileProfileDetailProps) {
    const router = useRouter();
    const [showAllPhotos, setShowAllPhotos] = useState(false);
    const [showGifts, setShowGifts] = useState(false);
    const [sentGift, setSentGift] = useState<{ name: string; image: string } | null>(null);
    const [suggestions, setSuggestions] = useState<Profile[]>([]);

    // Handle null profile
    if (!profile) {
        return (
            <div className="min-h-screen bg-theme flex items-center justify-center">
                <p className="text-theme-muted">Loading profile...</p>
            </div>
        );
    }

    // Load suggestions
    useEffect(() => {
        const loadSuggestions = async () => {
            try {
                const data = await profileService.getDiscoveryProfiles(4);
                setSuggestions(data.filter(p => p.user_id !== profile.user_id));
            } catch (error) {
                console.error("Error loading suggestions:", error);
            }
        };
        loadSuggestions();
    }, [profile.user_id]);

    // Modern interests with individual images
    const interests = [
        { id: 1, image: "/assets/interests/beach.png", label: "Beach" },
        { id: 2, image: "/assets/interests/camping.png", label: "Camping" },
        { id: 3, image: "/assets/interests/cars.png", label: "Cars" },
        { id: 4, icon: "🎸", label: "Guitars", color: "bg-orange-500" },
        { id: 5, icon: "📍", label: "Dating", color: "bg-blue-600" },
    ];

    const name = profile.first_name || "User";
    const fallbackAvatar = getAvatarUrl(name);
    const photos = profile.photos?.length ? profile.photos : [fallbackAvatar];
    const age = profile.birth_date ? calculateAge(profile.birth_date) : 25;
    const mainImage = profile.photos?.[0] || fallbackAvatar;

    return (
        <div className="min-h-screen bg-theme flex flex-col">
            {/* Hero Section */}
            <div className="relative h-87.5">
                <img
                    src={mainImage}
                    alt={name}
                    className="w-full h-full object-cover"
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

                {/* Header Actions */}
                <div className="absolute top-4 inset-x-4 flex justify-between items-start z-10">
                    <Link
                        href="/discovery"
                        className="bg-black/40 backdrop-blur-sm p-2.5 rounded-xl border border-white/10 active:scale-95 transition-transform"
                    >
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <button className="bg-black/40 backdrop-blur-sm p-2.5 rounded-xl border border-white/10 active:scale-95 transition-transform">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.905c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.905a1 1 0 00.95-.69l1.519-4.674z" />
                        </svg>
                    </button>
                </div>

                {/* Profile Info Overlay */}
                <div className="absolute bottom-0 inset-x-0 p-4">
                    <div className="flex items-end gap-4">
                        {/* Avatar */}
                        <div className="relative shrink-0">
                            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-theme shadow-xl">
                                <img src={mainImage} alt={name} className="w-full h-full object-cover" />
                            </div>
                            <div className="absolute -top-1 -right-1 bg-orange-500 text-white p-1 rounded-lg">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            </div>
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <h1 className="text-2xl font-bold text-white">{name}, {age}</h1>
                                <div className="bg-sky-500 p-1 rounded-full">
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5 text-white/80 text-sm mt-1">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                                <span>Online with Cam</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 bg-theme-card rounded-t-3xl -mt-4 overflow-hidden">
                <div className="p-4 space-y-6">
                    {/* Bio */}
                    <div>
                        <div className="flex items-center gap-2 text-xs text-rose-500 font-bold uppercase">
                            <span>⚡ {name}</span>
                        </div>
                        <p className="text-theme-muted text-sm mt-2 leading-relaxed">
                            {profile.bio || "I'm an authentic and relaxed person 😎. I love animals 🐾, volleyball 🏐, and adventures!"}
                        </p>
                        <button className="text-sky-500 text-xs font-bold uppercase mt-2">Continue Reading</button>
                    </div>

                    {/* Photos Grid */}
                    <div>
                        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                            {photos.slice(0, 5).map((photo: string, i: number) => (
                                <div
                                    key={i}
                                    className="shrink-0 w-20 h-20 rounded-xl overflow-hidden border border-theme-subtle"
                                >
                                    <img src={photo} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                                </div>
                            ))}
                            {photos.length > 5 && (
                                <button className="shrink-0 w-20 h-20 rounded-xl bg-theme-secondary border border-theme flex items-center justify-center">
                                    <span className="text-theme-muted text-xs font-bold">+{photos.length - 5}</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <Link
                            href={`/profile/chat?id=${profile.user_id}&view=chat`}
                            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors uppercase text-sm tracking-wider shadow-lg shadow-emerald-500/30"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                            </svg>
                            Chat Now
                        </Link>
                        <button
                            onClick={() => setShowGifts(true)}
                            className="flex-1 bg-theme-secondary border border-theme text-theme font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors uppercase text-sm tracking-wider hover:bg-theme-subtle"
                        >
                            <svg className="w-5 h-5 text-rose-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clipRule="evenodd" />
                                <path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z" />
                            </svg>
                            Send Gift
                        </button>
                    </div>

                    {/* Interests */}
                    <div className="bg-theme-secondary rounded-2xl p-4 border border-theme">
                        <h3 className="text-sm font-bold text-theme uppercase tracking-tight mb-4">My Interests</h3>
                        <div className="grid grid-cols-4 gap-4">
                            {interests.map((interest) => (
                                <div key={interest.id} className="flex flex-col items-center gap-2">
                                    {'image' in interest && interest.image ? (
                                        <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/10 bg-theme-subtle">
                                            <img
                                                src={interest.image}
                                                alt={interest.label}
                                                className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                                            />
                                        </div>
                                    ) : (
                                        <div className={`${interest.color} text-white w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-sm`}>
                                            {interest.icon}
                                        </div>
                                    )}
                                    <span className="text-[10px] font-bold text-theme-muted uppercase tracking-wider">{interest.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* About */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-theme-secondary rounded-2xl p-4 border border-theme">
                            <h3 className="text-sm font-bold text-theme uppercase tracking-tight mb-3">About Me</h3>
                            <div className="space-y-2 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-theme-label">Zodiac:</span>
                                    <span className="text-rose-500 font-bold">♎ Libra</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-theme-label">Lives in:</span>
                                    <span className="text-theme font-medium">{formatLocationDisplay(profile.location)}</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-theme-secondary rounded-2xl p-4 border border-theme">
                            <h3 className="text-sm font-bold text-theme uppercase tracking-tight mb-3">Looking For</h3>
                            <p className="text-xs text-theme font-medium">Woman, 18 years and older</p>
                            <p className="text-[10px] text-theme-muted mt-1">Ask about ideal partner</p>
                        </div>
                    </div>

                    {/* See More People Like Section */}
                    {suggestions.length > 0 && (
                        <div className="pt-4">
                            <h3 className="text-sm font-bold text-theme uppercase tracking-tight mb-4">See more people like {name}</h3>
                            <div className="grid grid-cols-2 gap-3 pb-6">
                                {suggestions.map((p) => (
                                    <div
                                        key={p.user_id}
                                        className="bg-theme-secondary rounded-2xl overflow-hidden border border-theme group cursor-pointer transition-transform active:scale-95 hover:shadow-lg relative"
                                    >
                                        <div
                                            className="relative aspect-4/5"
                                            onClick={() => router.push(`/profile/chat?id=${p.user_id}`)}
                                        >
                                            <img
                                                src={p.photos?.[0] || getAvatarUrl(p.first_name)}
                                                alt={p.first_name}
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                                            {/* Online Status Badge */}
                                            <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full">
                                                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                                <span className="text-[9px] text-white font-medium">Online</span>
                                            </div>

                                            {/* Quick Action CTAs */}
                                            <div className="absolute bottom-9 left-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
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

                                            <div className="absolute bottom-2 left-2 text-white">
                                                <p className="font-bold uppercase text-[10px]">
                                                    {p.first_name}, {p.birth_date ? calculateAge(p.birth_date) : 25}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            {/* Gift Picker Modal */}
            {showGifts && (
                <GiftPicker
                    onClose={() => setShowGifts(false)}
                    onSend={(gift) => {
                        setShowGifts(false);
                        setSentGift(gift);
                    }}
                />
            )}

            {/* TikTok Style Gift Animation */}
            {sentGift && (
                <GiftCelebration
                    gift={sentGift}
                    onComplete={() => setSentGift(null)}
                />
            )}
        </div>
    );
}
