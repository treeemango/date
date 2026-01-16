"use client";

import { useEffect, useState } from "react";

export function GiftCelebration({ gift, onComplete }: { gift: { name: string; image: string }; onComplete: () => void }) {
    const [render, setRender] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setRender(false);
            onComplete();
        }, 3000);
        return () => clearTimeout(timer);
    }, [onComplete]);

    if (!render) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] animate-in fade-in duration-500" />

            {/* Gift Content */}
            <div className="relative flex flex-col items-center animate-in zoom-in-50 slide-in-from-bottom-20 duration-700 ease-out fill-mode-forwards">
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-rose-500/40 rounded-full blur-[100px] animate-pulse" />

                {/* The Gift */}
                <div className="relative w-48 h-48 mb-8 drop-shadow-[0_0_30px_rgba(255,255,255,0.5)]">
                    <img src={gift.image} alt={gift.name} className="w-full h-full object-contain" />
                </div>

                {/* Text */}
                <div className="bg-black/60 backdrop-blur-md px-8 py-4 rounded-3xl border border-white/20 shadow-2xl scale-125">
                    <h2 className="text-3xl font-black text-white italic tracking-tighter text-center">
                        <span className="bg-gradient-to-r from-yellow-400 to-rose-400 bg-clip-text text-transparent">
                            {gift.name.toUpperCase()} SENT!
                        </span>
                    </h2>
                </div>

                {/* Particles Mock (using CSS) */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full">
                    {[...Array(12)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute w-2 h-2 rounded-full bg-yellow-400 animate-ping"
                            style={{
                                top: `${Math.random() * 100}%`,
                                left: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 2}s`,
                                animationDuration: `${1 + Math.random()}s`,
                            }}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
