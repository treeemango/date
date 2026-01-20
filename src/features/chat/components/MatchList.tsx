import { getAvatarUrl } from "@/lib/utils";
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Chat } from "../types";
import { cn } from "@/lib/utils";

interface MatchListProps {
    userId: string;
    onSelectChat: (chat: Chat) => void;
    activeMatchId?: string;
}

export function MatchList({ userId, onSelectChat, activeMatchId }: MatchListProps) {
    const [chats, setChats] = useState<Chat[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMatches = async () => {
            const supabase = createClient();
            // Complex join to get matches + other user's profile
            // For now, simpler query or RPC is better
            const { data, error } = await supabase
                .from('matches')
                .select(`
          id,
          user1_id,
          user2_id,
          created_at
        `)
                .or(`user1_id.eq.${userId},user2_id.eq.${userId}`);

            if (error) {
                console.error("Fetch matches failed:", error);
                return;
            }

            // Transform matches into Chat objects
            const chatPromises = data.map(async (m) => {
                const otherId = m.user1_id === userId ? m.user2_id : m.user1_id;
                const [profileRes, lastMsgRes] = await Promise.all([
                    supabase.from('profiles').select('*').eq('user_id', otherId).single(),
                    supabase.from('messages')
                        .select('*')
                        .eq('match_id', m.id)
                        .order('created_at', { ascending: false })
                        .limit(1)
                        .maybeSingle()
                ]);

                return {
                    match_id: m.id,
                    recipient: profileRes.data,
                    last_message: lastMsgRes.data,
                } as Chat;
            });

            const results = await Promise.all(chatPromises);
            setChats(results);
            setLoading(false);
        };

        fetchMatches();

        // Subscribe to NEW messages for ANY match this user has
        const supabase = createClient();
        const channel = supabase
            .channel(`match_list:${userId}`)
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'messages' },
                (payload) => {
                    const newMsg = payload.new as any;
                    setChats((prev) => {
                        // Only update if this message belongs to one of our matches
                        const updated = prev.map((chat) => {
                            if (chat.match_id === newMsg.match_id) {
                                return { ...chat, last_message: newMsg };
                            }
                            return chat;
                        });

                        // Re-order chats to put most recent at top
                        return updated.sort((a, b) => {
                            const timeA = a.last_message?.created_at || '0';
                            const timeB = b.last_message?.created_at || '0';
                            return new Date(timeB).getTime() - new Date(timeA).getTime();
                        });
                    });
                }
            )
            .subscribe();

        return () => {
            channel.unsubscribe();
        };
    }, [userId]);

    if (loading) return <div className="p-4 space-y-4 bg-theme-card/50">
        {[1, 2, 3].map(i => <div key={i} className="h-16 bg-theme-secondary/30 rounded-2xl animate-pulse" />)}
    </div>;

    return (
        <div className="flex flex-col h-full overflow-y-auto bg-theme-card border-r border-theme-subtle shadow-2xl">
            <div className="p-6">
                <h2 className="text-xl font-black text-theme tracking-tight uppercase">Matches</h2>
            </div>
            <div className="flex-1">
                {chats.length > 0 ? (
                    chats.map((chat) => (
                        <button
                            key={chat.match_id}
                            onClick={() => onSelectChat(chat)}
                            className={cn(
                                "w-full p-4 flex items-center gap-4 transition-all hover:bg-theme-hover border-l-4 border-transparent group",
                                activeMatchId === chat.match_id && "bg-theme-secondary border-accent"
                            )}
                        >
                            <div className="h-14 w-14 rounded-2xl overflow-hidden bg-theme-secondary shrink-0 border border-theme-subtle group-hover:scale-105 transition-transform">
                                <img
                                    src={chat.recipient.photos?.[0] || getAvatarUrl(chat.recipient.first_name)}
                                    alt={chat.recipient.first_name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-black text-theme text-sm uppercase tracking-tighter">{chat.recipient.first_name}</p>
                                <p className="text-xs text-theme-muted truncate font-medium opacity-60">
                                    {chat.last_message?.content || "Start a conversation..."}
                                </p>
                            </div>
                        </button>
                    ))
                ) : (
                    <div className="p-8 text-center text-theme-muted italic text-sm">
                        No matches yet. Keep swiping!
                    </div>
                )}
            </div>
        </div>
    );
}
