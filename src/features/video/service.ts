import { createClient } from "@/lib/supabase/client";
import { VideoCall, SignalingMessage } from "./types";

const getSupabase = () => createClient();

const ICE_SERVERS: RTCConfiguration = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
    ],
};

export const videoService = {
    /**
     * Get ICE server configuration for WebRTC
     */
    getIceServers(): RTCConfiguration {
        return ICE_SERVERS;
    },

    /**
     * Initiate a video call to a matched user
     */
    async initiateCall(matchId: string, callerId: string, calleeId: string): Promise<VideoCall> {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('video_calls')
            .insert({
                match_id: matchId,
                caller_id: callerId,
                callee_id: calleeId,
                status: 'ringing',
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Answer an incoming call
     */
    async answerCall(callId: string): Promise<VideoCall> {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('video_calls')
            .update({
                status: 'active',
                started_at: new Date().toISOString(),
            })
            .eq('id', callId)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Decline an incoming call
     */
    async declineCall(callId: string): Promise<void> {
        const supabase = getSupabase();
        const { error } = await supabase
            .from('video_calls')
            .update({
                status: 'declined',
                ended_at: new Date().toISOString(),
            })
            .eq('id', callId);

        if (error) throw error;
    },

    /**
     * End an active call
     */
    async endCall(callId: string): Promise<void> {
        const supabase = getSupabase();
        const { error } = await supabase
            .from('video_calls')
            .update({
                status: 'ended',
                ended_at: new Date().toISOString(),
            })
            .eq('id', callId);

        if (error) throw error;
    },

    /**
     * Get active/ringing call for a user
     */
    async getActiveCall(userId: string): Promise<VideoCall | null> {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('video_calls')
            .select('*')
            .or(`caller_id.eq.${userId},callee_id.eq.${userId}`)
            .in('status', ['ringing', 'active'])
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

        if (error) throw error;
        return data;
    },

    /**
     * Subscribe to incoming call notifications
     */
    subscribeToIncomingCalls(userId: string, onIncomingCall: (call: VideoCall) => void) {
        const supabase = getSupabase();
        return supabase
            .channel(`incoming-calls:${userId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'video_calls',
                    filter: `callee_id=eq.${userId}`,
                },
                (payload) => {
                    onIncomingCall(payload.new as VideoCall);
                }
            )
            .subscribe();
    },

    /**
     * Subscribe to call status updates
     */
    subscribeToCallUpdates(callId: string, onUpdate: (call: VideoCall) => void) {
        const supabase = getSupabase();
        return supabase
            .channel(`call-updates:${callId}`)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'video_calls',
                    filter: `id=eq.${callId}`,
                },
                (payload) => {
                    onUpdate(payload.new as VideoCall);
                }
            )
            .subscribe();
    },

    /**
     * Create signaling channel for WebRTC offer/answer/ICE exchange
     */
    createSignalingChannel(callId: string, userId: string, onSignal: (msg: SignalingMessage) => void) {
        const supabase = getSupabase();
        const channel = supabase.channel(`signaling:${callId}`, {
            config: { broadcast: { self: false } },
        });

        channel
            .on('broadcast', { event: 'signal' }, ({ payload }) => {
                // Only process signals not from ourselves
                if (payload.from !== userId) {
                    onSignal(payload as SignalingMessage);
                }
            })
            .subscribe();

        return channel;
    },

    /**
     * Send WebRTC signaling message (offer, answer, or ICE candidate)
     */
    async sendSignal(channel: any, signal: SignalingMessage) {
        await channel.send({
            type: 'broadcast',
            event: 'signal',
            payload: signal,
        });
    },
};
