"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

const CATEGORIES = [
    "Girl",
    "Hot Flirt",
    "Mature",
    "Transgirl",
    "Lesbian",
    "Couple",
    "New Models",
    "Fetish"
];

interface MobileCategoryBarProps {
    onOpenSearch: () => void;
    onOpenFilters: () => void;
}

export function MobileCategoryBar({ onOpenSearch, onOpenFilters }: MobileCategoryBarProps) {
    const [activeCategory, setActiveCategory] = useState("Girl");

    return (
        <div className="flex items-center bg-[#800000] border-b border-[#990000]/30 h-14 sticky top-16 z-40">
            {/* Horizontal Scrollable Categories */}
            <div className="flex-1 overflow-x-auto no-scrollbar flex items-center px-4 gap-2">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`whitespace-nowrap px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeCategory === cat
                                ? "bg-white text-[#800000]"
                                : "bg-[#660000] text-gray-200 hover:text-white"
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Sticky Actions */}
            <div className="flex items-center pr-3 pl-2 gap-1 border-l border-[#990000]/50 h-8">
                <button
                    onClick={onOpenSearch}
                    className="p-2 text-white hover:bg-[#990000] rounded-lg transition-colors"
                >
                    <Search className="w-5 h-5" />
                </button>
                <button
                    onClick={onOpenFilters}
                    className="p-2 text-white hover:bg-[#990000] rounded-lg transition-colors"
                >
                    <SlidersHorizontal className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
