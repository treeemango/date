"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Message, ChatParticipant } from "../types";
import { chatService } from "../service";
import { VideoCallModal, IncomingCallOverlay, videoService, VideoCall, CallParticipant } from "@/features/video";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface ChatRoomProps {
    matchId: string;
    userId: string;
    recipient: ChatParticipant;
}

export function ChatRoom({ matchId, userId, recipient }: ChatRoomProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [isRecipientTyping, setIsRecipientTyping] = useState(false);
    const [isRecipientOnline, setIsRecipientOnline] = useState(false);
    const [activeCall, setActiveCall] = useState<VideoCall | null>(null);
    const [incomingCall, setIncomingCall] = useState<VideoCall | null>(null);
    const [isCallInitiator, setIsCallInitiator] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const presenceChannelRef = useRef<any>(null);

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
                if (prev.find(p => p.id === msg.id)) return prev;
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
        if (!newMessage.trim()) return;

        const content = newMessage;
        setNewMessage("");

        try {
            await chatService.sendMessage(matchId, userId, content);
        } catch (error) {
            console.error("Send failed:", error);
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

    if (loading) return (
        <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-rose-500" />
        </div>
    );

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Header */}
            <header className="p-4 border-b border-zinc-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full overflow-hidden bg-zinc-200">
                        <img src={recipient.photos[0]} alt={recipient.first_name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                        <h3 className="font-bold text-zinc-900">{recipient.first_name}</h3>
                        <p className={cn(
                            "text-xs font-medium",
                            isRecipientOnline ? "text-green-500" : "text-zinc-400"
                        )}>
                            {isRecipientOnline ? "Online" : "Offline"}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Video Call Button */}
                    <button
                        onClick={handleStartVideoCall}
                        className="p-2 text-zinc-400 hover:text-rose-500 transition-colors"
                        title="Start Video Call"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                            <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" />
                        </svg>
                    </button>
                    <button
                        onClick={handleReport}
                        className="p-2 text-zinc-400 hover:text-rose-500 transition-colors"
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
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50/50"
            >
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={cn(
                            "max-w-[80%] p-3 rounded-2xl text-sm transition-all animate-in fade-in slide-in-from-bottom-2",
                            msg.sender_id === userId
                                ? "bg-rose-500 text-white ml-auto rounded-tr-none shadow-md"
                                : "bg-white text-zinc-900 mr-auto rounded-tl-none border border-zinc-100 shadow-sm"
                        )}
                    >
                        {msg.content}
                    </div>
                ))}
                {isRecipientTyping && (
                    <div className="bg-white border border-zinc-100 shadow-sm p-3 rounded-2xl rounded-tl-none mr-auto w-16 flex justify-center gap-1">
                        <div className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce" />
                        <div className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                )}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 border-t border-zinc-100 flex gap-2">
                <input
                    value={newMessage}
                    onChange={(e) => handleInputChange(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 h-12 px-4 rounded-full bg-zinc-100 border-none focus:ring-2 focus:ring-rose-500 outline-none"
                />
                <Button size="icon" type="submit">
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
