"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export function LoginReminder() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Delay showing it slightly for better UX
        const timer = setTimeout(() => setIsVisible(true), 1500);
        return () => clearTimeout(timer);
    }, []);

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-lg animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="relative group overflow-hidden rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 p-6 shadow-2xl">
                {/* Background accent */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 blur-3xl -z-10" />

                <button
                    onClick={() => setIsVisible(false)}
                    className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="flex items-center gap-4 mb-4">
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-accent to-red-600 flex items-center justify-center shadow-lg shadow-accent/20">
                        <span className="text-2xl">✨</span>
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-white uppercase italic tracking-tight">
                            Unlock the Full Experience
                        </h3>
                        <p className="text-white/60 text-sm font-medium">
                            Join <span className="gold-text">10M+</span> users finding matches daily.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <Link
                        href="/sign-in"
                        className="flex items-center justify-center py-3 rounded-2xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 transition-all uppercase tracking-wider text-sm"
                    >
                        Sign In
                    </Link>
                    <Link
                        href="/sign-up"
                        className="flex items-center justify-center py-3 rounded-2xl gold-bg text-black font-black hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-gold/20 uppercase tracking-widest text-sm"
                    >
                        Join Now
                    </Link>
                </div>

                {/* Micro-interaction indicator */}
                <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-accent via-gold to-accent w-full opacity-50" />
            </div>
        </div>
    );
}
