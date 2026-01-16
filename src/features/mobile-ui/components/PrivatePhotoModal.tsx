"use client";

import { motion, AnimatePresence } from "framer-motion";

interface PrivatePhotoModalProps {
    isOpen: boolean;
    onClose: () => void;
    profileImage: string;
}

export function PrivatePhotoModal({ isOpen, onClose, profileImage }: PrivatePhotoModalProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md z-[300]"
                    />
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="fixed inset-4 z-[301] flex flex-col items-center justify-center pointer-events-none"
                    >
                        <div className="relative w-full max-w-sm aspect-[3/4] rounded-[40px] overflow-hidden shadow-2xl pointer-events-auto group">
                            {/* Blurred Image Background */}
                            <img
                                src={profileImage}
                                className="w-full h-full object-cover blur-2xl scale-110 opacity-60"
                                alt="Private Background"
                            />

                            {/* Gradient Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />

                            {/* Top Controls */}
                            <div className="absolute top-6 inset-x-6 flex justify-between items-center">
                                <button className="p-3 bg-black/40 rounded-full text-white backdrop-blur-md">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" /></svg>
                                </button>
                                <button onClick={onClose} className="p-3 bg-white/20 rounded-full text-white backdrop-blur-md">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>

                            {/* Center Content */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                                <div className="w-24 h-24 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center mb-6 shadow-xl border border-white/30">
                                    <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-black text-white mb-3 drop-shadow-lg">Private Photo</h3>
                                <p className="text-white/90 text-sm font-bold leading-relaxed drop-shadow-md max-w-[200px]">
                                    Message this member to see their Private Photo.
                                </p>
                            </div>

                            {/* Bottom Controls */}
                            <div className="absolute inset-x-0 bottom-0 p-8 space-y-6">
                                <div className="flex justify-between items-center text-white">
                                    <button className="p-4 bg-white/20 rounded-full backdrop-blur-md active:scale-90 transition-transform">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                                    </button>
                                    <button className="p-4 bg-white/20 rounded-full backdrop-blur-md active:scale-90 transition-transform">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                                    </button>
                                </div>

                                <button className="w-full bg-[#e31c3d] hover:bg-[#c01732] text-white py-4 rounded-2xl font-black shadow-xl flex items-center justify-center gap-3 uppercase tracking-wider text-sm active:scale-[0.98] transition-all">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                    SEND EMAIL
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
