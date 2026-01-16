"use client";

import { SpinCandidate } from "../types";
import { useState } from "react";

interface SpinMatchResultProps {
    matchedUser: SpinCandidate;
    onVideoChat: () => void;
    onChatLater: () => void;
    isStartingCall: boolean;
}

export function SpinMatchResult({ matchedUser, onVideoChat, onChatLater, isStartingCall }: SpinMatchResultProps) {
    const [showConfetti, setShowConfetti] = useState(true);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
            {/* Confetti Effect */}
            {showConfetti && (
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {[...Array(50)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute w-3 h-3 animate-confetti"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: '-10px',
                                backgroundColor: ['#f43f5e', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981'][Math.floor(Math.random() * 5)],
                                animationDelay: `${Math.random() * 2}s`,
                                animationDuration: `${2 + Math.random() * 2}s`,
                                transform: `rotate(${Math.random() * 360}deg)`,
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Result Card */}
            <div className="relative bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-3xl p-8 max-w-sm mx-4 text-center shadow-2xl animate-in zoom-in-95 duration-500">
                {/* Celebration Badge */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gradient-to-r from-rose-500 to-pink-500 text-white px-6 py-2 rounded-full font-bold text-sm uppercase tracking-wider shadow-lg">
                    🎉 It's a Match!
                </div>

                {/* Profile Picture */}
                <div className="relative w-40 h-40 mx-auto mt-4 mb-6">
                    <div className="absolute inset-0 bg-gradient-to-br from-rose-500 to-pink-500 rounded-full animate-pulse" />
                    <img
                        src={matchedUser.photos[0]}
                        alt={matchedUser.first_name}
                        className="relative w-full h-full rounded-full object-cover border-4 border-white shadow-xl"
                    />
                    <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-green-500 rounded-full border-4 border-zinc-900 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white">
                            <path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>

                {/* User Info */}
                <h2 className="text-3xl font-bold text-white mb-1">{matchedUser.first_name}</h2>
                <p className="text-zinc-400 mb-6">{matchedUser.bio || "Ready to chat!"}</p>

                {/* Action Buttons */}
                <div className="space-y-3">
                    <button
                        onClick={onVideoChat}
                        disabled={isStartingCall}
                        className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl flex items-center justify-center gap-3 hover:shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-50"
                    >
                        {isStartingCall ? (
                            <>
                                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Starting Call...
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                    <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" />
                                </svg>
                                Start Video Chat
                            </>
                        )}
                    </button>

                    <button
                        onClick={onChatLater}
                        className="w-full py-4 bg-zinc-700 text-white font-medium rounded-xl hover:bg-zinc-600 transition-colors"
                    >
                        Chat Later
                    </button>
                </div>
            </div>

            {/* CSS for confetti animation */}
            <style jsx>{`
                @keyframes confetti {
                    0% {
                        transform: translateY(0) rotate(0deg);
                        opacity: 1;
                    }
                    100% {
                        transform: translateY(100vh) rotate(720deg);
                        opacity: 0;
                    }
                }
                .animate-confetti {
                    animation: confetti linear forwards;
                }
            `}</style>
        </div>
    );
}
