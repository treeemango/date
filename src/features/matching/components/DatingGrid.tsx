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
                        <div className="aspect-[4/5]">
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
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
        <div className="relative group bg-theme-card rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer border border-theme-subtle">
            {/* Image Container */}
            <div className="relative aspect-[4/5] overflow-hidden">
                <img
                    src={image}
                    alt={name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Online Status Badge (Top left) */}
                <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full border border-white/10">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] text-white font-medium">Online</span>
                </div>

                {/* Mood Badge (Top right) */}
                {moodConfig && (
                    <div className={`absolute top-2 right-2 ${moodConfig.bg} px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm`}>
                        <span className="text-xs">{moodConfig.icon}</span>
                        <span className={`text-[10px] font-medium ${moodConfig.color} capitalize`}>
                            {mood?.replace('_', ' ')}
                        </span>
                    </div>
                )}

                {/* Chat & Video CTAs - appear on hover */}
                <div className="absolute bottom-12 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-200">
                    <Link
                        href={`/profile/chat?id=${profile.user_id}&view=chat`}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-emerald-500/90 backdrop-blur-sm p-2 rounded-full flex items-center justify-center border border-emerald-400/30 hover:bg-emerald-500 transition-colors shadow-lg active:scale-90"
                        title="Chat Now"
                    >
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                        </svg>
                    </Link>
                    <Link
                        href={`/profile/chat?id=${profile.user_id}&view=video`}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-sky-500/90 backdrop-blur-sm p-2 rounded-full flex items-center justify-center border border-sky-400/30 hover:bg-sky-500 transition-colors shadow-lg active:scale-90"
                        title="Video Call"
                    >
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                        </svg>
                    </Link>
                </div>

                {/* Photo count (Bottom left) */}
                {photoCount > 0 && (
                    <div className="absolute bottom-2 left-2 flex gap-2">
                        <div className="flex items-center gap-1 bg-black/40 backdrop-blur-sm text-white text-[10px] px-1.5 py-0.5 rounded">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
                                <path d="M12 9a3.75 3.75 0 100 7.5A3.75 3.75 0 0012 9z" />
                                <path fillRule="evenodd" d="M9.344 3.071a49.52 49.52 0 015.312 0c.967.052 1.83.585 2.332 1.39l.821 1.317c.24.383.645.643 1.11.71.386.054.77.113 1.152.177 1.432.239 2.429 1.493 2.429 2.909V18a3 3 0 01-3 3h-15a3 3 0 01-3-3V9.574c0-1.416.997-2.67 2.429-2.909.382-.064.766-.123 1.151-.178a1.56 1.56 0 001.11-.71l.822-1.315a2.742 2.742 0 012.332-1.39zM6.75 12.75a5.25 5.25 0 1110.5 0 5.25 5.25 0 01-10.5 0zm12-4.5a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                            </svg>
                            {photoCount}
                        </div>
                    </div>
                )}
            </div>

            {/* Info Section */}
            <div className="p-3 bg-theme-card">
                <div className="flex justify-between items-center mb-1">
                    <h3 className="font-semibold text-theme truncate">{name}, {age}</h3>
                    <div className="w-2 h-2 bg-emerald-500 rounded-full border border-white shadow-sm" />
                </div>
                {bioSnippet && (
                    <p className="text-xs text-theme-muted line-clamp-2 leading-tight">
                        {bioSnippet}
                    </p>
                )}
            </div>
        </div>
    );
}
