"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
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

            // Transform matches into Chat objects (fetching other profiles separately or using join)
            // For MVP, we'll map them. In production, use a single View or RPC join.
            const chatPromises = data.map(async (m) => {
                const otherId = m.user1_id === userId ? m.user2_id : m.user1_id;
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('user_id', otherId)
                    .single();

                return {
                    match_id: m.id,
                    recipient: profile,
                } as Chat;
            });

            const results = await Promise.all(chatPromises);
            setChats(results);
            setLoading(false);
        };

        fetchMatches();
    }, [userId]);

    if (loading) return <div className="p-4 animate-pulse space-y-4">
        {[1, 2, 3].map(i => <div key={i} className="h-16 bg-zinc-100 rounded-2xl" />)}
    </div>;

    return (
        <div className="flex flex-col h-full overflow-y-auto bg-white border-r border-zinc-100">
            <div className="p-6">
                <h2 className="text-xl font-bold text-zinc-900">Matches</h2>
            </div>
            <div className="flex-1">
                {chats.length > 0 ? (
                    chats.map((chat) => (
                        <button
                            key={chat.match_id}
                            onClick={() => onSelectChat(chat)}
                            className={cn(
                                "w-full p-4 flex items-center gap-4 transition-colors hover:bg-zinc-50 border-l-4 border-transparent",
                                activeMatchId === chat.match_id && "bg-zinc-50 border-rose-500"
                            )}
                        >
                            <div className="h-12 w-12 rounded-full overflow-hidden bg-zinc-200 shrink-0">
                                <img
                                    src={chat.recipient.photos[0] || "/placeholder-avatar.png"}
                                    alt={chat.recipient.first_name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-semibold text-zinc-900">{chat.recipient.first_name}</p>
                                <p className="text-sm text-zinc-500 truncate">
                                    {chat.last_message?.content || "Start a conversation..."}
                                </p>
                            </div>
                        </button>
                    ))
                ) : (
                    <div className="p-8 text-center text-zinc-500 italic">
                        No matches yet. Keep swiping!
                    </div>
                )}
            </div>
        </div>
    );
}
