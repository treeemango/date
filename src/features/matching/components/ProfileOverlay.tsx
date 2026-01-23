"use client";

import Link from "next/link";
import { Profile } from "@/features/profile/types";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getAvatarUrl } from "@/lib/utils";

interface ProfileOverlayProps {
    isOpen: boolean;
    onClose: () => void;
    profile: Profile | null;
}

export function ProfileOverlay({ isOpen, onClose, profile }: ProfileOverlayProps) {
    const router = useRouter();
    const [isSigningOut, setIsSigningOut] = useState(false);

    if (!isOpen) return null;

    const handleSignOut = async () => {
        setIsSigningOut(true);
        try {
            const supabase = createClient();
            await supabase.auth.signOut();
            onClose();
            router.push("/sign-in");
            router.refresh();
        } catch (error) {
            console.error("Error signing out:", error);
        } finally {
            setIsSigningOut(false);
        }
    };

    const displayName = profile?.first_name || "User";
    const avatarUrl = profile?.photos?.[0] || getAvatarUrl(displayName);
    const displayId = profile?.user_id?.split("-")[0] || "112739949531";

    return (
        <>
            {/* Backdrop for closing */}
            <div className="fixed inset-0 z-[60]" onClick={onClose} />

            <div
                className="absolute top-16 right-4 w-72 bg-white rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] z-[70] p-6 animate-in fade-in zoom-in-95 duration-200 origin-top-right border border-gray-100"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex flex-col items-center gap-4 text-center">
                    <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-white shadow-md">
                        <img
                            src={avatarUrl}
                            alt={displayName}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">{displayName}</h3>
                        <p className="text-[10px] text-gray-400 font-medium tracking-wider">ID: {displayId}</p>
                    </div>

                    <div className="w-full space-y-4 mt-4">
                        <Link
                            href="/profile/me"
                            onClick={onClose}
                            className="block text-sm font-semibold text-gray-700 hover:text-rose-500 transition-colors"
                        >
                            My Profile
                        </Link>
                        <button
                            className="block w-full text-sm font-semibold text-gray-700 hover:text-rose-500 transition-colors"
                        >
                            Let's mingle
                        </button>
                        <Link
                            href="/network"
                            onClick={onClose}
                            className="flex items-center justify-center gap-2 text-sm font-semibold text-gray-700 hover:text-rose-500 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                            </svg>
                            Our Dating Network
                        </Link>
                    </div>

                    <div className="w-full h-[1px] bg-gray-50 my-2" />

                    <div className="w-full space-y-3">
                        <button className="block w-full text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors">
                            Presents
                        </button>
                        <button className="block w-full text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors">
                            Settings
                        </button>
                        <button className="block w-full text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors">
                            Help Center
                        </button>
                        <button className="block w-full text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors">
                            Promotional Code
                        </button>
                    </div>

                    <div className="w-full mt-4 pt-4 border-t border-gray-50">
                        <button className="block w-full text-xs font-bold text-gray-300 uppercase tracking-widest hover:text-gray-500 transition-colors underline decoration-dotted underline-offset-4">
                            Terms & Privacy
                        </button>
                        <button
                            onClick={handleSignOut}
                            disabled={isSigningOut}
                            className="block w-full mt-4 text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-rose-500 transition-colors disabled:opacity-50"
                        >
                            {isSigningOut ? "Signing out..." : "Sign out"}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
