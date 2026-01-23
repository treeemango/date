"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Zap, Trophy, Crown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface TokenTier {
    id: string;
    name: string;
    tokens: number;
    bonus?: number;
    price: string;
    icon: React.ReactNode;
    color: string;
    popular?: boolean;
}

const TOKEN_TIERS: TokenTier[] = [
    {
        id: "tease",
        name: "Tease Pack",
        tokens: 100,
        price: "$4.99",
        icon: <Zap className="w-5 h-5" />,
        color: "from-blue-500 to-indigo-600",
    },
    {
        id: "player",
        name: "Player Pack",
        tokens: 500,
        bonus: 100,
        price: "$19.99",
        popular: true,
        icon: <Trophy className="w-6 h-6" />,
        color: "from-rose-500 to-pink-600",
    },
    {
        id: "whale",
        name: "Whale Pack",
        tokens: 1500,
        price: "$49.99",
        icon: <Crown className="w-7 h-7" />,
        color: "from-amber-400 to-orange-600",
    },
    {
        id: "legend",
        name: "Legend Pack",
        tokens: 2500,
        price: "$79.99",
        icon: <Sparkles className="w-8 h-8" />,
        color: "from-purple-500 to-fuchsia-600",
    }
];

interface TokenPurchaseModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function TokenPurchaseModal({ isOpen, onClose }: TokenPurchaseModalProps) {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="relative w-full max-w-2xl bg-slate-900 border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl"
                >
                    {/* Header Image/Pattern */}
                    <div className="h-32 bg-linear-to-br from-rose-500/20 to-purple-600/20 relative flex items-center justify-center">
                        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
                        <div className="text-center z-10">
                            <h2 className="text-3xl font-black italic tracking-tighter text-white">GET <span className="text-rose-500">TOKENS</span></h2>
                            <p className="text-[10px] font-bold text-white/60 uppercase tracking-[0.2em] mt-1">Unlock Premium Content & AI Secrets</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 p-2 rounded-full bg-black/20 text-white/60 hover:text-white hover:bg-black/40 transition-all"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="p-6 sm:p-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {TOKEN_TIERS.map((tier) => (
                                <motion.button
                                    key={tier.id}
                                    whileHover={{ y: -4, scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className={cn(
                                        "relative group p-6 rounded-3xl border transition-all flex flex-col items-start gap-4 text-left overflow-hidden",
                                        tier.popular
                                            ? "bg-slate-800/80 border-rose-500/50 shadow-lg shadow-rose-500/10"
                                            : "bg-slate-800/40 border-white/5 hover:border-white/10"
                                    )}
                                >
                                    {tier.popular && (
                                        <div className="absolute top-0 right-0 bg-rose-500 text-white text-[9px] font-black px-4 py-1 rounded-bl-xl uppercase tracking-tighter">
                                            Most Popular
                                        </div>
                                    )}

                                    <div className={cn(
                                        "w-12 h-12 rounded-2xl flex items-center justify-center text-white bg-linear-to-br",
                                        tier.color
                                    )}>
                                        {tier.icon}
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-2xl font-black text-white">{tier.tokens.toLocaleString()}</span>
                                            <span className="text-xs font-bold text-white/40 uppercase tracking-tighter">Tokens</span>
                                        </div>
                                        {tier.bonus && (
                                            <div className="flex items-center gap-1 mt-0.5">
                                                <span className="text-[10px] font-black text-green-400 uppercase">+{tier.bonus} Bonus</span>
                                                <div className="w-1 h-1 rounded-full bg-green-400" />
                                                <span className="text-[10px] font-black text-green-400 uppercase">Best Value</span>
                                            </div>
                                        )}
                                        <p className="text-[10px] font-bold text-white/40 uppercase mt-2">{tier.name}</p>
                                    </div>

                                    <div className="flex items-center justify-between w-full mt-4">
                                        <span className="text-xl font-black text-white">{tier.price}</span>
                                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-all">
                                            <Check className="w-4 h-4 opacity-0 group-hover:opacity-100" />
                                        </div>
                                    </div>
                                </motion.button>
                            ))}
                        </div>

                        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="flex -space-x-2">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center overflow-hidden">
                                            <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="" className="w-full h-full object-cover opacity-60" />
                                        </div>
                                    ))}
                                </div>
                                <p className="text-[10px] font-bold text-white/40 uppercase tracking-tight">
                                    Join <span className="text-white">12,400+</span> users unlocking premium content
                                </p>
                            </div>

                            <p className="text-[9px] font-medium text-white/20 uppercase tracking-widest">
                                Secure Payment via Stripe / M-Pesa
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
