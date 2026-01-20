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
                    <div key={i} className="aspect-[4/5] rounded-xl overflow-hidden bg-theme-card border border-theme-subtle">
                        <Skeleton className="w-full h-full" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-3 p-3">
            {profiles.map((profile) => (
                <Link
                    key={'user_id' in profile ? profile.user_id : profile.id}
                    href={`/profile/${'user_id' in profile ? profile.user_id : profile.id}`}
                    prefetch={true}
                    className="relative group aspect-[4/5] rounded-xl overflow-hidden shadow-sm bg-theme-card border border-theme-subtle"
                >
                    {/* Main Image */}
                    <img
                        src={'photos' in profile ? (profile.photos?.[0] || getAvatarUrl(profile.first_name)) : profile.image}
                        alt={'first_name' in profile ? profile.first_name : profile.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                    {/* Status Icons (Top) */}
                    <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-[9px] text-white font-medium">Online</span>
                    </div>

                    {/* Quick Action CTAs - Chat & Video */}
                    <div className="absolute top-2 right-2 flex gap-1.5">
                        <Link
                            href={`/profile/chat?id=${'user_id' in profile ? profile.user_id : profile.id}&view=chat`}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-emerald-500/90 backdrop-blur-sm p-1.5 rounded-full shadow-lg hover:bg-emerald-500 transition-colors active:scale-90"
                            title="Chat Now"
                        >
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                            </svg>
                        </Link>
                        <Link
                            href={`/profile/chat?id=${'user_id' in profile ? profile.user_id : profile.id}&view=video`}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-sky-500/90 backdrop-blur-sm p-1.5 rounded-full shadow-lg hover:bg-sky-500 transition-colors active:scale-90"
                            title="Video Call"
                        >
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                            </svg>
                        </Link>
                    </div>

                    {/* Media Counts */}
                    <div className="absolute top-1/2 left-2 -translate-y-1/2 flex flex-col gap-2">
                        <div className="flex items-center gap-1 text-[10px] font-bold text-white drop-shadow-md">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
                            {'photos' in profile ? (profile.photos?.length || 0) : profile.photoCount}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] font-bold text-white drop-shadow-md">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                            {Math.floor(Math.random() * 5)}
                        </div>
                    </div>

                    {/* Name & Info */}
                    <div className="absolute bottom-3 left-3 right-3">
                        <div className="flex items-center gap-1.5 mb-1">
                            <h3 className="text-white font-bold text-sm leading-tight drop-shadow-md">
                                {'first_name' in profile ? profile.first_name : profile.name}, {'birth_date' in profile ? calculateAge(profile.birth_date) : profile.age}
                            </h3>
                            <div className="w-2.5 h-2.5 bg-[#00b59b] rounded-full border border-white shadow-sm" />
                        </div>
                        <p className="text-[10px] text-white/80 line-clamp-2 leading-tight drop-shadow-sm font-medium">
                            {profile.bio || "I believe in the spark between people..."}
                        </p>
                    </div>
                </Link>
            ))}
        </div>
    );
}
