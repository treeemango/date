"use client";

import { Settings, Volume2, Maximize, Send, Smile, Globe, ChevronDown, User, Play, Mail } from "lucide-react";

export function LiveShowHero({ profileName = "NoraBiel" }) {
    return (
        <div className="flex bg-[#1a0000] border-b border-white/5 h-[500px] lg:h-[600px] shrink-0">
            {/* Left: Main Video Player */}
            <div className="flex-1 relative overflow-hidden group">
                {/* Mock Video BG */}
                <img
                    src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop"
                    className="w-full h-full object-cover"
                    alt="Live Show"
                />

                {/* Overlay: Black Wash */}
                <div className="absolute inset-0 bg-black/40" />

                {/* Status Badges */}
                <div className="absolute top-4 left-4 flex items-center gap-2">
                    <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10">
                        <div className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)] animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-white">Available</span>
                    </div>
                </div>

                {/* Middle: Overlay Message (Time Limit) */}
                <div className="absolute inset-0 flex items-center justify-center p-6">
                    <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-xl p-8 max-w-lg w-full text-center shadow-2xl">
                        <h2 className="text-sm font-black text-white/50 uppercase tracking-widest mb-6 border-b border-white/5 pb-4">
                            You have reached your Free Chat time limit
                        </h2>

                        <div className="flex items-center gap-6 mb-8 text-left bg-white/5 p-4 rounded-lg">
                            <div className="relative shrink-0">
                                <img src="https://images.unsplash.com/photo-1621594539443-e72199aa15df?w=200&h=200&fit=crop" className="w-16 h-16 rounded-full border-2 border-amber-400" />
                                <div className="absolute -bottom-1 -right-1 bg-amber-400 text-black p-0.5 rounded shadow-lg">
                                    <Play className="w-3 h-3 fill-black" />
                                </div>
                            </div>
                            <div>
                                <p className="text-white text-sm font-bold leading-tight">
                                    Hey! Join for free to continue watching my show and claim your <span className="text-amber-400">50% OFF!</span>
                                </p>
                            </div>
                        </div>

                        <button className="w-full bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-black font-black py-4 rounded-lg uppercase tracking-widest shadow-xl shadow-amber-900/40 mb-3 transition-all active:scale-95">
                            Join Now for FREE
                        </button>
                        <p className="text-[10px] uppercase font-black tracking-widest text-white/40 cursor-pointer hover:text-white transition-colors">
                            or <span className="text-amber-400">Login</span>
                        </p>
                    </div>
                </div>

                {/* 50% OFF Bubble */}
                <div className="absolute bottom-10 right-10 w-32 h-32 rounded-full flex items-center justify-center text-center p-2 text-white font-black bg-gradient-to-br from-indigo-700 via-purple-600 to-indigo-700 shadow-2xl border-4 border-white/20 scale-110 rotate-12 group-hover:scale-125 transition-transform cursor-pointer">
                    <div className="flex flex-col -space-y-1">
                        <span className="text-3xl tracking-tighter">50%</span>
                        <span className="text-sm tracking-widest opacity-80 uppercase">OFF!</span>
                    </div>
                </div>

                {/* Bottom Player Controls */}
                <div className="absolute bottom-4 left-4 flex flex-col gap-2">
                    <ControlIcon Icon={Settings} />
                    <ControlIcon Icon={Volume2} />
                    <ControlIcon Icon={Maximize} />
                </div>
            </div>

            {/* Right: Sidebar Chat */}
            <div className="w-96 flex flex-col bg-[#0a0000] border-l border-white/5">
                {/* Chat Header */}
                <div className="bg-white/5 p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <img src="https://images.unsplash.com/photo-1621594539443-e72199aa15df?w=200&h=200&fit=crop" className="w-10 h-10 rounded-lg" />
                            <div className="absolute -top-1 -right-1 bg-rose-500 text-[8px] font-black px-1 rounded shadow-lg text-white">NEW</div>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs font-black text-rose-500 uppercase tracking-widest shrink-0">Close</span>
                        </div>
                    </div>
                    <button className="text-white/40 hover:text-white">
                        <Maximize className="w-4 h-4" />
                    </button>
                </div>

                <div className="bg-black/40 px-3 py-2 flex items-center justify-between border-y border-white/5">
                    <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-white/60" />
                        <span className="text-[11px] font-black uppercase tracking-widest text-white/80">{profileName}'s Chat</span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-white/40" />
                </div>

                {/* Chat Messages Area */}
                <div className="flex-1 overflow-y-auto no-scrollbar p-4 flex flex-col justify-end gap-6 bg-gradient-to-b from-black/0 to-black/40">
                    <div className="space-y-4">
                        <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                            <p className="text-xs text-center font-black text-white/90 uppercase tracking-widest italic leading-relaxed">
                                Hey, let's keep talking! ♥♥♥
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <img src="https://images.unsplash.com/photo-1621594539443-e72199aa15df?w=50&h=50&fit=crop" className="w-6 h-6 rounded-full" />
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-white/60 uppercase">{profileName} - <span className="text-[8px] opacity-40">right now</span></span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <button className="w-full bg-amber-400 hover:bg-amber-500 text-black py-2.5 rounded-md font-black uppercase text-[10px] tracking-widest shadow-lg transition-all active:scale-95">
                                Join Now
                            </button>
                            <span className="text-[9px] font-black text-center text-white/30 uppercase tracking-widest cursor-pointer">or Login</span>
                        </div>
                    </div>
                </div>

                {/* Chat Footer / Input Mock */}
                <div className="p-2 border-t border-white/10 bg-[#f8d7da] flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#721c24] opacity-50 px-2 italic">Say hello...</span>
                    <div className="flex items-center gap-3 pr-2">
                        <Smile className="w-4 h-4 text-[#721c24] opacity-40" />
                        <Globe className="w-4 h-4 text-[#721c24] opacity-40" />
                    </div>
                </div>
            </div>
        </div>
    );
}

function ControlIcon({ Icon }: { Icon: any }) {
    return (
        <div className="w-8 h-8 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center cursor-pointer hover:bg-black/60 hover:border-white/20 transition-all">
            <Icon className="w-4 h-4 text-white/80" />
        </div>
    );
}
