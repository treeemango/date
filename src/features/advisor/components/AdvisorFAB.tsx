"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Flame, Sparkles, Zap, X } from "lucide-react";
import { AdvisorChat } from "./AdvisorChat";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { usePathname } from "next/navigation";

export function AdvisorFAB() {
    const [isOpen, setIsOpen] = useState(false);
    const [isNudging, setIsNudging] = useState(false);
    const [initialMessage, setInitialMessage] = useState<string | undefined>();
    const [hasUser, setHasUser] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const pathname = usePathname();

    // Nudge & Event Listener
    useEffect(() => {
        const supabase = createClient();

        // check auth status
        const checkAuth = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setHasUser(!!user);
            setIsLoading(false);
        };
        checkAuth();

        const timer = setTimeout(() => {
            setIsNudging(true);
        }, 15000);

        const handleOpenEvent = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            handleOpen(detail?.prompt);
        };

        window.addEventListener('open-advisor', handleOpenEvent);

        return () => {
            clearTimeout(timer);
            window.removeEventListener('open-advisor', handleOpenEvent);
        };
    }, []);

    const handleOpen = (prompt?: string) => {
        setInitialMessage(prompt);
        setIsOpen(true);
        setIsNudging(false);
    };

    if (isLoading || !hasUser || pathname?.startsWith('/onboarding')) return null;

    return (
        <>
            <div className="fixed bottom-24 right-6 z-40 flex flex-col items-end gap-4 pointer-events-none">
                {/* Nudge Tooltip */}
                <AnimatePresence>
                    {isNudging && !isOpen && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, x: 20 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.8, x: 20 }}
                            className="pointer-events-auto bg-white text-rose-600 px-4 py-3 rounded-2xl shadow-2xl border border-rose-100 font-bold text-sm flex items-center gap-3 mb-2"
                        >
                            <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center">
                                <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
                            </div>
                            <p className="flex items-center gap-2">
                                Needs a spark? I've got ideas for you...
                                <Zap className="w-4 h-4 fill-rose-500 text-rose-500" />
                            </p>
                            <button
                                onClick={() => setIsNudging(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* The FAB */}
                <motion.button
                    onClick={() => handleOpen()}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    animate={isNudging ? {
                        boxShadow: [
                            "0 0 0 0px rgba(244, 63, 94, 0)",
                            "0 0 0 15px rgba(244, 63, 94, 0.4)",
                            "0 0 0 0px rgba(244, 63, 94, 0)"
                        ]
                    } : {}}
                    transition={isNudging ? {
                        repeat: Infinity,
                        duration: 2
                    } : {}}
                    className={cn(
                        "pointer-events-auto w-16 h-16 rounded-full flex items-center justify-center relative shadow-2xl overflow-hidden group transition-all duration-500",
                        "bg-gradient-to-br from-rose-500 via-pink-600 to-rose-700",
                        "border-4 border-white/20 shadow-rose-500/40"
                    )}
                >
                    {/* Internal Shimmer */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    <div className="relative z-10">
                        <MessageSquare className="w-8 h-8 text-white group-hover:hidden" />
                        <div className="hidden group-hover:flex items-center justify-center">
                            <Sparkles className="w-8 h-8 text-white animate-spin-slow" />
                        </div>
                    </div>

                    {/* Devil Badge -> Spark Badge */}
                    <div className="absolute top-1 right-1 w-6 h-6 bg-black text-rose-500 flex items-center justify-center rounded-full border border-white/30 shadow-lg">
                        <Zap className="w-3 h-3 fill-current" />
                    </div>
                </motion.button>
            </div>

            <AdvisorChat
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                initialMessage={initialMessage}
            />
        </>
    );
}
