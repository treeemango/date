"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { useState } from "react";

interface MobileFilterDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

const FILTER_SECTIONS = [
    { id: "categories", label: "Categories", badge: "1" },
    { id: "live_private", label: "Live in Private Shows", icon: Sparkles },
    { id: "live_free", label: "Live in Free Chat", icon: Sparkles },
    { id: "trending", label: "Trending tags" },
    { id: "show_type", label: "Show type" },
    { id: "price", label: "Price" },
    { id: "willingness", label: "Willingness" },
    { id: "language", label: "Language" },
    { id: "age", label: "Age" },
    { id: "ethnicity", label: "Ethnicity" },
    { id: "appearance", label: "Appearance" },
    { id: "build", label: "Build" },
];

export function MobileFilterDrawer({ isOpen, onClose }: MobileFilterDrawerProps) {
    const [expandedSections, setExpandedSections] = useState<string[]>(["categories"]);
    const [sortBy, setSortBy] = useState("Recommended");

    const toggleSection = (id: string) => {
        setExpandedSections(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200]"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed inset-y-0 right-0 w-[90%] bg-[#800000] z-[201] shadow-2xl flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 h-16 border-b border-[#990000]/30 shadow-sm">
                            <h2 className="text-white font-black text-lg uppercase tracking-wider">Filters</h2>
                            <button onClick={onClose} className="p-1 text-white hover:bg-white/10 rounded-lg transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
                            {/* Sort By */}
                            <div className="p-4 space-y-3">
                                <span className="text-xs text-gray-300 font-bold uppercase tracking-widest">Sort by</span>
                                <div className="flex flex-wrap gap-2">
                                    {["New Models", "Recommended", "Most Popular"].map((opt) => (
                                        <button
                                            key={opt}
                                            onClick={() => setSortBy(opt)}
                                            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${sortBy === opt
                                                    ? "bg-[#cc0000] text-white border-2 border-white/20"
                                                    : "bg-[#660000] text-gray-300 border-2 border-transparent"
                                                }`}
                                        >
                                            {opt}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Accordion Sections */}
                            <div className="space-y-px mt-2">
                                {FILTER_SECTIONS.map((section) => (
                                    <div key={section.id} className="border-b border-[#990000]/30">
                                        <button
                                            onClick={() => toggleSection(section.id)}
                                            className="w-full flex items-center justify-between px-4 py-4 hover:bg-[#990000] transition-colors"
                                        >
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-gray-100 uppercase tracking-tight">
                                                    {section.label}
                                                </span>
                                                {section.icon && <section.icon className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />}
                                                {section.badge && (
                                                    <span className="bg-yellow-500 text-black text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full">
                                                        {section.badge}
                                                    </span>
                                                )}
                                            </div>
                                            {expandedSections.includes(section.id) ? (
                                                <ChevronUp className="w-4 h-4 text-gray-400" />
                                            ) : (
                                                <ChevronDown className="w-4 h-4 text-gray-400" />
                                            )}
                                        </button>

                                        {expandedSections.includes(section.id) && (
                                            <div className="bg-[#660000]/30 px-4 py-4 animate-in slide-in-from-top-2 duration-200">
                                                {/* Placeholder for actual filters */}
                                                <div className="grid grid-cols-2 gap-2">
                                                    {Array(4).fill(0).map((_, i) => (
                                                        <div key={i} className="h-8 bg-[#4d0000] rounded animate-pulse" />
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Sticky Footer */}
                        <div className="absolute bottom-0 inset-x-0 p-4 bg-[#800000]/95 backdrop-blur-md border-t border-[#990000]/50 flex items-center gap-4">
                            <button
                                onClick={() => setExpandedSections([])}
                                className="flex-1 text-gray-300 font-black text-sm uppercase tracking-wider hover:text-white transition-colors"
                            >
                                Clear All
                            </button>
                            <button
                                onClick={onClose}
                                className="flex-[2] bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-black font-black py-4 rounded-xl shadow-lg text-sm uppercase tracking-wider transition-all active:scale-95"
                            >
                                Show Results
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
