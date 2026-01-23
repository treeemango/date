"use client";

import { Profile } from "@/features/profile/types";
import { MockProfile } from "@/mocks/profiles";
import Link from "next/link";
import { Skeleton } from "@/components/ui/Skeleton";
import { getAvatarUrl } from "@/lib/utils";

interface MobileGridProps {
    profiles: (Profile | MockProfile)[];
    isLoading?: boolean;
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

export function MobileGrid({ profiles, isLoading }: MobileGridProps) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-2 gap-3 p-3">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="aspect-4/5 rounded-xl overflow-hidden bg-theme-card border border-theme-subtle">
                        <Skeleton className="w-full h-full" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-[1.5px] p-[1.5px] bg-theme-secondary">
            {profiles.map((profile) => (
                <Link
                    key={'user_id' in profile ? profile.user_id : profile.id}
                    href={`/profile/${'user_id' in profile ? profile.user_id : profile.id}`}
                    prefetch={true}
                    className="relative group aspect-[1.5/1] overflow-hidden shadow-sm bg-theme-card border-[1.5px] border-[#8b0000]"
                >
                    {/* Main Image */}
                    <img
                        src={'photos' in profile ? (profile.photos?.[0] || getAvatarUrl('first_name' in profile ? profile.first_name : profile.name)) : (profile as any).image}
                        alt={'first_name' in profile ? profile.first_name : (profile as any).name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

                    {/* Status dot and Name (Bottom left) */}
                    <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 bg-[#adff2f] rounded-full border border-white/20 shadow-[0_0_5px_rgba(173,255,47,0.5)]" />
                        <h3 className="text-white font-bold text-xs leading-tight drop-shadow-md truncate">
                            {'first_name' in profile ? profile.first_name : profile.name}, {'birth_date' in profile ? calculateAge(profile.birth_date) : profile.age}
                        </h3>
                    </div>

                    {/* Cam Icon (Top left) */}
                    <div className="absolute top-2 left-2 bg-white/10 backdrop-blur-sm p-1 rounded-full border border-white/20">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                    </div>

                    {/* Quick Action CTAs - Chat & Video (Keeping hover icons for mobile gesture/tap) */}
                    <div className="absolute top-2 right-2 flex gap-1">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                if ('user_id' in profile) {
                                    window.location.href = `/profile/chat?id=${profile.user_id}&view=chat`;
                                    return;
                                }
                                window.location.href = "/sign-in";
                            }}
                            className="bg-emerald-500/90 backdrop-blur-sm p-1.5 rounded-full shadow-lg hover:bg-emerald-500 transition-colors active:scale-90"
                            title="Chat Now"
                            aria-label="Chat Now"
                        >
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                            </svg>
                        </button>
                    </div>
                </Link>
            ))}
        </div>
    );
}
