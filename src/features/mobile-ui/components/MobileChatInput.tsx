"use client";

import { useState, useRef } from "react";
import { cn } from "@/lib/utils";

interface MobileChatInputProps {
    matchId?: string;
    userId?: string;
    onSendMessage?: (content: string, mediaUrl?: string, mediaType?: 'image' | 'video' | 'audio') => void;
}

export function MobileChatInput({ matchId, userId, onSendMessage }: MobileChatInputProps) {
    const [message, setMessage] = useState("");
    const [isUploadingMedia, setIsUploadingMedia] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSend = () => {
        if (!message.trim()) return;
        onSendMessage?.(message.trim());
        setMessage("");
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !matchId || !userId) return;

        setIsUploadingMedia(true);
        try {
            const { uploadChatMedia } = await import('@/app/actions/storage');
            const formData = new FormData();
            formData.append('file', file);
            const result = await uploadChatMedia(formData);

            if (!result.success) {
                throw new Error(result.error || 'Upload failed');
            }

            onSendMessage?.('', result.publicUrl, result.mediaType);
        } catch (error) {
            console.error('Media upload failed:', error);
            alert('Failed to upload media. Please try again.');
        } finally {
            setIsUploadingMedia(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <div className="relative z-20 px-4 pb-safe pt-2">
            <div className="bg-theme-card/80 backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden">
                {/* Main Input Row */}
                <div className="p-2 flex items-center gap-2">
                    <div className="flex-1 bg-white/5 rounded-full h-14 px-5 flex items-center border border-white/5 focus-within:border-accent/50 transition-all duration-300">
                        <input
                            id="chat-message-input"
                            name="chat-message-plain"
                            type="search"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Message..."
                            autoComplete="one-time-code"
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck="false"
                            className="bg-transparent border-none outline-none w-full text-base text-white placeholder:text-theme-muted font-medium"
                            style={{ color: 'white' }}
                        />
                    </div>

                    <button
                        onClick={handleSend}
                        disabled={!message.trim()}
                        className={cn(
                            "w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 active:scale-90",
                            message.trim() ? "bg-accent text-white shadow-lg shadow-accent/20" : "bg-white/5 text-theme-muted opacity-50"
                        )}
                    >
                        <svg className="w-6 h-6 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                    </button>
                </div>

                {/* Utility Bar */}
                <div className="flex items-center gap-1 px-4 pb-2">
                    <button
                        className="p-3 text-theme hover:text-accent transition-colors active:scale-95"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
                    </button>
                    <button className="p-3 text-theme-muted hover:text-accent transition-colors active:scale-95">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </button>
                    <div className="flex-1" />
                    <button className="p-3 text-emerald-500 hover:text-emerald-400 transition-colors active:scale-95">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /></svg>
                    </button>
                </div>
            </div>

            {/* Hidden media input */}
            <input
                type="file"
                ref={fileInputRef}
                accept="image/*,video/*,audio/*"
                className="hidden"
                onChange={handleMediaUpload}
                disabled={isUploadingMedia || !matchId || !userId}
            />
        </div>
    );
}

