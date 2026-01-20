"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTheme } from "@/contexts/ThemeContext";
import { createClient } from "@/lib/supabase/client";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { getAvatarUrl } from "@/lib/utils";

interface MobileHeaderProps {
    onOpenSearch?: () => void;
    onOpenCredits?: () => void;
    onOpenChatRequests?: () => void;
    onOpenInbox?: () => void;
    onOpenProfile?: () => void;
    creditsCount?: number;
    chatRequestsCount?: number;
    hasNewInboxMessage?: boolean;
}

export function MobileHeader({
    onOpenSearch,
    onOpenCredits,
    onOpenChatRequests,
    onOpenInbox,
    onOpenProfile,
    creditsCount,
    chatRequestsCount,
    hasNewInboxMessage
}: MobileHeaderProps) {
    const { theme, toggleTheme } = useTheme();
    const [profile, setProfile] = useState<Profile | null>(null);
    const supabase = createClient();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    const data = await profileService.getProfile(user.id);
                    setProfile(data);
                }
            } catch (error) {
                console.error("Error fetching header profile:", error);
            }
        };
        fetchProfile();
    }, [supabase.auth]);

    const avatarImage = profile?.photos?.[0] || getAvatarUrl(profile?.first_name);

    return (
        <header className="sticky top-0 z-50 w-full bg-theme-header border-b border-theme h-16 px-4 flex items-center justify-between shadow-sm">
            {/* Search Icon */}
            <button
                onClick={onOpenSearch}
                className="p-2 text-theme-muted hover:text-theme transition-colors"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </button>

            {/* Middle Group */}
            <div className="flex items-center gap-4">
                {/* Credits / Gifts */}
                <button
                    onClick={onOpenCredits}
                    className="relative p-2 text-theme-muted hover:text-theme transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    {(creditsCount !== undefined && creditsCount > 0) && (
                        <span className="absolute top-0 right-0 accent-bg text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-theme-header">
                            {creditsCount > 9 ? "9+" : creditsCount}
                        </span>
                    )}
                </button>

                {/* Chat Requests */}
                <button
                    onClick={onOpenChatRequests}
                    className="relative p-2 text-theme-muted hover:text-theme transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    {(chatRequestsCount !== undefined && chatRequestsCount > 0) && (
                        <span className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-theme-header">
                            {chatRequestsCount > 9 ? "9+" : chatRequestsCount}
                        </span>
                    )}
                </button>

                {/* Inbox */}
                <button
                    onClick={onOpenInbox}
                    className="relative p-2 text-theme-muted hover:text-theme transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    {hasNewInboxMessage && (
                        <div className="absolute top-2 right-2 w-2 h-2 accent-bg rounded-full border border-theme-header" />
                    )}
                </button>

                {/* Spin Match - Juicy Button */}
                <Link
                    href="/spin-match"
                    className="group relative flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-rose-500 via-pink-500 to-rose-600 shadow-lg shadow-rose-500/50 hover:shadow-rose-500/70 hover:scale-110 transition-all duration-300"
                >
                    {/* Pulse ring */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-rose-500 to-pink-500 animate-ping opacity-30" />
                    <svg className="w-5 h-5 text-white relative z-10 group-hover:animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                </Link>

                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="p-2 text-theme-muted hover:text-theme transition-colors"
                    title={theme === 'dark-red' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                    {theme === 'dark-red' ? (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                    ) : (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                        </svg>
                    )}
                </button>
            </div>

            {/* Profile Avatar */}
            <button
                onClick={onOpenProfile}
                className="w-10 h-10 rounded-full overflow-hidden border-2 border-theme active:scale-95 transition-transform"
            >
                <img src={avatarImage} alt="Profile" className="w-full h-full object-cover" />
            </button>
        </header>
    );
}
