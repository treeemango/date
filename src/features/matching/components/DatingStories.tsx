"use client";

import { useState, useEffect } from "react";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { StoryProfile } from "@/features/matching/types";
import { StoryModal } from "./StoryModal";
import { Skeleton } from "@/components/ui/Skeleton";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "@/components/ui/Spinner";
import { getAvatarUrl } from "@/lib/utils";

// Compress image to reduce upload size and prevent timeouts
const compressImage = async (file: File): Promise<File> => {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = () => {
            // Calculate new dimensions (max 1080px width for stories)
            const maxWidth = 1080;
            const maxHeight = 1080;
            let { width, height } = img;

            if (width > height) {
                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width = (width * maxHeight) / height;
                    height = maxHeight;
                }
            }

            canvas.width = width;
            canvas.height = height;

            // Draw and compress
            ctx?.drawImage(img, 0, 0, width, height);

            canvas.toBlob((blob) => {
                if (blob) {
                    const compressedFile = new File([blob], file.name, {
                        type: 'image/jpeg', // Convert to JPEG for better compression
                        lastModified: Date.now(),
                    });
                    resolve(compressedFile);
                } else {
                    resolve(file); // Fallback to original if compression fails
                }
            }, 'image/jpeg', 0.8); // 80% quality
        };

        img.onerror = () => resolve(file); // Fallback to original if loading fails
        img.src = URL.createObjectURL(file);
    });
};

export function DatingStories({ isLoading }: { isLoading?: boolean }) {
    const [selectedStoryIndex, setSelectedStoryIndex] = useState<number | null>(null);
    const [stories, setStories] = useState<StoryProfile[]>([]);
    const [currentUser, setCurrentUser] = useState<Profile | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const currentUserId = currentUser?.user_id;
    const myStory = currentUserId ? stories.find((story) => story.user_id === currentUserId) || null : null;
    const storyFeed = myStory
        ? [myStory, ...stories.filter((story) => story.user_id !== currentUserId)]
        : stories;

    useEffect(() => {
        const fetchStories = async () => {
            try {
                const supabase = createClient();
                const nowIso = new Date().toISOString();
                const { data, error } = await supabase
                    .from('stories')
                    .select('id, user_id, media_url, created_at, expires_at, profiles (user_id, first_name, birth_date, bio, gender, location, created_at, interested_in, min_age, max_age, max_distance_km, profile_media(is_primary, display_order, media(url)))')
                    .gt('expires_at', nowIso)
                    .order('created_at', { ascending: false })
                    .limit(20);

                if (error) throw error;

                const seenUsers = new Set<string>();
                const mappedStories = (data || [])
                    .filter((story: any) => {
                        if (seenUsers.has(story.user_id)) return false;
                        seenUsers.add(story.user_id);
                        return true;
                    })
                    .map((story: any) => {
                        const profile = story.profiles || { user_id: story.user_id, first_name: "User", created_at: story.created_at };
                        const profileMedia = profile.profile_media || [];
                        profileMedia.sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0));

                        const photos = profileMedia
                            .map((pm: any) => pm.media?.url)
                            .filter((url: string | null) => url !== null);

                        const { profile_media, ...profileData } = profile;

                        return {
                            ...(profileData as Profile),
                            photos,
                            storyId: story.id,
                            storyUrl: story.media_url,
                            created_at: story.created_at
                        } as StoryProfile;
                    });

                setStories(mappedStories);
            } catch (error) {
                console.error("Error fetching stories:", error);
            }
        };

        const fetchCurrentUser = async () => {
            const user = await profileService.getCurrentUserProfile();
            setCurrentUser(user);
        };

        if (!isLoading) {
            fetchStories();
            fetchCurrentUser();
        }
    }, [isLoading]);

    const handleStoryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);

        try {
            console.log(`Original file size: ${(file.size / 1024 / 1024).toFixed(2)} MB`);
            // Compress image before upload to reduce size
            const compressedFile = await compressImage(file);
            console.log(`Compressed file size: ${(compressedFile.size / 1024 / 1024).toFixed(2)} MB`);

            // Create FormData for server action
            const formData = new FormData();
            formData.append('file', compressedFile);

            // Call server action for upload
            console.log('Client: Calling uploadStory server action');
            const { uploadStory } = await import('@/app/actions/storage');
            const result = await uploadStory(formData);
            console.log('Client: Server action result', result);

            if (!result.success) {
                throw new Error(result.error || 'Upload failed');
            }

            // Update UI state after successful upload
            alert("Story posted successfully! 📸");

            // Refresh current user profile
            const userData = await profileService.getCurrentUserProfile();
            if (userData) setCurrentUser(userData);

            // Refresh stories to show the new one immediately
            await refreshStories();

        } catch (error) {
            console.error("Story upload failed:", error);
            const errorMessage = error instanceof Error ? error.message : "Failed to post story. Please try again.";
            alert(errorMessage);
        } finally {
            setIsUploading(false);
        }
    };

    // Extract refresh logic to avoid duplication
    const refreshStories = async () => {
        try {
            const supabase = createClient();
            const nowIso = new Date().toISOString();
            const { data: refreshedStories, error: refreshError } = await supabase
                .from('stories')
                .select('id, user_id, media_url, created_at, expires_at, profiles (user_id, first_name, birth_date, bio, gender, location, created_at, interested_in, min_age, max_age, max_distance_km, profile_media(is_primary, display_order, media(url)))')
                .gt('expires_at', nowIso)
                .order('created_at', { ascending: false })
                .limit(20);

            if (!refreshError && refreshedStories) {
                const seenUsers = new Set<string>();
                const mappedStories = refreshedStories
                    .filter((story: any) => {
                        if (seenUsers.has(story.user_id)) return false;
                        seenUsers.add(story.user_id);
                        return true;
                    })
                    .map((story: any) => {
                        const profile = story.profiles || { user_id: story.user_id, first_name: "User", created_at: story.created_at };
                        const profileMedia = profile.profile_media || [];
                        profileMedia.sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0));

                        const photos = profileMedia
                            .map((pm: any) => pm.media?.url)
                            .filter((url: string | null) => url !== null);

                        const { profile_media, ...profileData } = profile;

                        return {
                            ...(profileData as Profile),
                            photos,
                            storyId: story.id,
                            storyUrl: story.media_url,
                            created_at: story.created_at
                        } as StoryProfile;
                    });

                setStories(mappedStories);
            }
        } catch (error) {
            console.error("Error refreshing stories:", error);
        }
    };

    if (isLoading) {
        return (
            <div className="w-full overflow-x-auto no-scrollbar py-4 border-b border-theme-subtle flex gap-4 px-4 bg-theme-card">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="shrink-0 flex flex-col items-center gap-1">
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
                {/* Add Story Button */}
                <div className="shrink-0 flex flex-col items-center gap-1 group relative">
                    <button
                        type="button"
                        onClick={() => myStory && setSelectedStoryIndex(0)}
                        className="relative w-14 h-14 rounded-full p-0.5 border-2 border-theme-subtle overflow-hidden flex items-center justify-center bg-zinc-100 transform transition-transform group-hover:scale-105 active:scale-95"
                    >
                        <div className={myStory ? "absolute inset-0 rounded-full bg-linear-to-tr from-rose-500 via-orange-400 to-fuchsia-500" : "absolute inset-0 rounded-full bg-theme-subtle"} />
                        <img
                            src={currentUser?.photos?.[0] || getAvatarUrl(currentUser?.first_name)}
                            alt="Your Story"
                            className="relative z-10 w-full h-full rounded-full object-cover"
                        />
                        {myStory && (
                            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-bold bg-white text-rose-500 shadow">
                                Live
                            </span>
                        )}
                        {!myStory && isUploading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full">
                                <Spinner size="sm" className="text-white" />
                            </div>
                        )}
                    </button>
                    <span className="text-[10px] text-theme-muted truncate w-14 text-center">Your Story</span>
                    <label
                        className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg border-2 border-white cursor-pointer"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={handleStoryUpload}
                            disabled={isUploading}
                        />
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                    </label>
                </div>

                {storyFeed.map((profile, index) => (
                    <div
                        key={profile.user_id}
                        onClick={() => setSelectedStoryIndex(index)}
                        className="shrink-0 flex flex-col items-center gap-1 group cursor-pointer"
                    >
                        <div className="relative w-14 h-14 rounded-full p-0.5 border-2 border-rose-500 overflow-hidden transform transition-transform group-hover:scale-105">
                            <img
                                src={profile.photos?.[0] || getAvatarUrl(profile.first_name)}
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
                profiles={storyFeed}
                initialIndex={selectedStoryIndex ?? 0}
            />
        </>
    );
}
