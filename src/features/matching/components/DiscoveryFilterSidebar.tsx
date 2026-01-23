"use client";

import { useState } from "react";
import { ChevronUp, ChevronDown, Sparkles } from "lucide-react";

const CATEGORIES = [
    "Exclusive",
    "Certified",
    "Girl",
    "Hot Flirt",
    "Soul Mate",
    "Mature",
    "New Models",
    "Fetish",
    "Transgirl",
    "Lesbian",
    "Couple"
];

export function DiscoveryFilterSidebar() {
    const [gender, setGender] = useState<"girls" | "guys">("girls");
    const [selectedCategory, setSelectedCategory] = useState("Hot Flirt");
    const [isCategoryOpen, setIsCategoryOpen] = useState(true);
    const [isLiveOpen, setIsLiveOpen] = useState(true);

    return (
        <aside className="hidden lg:flex flex-col w-64 h-full bg-[#800000] text-white overflow-y-auto no-scrollbar flex-shrink-0">
            {/* Gender Tabs */}
            <div className="flex w-full h-12">
                <button
                    onClick={() => setGender("girls")}
                    className={`flex-1 font-bold text-sm uppercase tracking-wider transition-colors ${gender === "girls"
                            ? "bg-[#660000] text-white"
                            : "bg-[#4d0000] text-gray-400 hover:text-white"
                        }`}
                >
                    Girls
                </button>
                <button
                    onClick={() => setGender("guys")}
                    className={`flex-1 font-bold text-sm uppercase tracking-wider transition-colors ${gender === "guys"
                            ? "bg-[#660000] text-white"
                            : "bg-[#4d0000] text-gray-400 hover:text-white"
                        }`}
                >
                    Guys
                </button>
            </div>

            {/* Category Section */}
            <div className="flex flex-col">
                <button
                    onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                    className="flex items-center justify-between px-4 py-4 hover:bg-[#990000] transition-colors group"
                >
                    <span className="font-bold text-sm uppercase tracking-tight">Category</span>
                    {isCategoryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {isCategoryOpen && (
                    <div className="flex flex-col">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-2.5 text-left text-[13px] font-medium transition-colors border-t border-[#990000]/30 first:border-t-0 hover:bg-[#990000] ${selectedCategory === cat ? "bg-[#b30000] text-white" : "text-gray-200"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Live in Private Shows Section */}
            <div className="flex flex-col border-t border-[#990000]/50 mt-auto">
                <button
                    onClick={() => setIsLiveOpen(!isLiveOpen)}
                    className="flex items-center justify-between px-4 py-4 hover:bg-[#990000] transition-colors"
                >
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-sm uppercase tracking-tight">Live in Private Shows</span>
                        <Sparkles className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    </div>
                    {isLiveOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {isLiveOpen && (
                    <div className="px-4 pb-6 bg-[#660000]/30">
                        {/* Placeholder for live show filters or content */}
                        <div className="py-8 flex flex-col items-center justify-center text-center">
                            <div className="w-10 h-10 rounded-full bg-rose-500/20 flex items-center justify-center mb-2">
                                <Sparkles className="w-5 h-5 text-rose-500" />
                            </div>
                            <p className="text-[11px] text-gray-300 font-medium leading-relaxed">
                                Experience exclusive sessions with top models
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );
}
