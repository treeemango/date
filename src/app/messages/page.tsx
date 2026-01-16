"use client";

import { useState, useEffect } from "react";
import { DatingHeader } from "@/features/matching/components/DatingHeader";
import { DatingSidebar } from "@/features/matching/components/DatingSidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { MessageDetailModal } from "@/features/matching/components/MessageDetailModal";
import { SubscriptionModal } from "@/features/matching/components/SubscriptionModal";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { profileService } from "@/features/profile/service";
import { Profile } from "@/features/profile/types";

interface MessagePreview {
    id: string;
    name: string;
    image: string;
    preview: string;
    content: string;
    time: string;
    isFree: boolean;
    hasVideo: boolean;
    hasPhoto: boolean;
    isOnline: boolean;
    userId: string;
}

export default function MessagesPage() {
    const [messages, setMessages] = useState<MessagePreview[]>([]);
    const [selectedMessage, setSelectedMessage] = useState<MessagePreview | null>(null);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [modalType, setModalType] = useState<"detail" | "subscription" | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const profiles = await profileService.getDiscoveryProfiles(10);
                const messageData: MessagePreview[] = profiles.map((p: Profile, i: number) => ({
                    id: `m${i}`,
                    name: p.first_name || "User",
                    image: p.photos?.[0] || "/assets/default_avatar.png",
                    preview: p.bio?.substring(0, 25) + "..." || "Hey there! Check out my profile...",
                    content: p.bio || "Hello! I'd love to connect with you. Check out my profile and let's chat!",
                    time: `Today, ${10 + i}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
                    isFree: i < 3,
                    hasVideo: i % 2 === 0,
                    hasPhoto: true,
                    isOnline: i % 3 !== 0,
                    userId: p.user_id,
                }));
                setMessages(messageData);
            } catch (error) {
                console.error("Error fetching messages:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchMessages();
    }, []);

    const handleMessageClick = (msg: MessagePreview) => {
        setSelectedMessage(msg);
        if (isSubscribed) {
            setModalType("detail");
        } else {
            setModalType("subscription");
        }
    };

    return (
        <div className="min-h-screen bg-theme-secondary flex flex-col">
            <DatingHeader />

            <div className="flex-1 flex overflow-hidden">
                <main className="flex-1 overflow-y-auto bg-theme relative">
                    {isLoading && (
                        <div className="absolute inset-0 z-50 flex items-center justify-center bg-theme-secondary/20 backdrop-blur-[1px] pointer-events-none">
                            <Spinner size="lg" className="text-accent" />
                        </div>
                    )}

                    {/* Demo Toggle (Only for testing) */}
                    <div className="bg-theme-secondary/50 px-8 py-2 flex items-center justify-between border-b border-theme-subtle">
                        <span className="text-[10px] text-theme-muted font-bold uppercase">Demo Mode</span>
                        <button
                            onClick={() => setIsSubscribed(!isSubscribed)}
                            className={`text-[10px] px-2 py-1 rounded font-bold transition-colors ${isSubscribed ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500'}`}
                        >
                            {isSubscribed ? "SUBSCRIBED" : "UNSUBSCRIBED"} (Toggle)
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex items-center gap-6 px-8 py-4 border-b border-theme-subtle text-sm font-medium text-theme-muted">
                        <span className="text-theme cursor-pointer border-b-2 border-accent pb-4 -mb-4">All</span>
                        <span className="hover:text-theme cursor-pointer">Unread</span>
                        <span className="hover:text-theme cursor-pointer">Read & Unanswered</span>
                    </div>

                    {/* Message List */}
                    <div className="divide-y divide-theme-subtle">
                        {isLoading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-6 px-8 py-6">
                                    <Skeleton variant="circular" className="w-12 h-12" />
                                    <div className="flex-1 grid grid-cols-12 gap-4">
                                        <div className="col-span-2"><Skeleton className="h-4 w-20" /></div>
                                        <div className="col-span-3"><Skeleton className="h-4 w-32" /></div>
                                        <div className="col-span-7"><Skeleton className="h-4 w-full" /></div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    onClick={() => handleMessageClick(msg)}
                                    className="group flex items-center gap-6 px-8 py-4 hover:bg-theme-secondary transition-colors cursor-pointer"
                                >
                                    <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                                        <img src={msg.image} alt={msg.name} className="w-full h-full object-cover" />
                                        {msg.isOnline && (
                                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-theme rounded-full" />
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0 grid grid-cols-12 gap-4 items-center">
                                        <div className="col-span-2">
                                            <h3 className="font-bold text-theme truncate">{msg.name}</h3>
                                        </div>
                                        <div className="col-span-3">
                                            <p className="font-bold text-theme truncate">{msg.preview}</p>
                                        </div>
                                        <div className="col-span-4">
                                            <p className="text-sm text-theme-muted truncate">{msg.content}</p>
                                        </div>
                                        <div className="col-span-3 flex items-center justify-end gap-3">
                                            {msg.isFree && (
                                                <span className="bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded uppercase">Free</span>
                                            )}
                                            <div className="flex items-center gap-2 text-theme-muted">
                                                {msg.hasVideo && (
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                                        <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" />
                                                    </svg>
                                                )}
                                                {msg.hasPhoto && (
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                                        <path d="M12 9a3.75 3.75 0 100 7.5A3.75 3.75 0 0012 9z" />
                                                        <path fillRule="evenodd" d="M9.344 3.071a49.52 49.52 0 015.312 0c.967.052 1.83.585 2.332 1.39l.821 1.317c.24.383.645.643 1.11.71.386.054.77.113 1.152.177 1.432.239 2.429 1.493 2.429 2.909V18a3 3 0 01-3 3h-15a3 3 0 01-3-3V9.574c0-1.416.997-2.67 2.429-2.909.382-.064.766-.123 1.151-.178a1.56 1.56 0 001.11-.71l.822-1.315a2.742 2.742 0 012.332-1.39zM6.75 12.75a5.25 5.25 0 1110.5 0 5.25 5.25 0 01-10.5 0zm12-4.5a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                                                    </svg>
                                                )}
                                            </div>
                                            <span className="text-[10px] text-theme-muted whitespace-nowrap">{msg.time}</span>
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-theme-muted hover:text-theme">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="mt-20 p-8 border-t border-theme-subtle text-center">
                        <p className="text-[10px] text-theme-muted">Copyright Dating.com 2026. All rights reserved</p>
                        <p className="text-[10px] text-theme-muted mt-2 max-w-2xl mx-auto">This website is operated by SOL Networks Limited, located at 71, Tower Road, SLM 1609, Sliema, Malta Registration No: C70898</p>
                    </div>
                </main>

                <DatingSidebar />
            </div>

            {/* Modals */}
            <MessageDetailModal
                isOpen={modalType === "detail"}
                onClose={() => setModalType(null)}
                message={selectedMessage}
            />
            <SubscriptionModal
                isOpen={modalType === "subscription"}
                onClose={() => setModalType(null)}
            />

            <div className="lg:hidden">
                <BottomNav />
            </div>
        </div>
    );
}
