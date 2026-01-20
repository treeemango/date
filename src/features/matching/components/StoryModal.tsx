"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StoryProfile } from "@/features/matching/types";
import { MockProfile } from "@/mocks/profiles";
import { getAvatarUrl } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

interface StoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    profiles: (StoryProfile | MockProfile)[];
    initialIndex: number;
}

export function StoryModal({ isOpen, onClose, profiles, initialIndex }: StoryModalProps) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [progress, setProgress] = useState(0);
    const [replyMessage, setReplyMessage] = useState("");
    const [isPaused, setIsPaused] = useState(false);
    const [isSending, setIsSending] = useState(false);

    const handleNext = () => {
        if (currentIndex < profiles.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setProgress(0);
        } else {
            onClose();
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            setProgress(0);
        }
    };

    const handleSendReply = async () => {
        if (!replyMessage.trim()) return;

        if (isSending) return;
        setIsSending(true);

        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not authenticated");

            const profile = profiles[currentIndex];
            if (!profile) throw new Error("Story unavailable for replies");

            let storyId = 'storyId' in profile ? profile.storyId : undefined;
            const toUserId = 'user_id' in profile ? profile.user_id : undefined;

            if (!toUserId) throw new Error("Story unavailable for replies");

            if (!storyId) {
                const { data: latestStory } = await supabase
                    .from('stories')
                    .select('id')
                    .eq('user_id', toUserId)
                    .gt('expires_at', new Date().toISOString())
                    .order('created_at', { ascending: false })
                    .limit(1)
                    .maybeSingle();

                storyId = latestStory?.id;
            }

            if (!storyId) throw new Error("Story unavailable for replies");

            const { error } = await supabase
                .from('story_replies')
                .insert({
                    story_id: storyId,
                    from_user_id: user.id,
                    to_user_id: toUserId,
                    message: replyMessage.trim()
                });

            if (error) throw error;

            setReplyMessage("");
        } catch (error) {
            console.error("Failed to send story reply:", error);
            alert("Failed to send reply.");
        } finally {
            setIsSending(false);
        }
    };

    useEffect(() => {
        setCurrentIndex(initialIndex);
    }, [initialIndex]);

    useEffect(() => {
        if (!isOpen || isPaused) return;

        setProgress(0);
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    return 100;
                }
                return prev + 1;
            });
        }, 50);

        return () => clearInterval(interval);
    }, [isOpen, currentIndex, isPaused]);

    useEffect(() => {
        if (progress >= 100) {
            handleNext();
        }
    }, [progress, handleNext]);

    if (!isOpen) return null;

    const profile = profiles[currentIndex];
    const name = 'first_name' in profile ? profile.first_name : profile.name;
    const storyUrl = 'storyUrl' in profile ? profile.storyUrl : null;
    const image = storyUrl || ('photos' in profile ? (profile.photos?.[0] || getAvatarUrl(name)) : profile.image);
    const userId = 'user_id' in profile ? profile.user_id : profile.id;

    return (
        <div className="fixed inset-0 z-100 bg-black flex items-center justify-center">
            {/* Backdrop for closing */}
            <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

            <div className="relative w-full max-w-md h-full sm:h-[90vh] sm:rounded-2xl overflow-hidden shadow-2xl bg-zinc-900 flex flex-col">
                {/* Progress Bars */}
                <div className="absolute top-4 inset-x-4 flex gap-1 z-20">
                    {profiles.map((_, idx) => (
                        <div key={idx} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-white transition-all duration-100 ease-linear"
                                style={{
                                    width: idx === currentIndex ? `${progress}%` : idx < currentIndex ? '100%' : '0%'
                                }}
                            />
                        </div>
                    ))}
                </div>

                {/* User Info Bar */}
                <div className="absolute top-8 inset-x-4 flex items-center justify-between z-20">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full border border-white/40 overflow-hidden">
                            <img
                                src={image}
                                alt={name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <span className="text-white text-sm font-bold shadow-sm">
                            {name}
                        </span>
                    </div>
                    <button onClick={onClose} className="text-white hover:opacity-70 transition-opacity">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Primary Content (Image) */}
                <div className="flex-1 relative">
                    <img
                        src={image}
                        alt="Story content"
                        className="w-full h-full object-cover"
                    />

                    {/* Navigation Areas */}
                    <div className="absolute inset-0 flex">
                        <div className="w-1/3 h-full cursor-pointer" onClick={(e) => { e.stopPropagation(); handlePrev(); }} />
                        <div className="w-1/3 h-full" />
                        <div className="w-1/3 h-full cursor-pointer" onClick={(e) => { e.stopPropagation(); handleNext(); }} />
                    </div>

                    {/* Desktop Arrows */}
                    <button
                        onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white hidden sm:flex items-center justify-center transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); handleNext(); }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white hidden sm:flex items-center justify-center transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>

                {/* Quick Reply Input Bar */}
                <div className="absolute bottom-0 inset-x-0 p-4 bg-linear-to-t from-black/80 to-transparent z-20">
                    <div className="flex items-center gap-3">
                        <input
                            type="text"
                            value={replyMessage}
                            onChange={(e) => setReplyMessage(e.target.value)}
                            onFocus={() => setIsPaused(true)}
                            onBlur={() => setIsPaused(false)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
                            placeholder={`Reply to ${name}...`}
                            className="flex-1 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2.5 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-white/40"
                        />
                        <button
                            onClick={handleSendReply}
                            className="w-10 h-10 rounded-full bg-[#00b59b] hover:bg-[#00a38b] text-white flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={isSending || !replyMessage.trim()}
                        >
                            {isSending ? (
                                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" opacity="0.3" />
                                    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" />
                                </svg>
                            ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            )}
                        </button>
                        <Link
                            href={`/profile/chat?id=${userId}`}
                            className="w-10 h-10 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center transition-colors"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /></svg>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
