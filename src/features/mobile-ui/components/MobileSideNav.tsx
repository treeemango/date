"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Gift, Radio, Users, Smartphone, Video, Camera, Trophy, Medal, Crown } from "lucide-react";
import Link from "next/link";

interface MobileSideNavProps {
    isOpen: boolean;
    onClose: () => void;
}

const MENU_ITEMS = [
    { icon: Gift, label: "Promotions", badge: "2", href: "#" },
    { icon: Radio, label: "Live Cams", active: true, href: "#" },
    { icon: Smartphone, label: "Mobile Live", href: "#" },
    { icon: Video, label: "Video Call", href: "#" },
    { icon: Camera, label: "Stories", href: "#" },
];

const SECONDARY_ITEMS = [
    { icon: Trophy, label: "$1M Challenge", badge: "NEW", href: "#" },
    { icon: Medal, label: "Top Models", href: "#" },
    { icon: Crown, label: "Club Elite", href: "#" },
];

export function MobileSideNav({ isOpen, onClose }: MobileSideNavProps) {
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
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100]"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="fixed inset-y-0 left-0 w-[280px] bg-[#800000] z-[101] shadow-2xl flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 h-16 border-b border-[#990000]/30 shadow-sm">
                            <div className="flex items-center gap-1.5">
                                <span className="text-white font-black text-lg tracking-tighter uppercase italic">LIVE<span className="text-white/70">JASMIN</span></span>
                            </div>
                            <button onClick={onClose} className="p-1 text-white hover:bg-white/10 rounded-lg transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Sign Up / Login Buttons */}
                        <div className="p-4 space-y-3">
                            <Link
                                href="/sign-up"
                                onClick={onClose}
                                className="w-full bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-black font-black py-4 rounded-lg shadow-lg flex items-center justify-center text-sm uppercase tracking-wider transition-all active:scale-95"
                            >
                                Sign up FREE
                            </Link>
                            <div className="relative flex items-center justify-center">
                                <div className="absolute inset-x-0 h-px bg-white/10" />
                                <span className="relative bg-[#800000] px-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">OR</span>
                            </div>
                            <Link
                                href="/sign-in"
                                onClick={onClose}
                                className="w-full bg-[#660000] border border-white/10 text-white font-bold py-3.5 rounded-lg flex items-center justify-center text-sm uppercase tracking-wider transition-all active:scale-95 hover:bg-[#4d0000]"
                            >
                                Login
                            </Link>
                        </div>

                        {/* Navigation Items */}
                        <nav className="flex-1 overflow-y-auto no-scrollbar py-2">
                            <div className="space-y-0.5">
                                {MENU_ITEMS.map((item) => (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        onClick={onClose}
                                        className={`flex items-center justify-between px-4 py-3.5 transition-colors group ${item.active ? "bg-[#cc0000] border-l-4 border-amber-400" : "hover:bg-[#990000]"
                                            }`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <item.icon className={`w-5 h-5 ${item.active ? "text-white" : "text-gray-300 group-hover:text-white"}`} />
                                            <span className={`text-sm font-bold ${item.active ? "text-white" : "text-gray-200 group-hover:text-white"}`}>
                                                {item.label}
                                            </span>
                                        </div>
                                        {item.badge && (
                                            <span className="bg-amber-400 text-black text-[10px] font-black h-5 w-5 flex items-center justify-center rounded-full shadow-sm">
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                ))}
                            </div>

                            <div className="my-4 border-t border-[#990000]/30" />

                            <div className="space-y-0.5">
                                {SECONDARY_ITEMS.map((item) => (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        onClick={onClose}
                                        className="flex items-center justify-between px-4 py-3.5 hover:bg-[#990000] transition-colors group"
                                    >
                                        <div className="flex items-center gap-4">
                                            <item.icon className="w-5 h-5 text-gray-300 group-hover:text-white" />
                                            <span className="text-sm font-bold text-gray-200 group-hover:text-white">
                                                {item.label}
                                            </span>
                                        </div>
                                        {item.badge && (
                                            <span className="bg-amber-400 text-black text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-sm">
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                ))}
                            </div>
                        </nav>

                        {/* Footer */}
                        <div className="p-6 border-t border-[#990000]/30 flex flex-col items-center">
                            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest text-center opacity-50">
                                © 2026 Dating.com <br /> All Rights Reserved
                            </p>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
