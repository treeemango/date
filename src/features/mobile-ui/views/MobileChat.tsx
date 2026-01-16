"use client";

import { useState, useCallback, useEffect } from "react";
import { MockProfile } from "@/mocks/profiles";
import { MobileGiftRow } from "../components/MobileGiftRow";
import { MobileChatInput } from "../components/MobileChatInput";
import { VideoCallModal, IncomingCallOverlay, videoService, VideoCall } from "@/features/video";
import { Profile } from "@/features/profile/types";
import Link from "next/link";

interface MobileChatProps {
    profile: Profile | MockProfile;
    matchId?: string;  // Optional - for real Supabase integration
    userId?: string;   // Optional - current user ID
}

export function MobileChat({ profile, matchId, userId }: MobileChatProps) {
    const [activeCall, setActiveCall] = useState<VideoCall | null>(null);
    const [incomingCall, setIncomingCall] = useState<VideoCall | null>(null);
    const [isCallInitiator, setIsCallInitiator] = useState(false);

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

    const name = (profile as Profile).first_name || (profile as any).name || "User";
    const avatarImage = profile.photos?.[0] || (profile as any).image || "/assets/default_avatar.png";

    return (
        <div className="fixed inset-0 z-50 bg-theme flex flex-col">
            {/* Header Overlay */}
            <div className="px-4 h-16 bg-theme-header/80 backdrop-blur-md flex items-center justify-between absolute top-0 inset-x-0 z-10 border-b border-theme">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <img
                            src={avatarImage}
                            alt={name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-white"
                        />
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-sky-500 rounded-full border-2 border-white flex items-center justify-center">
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
                    <Link href="/discovery" className="p-2 text-theme-muted hover:text-theme">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </Link>
                </div>
            </div>

            {/* Chat Content with Themed Background */}
            <div className="flex-1 relative bg-theme-secondary overflow-hidden">
                <div className="absolute inset-0 opacity-20 pointer-events-none">
                    {/* Placeholder for Balloon Pattern */}
                    <div className="w-full h-full bg-[url('https://vsnpxjndidovwpslshmr.supabase.co/storage/v1/object/public/assets/balloons-bg.jpg')] bg-cover bg-center" />
                </div>

                {/* Scrollable Messages Area */}
                <div className="h-full flex flex-col justify-end p-4">
                    {/* Add messages here if needed */}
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
                <MobileChatInput />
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

