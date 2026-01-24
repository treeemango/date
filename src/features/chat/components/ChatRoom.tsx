"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Message as ChatMessage, ChatParticipant } from "../types";
import { type UIMessage } from "@ai-sdk/react";
import { chatService } from "../service";
import { VideoCallModal, IncomingCallOverlay, videoService, VideoCall, CallParticipant } from "@/features/video";
import { Button } from "@/components/ui/Button";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatRoomProps {
    matchId: string;
    userId: string;
    recipient: ChatParticipant;
}

export function ChatRoom({ matchId, userId, recipient }: ChatRoomProps) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [isRecipientTyping, setIsRecipientTyping] = useState(false);
    const [isRecipientOnline, setIsRecipientOnline] = useState(false);
    const [activeCall, setActiveCall] = useState<VideoCall | null>(null);
    const [incomingCall, setIncomingCall] = useState<VideoCall | null>(null);
    const [isCallInitiator, setIsCallInitiator] = useState(false);
    const [isUploadingMedia, setIsUploadingMedia] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const presenceChannelRef = useRef<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // 1. Load History
        const loadHistory = async () => {
            try {
                const history = await chatService.getMessages(matchId);
                setMessages(history);
                setLoading(false);
            } catch (error) {
                console.error("Load history failed:", error);
            }
        };

        loadHistory();

        // 2. Subscribe to Realtime Messages
        const msgChannel = chatService.subscribeToMessages(matchId, (msg) => {
            setMessages((prev) => {
                // 1. If we already have this real message (by ID), skip
                if (prev.find(p => p.id === msg.id)) return prev;

                // 2. If message is from current user, look for a matching optimistic message to replace
                if (msg.sender_id === userId) {
                    const tempIndex = prev.findIndex(p =>
                        p.id.startsWith('temp-') &&
                        p.content === msg.content
                    );

                    if (tempIndex !== -1) {
                        const next = [...prev];
                        next[tempIndex] = msg; // Replace temp with real (keeps order correct)
                        return next;
                    }
                }

                // 3. Otherwise add as new
                return [...prev, msg];
            });
        });

        // 3. Subscribe to Presence
        const presChannel = chatService.subscribeToPresence(matchId, userId, (state) => {
            const recipientPresence = state[recipient.user_id];
            const online = !!recipientPresence;
            const typing = recipientPresence?.[0]?.typing || false;

            setIsRecipientOnline(online);
            setIsRecipientTyping(typing);
        });

        presenceChannelRef.current = presChannel;

        // 4. Subscribe to Incoming Video Calls
        const incomingCallChannel = videoService.subscribeToIncomingCalls(userId, (call) => {
            if (call.match_id === matchId && call.status === 'ringing') {
                setIncomingCall(call);
            }
        });

        return () => {
            msgChannel.unsubscribe();
            presChannel.unsubscribe();
            incomingCallChannel.unsubscribe();
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        };
    }, [matchId, userId, recipient.user_id]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleInputChange = (val: string) => {
        setNewMessage(val);

        if (presenceChannelRef.current) {
            chatService.setTypingStatus(presenceChannelRef.current, true);

            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

            typingTimeoutRef.current = setTimeout(() => {
                chatService.setTypingStatus(presenceChannelRef.current, false);
            }, 2000);
        }
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() && !isUploadingMedia) return;

        const content = newMessage;
        setNewMessage("");

        // Optimistic Update
        const tempId = `temp-${Date.now()}`;
        const optimisticMsg: ChatMessage = {
            id: tempId,
            match_id: matchId,
            sender_id: userId,
            content: content,
            created_at: new Date().toISOString(),
            is_read: false
        };

        setMessages(prev => [...prev, optimisticMsg]);

        try {
            await chatService.sendMessage(matchId, userId, content);
            // The real-time subscription will handle replacing/adding the real message
            // and our useEffect for messages already filters by ID if we manage IDs correctly.
            // However, since the server message will have a real UUID, we should remove the temp one
            // once the real one arrives or if we get a confirmation.
        } catch (error) {
            console.error("Send failed:", error);
            setMessages(prev => prev.filter(m => m.id !== tempId));
            alert("Failed to send message. Please try again.");
        }
    };

    const handleReport = async () => {
        const reason = window.prompt("Reason for reporting?");
        if (!reason) return;
        try {
            await chatService.reportUser(userId, recipient.user_id, reason);
            alert("Report submitted. Thank you for keeping our community safe.");
        } catch (error) {
            alert("Failed to submit report.");
        }
    };

    // Video Call Handlers
    const handleStartVideoCall = async () => {
        try {
            const call = await videoService.initiateCall(matchId, userId, recipient.user_id);
            setActiveCall(call);
            setIsCallInitiator(true);
        } catch (error) {
            console.error('Failed to start video call:', error);
            alert('Could not start video call. Please try again.');
        }
    };

    const handleAcceptCall = useCallback(async () => {
        if (!incomingCall) return;
        try {
            const call = await videoService.answerCall(incomingCall.id);
            setActiveCall(call);
            setIncomingCall(null);
            setIsCallInitiator(false);
        } catch (error) {
            console.error('Failed to accept call:', error);
        }
    }, [incomingCall]);

    const handleDeclineCall = useCallback(async () => {
        if (!incomingCall) return;
        try {
            await videoService.declineCall(incomingCall.id);
            setIncomingCall(null);
        } catch (error) {
            console.error('Failed to decline call:', error);
        }
    }, [incomingCall]);

    const handleCallEnded = () => {
        setActiveCall(null);
        setIsCallInitiator(false);
    };

    const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploadingMedia(true);
        try {
            const { uploadChatMedia } = await import('@/app/actions/storage');
            const formData = new FormData();
            formData.append('file', file);
            const result = await uploadChatMedia(formData);

            if (!result.success) {
                throw new Error(result.error || 'Upload failed');
            }

            await chatService.sendMessage(matchId, userId, '', result.publicUrl, result.mediaType);
        } catch (error) {
            console.error('Media upload failed:', error);
            alert('Failed to upload media. Please try again.');
        } finally {
            setIsUploadingMedia(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    if (loading) return (
        <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-rose-500" />
        </div>
    );

    return (
        <div className="flex flex-col h-full bg-theme-card border border-theme-subtle rounded-3xl overflow-hidden shadow-2xl">
            {/* Header */}
            <header className="p-4 border-b border-theme-subtle flex items-center justify-between bg-black/10 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full overflow-hidden bg-theme-secondary border border-theme-subtle">
                        <img src={recipient.photos[0]} alt={recipient.first_name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                        <h3 className="font-bold text-theme">{recipient.first_name}</h3>
                        <p className={cn(
                            "text-[10px] font-black uppercase tracking-tighter",
                            isRecipientOnline ? "text-green-500" : "text-theme-muted opacity-60"
                        )}>
                            {isRecipientOnline ? "Online" : "Offline"}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Video Call Button */}
                    <button
                        onClick={handleStartVideoCall}
                        className="p-2 text-theme-muted hover:text-accent transition-colors"
                        title="Start Video Call"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                            <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" />
                        </svg>
                    </button>
                    {/* Conversation Starters Button */}
                    <button
                        onClick={() => {
                            const prompt = `Give me a spicy conversation starter for my match ${recipient.first_name}. 😈`;
                            window.dispatchEvent(new CustomEvent('open-advisor', { detail: { prompt } }));
                        }}
                        className="p-2 text-rose-500 hover:text-rose-600 transition-colors animate-pulse"
                        title="Get Conversation Starters"
                    >
                        <Flame className="w-5 h-5" />
                    </button>
                    <button
                        onClick={handleReport}
                        className="p-2 text-theme-muted hover:text-accent transition-colors"
                        title="Report User"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 010-5.715l-3.114.732a9 9 0 01-6.086-.71l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5" />
                        </svg>
                    </button>
                </div>
            </header>

            {/* Messages */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 relative"
            >
                {/* Hero Composition Background - Like Landing Page */}
                <div className="absolute inset-0 grid grid-cols-3 gap-0.5 opacity-25 pointer-events-none">
                    <div className="relative h-full w-full overflow-hidden">
                        <img src="/images/hero_1.jpg" alt="" className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-r from-[#2a0000] to-transparent/20" />
                    </div>
                    <div className="relative h-full w-full overflow-hidden">
                        <img src="/images/hero_2.jpg" alt="" className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-black/30" />
                    </div>
                    <div className="relative h-full w-full overflow-hidden">
                        <img src="/images/hero_3.jpg" alt="" className="h-full w-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-l from-[#2a0000] to-transparent/20" />
                    </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-[#2a0000]/80 pointer-events-none" />

                {/* Content */}
                <div className="relative z-10 space-y-4">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={cn(
                                "max-w-[80%] p-4 rounded-3xl text-sm transition-all animate-in fade-in slide-in-from-bottom-2",
                                msg.sender_id === userId
                                    ? "bg-accent text-white ml-auto rounded-tr-none shadow-lg shadow-accent/20"
                                    : "bg-theme-secondary text-theme mr-auto rounded-tl-none border border-theme-subtle shadow-md"
                            )}
                        >
                            {msg.media_url && msg.media_type === 'image' && (
                                <img src={msg.media_url} alt="Shared image" className="max-w-full rounded-xl mb-2" />
                            )}
                            {msg.media_url && msg.media_type === 'video' && (
                                <video src={msg.media_url} controls className="max-w-full rounded-xl mb-2" />
                            )}
                            {msg.media_url && msg.media_type === 'audio' && (
                                <audio src={msg.media_url} controls className="w-full mb-2" />
                            )}
                            {msg.content && <span>{msg.content}</span>}
                        </div>
                    ))}
                    {isRecipientTyping && (
                        <div className="bg-theme-secondary border border-theme-subtle shadow-md p-3 rounded-2xl rounded-tl-none mr-auto w-16 flex justify-center gap-1">
                            <div className="h-1.5 w-1.5 bg-accent rounded-full animate-bounce" />
                            <div className="h-1.5 w-1.5 bg-accent rounded-full animate-bounce [animation-delay:0.2s]" />
                            <div className="h-1.5 w-1.5 bg-accent rounded-full animate-bounce [animation-delay:0.4s]" />
                        </div>
                    )}
                </div>
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 border-t border-theme-subtle flex gap-2 items-center bg-black/10">
                <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*,video/*,audio/*"
                    className="hidden"
                    onChange={handleMediaUpload}
                    disabled={isUploadingMedia}
                />
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingMedia}
                    className="p-2 text-theme-muted hover:text-accent transition-colors disabled:opacity-50"
                    title="Attach media"
                >
                    {isUploadingMedia ? (
                        <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                        </svg>
                    )}
                </button>
                <input
                    id="chatroom-input"
                    name="message-content"
                    type="search"
                    value={newMessage}
                    onChange={(e) => handleInputChange(e.target.value)}
                    placeholder="Type a message..."
                    autoComplete="one-time-code"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck="false"
                    data-form-type="other"
                    className="flex-1 h-12 px-6 rounded-full bg-theme-secondary border border-theme-subtle focus:ring-2 focus:ring-accent outline-none placeholder:text-theme-muted/50 text-white"
                    style={{ color: 'white' }}
                />
                <Button size="icon" type="submit" className="rounded-full h-12 w-12 shadow-lg shadow-accent/20">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                    </svg>
                </Button>
            </form>

            {/* Video Call Modals */}
            {incomingCall && (
                <IncomingCallOverlay
                    call={incomingCall}
                    caller={{
                        user_id: incomingCall.caller_id,
                        first_name: recipient.first_name,
                        photos: recipient.photos,
                    }}
                    onAccept={handleAcceptCall}
                    onDecline={handleDeclineCall}
                />
            )}

            {activeCall && (
                <VideoCallModal
                    call={activeCall}
                    localUserId={userId}
                    remoteUser={{
                        user_id: recipient.user_id,
                        first_name: recipient.first_name,
                        photos: recipient.photos,
                    }}
                    isCaller={isCallInitiator}
                    onCallEnded={handleCallEnded}
                />
            )}
        </div>
    );
}
