"use client";

import { useEffect, useState } from "react";
import { VideoCall, CallParticipant } from "../types";
import { videoService } from "../service";

interface IncomingCallOverlayProps {
    call: VideoCall;
    caller: CallParticipant;
    onAccept: () => void;
    onDecline: () => void;
}

export function IncomingCallOverlay({ call, caller, onAccept, onDecline }: IncomingCallOverlayProps) {
    const [timeLeft, setTimeLeft] = useState(30);

    useEffect(() => {
        // Auto-decline after 30 seconds
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    onDecline();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [onDecline]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="relative w-full max-w-sm mx-4">
                {/* Pulsing ring animation */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-40 h-40 rounded-full bg-green-500/20 animate-ping" />
                </div>

                <div className="relative bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-3xl p-8 text-center shadow-2xl">
                    {/* Caller Avatar */}
                    <div className="relative w-28 h-28 mx-auto mb-4">
                        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 animate-pulse" />
                        <img
                            src={caller.photos[0]}
                            alt={caller.first_name}
                            className="relative w-full h-full rounded-full object-cover border-4 border-white/20"
                        />
                    </div>

                    {/* Caller Name */}
                    <h2 className="text-2xl font-bold text-white mb-1">{caller.first_name}</h2>
                    <p className="text-zinc-400 mb-6">Incoming video call...</p>

                    {/* Timer */}
                    <div className="text-sm text-zinc-500 mb-6">
                        Auto-decline in {timeLeft}s
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-center gap-8">
                        {/* Decline */}
                        <button
                            onClick={onDecline}
                            className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-transform hover:scale-110"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 rotate-135">
                                <path fillRule="evenodd" d="M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 006.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 01-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5z" clipRule="evenodd" />
                            </svg>
                        </button>

                        {/* Accept */}
                        <button
                            onClick={onAccept}
                            className="w-16 h-16 rounded-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center transition-transform hover:scale-110"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
                                <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
