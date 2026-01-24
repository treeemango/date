"use client";

import { useState, useRef } from "react";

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
        <div className="bg-theme-card border-t border-theme pb-safe">
            {/* Main Input Row */}
            <div className="px-4 py-3 flex items-center gap-3">
                <div className="flex-1 bg-theme-input rounded-full h-11 px-6 flex items-center border border-theme">
                    <input
                        id="chat-message-input"
                        name="chat-message-plain"
                        type="search"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your message..."
                        autoComplete="one-time-code"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck="false"
                        data-form-type="other"
                        className="bg-transparent border-none outline-none w-full text-sm text-white placeholder:text-theme-muted font-medium"
                        style={{ color: 'white' }}
                    />
                </div>
                <button className="text-theme-muted hover:text-theme">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                </button>
            </div>

            {/* Bottom Utility Bar */}
            <div className="flex items-center justify-between px-2 bg-theme-secondary h-12">
                <div className="flex items-center">
                    <button className="p-3 text-[#00b59b]">
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" /></svg>
                    </button>
                    <button className="p-3 text-theme-muted">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </button>
                    {/* Camera/Media Button */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*,video/*,audio/*"
                        className="hidden"
                        onChange={handleMediaUpload}
                        disabled={isUploadingMedia || !matchId || !userId}
                    />
                    <button
                        className="p-3 text-theme-muted disabled:opacity-50"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingMedia || !matchId || !userId}
                    >
                        {isUploadingMedia ? (
                            <div className="w-6 h-6 border-2 border-theme-muted border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
                        )}
                    </button>
                    <button className="p-3 text-theme-muted">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </button>
                </div>
                <button
                    onClick={handleSend}
                    className="h-full px-8 bg-[#00b59b] text-white font-bold text-xs tracking-widest uppercase"
                >
                    SEND
                </button>
            </div>
        </div>
    );
}

