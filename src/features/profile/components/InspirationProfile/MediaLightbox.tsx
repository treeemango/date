"use client";

import { X, ChevronLeft, ChevronRight, ThumbsUp, MessageSquare, Send, Clock } from "lucide-react";
import { useEffect } from "react";

interface MediaLightboxProps {
    isOpen: boolean;
    onClose: () => void;
    image: string;
    profileName: string;
    description?: string;
}

export function MediaLightbox({ isOpen, onClose, image, profileName, description }: MediaLightboxProps) {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => { document.body.style.overflow = "unset"; };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/95 backdrop-blur-sm" onClick={onClose} />

            <div className="relative w-full max-w-[1400px] lg:h-[90vh] h-full flex flex-col lg:flex-row bg-black shadow-2xl overflow-hidden lg:rounded-lg mx-0 lg:mx-4">
                {/* Left: Content Area */}
                <div className="flex-1 relative bg-[#0a0000] flex items-center justify-center overflow-hidden min-h-[50vh]">
                    {/* Blurred Background Layers */}
                    <div className="absolute inset-y-0 left-0 w-1/4 opacity-30 blur-2xl scale-125">
                        <img src={image} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute inset-y-0 right-0 w-1/4 opacity-30 blur-2xl scale-125">
                        <img src={image} className="w-full h-full object-cover" />
                    </div>

                    {/* Main Image */}
                    <img src={image} className="relative z-10 max-h-full max-w-full object-contain shadow-2xl" />

                    {/* Navigation Arrows */}
                    <button className="absolute left-6 top-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white transition-all">
                        <ChevronLeft className="w-10 h-10" />
                    </button>
                    <button className="absolute right-6 top-1/2 -translate-y-1/2 z-20 w-14 h-14 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white transition-all">
                        <ChevronRight className="w-10 h-10" />
                    </button>

                    {/* Content Info Overlay */}
                    <div className="absolute top-4 left-6 z-20 flex flex-col gap-1 text-white/80">
                        <span className="text-xs font-bold leading-none">{description || "Candy Cane Cutie"} ❤️ 🔥 3 of 12</span>
                    </div>

                    <div className="absolute bottom-4 left-6 z-20 flex items-center gap-2 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                        <Clock className="w-3.5 h-3.5" />
                        <span>1 month ago</span>
                    </div>
                </div>

                {/* Right: Social Sidebar */}
                <div className="w-full lg:w-[380px] flex flex-col bg-[#800000] border-t lg:border-t-0 lg:border-l border-white/5 h-1/2 lg:h-full overflow-hidden">
                    {/* Header */}
                    <div className="p-4 flex items-center justify-between border-b border-black/10">
                        <div className="flex items-center gap-3">
                            <img src={image} className="w-10 h-10 rounded-lg object-cover" />
                            <span className="text-sm font-black uppercase tracking-widest text-white leading-none">{profileName}</span>
                        </div>
                        <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Stats */}
                    <div className="px-4 py-3 flex items-center gap-8 border-b border-black/10">
                        <div className="flex items-center gap-2 cursor-pointer hover:text-amber-400 text-white transition-colors">
                            <ThumbsUp className="w-4 h-4 fill-white" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Like</span>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-white/60">4 LIKES</span>
                        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-white/60 ml-auto">
                            <MessageSquare className="w-4 h-4" />
                            <span>2 comments</span>
                        </div>
                    </div>

                    {/* Comments Area */}
                    <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-8">
                        <div className="space-y-1">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Commish</span>
                                <span className="text-[9px] font-bold text-white/20 uppercase">23 days ago</span>
                            </div>
                            <p className="text-xs text-white/80 font-medium">So beautiful!</p>
                        </div>

                        <div className="space-y-1">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">WomanAdmirer</span>
                                <span className="text-[9px] font-bold text-white/20 uppercase">23 hours ago</span>
                            </div>
                            <p className="text-xs text-white/80 font-medium">Kiss your sexy legs!!!</p>
                        </div>
                    </div>

                    {/* Comment Input */}
                    <div className="p-4 bg-black/20">
                        <div className="bg-black/40 rounded flex items-center px-4 py-2 border border-white/5 group focus-within:border-amber-400/50 transition-all">
                            <input
                                type="text"
                                placeholder="Write a comment..."
                                className="flex-1 bg-transparent text-xs text-white placeholder:text-white/20 outline-none"
                            />
                            <button className="text-[11px] font-black text-white/40 hover:text-amber-400 uppercase tracking-widest transition-colors pl-4">
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
