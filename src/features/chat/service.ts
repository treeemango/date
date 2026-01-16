import { supabase } from "@/lib/supabase";
import { Message } from "./types";

export const chatService = {
    /**
     * Fetches message history for a specific match
     */
    async getMessages(matchId: string): Promise<Message[]> {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .eq('match_id', matchId)
            .order('created_at', { ascending: true });

        if (error) throw error;
        return data || [];
    },

    /**
     * Sends a message to a match
     */
    async sendMessage(matchId: string, senderId: string, content: string): Promise<Message> {
        const { data, error } = await supabase
            .from('messages')
            .insert({
                match_id: matchId,
                sender_id: senderId,
                content: content,
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Subscribes to real-time message updates for a specific match
     */
    subscribeToMessages(matchId: string, onNewMessage: (message: Message) => void) {
        return supabase
            .channel(`match:${matchId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `match_id=eq.${matchId}`,
                },
                (payload) => {
                    onNewMessage(payload.new as Message);
                }
            )
            .subscribe();
    },

    /**
     * Marks all messages in a match as read
     */
    async markAsRead(matchId: string, userId: string) {
        const { error } = await supabase
            .from('messages')
            .update({ is_read: true })
            .eq('match_id', matchId)
            .neq('sender_id', userId);

        if (error) throw error;
    },

    /**
     * Subscribes to presence updates for a match (online/typing)
     */
    subscribeToPresence(matchId: string, userId: string, onUpdate: (presenceState: any) => void) {
        const channel = supabase.channel(`presence:${matchId}`, {
            config: {
                presence: {
                    key: userId,
                },
            },
        });

        channel
            .on('presence', { event: 'sync' }, () => {
                onUpdate(channel.presenceState());
            })
            .subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    await channel.track({
                        online_at: new Date().toISOString(),
                        typing: false,
                    });
                }
            });

        return channel;
    },

    /**
     * Updates typing status in the presence channel
     */
    async setTypingStatus(channel: any, isTyping: boolean) {
        await channel.track({
            online_at: new Date().toISOString(),
            typing: isTyping,
        });
    },

    /**
     * Reports a user for safety reasons
     */
    async reportUser(reporterId: string, reportedId: string, reason: string) {
        const { error } = await supabase
            .from('reports')
            .insert({ reporter_id: reporterId, reported_id: reportedId, reason });
        if (error) throw error;
    }
};
