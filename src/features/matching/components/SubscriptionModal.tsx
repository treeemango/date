"use client";

interface SubscriptionModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SubscriptionModal({ isOpen, onClose }: SubscriptionModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
            <div
                className="bg-white rounded-3xl p-8 max-w-4xl w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 relative"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-2"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <h2 className="text-3xl font-bold text-center text-gray-800 mb-10">Subscribe to a Monthly Credit Pack & Date FREELY!</h2>

                <div className="grid md:grid-cols-2 gap-12">
                    {/* 1. Packs */}
                    <div className="space-y-6">
                        <h3 className="text-sm font-semibold text-gray-900 border-b border-gray-100 pb-2">1. Choose Monthly Credit Pack Size:</h3>

                        {/* 150 Credits */}
                        <div className="relative group cursor-pointer">
                            <div className="bg-emerald-500 text-white rounded-xl p-4 flex justify-between items-center transition-transform hover:scale-[1.02]">
                                <span className="font-bold">150 Credits/Mo</span>
                                <div className="text-right">
                                    <span className="text-xs opacity-80 line-through mr-2">59 19.99 USD*</span>
                                    <span className="text-lg font-bold">19.99 USD*</span>
                                </div>
                                <div className="absolute -top-3 right-4 bg-orange-400 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
                                    SAVE 66%
                                </div>
                            </div>
                        </div>

                        {/* 600 Credits */}
                        <div className="relative group cursor-pointer">
                            <div className="bg-emerald-500 text-white rounded-xl p-4 flex justify-between items-center transition-transform hover:scale-[1.02]">
                                <span className="font-bold">600 Credits/Mo</span>
                                <div className="text-right">
                                    <span className="text-xs opacity-80 line-through mr-2">179 149 USD</span>
                                    <span className="text-lg font-bold">149 USD</span>
                                </div>
                                <div className="absolute -top-3 right-4 bg-orange-400 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
                                    SAVE 16%
                                </div>
                            </div>
                        </div>

                        {/* 1500 Credits */}
                        <div className="relative group cursor-pointer">
                            <div className="bg-emerald-500 text-white rounded-xl p-4 flex justify-between items-center transition-transform hover:scale-[1.02]">
                                <span className="font-bold">1500 Credits/Mo</span>
                                <div className="text-right">
                                    <span className="text-xs opacity-80 line-through mr-2">359 299 USD</span>
                                    <span className="text-lg font-bold">299 USD</span>
                                </div>
                                <div className="absolute -top-3 right-4 bg-orange-400 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
                                    SAVE 16%
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. Benefits */}
                    <div className="space-y-6">
                        <h3 className="text-sm font-semibold text-gray-900 border-b border-gray-100 pb-2">2. Get Bonuses:</h3>

                        <div className="space-y-6">
                            <div className="flex gap-4 items-start">
                                <div className="w-10 h-10 rounded-full bg-sky-500 flex items-center justify-center text-white flex-shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                        <path d="M11.645 20.91c-.35-.22-.741-.468-1.168-.741-1.025-.699-2.138-1.602-3.245-2.656C4.938 15.31 2.5 12.124 2.5 8.25 2.5 5.322 4.714 3 7.5 3c1.928 0 3.14 1.11 3.96 2.052l.54.62.54-.62c.82-.942 2.032-2.052 3.96-2.052 2.786 0 5.25 2.322 5.25 5.25 0 3.874-2.438 7.06-4.74 9.26A25.18 25.18 0 0112 20.91a.75.75 0 01-.704 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900">Free Communication</p>
                                    <p className="text-[10px] text-gray-500">with all members, except Free Users</p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white flex-shrink-0">
                                    <span className="font-bold">€</span>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900">Get Credits Each Month</p>
                                    <p className="text-[10px] text-gray-500">to spend on gifts and communication</p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white flex-shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                        <path d="M4.848 2.771A49.144 49.144 0 0112 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 01-3.476.383.39.39 0 00-.297.17l-2.755 4.133a.75.75 0 01-1.248 0l-2.755-4.133a.39.39 0 00-.297-.17 48.9 48.9 0 01-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97zM6.75 8.25a.75.75 0 01.75-.75h9a.75.75 0 010 1.5h-9a.75.75 0 01-.75-.75zm0 4.5a.75.75 0 01.75-.75h4.5a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900">Read All Messages</p>
                                    <p className="text-[10px] text-gray-500">you receive in chat</p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="w-10 h-10 rounded-full bg-rose-500 flex items-center justify-center text-white flex-shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                        <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-900">Let's Mingle</p>
                                    <p className="text-[10px] text-gray-500">to reach out to members with one message.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer disclaimer */}
                <div className="mt-12 text-center text-[10px] text-gray-400">
                    <button className="underline hover:text-gray-600">Click here to see the cost of services.</button>
                    <p className="mt-2 text-gray-300">*1st month discounted; starting from the 2nd month you will be charged 49.99 USD.</p>
                </div>
            </div>
        </div>
    );
}
