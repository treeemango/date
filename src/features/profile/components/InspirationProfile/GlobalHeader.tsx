"use client";

import { Menu, Search, Mail, Heart, Globe, ChevronDown, User } from "lucide-react";
import { useState } from "react";
import { TokenPurchaseModal } from "@/features/chat/components/TokenPurchaseModal";

export function GlobalHeader() {
    const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);

    return (
        <header className="bg-black text-white h-12 flex items-center justify-between px-3 border-b border-white/10 text-[11px] font-bold uppercase tracking-tight shrink-0">
            {/* Left: Hamburger & Logo */}
            <div className="flex items-center gap-4">
                <Menu className="w-5 h-5 cursor-pointer hover:text-rose-500 transition-colors" />
                <div className="flex items-center gap-1 cursor-pointer">
                    <span className="text-xl font-black italic tracking-tighter">CHAT<span className="text-rose-600">CENTER</span></span>
                </div>
            </div>

            {/* Center: Nav Links */}
            <nav className="hidden lg:flex items-center gap-6 h-full font-black">
                <LinkItem label="Live Cams" />
                <LinkItem label="S1M Challenge" badge="NEW" badgeColor="bg-yellow-400 text-black" />
                <LinkItem label="New Models" />
                <LinkItem label="Promotions" badge="2" badgeColor="bg-rose-500 text-white" />
                <div className="flex items-center gap-3 ml-4">
                    <CoinIcon />
                    <Mail className="w-4 h-4 opacity-60 hover:opacity-100 cursor-pointer" />
                    <Heart className="w-4 h-4 opacity-60 hover:opacity-100 cursor-pointer" />
                </div>
            </nav>

            {/* Right: Actions */}
            <div className="flex items-center gap-4 h-full">
                <button
                    onClick={() => setIsTokenModalOpen(true)}
                    className="hover:text-rose-500 transition-colors"
                >
                    Get Tokens
                </button>
                <div className="h-4 w-px bg-white/10" />

                <div className="flex items-center gap-1.5 cursor-pointer hover:text-rose-500 transition-colors">
                    <span>EN</span>
                    <img src="https://flagcdn.com/w20/us.png" alt="US" className="w-4 h-3 object-cover rounded-[1px]" />
                    <ChevronDown className="w-3 h-3 opacity-60" />
                </div>

                <div className="h-4 w-px bg-white/10" />

                <div className="flex items-center gap-1.5 cursor-pointer hover:text-rose-500 transition-colors">
                    <User className="w-4 h-4" />
                    <span>Login</span>
                </div>

                <button className="bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-1.5 rounded font-black text-[10px] shadow-lg transition-all active:scale-95">
                    Join Now for FREE
                </button>
            </div>

            <TokenPurchaseModal
                isOpen={isTokenModalOpen}
                onClose={() => setIsTokenModalOpen(false)}
            />
        </header>
    );
}

function LinkItem({ label, badge, badgeColor }: { label: string; badge?: string; badgeColor?: string }) {
    return (
        <div className="relative group cursor-pointer h-full flex items-center px-1 border-b-2 border-transparent hover:border-rose-500 transition-all">
            <span className="group-hover:text-rose-500 transition-colors">{label}</span>
            {badge && (
                <span className={`absolute -top-1 -right-4 px-1 py-0.5 rounded-[2px] text-[7px] leading-none font-black ${badgeColor || "bg-rose-500"}`}>
                    {badge}
                </span>
            )}
        </div>
    );
}

function CoinIcon() {
    return (
        <div className="w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-black shadow-inner border border-yellow-600/20">
            <div className="w-2.5 h-2.5 border-2 border-black/20 rounded-full" />
        </div>
    );
}
