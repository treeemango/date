"use client";

import { useState, useEffect } from "react";
import { profileService } from "@/features/profile/service";
import { Mood } from "@/features/profile/types";

interface FlirtyModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const statusOptions: { label: string; value: Mood; icon: string; color: string; borderColor: string }[] = [
    { label: "Serious", value: "serious", icon: "💍", color: "text-cyan-400", borderColor: "border-cyan-400" },
    { label: "Pen pal", value: "pen_pal", icon: "👥", color: "text-amber-400", borderColor: "border-amber-400" },
    { label: "Romantic", value: "romantic", icon: "🌹", color: "text-rose-400", borderColor: "border-rose-400" },
    { label: "Flirty", value: "flirty", icon: "💋", color: "text-rose-500", borderColor: "border-rose-500" },
    { label: "Naughty", value: "naughty", icon: "😈", color: "text-orange-500", borderColor: "border-orange-500" },
];

export function FlirtyModal({ isOpen, onClose }: FlirtyModalProps) {
    const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Load current mood on open
    useEffect(() => {
        if (isOpen) {
            profileService.getCurrentUserProfile().then(profile => {
                if (profile?.mood) setSelectedMood(profile.mood);
            }).catch(console.error);
        }
    }, [isOpen]);

    const handleSelect = async (mood: Mood) => {
        setSelectedMood(mood);
        setIsSaving(true);
        try {
            await profileService.updateMood(mood);
            setTimeout(() => onClose(), 500); // Close after brief delay
        } catch (error) {
            console.error("Error saving mood:", error);
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-3xl p-8 max-w-xl w-full shadow-2xl animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-3xl font-medium text-center text-gray-800 mb-10">Today I am</h2>

                <div className="flex justify-between items-start gap-2 relative px-4">
                    {/* Horizontal connector line */}
                    <div className="absolute top-11 left-12 right-12 h-px bg-gray-100 -z-10" />

                    {statusOptions.map((opt) => {
                        const isActive = selectedMood === opt.value;
                        return (
                            <div key={opt.value} className="flex flex-col items-center gap-6">
                                <button
                                    onClick={() => handleSelect(opt.value)}
                                    disabled={isSaving}
                                    className={`w-16 h-16 rounded-full border-2 flex items-center justify-center text-2xl bg-white shadow-sm transition-all hover:scale-110 cursor-pointer disabled:opacity-50 ${isActive ? 'bg-rose-500 border-rose-500 scale-110' : opt.borderColor}`}
                                >
                                    {isActive ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-white">
                                            <path fillRule="evenodd" d="M19.916 4.626a.75.75 0 01.208 1.04l-9 13.5a.75.75 0 01-1.154.114l-6-6a.75.75 0 011.06-1.06l5.353 5.353 8.493-12.739a.75.75 0 011.04-.208z" clipRule="evenodd" />
                                        </svg>
                                    ) : (
                                        <span>{opt.icon}</span>
                                    )}
                                </button>

                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-px h-2 bg-gray-200" />
                                    <span className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${isActive ? 'bg-rose-200 text-rose-600 border-rose-200' : 'bg-white text-gray-500 border-gray-100'}`}>
                                        {opt.label}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-12 flex justify-center">
                    <button
                        onClick={onClose}
                        className="px-8 py-3 rounded-2xl border border-gray-200 text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors"
                    >
                        Don't know...
                    </button>
                </div>
            </div>
        </div>
    );
}
