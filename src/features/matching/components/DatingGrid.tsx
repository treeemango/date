import Link from "next/link";
import { useState, useEffect } from "react";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { Skeleton } from "@/components/ui/Skeleton";
import { getAvatarUrl } from "@/lib/utils";

export function DatingGrid({ isLoading: initialLoading }: { isLoading?: boolean }) {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [isLoading, setIsLoading] = useState(initialLoading ?? true);

    useEffect(() => {
        const fetchProfiles = async () => {
            try {
                const data = await profileService.getDiscoveryProfiles(20);
                setProfiles(data);
            } catch (error) {
                console.error("Error fetching discovery profiles:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfiles();
    }, []);

    if (isLoading) {
        return (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
                {Array.from({ length: 15 }).map((_, i) => (
                    <div key={i} className="bg-theme-card rounded-xl overflow-hidden shadow-sm border border-theme-subtle">
                        <div className="aspect-4/5">
                            <Skeleton className="w-full h-full" />
                        </div>
                        <div className="p-3">
                            <Skeleton className="h-4 w-3/4 mb-2" />
                            <Skeleton className="h-3 w-1/2" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-[1.5px] p-[1.5px] bg-theme-secondary">
            {profiles.map((profile) => (
                <Link
                    href={`/profile/chat?id=${profile.user_id}`}
                    key={profile.user_id}
                    prefetch={true}
                >
                    <DatingCard profile={profile} />
                </Link>
            ))}
        </div>
    );
}

const MOOD_CONFIG: Record<string, { icon: string; color: string; bg: string }> = {
    serious: { icon: "💍", color: "text-cyan-600", bg: "bg-cyan-100" },
    pen_pal: { icon: "👥", color: "text-amber-600", bg: "bg-amber-100" },
    romantic: { icon: "🌹", color: "text-rose-600", bg: "bg-rose-100" },
    flirty: { icon: "💋", color: "text-rose-600", bg: "bg-rose-200" },
    naughty: { icon: "😈", color: "text-orange-600", bg: "bg-orange-100" },
};

function DatingCard({ profile }: { profile: Profile }) {
    const name = profile.first_name || "User";
    const age = profile.birth_date ? profileService.calculateAge(profile.birth_date) : 25;
    const image = profile.photos?.[0] || getAvatarUrl(name);
    const bioSnippet = profile.bio || "";
    const photoCount = profile.photos?.length || 0;
    const mood = profile.mood;
    const moodConfig = mood ? MOOD_CONFIG[mood] : null;

    return (
        <div className="relative group bg-theme-card overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer border-[1.5px] border-[#8b0000] aspect-[1.5/1]">
            {/* Full-bleed Image Container */}
            <div className="absolute inset-0 overflow-hidden">
                <img
                    src={image}
                    alt={name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Gradient Overlay for text readability (matches reference image style) */}
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

                {/* Status dot and Name (Bottom left - matches reference) */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2">
                    <div className="w-3.5 h-3.5 bg-[#adff2f] rounded-full border-2 border-white/20 shadow-[0_0_8px_rgba(173,255,47,0.6)]" />
                    <h3 className="text-white font-bold text-lg sm:text-xl drop-shadow-md truncate">
                        {name}{age ? `, ${age}` : ''}
                    </h3>
                </div>

                {/* Cam Icon (Top left - matches reference) */}
                <div className="absolute top-3 left-3 bg-white/20 backdrop-blur-md p-1.5 rounded-full border border-white/30">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                </div>

                {/* NEW Badge (Top right - matches reference) */}
                <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-md border border-white/40 px-2 py-0.5 rounded-full">
                    <span className="text-white text-[10px] font-black italic tracking-tighter uppercase">New</span>
                </div>

                {/* Chat & Video CTAs - appear on hover (keeping functionality) */}
                <div className="absolute bottom-16 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (profile.user_id) {
                                window.location.href = `/profile/chat?id=${profile.user_id}&view=chat`;
                                return;
                            }
                            window.location.href = "/sign-in";
                        }}
                        className="bg-emerald-500/90 backdrop-blur-md p-2.5 rounded-full flex items-center justify-center border border-emerald-400/30 hover:bg-emerald-500 transition-colors shadow-lg active:scale-90"
                        title="Chat Now"
                        aria-label="Chat Now"
                    >
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                        </svg>
                    </button>
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (profile.user_id) {
                                window.location.href = `/profile/chat?id=${profile.user_id}&view=video`;
                                return;
                            }
                            window.location.href = "/sign-in";
                        }}
                        className="bg-sky-500/90 backdrop-blur-md p-2.5 rounded-full flex items-center justify-center border border-sky-400/30 hover:bg-sky-500 transition-colors shadow-lg active:scale-90"
                        title="Video Call"
                        aria-label="Video Call"
                    >
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
