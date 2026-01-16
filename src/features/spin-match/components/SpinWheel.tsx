"use client";

import { useState, useEffect, useCallback } from "react";
import { SpinCandidate } from "../types";

interface SpinWheelProps {
    candidates: SpinCandidate[];
    onSpinComplete: (winner: SpinCandidate) => void;
    isSpinning: boolean;
    onSpin: () => void;
}

export function SpinWheel({ candidates, onSpinComplete, isSpinning, onSpin }: SpinWheelProps) {
    const [rotation, setRotation] = useState(0);
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    const segmentAngle = 360 / Math.max(candidates.length, 1);

    const handleSpin = useCallback(() => {
        if (isSpinning || candidates.length === 0) return;

        // Random number of full rotations (3-5) + random segment
        const winnerIndex = Math.floor(Math.random() * candidates.length);
        const fullRotations = 3 + Math.floor(Math.random() * 3);
        const targetAngle = fullRotations * 360 + (360 - winnerIndex * segmentAngle - segmentAngle / 2);

        setSelectedIndex(winnerIndex);
        setRotation(targetAngle);
        onSpin();

        // Callback after spin animation completes
        setTimeout(() => {
            onSpinComplete(candidates[winnerIndex]);
        }, 4000);
    }, [isSpinning, candidates, segmentAngle, onSpin, onSpinComplete]);

    // Colors for wheel segments
    const segmentColors = [
        'from-rose-500 to-pink-500',
        'from-violet-500 to-purple-500',
        'from-blue-500 to-cyan-500',
        'from-emerald-500 to-teal-500',
        'from-amber-500 to-orange-500',
        'from-red-500 to-rose-500',
        'from-indigo-500 to-blue-500',
        'from-pink-500 to-fuchsia-500',
    ];

    return (
        <div className="flex flex-col items-center gap-8">
            {/* Wheel Container */}
            <div className="relative w-80 h-80 md:w-96 md:h-96">
                {/* Pointer/Arrow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
                    <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-t-[25px] border-l-transparent border-r-transparent border-t-yellow-400 drop-shadow-lg" />
                </div>

                {/* Outer glow ring */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-rose-500 via-purple-500 to-cyan-500 animate-pulse opacity-50 blur-xl" />

                {/* Wheel */}
                <div
                    className="absolute inset-2 rounded-full overflow-hidden shadow-2xl border-4 border-white/20"
                    style={{
                        transform: `rotate(${rotation}deg)`,
                        transition: isSpinning ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
                    }}
                >
                    {candidates.length > 0 ? (
                        candidates.map((candidate, index) => {
                            const startAngle = index * segmentAngle;
                            return (
                                <div
                                    key={candidate.user_id}
                                    className={`absolute inset-0 origin-center`}
                                    style={{
                                        transform: `rotate(${startAngle}deg)`,
                                        clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.tan((segmentAngle * Math.PI) / 360)}% 0%, 50% 50%)`,
                                    }}
                                >
                                    <div className={`w-full h-full bg-gradient-to-br ${segmentColors[index % segmentColors.length]}`}>
                                        {/* Profile image in segment */}
                                        <div
                                            className="absolute w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-lg"
                                            style={{
                                                top: '15%',
                                                left: '50%',
                                                transform: `translateX(-50%) rotate(${segmentAngle / 2}deg)`,
                                            }}
                                        >
                                            <img
                                                src={candidate.photos[0]}
                                                alt={candidate.first_name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-zinc-700 to-zinc-800 flex items-center justify-center">
                            <p className="text-white/50 text-sm">No candidates</p>
                        </div>
                    )}

                    {/* Center circle */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 border-4 border-yellow-400 shadow-xl flex items-center justify-center">
                            <span className="text-2xl">💕</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Spin Button */}
            <button
                onClick={handleSpin}
                disabled={isSpinning || candidates.length === 0}
                className={`
                    relative px-12 py-4 rounded-full text-xl font-bold uppercase tracking-wider
                    transition-all duration-300 transform
                    ${isSpinning
                        ? 'bg-zinc-600 text-zinc-400 cursor-not-allowed scale-95'
                        : 'bg-gradient-to-r from-rose-500 to-pink-500 text-white hover:scale-105 hover:shadow-xl hover:shadow-rose-500/30 active:scale-95'
                    }
                `}
            >
                {isSpinning ? (
                    <span className="flex items-center gap-2">
                        <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Spinning...
                    </span>
                ) : (
                    <span className="flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                            <path fillRule="evenodd" d="M4.755 10.059a7.5 7.5 0 0112.548-3.364l1.903 1.903h-3.183a.75.75 0 100 1.5h4.992a.75.75 0 00.75-.75V4.356a.75.75 0 00-1.5 0v3.18l-1.9-1.9A9 9 0 003.306 9.67a.75.75 0 101.45.388zm15.408 3.352a.75.75 0 00-.919.53 7.5 7.5 0 01-12.548 3.364l-1.902-1.903h3.183a.75.75 0 000-1.5H2.984a.75.75 0 00-.75.75v4.992a.75.75 0 001.5 0v-3.18l1.9 1.9a9 9 0 0015.059-4.035.75.75 0 00-.53-.918z" clipRule="evenodd" />
                        </svg>
                        SPIN
                    </span>
                )}
            </button>
        </div>
    );
}
