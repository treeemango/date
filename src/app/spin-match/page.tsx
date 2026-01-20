"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SpinWheel, SpinMatchResult, spinMatchService, SpinCandidate, SpinState } from "@/features/spin-match";
import { VideoCallModal, videoService, VideoCall } from "@/features/video";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { createClient } from "@/lib/supabase/client";
import { chatService } from "@/features/chat/service";

export default function SpinMatchPage() {
    const [candidates, setCandidates] = useState<SpinCandidate[]>([]);
    const [spinState, setSpinState] = useState<SpinState>('idle');
    const [matchedUser, setMatchedUser] = useState<SpinCandidate | null>(null);
    const [matchId, setMatchId] = useState<string | null>(null);
    const [activeCall, setActiveCall] = useState<VideoCall | null>(null);
    const [isStartingCall, setIsStartingCall] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const router = useRouter();

    const userId = currentUser?.id;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();
                setCurrentUser(user);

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
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleSpin = () => {
        setSpinState('spinning');
    };

    const handleSpinComplete = async (winner: SpinCandidate) => {
        if (!userId) {
            alert("Please sign in to start matching!");
            setSpinState('idle');
            return;
        }

        setMatchedUser(winner);

        // Create match and immediately start video call
        try {
            const newMatchId = await chatService.getOrCreateMatch(userId, winner.user_id);
            setMatchId(newMatchId);

            // Immediately transition to video call
            setSpinState('video-calling');

            const call = await videoService.initiateCall(newMatchId, userId, winner.user_id);
            setActiveCall(call);
        } catch (error) {
            console.error('Failed to create match or call:', error);
            setSpinState('idle');
        }
    };

    const handleVideoChat = async () => {
        if (!matchedUser || !matchId || !userId) return;

        setIsStartingCall(true);
        try {
            const call = await videoService.initiateCall(matchId, userId, matchedUser.user_id);
            setActiveCall(call);
            setSpinState('video-calling');
        } catch (error) {
            console.error('Failed to start video call:', error);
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
        <div className="min-h-screen bg-theme flex flex-col">
            {/* Header */}
            <header className="p-6 text-center relative">
                <button
                    onClick={() => router.back()}
                    className="absolute left-6 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-theme-secondary text-theme-muted transition-colors border border-theme-subtle"
                    aria-label="Go back"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </button>
                <h1 className="text-3xl font-bold text-theme mb-2">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-500">
                        Spin Match
                    </span>
                </h1>
                <p className="text-theme-muted">Spin the wheel and find your instant match!</p>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center p-4">
                <SpinWheel
                    candidates={candidates}
                    isSpinning={spinState === 'spinning'}
                    onSpin={handleSpin}
                    onSpinComplete={handleSpinComplete}
                />
            </main>

            {/* Video Call - Starts Immediately After Match */}
            {spinState === 'video-calling' && matchedUser && activeCall && userId && (
                <VideoCallModal
                    call={activeCall}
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

            {/* Bottom gradient fade */}
            <div className="h-24 bg-gradient-to-t from-[var(--background)] to-transparent" />
        </div>
    );
}
