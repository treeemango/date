"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTheme } from "@/contexts/ThemeContext";
import { createClient } from "@/lib/supabase/client";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { getAvatarUrl } from "@/lib/utils";
import { MoodSelector } from "@/features/profile/components/MoodSelector";

interface MobileHeaderProps {
    onOpenMenu?: () => void;
    onOpenSearch?: () => void;
    onOpenProfile?: () => void;
}

export function MobileHeader({
    onOpenMenu,
    onOpenSearch,
    onOpenProfile,
}: MobileHeaderProps) {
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

    const avatarImage = profile?.photos?.[0] || getAvatarUrl(profile?.first_name);

    return (
        <header className="sticky top-0 z-50 w-full bg-[#cc0000] h-16 px-4 flex items-center justify-between shadow-md">
            {/* Left: Hamburger Menu */}
            <button
                onClick={onOpenMenu}
                className="p-2 text-white active:scale-95 transition-transform"
            >
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>

            {/* Center: Logo / Title */}
            <Link href="/" className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <span className="text-[#cc0000] font-black text-xl">D</span>
                </div>
                <span className="text-white font-black text-xl tracking-tighter uppercase italic">Dating<span className="text-white/70">.com</span></span>
            </Link>

            {/* Right: Sign Up / Profile */}
            <div className="flex items-center">
                {profile ? (
                    <div className="flex items-center gap-2">
                        <MoodSelector variant="mobile" />
                        <button
                            onClick={onOpenProfile}
                            className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/30 active:scale-95 transition-transform"
                        >
                            <img src={avatarImage} alt="Profile" className="w-full h-full object-cover" />
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={async () => {
                            const supabase = createClient();
                            await supabase.auth.signInWithOAuth({
                                provider: 'google',
                                options: { redirectTo: `${window.location.origin}/auth/callback` },
                            });
                        }}
                        className="bg-amber-400 hover:bg-amber-500 text-black text-[11px] font-black px-4 py-2 rounded-lg shadow-sm active:scale-95 transition-all uppercase tracking-tight"
                    >
                        Join Now
                    </button>
                )}
            </div>
        </header>
    );
}
