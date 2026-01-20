import { createClient } from "@/lib/supabase/client";
import { Message, Chat } from "./types";

const getSupabase = () => createClient();

export const chatService = {
    /**
     * Fetches message history for a specific match
     */
    async getMessages(matchId: string): Promise<Message[]> {
        const supabase = getSupabase();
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
    async sendMessage(
        matchId: string,
        senderId: string,
        content: string,
        mediaUrl?: string,
        mediaType?: 'image' | 'video' | 'audio'
    ): Promise<Message> {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('messages')
            .insert({
                match_id: matchId,
                sender_id: senderId,
                content: content,
                media_url: mediaUrl,
                media_type: mediaType,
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
        const supabase = getSupabase();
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
        const supabase = getSupabase();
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
        const supabase = getSupabase();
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
        const supabase = getSupabase();
        const { error } = await supabase
            .from('reports')
            .insert({ reporter_id: reporterId, reported_id: reportedId, reason });
        if (error) throw error;
    },

    /**
     * Gets an existing match or creates a new one between two users
     */
    async getOrCreateMatch(user1Id: string, user2Id: string): Promise<string> {
        // user1_id must be less than user2_id per database constraint
        const [id1, id2] = user1Id < user2Id ? [user1Id, user2Id] : [user2Id, user1Id];

        const supabase = getSupabase();

        // 1. Try to find existing match
        const { data: existing, error: findError } = await supabase
            .from('matches')
            .select('id')
            .eq('user1_id', id1)
            .eq('user2_id', id2)
            .maybeSingle();

        if (existing) return existing.id;

        // 2. If not found, create new match
        const { data: newMatch, error: createError } = await supabase
            .from('matches')
            .insert({ user1_id: id1, user2_id: id2 })
            .select('id')
            .single();

        if (createError) throw createError;
        return newMatch.id;
    },

    /**
     * Gets all chats for the current user with details
     */
    async getUserChats(userId: string): Promise<Chat[]> {
        const supabase = getSupabase();
        const { data: matches, error } = await supabase
            .from('matches')
            .select(`
                id,
                user1_id,
                user2_id,
                created_at
            `)
            .or(`user1_id.eq.${userId},user2_id.eq.${userId}`);

        if (error) throw error;
        if (!matches) return [];

        const chatPromises = matches.map(async (m) => {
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
        return results.filter(c => c.recipient); // Ensure we have a profile
    }
};
