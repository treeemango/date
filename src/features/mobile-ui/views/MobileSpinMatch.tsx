"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SpinWheel, SpinMatchResult, spinMatchService, SpinCandidate, SpinState } from "@/features/spin-match";
import { VideoCallModal, videoService, VideoCall } from "@/features/video";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import Link from "next/link";

interface MobileSpinMatchProps {
    userId?: string;
}

export function MobileSpinMatch({ userId = "demo-user" }: MobileSpinMatchProps) {
    const [candidates, setCandidates] = useState<SpinCandidate[]>([]);
    const [spinState, setSpinState] = useState<SpinState>('idle');
    const [matchedUser, setMatchedUser] = useState<SpinCandidate | null>(null);
    const [matchId, setMatchId] = useState<string | null>(null);
    const [activeCall, setActiveCall] = useState<VideoCall | null>(null);
    const [isStartingCall, setIsStartingCall] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const fetchCandidates = async () => {
            try {
                const profiles = await profileService.getDiscoveryProfiles(8);
                const spinCandidates: SpinCandidate[] = profiles.map((p: Profile) => ({
                    user_id: p.user_id,
                    first_name: p.first_name || "User",
                    bio: p.bio || "",
                    photos: p.photos || [],
                    birth_date: p.birth_date || "1995-01-01",
                    gender: p.gender || "female",
                    created_at: p.created_at || new Date().toISOString(),
                    interested_in: ["male", "female"],
                    min_age: 18,
                    max_age: 50,
                    max_distance_km: 50,
                }));
                setCandidates(spinCandidates);
            } catch (error) {
                console.error("Error fetching spin candidates:", error);
            }
        };
        fetchCandidates();
    }, []);

    const handleSpin = () => {
        setSpinState('spinning');
    };

    const handleSpinComplete = async (winner: SpinCandidate) => {
        setMatchedUser(winner);
        const newMatchId = `mock-match-${Date.now()}`;
        setMatchId(newMatchId);

        // Immediately start video call
        setSpinState('video-calling');
    };

    const handleVideoChat = async () => {
        if (!matchedUser || !matchId) return;
        setIsStartingCall(true);
        try {
            alert(`Video call would start with ${matchedUser.first_name}! This requires authentication.`);
        } finally {
            setIsStartingCall(false);
        }
    };

    const handleChatLater = () => {
        setMatchedUser(null);
        setMatchId(null);
        setSpinState('idle');
    };

    const handleCallEnded = () => {
        setActiveCall(null);
        setSpinState('idle');
        setMatchedUser(null);
    };

    return (
        <div className="fixed inset-0 z-40 bg-gradient-to-b from-zinc-900 via-zinc-800 to-zinc-900 flex flex-col overflow-hidden">
            {/* Header */}
            <header className="pt-safe-area-inset-top p-4 flex items-center justify-between">
                <button onClick={() => router.back()} className="p-2 -ml-2 text-white hover:opacity-70 transition-opacity">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </button>
                <div className="text-center">
                    <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-500">
                        Spin Match
                    </h1>
                </div>
                <div className="w-10" /> {/* Spacer for centering */}
            </header>

            {/* Subtitle */}
            <p className="text-center text-zinc-400 text-sm px-4 mb-4">
                ✨ Spin to find your perfect match instantly!
            </p>

            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center p-4 pb-24">
                <SpinWheel
                    candidates={candidates}
                    isSpinning={spinState === 'spinning'}
                    onSpin={handleSpin}
                    onSpinComplete={handleSpinComplete}
                />
            </main>

            {/* Video Call - Starts Immediately After Match */}
            {spinState === 'video-calling' && matchedUser && (
                <VideoCallModal
                    call={{
                        id: matchId || 'demo-call',
                        match_id: matchId || 'demo-match',
                        caller_id: userId,
                        callee_id: matchedUser.user_id,
                        status: 'active',
                        started_at: new Date().toISOString(),
                        ended_at: null,
                        created_at: new Date().toISOString(),
                    }}
                    localUserId={userId}
                    remoteUser={{
                        user_id: matchedUser.user_id,
                        first_name: matchedUser.first_name,
                        photos: matchedUser.photos,
                    }}
                    isCaller={true}
                    onCallEnded={handleCallEnded}
                />
            )}
        </div>
    );
}
