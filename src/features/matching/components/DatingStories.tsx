"use client";

import { useState, useEffect } from "react";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { StoryModal } from "./StoryModal";
import { Skeleton } from "@/components/ui/Skeleton";

export function DatingStories({ isLoading }: { isLoading?: boolean }) {
    const [selectedStoryIndex, setSelectedStoryIndex] = useState<number | null>(null);
    const [profiles, setProfiles] = useState<Profile[]>([]);

    useEffect(() => {
        const fetchStories = async () => {
            try {
                const data = await profileService.getDiscoveryProfiles(10);
                if (data.length > 0) setProfiles(data);
            } catch (error) {
                console.error("Error fetching story profiles:", error);
            }
        };
        if (!isLoading) fetchStories();
    }, [isLoading]);

    if (isLoading) {
        return (
            <div className="w-full overflow-x-auto no-scrollbar py-4 border-b border-theme-subtle flex gap-4 px-4 bg-theme-card">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="flex-shrink-0 flex flex-col items-center gap-1">
                        <Skeleton variant="circular" className="w-14 h-14" />
                        <Skeleton className="h-2 w-10 opacity-30" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <>
            <div className="w-full overflow-x-auto no-scrollbar py-4 border-b border-theme-subtle flex gap-4 px-4 bg-theme-card">
                {profiles.map((profile, index) => (
                    <div
                        key={profile.user_id}
                        onClick={() => setSelectedStoryIndex(index)}
                        className="flex-shrink-0 flex flex-col items-center gap-1 group cursor-pointer"
                    >
                        <div className="relative w-14 h-14 rounded-full p-0.5 border-2 border-rose-500 overflow-hidden transform transition-transform group-hover:scale-105">
                            <img
                                src={profile.photos?.[0] || "/assets/default_avatar.png"}
                                alt={profile.first_name || "User"}
                                className="w-full h-full rounded-full object-cover"
                            />
                        </div>
                        <span className="text-[10px] text-theme-muted truncate w-14 text-center">
                            {profile.first_name || "User"}
                        </span>
                    </div>
                ))}
            </div>

            <StoryModal
                isOpen={selectedStoryIndex !== null}
                onClose={() => setSelectedStoryIndex(null)}
                profiles={profiles}
                initialIndex={selectedStoryIndex ?? 0}
            />
        </>
    );
}

