"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Mood } from "../types";
import { profileService } from "../service";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface MoodOption {
    value: Mood;
    label: string;
    emoji: string;
    description: string;
    color: string;
}

const moods: MoodOption[] = [
    { value: 'spicy', label: 'Spicy', emoji: '🔥', description: 'Feeling hot & ready', color: 'bg-orange-500' },
    { value: 'flirty', label: 'Flirty', emoji: '💋', description: 'Playful & teasing', color: 'bg-pink-500' },
    { value: 'naughty', label: 'Naughty', emoji: '😈', description: 'Bold & experimental', color: 'bg-purple-600' },
    { value: 'wild', label: 'Wild', emoji: '🐆', description: 'Untamed & intense', color: 'bg-red-600' },
    { value: 'mild', label: 'Mild', emoji: '🍦', description: 'Chill & gentle', color: 'bg-teal-500' },
    { value: 'sleepy', label: 'Sleepy', emoji: '😴', description: 'Gentle & cozy', color: 'bg-blue-400' },
];

export function MoodSelector({ variant = "sidebar" }: { variant?: "sidebar" | "mobile" | "compact" }) {
    const [currentMood, setCurrentMood] = useState<Mood | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    useEffect(() => {
        const supabase = createClient();
        const fetchMood = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const profile = await profileService.getProfile(user.id);
                if (profile?.mood) {
                    setCurrentMood(profile.mood);
                }
            }
        };
        fetchMood();
    }, []);

    const handleMoodChange = async (mood: Mood) => {
        setIsLoading(true);
        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                await supabase
                    .from('profiles')
                    .update({ mood })
                    .eq('user_id', user.id);

                setCurrentMood(mood);
                setIsOpen(false);

                // Trigger AI Advisor refresh if open
                window.dispatchEvent(new CustomEvent('mood-changed', { detail: { mood } }));
            }
        } catch (error) {
            console.error("Failed to update mood:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const activeMood = moods.find(m => m.value === currentMood) || moods[1];

    if (variant === "mobile" || variant === "compact") {
        return (
            <div className="relative">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={cn(
                        "flex flex-col items-center justify-center p-1.5 active:scale-95 transition-all outline-none",
                        variant === "compact" && "p-0"
                    )}
                >
                    <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-sm border border-white/20",
                        activeMood.color,
                        variant === "compact" && "w-9 h-9 text-base shadow-lg"
                    )}>
                        {activeMood.emoji}
                    </div>
                    {variant === "mobile" && (
                        <span className="text-[9px] font-black text-white/80 uppercase tracking-tighter mt-0.5">{activeMood.label}</span>
                    )}
                </button>

                <AnimatePresence>
                    {isOpen && (
                        <>
                            <div className="fixed inset-0 z-[60]" onClick={() => setIsOpen(false)} />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: -10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -10 }}
                                className={cn(
                                    "absolute top-14 right-0 z-[70] w-48 bg-theme-card border border-theme-subtle rounded-2xl shadow-2xl p-2",
                                    variant === "compact" && "top-11 -right-2"
                                )}
                            >
                                <div className="grid grid-cols-1 gap-1">
                                    {moods.map((m) => (
                                        <button
                                            key={m.value}
                                            onClick={() => handleMoodChange(m.value)}
                                            disabled={isLoading}
                                            className={cn(
                                                "flex items-center gap-3 p-2.5 rounded-xl transition-all active:scale-95",
                                                currentMood === m.value ? "bg-theme-secondary border border-theme-subtle" : "hover:bg-theme-secondary/50"
                                            )}
                                        >
                                            <span className="text-xl">{m.emoji}</span>
                                            <div className="text-left">
                                                <div className="text-xs font-bold text-theme">{m.label}</div>
                                                <div className="text-[9px] text-theme-muted">{m.description}</div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center text-sm font-semibold text-theme uppercase tracking-tight">
                <span>Current Mood</span>
                <span className="text-[10px] text-theme-muted font-bold uppercase tracking-widest opacity-60">
                    Changes AI Vibe
                </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
                {moods.map((m) => (
                    <button
                        key={m.value}
                        onClick={() => handleMoodChange(m.value)}
                        disabled={isLoading}
                        className={cn(
                            "flex flex-col items-center justify-center p-2 rounded-xl border transition-all active:scale-95 hover:shadow-md",
                            currentMood === m.value
                                ? "bg-theme-secondary border-rose-500/50 shadow-inner"
                                : "bg-theme-card border-theme-subtle hover:border-theme-subtle-hover"
                        )}
                    >
                        <span className="text-xl mb-1">{m.emoji}</span>
                        <span className={cn(
                            "text-[9px] font-black uppercase tracking-tight",
                            currentMood === m.value ? "text-rose-500" : "text-theme-muted"
                        )}>
                            {m.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}
