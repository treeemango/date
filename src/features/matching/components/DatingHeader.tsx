"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { FlirtyModal } from "./FlirtyModal";
import { SearchModal } from "./SearchModal";
import { ProfileOverlay } from "./ProfileOverlay";
import { useTheme } from "@/contexts/ThemeContext";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { createClient } from "@/lib/supabase/client";
import { getAvatarUrl } from "@/lib/utils";

export function DatingHeader() {
    const [activeModal, setActiveModal] = useState<"flirty" | "search" | "profile" | null>(null);
    const { theme, toggleTheme } = useTheme();
    const [profile, setProfile] = useState<Profile | null>(null);

    useEffect(() => {
        const supabase = createClient();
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
    }, []);

    const displayName = profile?.first_name || "User";
    const avatarUrl = profile?.photos?.[0] || getAvatarUrl(displayName);

    return (
        <header className="sticky top-0 z-40 w-full bg-theme-header border-b border-theme px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-8">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-1">
                    <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-rose-500/30">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                            <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.5 3c1.928 0 3.14 1.11 3.96 2.052l.54.62.54-.62c.82-.942 2.032-2.052 3.96-2.052 2.786 0 5.25 2.322 5.25 5.25 0 3.924-2.438 7.11-4.74 9.308a25.18 25.18 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                        </svg>
                    </div>
                    <span className="font-bold text-xl text-theme hidden sm:inline">dating<span className="text-theme-muted">.com</span></span>
                </Link>

                {/* Nav */}
                <nav className="hidden md:flex items-center gap-2 h-full">
                    <Link
                        href="/"
                        className="px-4 h-full text-sm font-semibold text-theme flex items-center gap-1.5 hover:bg-[var(--background-hover)] transition-colors"
                    >
                        HOME
                    </Link>
                    <button
                        onClick={() => window.dispatchEvent(new CustomEvent('open-advisor'))}
                        className="px-4 h-full text-sm font-semibold text-theme flex items-center gap-1.5 hover:bg-[var(--background-hover)] transition-colors"
                    >
                        AI CHAT
                        <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse" />
                    </button>
                </nav>
            </div>

            <div className="flex items-center gap-4 relative">
                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="p-2 text-theme-muted hover:text-theme transition-colors rounded-lg hover:bg-[var(--background-hover)]"
                    title={theme === 'dark-red' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                    {theme === 'dark-red' ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                        </svg>
                    )}
                </button>

                {profile ? (
                    <div className="flex items-center gap-4">
                        <button
                            onClick={async () => {
                                const supabase = createClient();
                                await supabase.auth.signOut();
                                window.location.reload();
                            }}
                            className="text-sm font-bold text-theme hover:text-rose-500 transition-colors uppercase"
                        >
                            LOG OUT
                        </button>
                        <div
                            onClick={() => setActiveModal(activeModal === "profile" ? null : "profile")}
                            className="w-10 h-10 rounded-full overflow-hidden border-2 border-rose-500/50 cursor-pointer hover:border-rose-500 transition-all hover:scale-105 shadow-lg shadow-rose-500/20"
                        >
                            <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center gap-3">
                        <button
                            onClick={async () => {
                                const supabase = createClient();
                                await supabase.auth.signInWithOAuth({
                                    provider: 'google',
                                    options: { redirectTo: `${window.location.origin}/auth/callback` },
                                });
                            }}
                            className="text-sm font-bold text-theme hover:text-rose-500 transition-colors"
                        >
                            LOG IN
                        </button>
                        <button
                            onClick={async () => {
                                const supabase = createClient();
                                await supabase.auth.signInWithOAuth({
                                    provider: 'google',
                                    options: { redirectTo: `${window.location.origin}/auth/callback` },
                                });
                            }}
                            className="bg-gradient-to-r from-rose-500 to-pink-600 text-white text-xs font-black px-5 py-2.5 rounded-full shadow-lg shadow-rose-500/20 hover:scale-105 transition-transform uppercase tracking-wider"
                        >
                            Join Now
                        </button>
                    </div>
                )}

                <ProfileOverlay
                    isOpen={activeModal === "profile"}
                    onClose={() => setActiveModal(null)}
                    profile={profile}
                />
            </div>

            {/* Modals */}
            <FlirtyModal isOpen={activeModal === "flirty"} onClose={() => setActiveModal(null)} />
            <SearchModal isOpen={activeModal === "search"} onClose={() => setActiveModal(null)} />
        </header>
    );
}
