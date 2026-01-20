"use client";

import { cn } from "@/lib/utils";

interface SubscriptionModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SubscriptionModal({ isOpen, onClose }: SubscriptionModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md" onClick={onClose}>
            <div
                className="bg-theme-card border border-theme rounded-[40px] p-10 max-w-4xl w-full shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] animate-in fade-in zoom-in-95 duration-300 relative overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Decorative background flair */}
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 text-theme-muted hover:text-theme p-3 bg-theme-secondary/50 rounded-full transition-all hover:scale-110 active:scale-95 border border-theme-subtle"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[10px] font-black uppercase tracking-[0.3em] mb-4">
                        Premium Access
                    </div>
                    <h2 className="text-4xl font-black text-theme uppercase tracking-tighter leading-tight">
                        Date <span className="text-accent underline decoration-accent/30 underline-offset-8">Freely</span> Without Limits
                    </h2>
                    <p className="text-theme-muted mt-4 font-medium opacity-60">Choose a pack and start connecting with amazing people today.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-12 relative z-10">
                    {/* 1. Packs */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-accent text-white text-[10px] font-black">1</span>
                            <h3 className="text-xs font-black text-theme uppercase tracking-widest opacity-80">Choose Pack Size:</h3>
                        </div>

                        {/* 150 Credits */}
                        <div className="group cursor-pointer">
                            <div className="relative bg-theme-secondary border border-theme-subtle hover:border-accent/50 rounded-2xl p-6 flex justify-between items-center transition-all hover:shadow-xl hover:shadow-accent/5 hover:-translate-y-1">
                                <div>
                                    <span className="block font-black text-theme text-lg uppercase tracking-tighter">150 Credits/Mo</span>
                                    <span className="text-[10px] text-accent font-bold uppercase tracking-widest">Most Popular</span>
                                </div>
                                <div className="text-right">
                                    <span className="block text-xs text-theme-muted line-through opacity-50">59.99 USD</span>
                                    <span className="text-2xl font-black text-theme tracking-tighter">19.99 USD</span>
                                </div>
                                <div className="absolute -top-2.5 -right-2.5 bg-accent text-white text-[9px] font-black px-3 py-1 rounded-lg shadow-lg shadow-accent/40 uppercase tracking-widest">
                                    SAVE 66%
                                </div>
                            </div>
                        </div>

                        {/* 600 Credits */}
                        <div className="group cursor-pointer">
                            <div className="bg-theme-secondary/40 border border-theme-subtle hover:border-accent/50 rounded-2xl p-6 flex justify-between items-center transition-all hover:shadow-xl hover:shadow-accent/5 hover:-translate-y-1">
                                <span className="font-black text-theme text-lg uppercase tracking-tighter opacity-80">600 Credits/Mo</span>
                                <div className="text-right">
                                    <span className="block text-xs text-theme-muted line-through opacity-50">179 USD</span>
                                    <span className="text-2xl font-black text-theme tracking-tighter opacity-80">149 USD</span>
                                </div>
                            </div>
                        </div>

                        {/* 1500 Credits */}
                        <div className="group cursor-pointer">
                            <div className="bg-theme-secondary/40 border border-theme-subtle hover:border-accent/50 rounded-2xl p-6 flex justify-between items-center transition-all hover:shadow-xl hover:shadow-accent/5 hover:-translate-y-1">
                                <span className="font-black text-theme text-lg uppercase tracking-tighter opacity-80">1500 Credits/Mo</span>
                                <div className="text-right">
                                    <span className="block text-xs text-theme-muted line-through opacity-50">359 USD</span>
                                    <span className="text-2xl font-black text-theme tracking-tighter opacity-80">299 USD</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. Benefits */}
                    <div className="bg-theme-secondary/30 rounded-[32px] p-8 space-y-8 border border-theme-subtle">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-accent text-white text-[10px] font-black">2</span>
                            <h3 className="text-xs font-black text-theme uppercase tracking-widest opacity-80">Exclusive Benefits:</h3>
                        </div>

                        <div className="space-y-6">
                            <div className="flex gap-4 items-center group">
                                <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent flex-shrink-0 group-hover:scale-110 transition-transform">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                        <path d="M11.645 20.91c-.35-.22-.741-.468-1.168-.741-1.025-.699-2.138-1.602-3.245-2.656C4.938 15.31 2.5 12.124 2.5 8.25 2.5 5.322 4.714 3 7.5 3c1.928 0 3.14 1.11 3.96 2.052l.54.62.54-.62c.82-.942 2.032-2.052 3.96-2.052 2.786 0 5.25 2.322 5.25 5.25 0 3.874-2.438 7.06-4.74 9.26A25.18 25.18 0 0112 20.91a.75.75 0 01-.704 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm font-black text-theme uppercase tracking-widest">Free Communication</p>
                                    <p className="text-[10px] text-theme-muted font-bold opacity-60">WITH ALL PREMIUM MEMBERS</p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-center group">
                                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 flex-shrink-0 group-hover:scale-110 transition-transform">
                                    <span className="font-black text-xl italic">€</span>
                                </div>
                                <div>
                                    <p className="text-sm font-black text-theme uppercase tracking-widest">Monthly Credits</p>
                                    <p className="text-[10px] text-theme-muted font-bold opacity-60">RELOADED EVERY 30 DAYS</p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-center group">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 flex-shrink-0 group-hover:scale-110 transition-transform">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                        <path d="M4.848 2.771A49.144 49.144 0 0112 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 01-3.476.383.39.39 0 00-.297.17l-2.755 4.133a.75.75 0 01-1.248 0l-2.755-4.133a.39.39 0 00-.297-.17 48.9 48.9 0 01-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97zM6.75 8.25a.75.75 0 01.75-.75h9a.75.75 0 010 1.5h-9a.75.75 0 01-.75-.75zm0 4.5a.75.75 0 01.75-.75h4.5a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm font-black text-theme uppercase tracking-widest">Unrestricted Chat</p>
                                    <p className="text-[10px] text-theme-muted font-bold opacity-60">READ ALL INCOMING MESSAGES</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer disclaimer */}
                <div className="mt-12 text-center">
                    <button className="text-[10px] text-accent font-black uppercase tracking-widest hover:underline active:scale-95 transition-all">View Full Cost of Services</button>
                    <p className="mt-3 text-[10px] text-theme-muted font-bold opacity-30 uppercase tracking-tighter">
                        *1st month discounted; renewal at standard rates applies. Cancel anytime.
                    </p>
                </div>
            </div>
        </div>
    );
}
