"use client";

import { cn } from "@/lib/utils";

interface MessageDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    message: any;
    profileId?: string;
    onReply?: (id: string) => void;
}

export function MessageDetailModal({ isOpen, onClose, message, onReply }: MessageDetailModalProps) {
    if (!isOpen || !message) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div
                className="bg-theme-card rounded-[32px] overflow-hidden max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200 border border-theme"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Thematic Header */}
                <div className="relative h-48 bg-theme-secondary overflow-hidden">
                    <div className="absolute inset-0 opacity-40">
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-theme-card" />
                    </div>

                    {/* Profile Overlay */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
                        <div className="relative w-24 h-24 rounded-3xl border-4 border-theme shadow-lg overflow-hidden group">
                            <img src={message.image} alt={message.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                            <div className="absolute inset-0 bg-black/20" />
                        </div>
                        <div className="flex flex-col items-center gap-1 mt-3">
                            <h2 className="text-white text-lg font-black uppercase tracking-tighter drop-shadow-md">{message.name}</h2>
                            <div className="bg-emerald-500 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-widest shadow-lg shadow-emerald-900/40">Online</div>
                        </div>
                    </div>

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-black/40 hover:bg-black/60 text-white rounded-full backdrop-blur-md transition-all border border-white/10"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                    <div>
                        <div className="flex items-center gap-2 text-[10px] text-accent font-black uppercase tracking-[0.2em] mb-3">
                            <span className="w-8 h-[2px] bg-accent/30" />
                            Message Content
                        </div>
                        <p className="text-theme text-base leading-loose font-medium opacity-90 first-letter:text-3xl first-letter:font-black first-letter:mr-1 first-letter:float-left first-letter:text-accent">
                            {message.content}
                        </p>
                    </div>

                    {/* Media Previews */}
                    <div className="grid grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className={cn(
                                "aspect-square rounded-2xl flex items-center justify-center border border-theme-subtle group cursor-pointer transition-all hover:border-accent",
                                i === 3 ? "bg-theme-secondary shadow-lg border-accent/50" : "bg-theme-secondary/40"
                            )}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={cn("w-6 h-6 transition-colors", i === 3 ? 'text-accent' : 'text-theme-muted group-hover:text-theme')}>
                                    <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25 2.25H3.75A2.25 2.25 0 011.5 18V6zM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0021 18v-1.94l-2.69-2.689a1.5 1.5 0 00-2.12 0l-.88.879.97.97a.75.75 0 11-1.06 1.06l-5.16-5.159a1.5 1.5 0 00-2.12 0L3 16.061zm10.125-7.81a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" clipRule="evenodd" />
                                </svg>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer Action */}
                <div className="p-8 bg-theme-secondary/30 flex justify-center border-t border-theme-subtle backdrop-blur-sm">
                    <button
                        onClick={() => message.user_id && onReply?.(message.user_id)}
                        className="w-full bg-accent hover:bg-accent-hover text-white font-black px-12 py-4 rounded-2xl transition-all uppercase tracking-[0.2em] text-sm shadow-xl shadow-accent/20 active:scale-95"
                    >
                        Reply Now
                    </button>
                </div>
            </div>
        </div>
    );
}
