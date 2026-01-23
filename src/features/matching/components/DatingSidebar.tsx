import { useState, useEffect } from "react";
import Link from "next/link";
import { Flame } from "lucide-react";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { Skeleton } from "@/components/ui/Skeleton";
import { getAvatarUrl } from "@/lib/utils";
import { MoodSelector } from "@/features/profile/components/MoodSelector";

export function DatingSidebar() {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchProfiles = async () => {
            try {
                const data = await profileService.getDiscoveryProfiles(15);
                setProfiles(data);
            } catch (error) {
                console.error("Error fetching sidebar profiles:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfiles();
    }, []);

    // Split profiles for simulation
    const contacts = profiles.slice(0, 5);
    const requests = profiles.slice(5, 12);

    return (
        <aside className="hidden lg:flex flex-col w-72 h-full border-l border-theme bg-theme-card p-4 space-y-8 overflow-y-auto no-scrollbar">
            {/* Adult Advisor */}
            <div className="space-y-4">
                <div className="flex justify-between items-center text-sm font-semibold text-theme uppercase tracking-tight">
                    <span>Adult Advisor</span>
                    <span className="flex items-center gap-1 text-[10px] text-rose-500 font-black animate-pulse">
                        LIVE 😈
                    </span>
                </div>
                <button
                    onClick={() => window.dispatchEvent(new CustomEvent('open-advisor'))}
                    className="w-full flex gap-3 items-center group cursor-pointer bg-gradient-to-br from-rose-500/10 to-rose-600/5 p-3 rounded-xl transition-all border border-rose-500/20 hover:border-rose-500/50 hover:bg-rose-500/20"
                >
                    <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-rose-700 flex items-center justify-center flex-shrink-0 shadow-lg shadow-rose-500/20">
                        <Flame className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1 text-left min-w-0">
                        <div className="flex items-center gap-1">
                            <span className="text-sm font-bold text-theme truncate">Uncensored Advisor</span>
                        </div>
                        <p className="text-[10px] text-rose-500 font-medium truncate">Ask me anything adult...</p>
                    </div>
                </button>
            </div>

            {/* Current Mood */}
            <MoodSelector />

            {/* My Contacts */}
            <div className="space-y-4">
                <div className="flex justify-between items-center text-sm font-semibold text-theme uppercase tracking-tight">
                    <span>My Contacts</span>
                    <span className="bg-rose-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                        {isLoading ? "..." : contacts.length}
                    </span>
                </div>
                {isLoading ? (
                    Array(3).fill(0).map((_, i) => (
                        <div key={i} className="flex gap-3 items-center p-2">
                            <Skeleton className="w-12 h-12 rounded-lg" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-3 w-16" />
                            </div>
                        </div>
                    ))
                ) : (
                    contacts.map((profile) => (
                        <Link
                            key={profile.user_id}
                            href={`/profile/chat?id=${profile.user_id}`}
                            className="flex gap-3 items-center group cursor-pointer hover:bg-theme-secondary p-2 rounded-lg transition-colors border border-transparent hover:border-theme-subtle"
                        >
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                                <img src={profile.photos?.[0] || getAvatarUrl(profile.first_name)} alt={profile.first_name} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1">
                                    <span className="text-sm font-medium text-theme truncate">{profile.first_name}</span>
                                </div>
                                <p className="text-[10px] text-theme-muted truncate">Welcome to Dating...</p>
                            </div>
                        </Link>
                    ))
                )}
            </div>

            {/* Chat Requests */}
            <div className="space-y-4">
                <div className="flex justify-between items-center text-sm font-semibold text-theme uppercase tracking-tight">
                    <span>Chat Requests</span>
                    <button className="text-[10px] text-rose-500 hover:underline">SHOW LESS</button>
                </div>
                {isLoading ? (
                    Array(5).fill(0).map((_, i) => (
                        <div key={i} className="flex gap-3 items-center p-2">
                            <Skeleton className="w-12 h-12 rounded-lg" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-3 w-full" />
                            </div>
                        </div>
                    ))
                ) : (
                    requests.map((profile) => (
                        <Link
                            key={profile.user_id}
                            href={`/profile/chat?id=${profile.user_id}`}
                            className="flex gap-3 items-center group cursor-pointer hover:bg-theme-secondary p-2 rounded-lg transition-colors relative border border-transparent hover:border-theme-subtle"
                        >
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                                <img src={profile.photos?.[0] || getAvatarUrl(profile.first_name)} alt={profile.first_name} className="w-full h-full object-cover" />
                                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-theme rounded-full" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-theme truncate">{profile.first_name}</span>
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                                </div>
                                <p className="text-[10px] text-theme-muted line-clamp-2 leading-tight">
                                    {profile.bio || "Hi! I saw your profile and would love to chat..."}
                                </p>
                            </div>
                        </Link>
                    ))
                )}
            </div>
        </aside>
    );
}
