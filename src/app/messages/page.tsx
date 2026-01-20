"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { chatService } from "@/features/chat/service";
import { Chat } from "@/features/chat/types";
import { createClient } from "@/lib/supabase/client";
import { getAvatarUrl, cn } from "@/lib/utils";

// Dynamic imports for heavy components - these won't block initial page load
const DatingHeader = dynamic(() => import("@/features/matching/components/DatingHeader").then(m => ({ default: m.DatingHeader })));
const DatingSidebar = dynamic(() => import("@/features/matching/components/DatingSidebar").then(m => ({ default: m.DatingSidebar })));
const BottomNav = dynamic(() => import("@/components/layout/BottomNav").then(m => ({ default: m.BottomNav })));
const MessageDetailModal = dynamic(() => import("@/features/matching/components/MessageDetailModal").then(m => ({ default: m.MessageDetailModal })));
const SubscriptionModal = dynamic(() => import("@/features/matching/components/SubscriptionModal").then(m => ({ default: m.SubscriptionModal })));

export default function MessagesPage() {
    const router = useRouter();
    const [userId, setUserId] = useState<string | null>(null);
    const [chats, setChats] = useState<Chat[]>([]);
    const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [modalType, setModalType] = useState<"detail" | "subscription" | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"all" | "unread" | "unanswered">("all");

    useEffect(() => {
        const supabase = createClient();

        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUserId(user.id);
                loadChats(user.id);
            } else {
                router.push('/sign-in');
            }
        };

        const loadChats = async (uid: string) => {
            try {
                const data = await chatService.getUserChats(uid);
                setChats(data.sort((a, b) => {
                    const timeA = a.last_message?.created_at || '0';
                    const timeB = b.last_message?.created_at || '0';
                    return new Date(timeB).getTime() - new Date(timeA).getTime();
                }));
            } catch (error) {
                console.error("Error loading chats:", error);
            } finally {
                setIsLoading(false);
            }
        };

        init();

        // Realtime updates
        const channel = supabase
            .channel('inbox_realtime')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'messages' },
                async (payload) => {
                    const newMsg = payload.new as any;
                    setChats((prev) => {
                        const existingMatch = prev.find(c => c.match_id === newMsg.match_id);
                        if (existingMatch) {
                            const updated = prev.map(c => {
                                if (c.match_id === newMsg.match_id) {
                                    return { ...c, last_message: newMsg };
                                }
                                return c;
                            });
                            return updated.sort((a, b) => {
                                const tA = a.last_message?.created_at || '0';
                                const tB = b.last_message?.created_at || '0';
                                return new Date(tB).getTime() - new Date(tA).getTime();
                            });
                        }
                        // For new matches, we'd ideally fetch the profile too
                        return prev;
                    });
                }
            )
            .subscribe();

        return () => { channel.unsubscribe(); };
    }, [router]);

    const filteredChats = useMemo(() => {
        if (activeTab === "all") return chats;
        if (activeTab === "unread") return chats.filter(c => c.last_message && !c.last_message.is_read && c.last_message.sender_id !== userId);
        if (activeTab === "unanswered") return chats.filter(c => c.last_message && c.last_message.sender_id !== userId);
        return chats;
    }, [chats, activeTab, userId]);

    const handleChatClick = (chat: Chat) => {
        setSelectedChat(chat);
        router.push(`/profile/chat?id=${chat.recipient.user_id}`);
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

                    {/* Navigation Tabs */}
                    <div className="flex items-center gap-8 px-8 border-b border-theme-subtle text-[11px] font-black uppercase tracking-widest text-theme-muted">
                        <span
                            onClick={() => setActiveTab("all")}
                            className={cn("py-5 cursor-pointer border-b-2 transition-all", activeTab === "all" ? "text-accent border-accent font-black" : "border-transparent hover:text-theme")}
                        >
                            All
                        </span>
                        <span
                            onClick={() => setActiveTab("unread")}
                            className={cn("py-5 cursor-pointer border-b-2 transition-all", activeTab === "unread" ? "text-accent border-accent font-black" : "border-transparent hover:text-theme")}
                        >
                            Unread
                        </span>
                        <span
                            onClick={() => setActiveTab("unanswered")}
                            className={cn("py-5 cursor-pointer border-b-2 transition-all", activeTab === "unanswered" ? "text-accent border-accent font-black" : "border-transparent hover:text-theme")}
                        >
                            Read & Unanswered
                        </span>
                    </div>

                    {/* Message List */}
                    <div className="divide-y divide-theme-subtle">
                        {isLoading ? (
                            Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-6 px-8 py-6">
                                    <Skeleton variant="circular" className="w-14 h-14" />
                                    <div className="flex-1 space-y-3">
                                        <Skeleton className="h-4 w-1/4" />
                                        <Skeleton className="h-4 w-3/4" />
                                    </div>
                                </div>
                            ))
                        ) : filteredChats.length > 0 ? (
                            filteredChats.map((chat) => (
                                <div
                                    key={chat.match_id}
                                    onClick={() => handleChatClick(chat)}
                                    className="group flex items-center gap-6 px-8 py-5 hover:bg-theme-secondary transition-all cursor-pointer border-l-4 border-transparent hover:border-accent"
                                >
                                    <div className="relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 border border-theme-subtle shadow-lg group-hover:scale-105 transition-transform">
                                        <img
                                            src={chat.recipient.photos?.[0] || getAvatarUrl(chat.recipient.first_name)}
                                            alt={chat.recipient.first_name}
                                            className="w-full h-full object-cover"
                                        />
                                        {chat.recipient.online && (
                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-theme rounded-full shadow-lg" />
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0 grid grid-cols-12 gap-x-2 gap-y-1 items-center">
                                        <div className="col-span-8 lg:col-span-3">
                                            <h3 className="font-black text-theme truncate uppercase tracking-tighter text-sm">{chat.recipient.first_name}</h3>
                                            <div className="lg:hidden">
                                                <p className={cn("text-[10px] truncate mt-0.5", !chat.last_message?.is_read && chat.last_message?.sender_id !== userId ? "font-black text-theme" : "text-theme-muted font-medium")}>
                                                    {chat.last_message?.content || "Click to start chatting..."}
                                                </p>
                                            </div>
                                            <div className="hidden lg:flex items-center gap-1.5 mt-0.5">
                                                <div className={cn("w-1.5 h-1.5 rounded-full", chat.recipient.online ? "bg-emerald-500" : "bg-zinc-600")} />
                                                <span className="text-[9px] font-bold text-theme-muted uppercase tracking-widest">{chat.recipient.online ? 'Online' : 'Offline'}</span>
                                            </div>
                                        </div>
                                        <div className="hidden lg:block col-span-3">
                                            <p className={cn("text-xs truncate transition-colors", !chat.last_message?.is_read && chat.last_message?.sender_id !== userId ? "font-black text-theme" : "text-theme-muted font-medium")}>
                                                {chat.last_message?.content || "Click to start chatting..."}
                                            </p>
                                        </div>
                                        <div className="hidden lg:flex col-span-3 items-center gap-2">
                                            <span className="bg-accent/10 text-accent text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-tighter border border-accent/20">Free</span>
                                            <div className="flex items-center gap-2 text-theme-muted opacity-40 shrink-0">
                                                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" /></svg>
                                                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 9a3.75 3.75 0 100 7.5A3.75 3.75 0 0012 9z" /><path fillRule="evenodd" d="M9.344 3.071a49.52 49.52 0 015.312 0c.967.052 1.83.585 2.332 1.39l.821 1.317c.24.383.645.643 1.11.71.386.054.77.113 1.152.177 1.432.239 2.429 1.493 2.429 2.909V18a3 3 0 01-3 3h-15a3 3 0 01-3-3V9.574c0-1.416.997-2.67 2.429-2.909.382-.064.766-.123 1.151-.178a1.56 1.56 0 001.11-.71l.822-1.315a2.742 2.742 0 012.332-1.39zM6.75 12.75a5.25 5.25 0 1110.5 0 5.25 5.25 0 01-10.5 0zm12-4.5a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" /></svg>
                                            </div>
                                        </div>
                                        <div className="col-span-4 lg:col-span-3 flex items-center justify-end gap-3">
                                            <span className="text-[9px] text-theme-muted font-bold whitespace-nowrap opacity-60 uppercase">
                                                {chat.last_message ? new Date(chat.last_message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'No activity'}
                                            </span>
                                            {!chat.last_message?.is_read && chat.last_message?.sender_id !== userId && (
                                                <div className="w-2.5 h-2.5 bg-accent rounded-full shadow-lg shadow-accent/40 animate-pulse" />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-32 text-center">
                                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-theme-secondary/30 mb-4">
                                    <svg className="w-10 h-10 text-theme-muted opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                                </div>
                                <p className="text-theme-muted italic text-sm">Your inbox is empty. Start discovering people!</p>
                            </div>
                        )}
                    </div>

                    <div className="mt-20 p-8 border-t border-theme-subtle text-center">
                        <p className="text-[10px] text-theme-muted font-bold uppercase tracking-widest opacity-40">Copyright Dating.com 2026. All rights reserved</p>
                        <p className="text-[10px] text-theme-muted mt-2 max-w-2xl mx-auto opacity-30">This website is operated by SOL Networks Limited, located at 71, Tower Road, SLM 1609, Sliema, Malta Registration No: C70898</p>
                    </div>
                </main>

                <DatingSidebar />
            </div>

            {/* Modals */}
            {selectedChat && (
                <MessageDetailModal
                    isOpen={modalType === "detail"}
                    onClose={() => setModalType(null)}
                    message={{
                        name: selectedChat.recipient.first_name,
                        image: selectedChat.recipient.photos?.[0] || getAvatarUrl(selectedChat.recipient.first_name),
                        content: selectedChat.last_message?.content || "",
                        user_id: selectedChat.recipient.user_id
                    }}
                    onReply={(id) => {
                        setModalType(null);
                        router.push(`/profile/chat?id=${id}`);
                    }}
                />
            )}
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
