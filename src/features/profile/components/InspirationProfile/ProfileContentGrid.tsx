"use client";

import { Plus, Lock, Play, Image as ImageIcon } from "lucide-react";
import { Profile } from "../../types";

interface ProfileContentGridProps {
    profile: Profile;
    onSelect: (image: string) => void;
}

const TAGS = [
    { label: "Dildo", count: 10 },
    { label: "Finger play", count: 9 },
    { label: "Vibrator", count: 6 },
    { label: "Striptease", count: 4 },
    { label: "Deepthroat", count: 3 },
    { label: "Live orgasm", count: 3 },
    { label: "Foot fetish", count: 2 },
];

export function ProfileContentGrid({ profile, onSelect }: ProfileContentGridProps) {
    const photos = profile.photos || [];

    return (
        <div className="flex-1 flex flex-col bg-[#660000] overflow-y-auto no-scrollbar pb-20">
            {/* Tags Bar */}
            <div className="bg-black/20 px-4 py-3 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-6 overflow-x-auto no-scrollbar pr-10">
                    <span className="text-[13px] font-black uppercase text-white tracking-tight shrink-0">Tags</span>
                    <Plus className="w-5 h-5 text-gray-400 shrink-0 cursor-pointer" />
                    <div className="flex items-center gap-4">
                        {TAGS.map((tag) => (
                            <button key={tag.label} className="flex items-center gap-1.5 whitespace-nowrap group">
                                <Plus className="w-3.5 h-3.5 text-rose-500 transition-transform group-hover:rotate-90" />
                                <span className="text-[11px] font-bold text-gray-400 group-hover:text-white transition-colors">
                                    {tag.label} <span className="opacity-50 font-medium">({tag.count})</span>
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
                <button className="text-[11px] font-black uppercase text-white/50 hover:text-white transition-colors whitespace-nowrap pl-4">Show more</button>
            </div>

            {/* Content Masonry Grid */}
            <div className="p-4">
                <div className="grid grid-cols-4 gap-1.5 auto-rows-[200px]">
                    {/* Item 1 - Premium Video */}
                    <div
                        onClick={() => onSelect(photos[0])}
                        className="col-span-1 row-span-1 bg-white/5 relative group overflow-hidden border border-white/5 hover:border-amber-400/50 transition-colors cursor-pointer"
                    >
                        <img src={photos[0]} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2">
                            <Lock className="w-10 h-10 text-white drop-shadow-lg" />
                            <span className="text-[14px] font-black text-white uppercase tracking-tighter drop-shadow-md">Tied up</span>
                        </div>
                        <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/40 backdrop-blur-md rounded text-[8px] font-black text-white uppercase tracking-tighter">Video</div>
                        <div className="absolute top-0 right-0 w-24 h-24 overflow-hidden pointer-events-none">
                            <div className="absolute top-4 -right-8 w-32 bg-amber-400/80 backdrop-blur-sm text-black text-[9px] font-black text-center py-1 rotate-45 uppercase tracking-tighter shadow-md">Premium</div>
                        </div>
                        <div className="absolute bottom-2 right-2 flex items-center gap-1 text-[9px] font-black text-white bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm">
                            <Play className="w-2.5 h-2.5 fill-white" />
                            01:00
                        </div>
                    </div>

                    {/* Item 2 - Regular Video */}
                    <div
                        onClick={() => onSelect(photos[1] || photos[0])}
                        className="col-span-2 row-span-1 bg-white relative group overflow-hidden border border-white/5 hover:border-white/20 cursor-pointer"
                    >
                        <img src={photos[1] || photos[0]} className="w-full h-full object-cover" />
                        <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/40 backdrop-blur-md rounded text-[8px] font-black text-white uppercase tracking-tighter">Video</div>
                        <div className="absolute bottom-2 right-2 flex items-center gap-1 text-[9px] font-black text-white bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm">
                            <Play className="w-2.5 h-2.5 fill-white" />
                            01:07
                        </div>
                    </div>

                    {/* Item 3 - Premium Photo Album */}
                    <div
                        onClick={() => onSelect(photos[2] || photos[0])}
                        className="col-span-1 row-span-1 bg-white/5 relative group overflow-hidden border border-white/5 hover:border-amber-400/50 cursor-pointer"
                    >
                        <img src={photos[2] || photos[0]} className="w-full h-full object-cover opacity-80" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Lock className="w-10 h-10 text-white" />
                        </div>
                        <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/40 backdrop-blur-md rounded text-[8px] font-black text-white uppercase tracking-tighter">Photo Album</div>
                        <div className="absolute top-0 right-0 w-20 h-20 overflow-hidden">
                            <div className="absolute top-3 -right-6 w-24 bg-amber-400/80 backdrop-blur-sm text-black text-[8px] font-black text-center py-0.5 rotate-45 uppercase tracking-tighter shadow-md">Premium</div>
                        </div>
                    </div>

                    {/* Filler boxes to match screenshot layout */}
                    <div className="col-span-1 row-span-1 bg-white" />
                    <div className="col-span-2 row-span-1 bg-white" />
                    <div className="col-span-1 row-span-2 bg-white" />
                    <div className="col-span-3 row-span-1 bg-white" />
                </div>
            </div>
        </div>
    );
}
