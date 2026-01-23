"use client";

import { Gift, Coins, Smile, Globe, Plus } from "lucide-react";

export function ProfileDetailTopBar() {
    return (
        <div className="bg-[#1a0000] h-14 flex items-center justify-between px-4 border-b border-white/5">
            {/* Left part: Icons */}
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-yellow-400 rounded-md flex items-center justify-center text-black font-bold text-xs shadow-inner">T</div>
                    <Gift className="w-5 h-5 text-yellow-500" />
                    <Coins className="w-5 h-5 text-yellow-500" />
                </div>
                <div className="h-6 w-px bg-white/10 mx-2" />
                <div className="flex items-center gap-3">
                    <span className="text-xl">🌹</span>
                    <span className="text-xl">🍸</span>
                    <span className="text-xl">🚤</span>
                    <span className="text-xl">💖</span>
                    <span className="text-xl">😻</span>
                    <span className="text-xl">👠</span>
                    <span className="text-xl">⌚</span>
                    <span className="text-xl">📱</span>
                    <span className="text-xl">💄</span>
                    <span className="text-xl">💻</span>
                    <span className="text-xl">💌</span>
                    <span className="text-xl">💍</span>
                    <span className="text-xl">👑</span>
                    <span className="text-xl">🏖️</span>
                    <span className="text-xl">🏎️</span>
                    <Plus className="w-5 h-5 text-white/50 cursor-pointer hover:text-white" />
                </div>
            </div>

            {/* Right part: Actions */}
            <div className="flex items-center gap-3 h-full py-2">
                <button className="h-full px-8 bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-black font-black rounded-md shadow-lg text-[11px] uppercase tracking-wider transition-all active:scale-95">
                    Send me a message
                </button>
                <div className="h-full px-3 flex items-center gap-2 bg-[#121212] border border-white/10 rounded-md">
                    <Coins className="w-4 h-4 text-gray-400" />
                    <div className="flex flex-col -space-y-1">
                        <div className="w-4 h-0.5 bg-gray-600 rounded-full" />
                        <div className="w-4 h-0.5 bg-gray-600 rounded-full" />
                        <div className="w-4 h-0.5 bg-gray-600 rounded-full" />
                    </div>
                </div>
                <div className="flex items-center gap-2 bg-[#f8d7da] text-[#721c24] px-4 h-full rounded-md min-w-56 justify-between">
                    <span className="text-[11px] font-medium opacity-60">Say hello...</span>
                    <div className="flex items-center gap-2">
                        <Smile className="w-4 h-4 opacity-50" />
                        <Globe className="w-4 h-4 opacity-50" />
                    </div>
                </div>
            </div>
        </div>
    );
}
