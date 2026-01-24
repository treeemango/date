"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { MockProfile } from "@/mocks/profiles";
import { MobileGiftRow } from "../components/MobileGiftRow";
import { MobileChatInput } from "../components/MobileChatInput";
import { videoService, VideoCall } from "@/features/video";
import { Profile } from "@/features/profile/types";
import Link from "next/link";
import { getAvatarUrl, cn } from "@/lib/utils";
import { chatService } from "@/features/chat/service";
import { Message } from "@/features/chat/types";

// Dynamic imports for heavy video components
const VideoCallModal = dynamic(() => import("@/features/video").then(m => ({ default: m.VideoCallModal })));
const IncomingCallOverlay = dynamic(() => import("@/features/video").then(m => ({ default: m.IncomingCallOverlay })));

interface MobileChatProps {
    profile: Profile | MockProfile;
    matchId?: string;  // Optional - for real Supabase integration
    userId?: string;   // Optional - current user ID
}

export function MobileChat({ profile, matchId, userId }: MobileChatProps) {
    const [activeCall, setActiveCall] = useState<VideoCall | null>(null);
    const [incomingCall, setIncomingCall] = useState<VideoCall | null>(null);
    const [isCallInitiator, setIsCallInitiator] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewportHeight, setViewportHeight] = useState('100dvh');
    const scrollRef = useRef<HTMLDivElement>(null);

    // Dynamic viewport handling for keyboard
    useEffect(() => {
        if (typeof window === 'undefined' || !window.visualViewport) return;

        const handleResize = () => {
            if (window.visualViewport) {
                setViewportHeight(`${window.visualViewport.height}px`);
            }
        };

        window.visualViewport.addEventListener('resize', handleResize);
        handleResize();
        return () => window.visualViewport?.removeEventListener('resize', handleResize);
    }, []);

    // Load messages and subscribe to updates
    useEffect(() => {
        if (!matchId) {
            setLoading(false);
            return;
        }

        const loadHistory = async () => {
            try {
                const history = await chatService.getMessages(matchId);
                setMessages(history);
            } catch (error) {
                console.error("Load history failed:", error);
            } finally {
                setLoading(false);
            }
        };

        loadHistory();

        const channel = chatService.subscribeToMessages(matchId, (msg) => {
            setMessages((prev) => {
                // 1. If we already have this real message (by ID), skip
                if (prev.find(p => p.id === msg.id)) return prev;

                // 2. If message is from current user, look for a matching optimistic message to replace
                if (msg.sender_id === userId) {
                    const tempIndex = prev.findIndex(p =>
                        p.id.startsWith('temp-') &&
                        p.content === msg.content
                    );

                    if (tempIndex !== -1) {
                        const next = [...prev];
                        next[tempIndex] = msg; // Replace temp with real
                        return next;
                    }
                }

                // 3. Otherwise add as new
                return [...prev, msg];
            });
        });

        return () => {
            channel.unsubscribe();
        };
    }, [matchId]);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    // Subscribe to incoming calls if we have a userId
    useEffect(() => {
        if (!userId || !matchId) return;

        const channel = videoService.subscribeToIncomingCalls(userId, (call) => {
            if (call.match_id === matchId && call.status === 'ringing') {
                setIncomingCall(call);
            }
        });

        return () => {
            channel.unsubscribe();
        };
    }, [userId, matchId]);

    const handleStartVideoCall = async () => {
        if (!matchId || !userId) {
            // Demo mode - show alert
            alert('Video chat requires being logged in and having a match. Demo mode is coming soon!');
            return;
        }

        try {
            const call = await videoService.initiateCall(matchId, userId, (profile as any).user_id || (profile as any).id);
            setActiveCall(call);
            setIsCallInitiator(true);
        } catch (error) {
            console.error('Failed to start video call:', error);
            alert('Could not start video call. Please try again.');
        }
    };

    const handleAcceptCall = useCallback(async () => {
        if (!incomingCall) return;
        try {
            const call = await videoService.answerCall(incomingCall.id);
            setActiveCall(call);
            setIncomingCall(null);
            setIsCallInitiator(false);
        } catch (error) {
            console.error('Failed to accept call:', error);
        }
    }, [incomingCall]);

    const handleDeclineCall = useCallback(async () => {
        if (!incomingCall) return;
        try {
            await videoService.declineCall(incomingCall.id);
            setIncomingCall(null);
        } catch (error) {
            console.error('Failed to decline call:', error);
        }
    }, [incomingCall]);

    const handleCallEnded = () => {
        setActiveCall(null);
        setIsCallInitiator(false);
    };

    const handleSendMessage = async (content: string, mediaUrl?: string, mediaType?: 'image' | 'video' | 'audio') => {
        if (!matchId || !userId) return;

        // Optimistic Update for text
        const tempId = `temp-${Date.now()}`;
        if (content && !mediaUrl) {
            const optimisticMsg: Message = {
                id: tempId,
                match_id: matchId,
                sender_id: userId,
                content: content,
                created_at: new Date().toISOString(),
                is_read: false
            };
            setMessages(prev => [...prev, optimisticMsg]);
        }

        try {
            await chatService.sendMessage(matchId, userId, content, mediaUrl, mediaType);
        } catch (error) {
            console.error("Send failed:", error);
            if (content && !mediaUrl) {
                setMessages(prev => prev.filter(m => m.id !== tempId));
            }
            alert("Failed to send message.");
        }
    };

    const name = (profile as Profile).first_name || (profile as any).name || "User";
    const avatarImage = profile.photos?.[0] || (profile as any).image || getAvatarUrl(name);
    const profileId = (profile as Profile).user_id || (profile as any).id;

    return (
        <div
            className="fixed inset-0 z-50 bg-theme flex flex-col overflow-hidden"
            style={{ height: viewportHeight }}
        >
            {/* Header Overlay */}
            <div className="px-4 h-16 bg-theme-header/80 backdrop-blur-md flex items-center justify-between absolute top-0 inset-x-0 z-10 border-b border-theme">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <img
                            src={avatarImage}
                            alt={name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-theme"
                        />
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-theme flex items-center justify-center">
                            <svg className="w-1.5 h-1.5 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zM10 5a1 1 0 00-1 1v4a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-1">
                            <h2 className="text-sm font-bold text-theme">{name}</h2>
                            <span className="text-orange-500">🔥</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={handleStartVideoCall}
                        className="bg-[#00b59b] hover:bg-[#00a38b] text-white text-[10px] font-bold px-4 py-2 rounded-lg flex items-center gap-2 transition-all uppercase tracking-wide shadow-sm"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h4l2 2h4a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" /></svg>
                        START VIDEO CHAT
                    </button>
                    <Link href={`/profile/chat?id=${profileId}`} className="p-2 text-theme-muted hover:text-theme">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </Link>
                </div>
            </div>

            {/* Chat Content with Themed Background */}
            <div className="flex-1 relative bg-theme-secondary overflow-hidden">
                <div className="absolute inset-0 opacity-20 pointer-events-none">
                    {/* Hero Background */}
                    <div
                        className="w-full h-full bg-cover bg-center"
                        style={{ backgroundImage: "url('/images/hero_3.jpg')" }}
                    />
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 pointer-events-none" />

                {/* Scrollable Messages Area */}
                <div
                    ref={scrollRef}
                    className="h-full flex flex-col overflow-y-auto p-4 space-y-4 no-scrollbar pb-20"
                >
                    {loading ? (
                        <div className="flex-1 flex items-center justify-center">
                            <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={cn(
                                    "max-w-[85%] p-4 rounded-3xl text-sm shadow-sm transition-all",
                                    msg.sender_id === userId
                                        ? "bg-accent text-white ml-auto rounded-tr-none shadow-lg shadow-accent/20"
                                        : "bg-theme-card/95 text-theme mr-auto rounded-tl-none border border-theme-subtle shadow-md"
                                )}
                            >
                                {msg.media_url && msg.media_type === 'image' && (
                                    <img src={msg.media_url} alt="" className="max-w-full rounded-xl mb-1.5" />
                                )}
                                {msg.media_url && msg.media_type === 'video' && (
                                    <video src={msg.media_url} controls className="max-w-full rounded-xl mb-1.5" />
                                )}
                                {msg.media_url && msg.media_type === 'audio' && (
                                    <audio src={msg.media_url} controls className="w-full mb-1.5" />
                                )}
                                {msg.content && <p className="leading-relaxed">{msg.content}</p>}
                                <p className={cn(
                                    "text-[9px] mt-1 opacity-70 flex items-center justify-end gap-1 font-medium",
                                    msg.sender_id === userId ? "text-white" : "text-theme-muted"
                                )}>
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    {msg.sender_id === userId && (
                                        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                    )}
                                </p>
                            </div>
                        ))
                    )}
                </div>

                {/* Vertical Toolbar Icons (Side) */}
                <div className="absolute right-4 top-24 flex flex-col gap-4 text-theme-muted">
                    <button className="w-8 h-8 rounded-full bg-theme-card/60 backdrop-blur-sm flex items-center justify-center hover:text-theme transition-colors border border-theme">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
                    <button className="w-8 h-8 rounded-full bg-theme-card/60 backdrop-blur-sm flex items-center justify-center hover:text-theme transition-colors border border-theme">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" /></svg>
                    </button>
                    <div className="mt-4">
                        <button className="w-8 h-8 rounded-lg bg-gray-800/80 text-orange-400 flex items-center justify-center">
                            ✨
                        </button>
                    </div>
                </div>
            </div>

            {/* Bottom Section */}
            <div className="z-20">
                <MobileGiftRow />
                <MobileChatInput
                    matchId={matchId || undefined}
                    userId={userId}
                    onSendMessage={handleSendMessage}
                />
            </div>

            {/* Video Call Modals */}
            {incomingCall && userId && (
                <IncomingCallOverlay
                    call={incomingCall}
                    caller={{
                        user_id: incomingCall.caller_id,
                        first_name: name,
                        photos: profile.photos || [(profile as any).image],
                    }}
                    onAccept={handleAcceptCall}
                    onDecline={handleDeclineCall}
                />
            )}

            {activeCall && userId && (
                <VideoCallModal
                    call={activeCall}
                    localUserId={userId}
                    remoteUser={{
                        user_id: (profile as any).user_id || (profile as any).id,
                        first_name: name,
                        photos: profile.photos || [(profile as any).image],
                    }}
                    isCaller={isCallInitiator}
                    onCallEnded={handleCallEnded}
                />
            )}
        </div>
    );
}

