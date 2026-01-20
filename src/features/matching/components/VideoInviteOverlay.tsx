"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Profile } from "@/features/profile/types";
import { profileService } from "@/features/profile/service";
import { getAvatarUrl } from "@/lib/utils";

interface VideoInviteOverlayProps {
    profile: Profile | null;
    isVisible: boolean;
    onDismiss: () => void;
}

export function VideoInviteOverlay({ profile, isVisible, onDismiss }: VideoInviteOverlayProps) {
    if (!isVisible || !profile) return null;

    const name = profile.first_name || "User";
    const age = profile.birth_date ? profileService.calculateAge(profile.birth_date) : 25;
    // Use getAvatarUrl as fallback since placeholder-avatar.png might be missing
    const defaultImage = getAvatarUrl(name);
    const image = profile.photos?.[0] || defaultImage;

    const [imgSrc, setImgSrc] = useState(image);

    useEffect(() => {
        setImgSrc(image);
    }, [image]);

    return (
        <div className="fixed bottom-20 right-4 lg:bottom-8 lg:right-80 z-40 w-72 md:w-80 animate-in slide-in-from-right-8 duration-500">
            <div className="relative bg-white rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-white/20">
                {/* Video Preview */}
                <div className="relative aspect-video bg-gray-900 group">
                    <img
                        src={imgSrc}
                        alt="Video Preview"
                        className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                        onError={() => setImgSrc(defaultImage)}
                    />

                    {/* Pulsing LIVE indicator */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                        <div className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                        </div>
                        <span className="text-[10px] text-white font-bold uppercase tracking-widest drop-shadow-md">Live</span>
                    </div>

                    {/* Close Button */}
                    <button
                        onClick={onDismiss}
                        className="absolute top-2 right-2 p-1.5 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Footer Info */}
                <div className="bg-[#0e7490] p-3 text-white">
                    <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-white/20 flex-shrink-0">
                            <img
                                src={imgSrc}
                                alt={name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = defaultImage;
                                }}
                            />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm truncate">{name}, {age}</p>
                            <p className="text-[10px] text-white/80 truncate">is inviting you to Video Chat...</p>
                        </div>
                        <Link
                            href={`/profile/chat?id=${profile.user_id}`}
                            onClick={onDismiss}
                            className="bg-[#155e75] p-2 rounded-lg cursor-pointer hover:bg-[#164e63] transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                                <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" />
                            </svg>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
