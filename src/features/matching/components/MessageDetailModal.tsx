"use client";

interface MessageDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    message: any;
}

export function MessageDetailModal({ isOpen, onClose, message }: MessageDetailModalProps) {
    if (!isOpen || !message) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div
                className="bg-white rounded-[32px] overflow-hidden max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Thematic Header */}
                <div className="relative h-44 bg-sky-200 overflow-hidden">
                    {/* Mock Background Pattern (Hot Air Balloons) */}
                    <div className="absolute inset-0 opacity-80" style={{
                        backgroundImage: `url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}>
                        <div className="absolute inset-0 bg-sky-400/20 mix-blend-overlay" />
                    </div>

                    {/* Profile Overlay */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
                        <div className="relative w-20 h-20 rounded-full border-4 border-white shadow-lg overflow-hidden">
                            <img src={message.image} alt={message.name} className="w-full h-full object-cover" />
                        </div>
                        <p className="text-white text-sm font-medium mt-2 drop-shadow-md">Email from {message.name}</p>
                    </div>

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-white/20 hover:bg-white/40 text-white rounded-full backdrop-blur-md transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                    <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-4">
                        {message.preview} ❤️
                    </h2>

                    {/* Media Previews */}
                    <div className="flex gap-3">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className={`w-16 h-16 rounded-xl flex items-center justify-center text-white ${i === 3 ? 'bg-emerald-400' : 'bg-gray-300'}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                    <path d="M12 9a3.75 3.75 0 100 7.5A3.75 3.75 0 0012 9z" />
                                    <path fillRule="evenodd" d="M9.344 3.071a49.52 49.52 0 015.312 0c.967.052 1.83.585 2.332 1.39l.821 1.317c.24.383.645.643 1.11.71.386.054.77.113 1.152.177 1.432.239 2.429 1.493 2.429 2.909V18a3 3 0 01-3 3h-15a3 3 0 01-3-3V9.574c0-1.416.997-2.67 2.429-2.909.382-.064.766-.123 1.151-.178a1.56 1.56 0 001.11-.71l.822-1.315a2.742 2.742 0 012.332-1.39zM6.75 12.75a5.25 5.25 0 1110.5 0 5.25 5.25 0 01-10.5 0zm12-4.5a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                                </svg>
                            </div>
                        ))}
                        <div className="w-16 h-16 rounded-xl flex items-center justify-center bg-gray-300 text-white">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" />
                            </svg>
                        </div>
                    </div>

                    {/* Text content */}
                    <div className="text-gray-600 text-[15px] leading-relaxed space-y-4">
                        <p>{message.content}</p>
                        <p>I value tranquility, simple moments, and the company of animals; they always know how to recognize good energy. I don't have children, but I really want to build something beautiful and real with someone who values honesty, humor, and love.</p>
                        <p>I believe the best relationships are born when two people dare to be themselves, with the sole intention of enjoying the journey and discovering how far that spark can go. And you... do you think a good connection can start with a few simple words? ♫ I look forward to hearing from you.</p>
                    </div>
                </div>

                {/* Footer Action */}
                <div className="p-6 bg-gray-50 flex justify-center border-t border-gray-100">
                    <button className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-12 py-3 rounded-xl transition-colors uppercase tracking-widest shadow-lg shadow-rose-200">
                        Reply
                    </button>
                </div>
            </div>
        </div>
    );
}
