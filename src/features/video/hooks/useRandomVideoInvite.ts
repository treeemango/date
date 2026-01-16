"use client";

import { useState, useEffect, useCallback } from "react";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";

interface VideoInviteState {
    profile: Profile | null;
    isVisible: boolean;
    show: () => void;
    dismiss: () => void;
}

/**
 * Hook that periodically fetches a random profile and simulates
 * a video chat invitation popup.
 */
export function useRandomVideoInvite(intervalMs: number = 45000): VideoInviteState {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [profiles, setProfiles] = useState<Profile[]>([]);

    // Fetch pool of profiles on mount
    useEffect(() => {
        const fetchProfiles = async () => {
            try {
                const data = await profileService.getDiscoveryProfiles(20);
                setProfiles(data);
            } catch (error) {
                console.error("Error fetching profiles for video invite:", error);
            }
        };
        fetchProfiles();
    }, []);

    // Show a random invite periodically
    useEffect(() => {
        if (profiles.length === 0) return;

        // Show initial invite after a short delay
        const initialTimeout = setTimeout(() => {
            const randomProfile = profiles[Math.floor(Math.random() * profiles.length)];
            setProfile(randomProfile);
            setIsVisible(true);
        }, 5000);

        // Then show periodically
        const interval = setInterval(() => {
            const randomProfile = profiles[Math.floor(Math.random() * profiles.length)];
            setProfile(randomProfile);
            setIsVisible(true);
        }, intervalMs);

        return () => {
            clearTimeout(initialTimeout);
            clearInterval(interval);
        };
    }, [profiles, intervalMs]);

    const show = useCallback(() => setIsVisible(true), []);
    const dismiss = useCallback(() => setIsVisible(false), []);

    return { profile, isVisible, show, dismiss };
}
