"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";
import { Skeleton } from "@/components/ui/Skeleton";
import Link from "next/link";
import { getAvatarUrl } from "@/lib/utils";
import { useRouter } from "next/navigation";

interface MobileModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

export const MobileModalBase = ({ isOpen, onClose, title, children }: MobileModalProps) => (
    <AnimatePresence>
        {isOpen && (
            <>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
                />
                <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="fixed inset-x-0 bottom-0 bg-[#f8f9fa] rounded-t-[32px] z-[101] max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
                >
                    <div className="p-4 flex flex-col items-center">
                        <div className="w-12 h-1.5 bg-gray-300 rounded-full mb-4" />
                        <div className="w-full flex justify-between items-center px-4 mb-4">
                            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6 text-gray-400">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-8">
                        {children}
                    </div>
                </motion.div>
            </>
        )}
    </AnimatePresence>
);

export const ChatRequestsModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!isOpen) return;
        const fetchRequests = async () => {
            try {
                const data = await profileService.getDiscoveryProfiles(10);
                setProfiles(data);
            } catch (error) {
                console.error("Error fetching chat requests:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchRequests();
    }, [isOpen]);

    return (
        <MobileModalBase isOpen={isOpen} onClose={onClose} title="Chat Requests">
            <div className="space-y-4">
                {isLoading ? (
                    Array(5).fill(0).map((_, i) => (
                        <div key={i} className="flex items-center gap-4 bg-white p-4 rounded-2xl">
                            <Skeleton className="w-14 h-14 rounded-2xl" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-3 w-32" />
                            </div>
                            <Skeleton className="h-8 w-20 rounded-xl" />
                        </div>
                    ))
                ) : (
                    profiles.map((profile) => (
                        <div key={profile.user_id} className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 group">
                            <div className="relative">
                                <img src={profile.photos?.[0] || getAvatarUrl(profile.first_name)} alt={profile.first_name} className="w-14 h-14 rounded-2xl object-cover" />
                                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-gray-900">{profile.first_name}</h4>
                                <p className="text-xs text-gray-500 truncate">is inviting you to Video...</p>
                            </div>
                            <Link
                                href={`/profile/chat?id=${profile.user_id}`}
                                onClick={onClose}
                                className="bg-[#00d084] hover:bg-[#00b573] text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                            >
                                ACCEPT
                            </Link>
                        </div>
                    ))
                )}
            </div>
        </MobileModalBase>
    );
};

export const CreditPaywallModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => (
    <MobileModalBase isOpen={isOpen} onClose={onClose} title="Subscription Options">
        <div className="space-y-6">
            <div className="bg-gradient-to-br from-rose-500 to-pink-600 rounded-3xl p-6 text-white text-center shadow-lg">
                <span className="text-[10px] font-bold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full mb-4 inline-block">Best Value</span>
                <h3 className="text-2xl font-bold mb-2">Premium Membership</h3>
                <p className="text-sm opacity-90 mb-6">Unlock all features and get 1,000 credits monthly</p>
                <button className="w-full bg-white text-rose-500 font-bold py-4 rounded-2xl shadow-md hover:bg-gray-50 transition-colors uppercase tracking-wider text-sm">
                    Connect Now
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {[
                    { amount: 150, price: "$9.99", label: "Starter Pack" },
                    { amount: 500, price: "$24.99", label: "Popular Choice" },
                    { amount: 1500, price: "$59.99", label: "Power User" }
                ].map((pack) => (
                    <div key={pack.amount} className="flex justify-between items-center bg-white p-5 rounded-3xl border border-gray-100 shadow-sm hover:border-emerald-300 transition-colors cursor-pointer group">
                        <div>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">{pack.label}</p>
                            <h4 className="text-xl font-black text-gray-900">{pack.amount} <span className="text-sm font-bold text-gray-400">CREDITS</span></h4>
                        </div>
                        <div className="text-right">
                            <button className="bg-gray-50 group-hover:bg-[#00d084] group-hover:text-white text-gray-900 font-bold px-6 py-2.5 rounded-2xl transition-all">
                                {pack.price}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest font-medium px-4">
                Secure transaction guaranteed. Membership auto-renews until cancelled.
            </p>
        </div>
    </MobileModalBase>
);

export const AccountProfileModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const router = useRouter();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!isOpen) return;
        const loadProfile = async () => {
            try {
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    const data = await profileService.getProfile(user.id);
                    setProfile(data);
                }
            } catch (error) {
                console.error("Error loading account profile:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadProfile();
    }, [isOpen]);

    const handleSignOut = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        onClose();
        router.push("/sign-in");
        router.refresh();
    };

    const name = profile?.first_name || "User";
    const image = profile?.photos?.[0] || getAvatarUrl(name);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200]"
                    />
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 30, stiffness: 300 }}
                        className="fixed inset-y-0 right-0 w-[85%] bg-white z-[201] shadow-2xl flex flex-col"
                    >
                        <div className="p-6 flex flex-col items-center">
                            <div className="w-full flex justify-end mb-4">
                                <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors border border-gray-100 shadow-sm">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-white shadow-lg mb-4 bg-gray-100">
                                {isLoading ? (
                                    <Skeleton className="w-full h-full" />
                                ) : (
                                    <img src={image} alt={name} className="w-full h-full object-cover" />
                                )}
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">
                                {isLoading ? <Skeleton className="h-6 w-32" /> : name}
                            </h2>
                            <div className="text-xs text-gray-400 font-medium mb-8">
                                {isLoading ? <Skeleton className="h-3 w-40 mt-1" /> : `ID: ${profile?.user_id.slice(0, 8) || "..."}`}
                            </div>

                            <div className="w-full relative px-4 mb-10">
                                <div className="bg-rose-500 rounded-xl p-4 text-center relative overflow-hidden group shadow-lg shadow-rose-200 active:scale-[0.98] transition-all">
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-black text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm">
                                        Save 66%
                                    </div>
                                    <span className="text-white font-black text-sm uppercase tracking-wider">Upgrade Account</span>
                                </div>
                            </div>

                            <nav className="w-full flex flex-col">
                                {([
                                    { label: "My Profile", icon: null, href: "/profile" },
                                    { label: "Let's mingle", icon: null },
                                    { label: "Today I am", icon: "💋" },
                                    { label: "Our Dating Network", icon: "🌐" },
                                    { label: "Presents", icon: null, color: "text-gray-400" },
                                    { label: "Settings", icon: null, color: "text-gray-400", href: "/settings" },
                                    { label: "Live Support", icon: null, color: "text-gray-400" },
                                    { label: "Help Center", icon: null, color: "text-gray-400" },
                                    { label: "Promotional Code", icon: null, color: "text-gray-400" },
                                    { label: "Terms & Privacy", icon: null, color: "text-gray-400 underline decoration-dotted" },
                                    { label: "Sign out", icon: null, color: "text-rose-500", onClick: handleSignOut },
                                ] as any[]).map((item, idx) => (
                                    item.href ? (
                                        <Link
                                            key={idx}
                                            href={item.href}
                                            onClick={onClose}
                                            className={`w-full text-center py-3 text-sm font-bold ${item.color || "text-gray-700"} hover:bg-gray-50 rounded-xl transition-colors flex items-center justify-center gap-2`}
                                        >
                                            {item.icon && <span>{item.icon}</span>}
                                            {item.label}
                                        </Link>
                                    ) : (
                                        <button
                                            key={idx}
                                            onClick={item.onClick}
                                            className={`w-full text-center py-3 text-sm font-bold ${item.color || "text-gray-700"} hover:bg-gray-50 rounded-xl transition-colors flex items-center justify-center gap-2`}
                                        >
                                            {item.icon && <span>{item.icon}</span>}
                                            {item.label}
                                        </button>
                                    )
                                ))}
                            </nav>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
