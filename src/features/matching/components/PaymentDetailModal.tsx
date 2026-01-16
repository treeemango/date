"use client";

interface PaymentDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    neededCredits: number;
}

export function PaymentDetailModal({ isOpen, onClose, neededCredits }: PaymentDetailModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div
                className="bg-white rounded-3xl p-8 max-w-2xl w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 relative max-h-[95vh] overflow-y-auto custom-scrollbar"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close */}
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="text-center space-y-2 mb-8">
                    <h2 className="text-3xl font-bold text-gray-800">You need {neededCredits} more Credits to send a gift!</h2>
                    <p className="text-[10px] text-gray-400 px-12">
                        Communication with Free Users costs: Live Chat — 1 Credit per minute, Offline message — 1 Credit, Email — 10 Credits. <button className="underline">Read more</button>
                    </p>
                </div>

                {/* Offer Banner */}
                <div className="bg-[#00b59b] rounded-xl p-4 flex justify-between items-center text-white mb-8 relative">
                    <div>
                        <span className="text-sm font-bold opacity-80 line-through mr-2">359 299 USD</span>
                        <span className="text-xl font-bold">1500 Credits/Month</span>
                    </div>
                    <div className="bg-orange-400 text-white text-[10px] font-bold px-2 py-1 rounded absolute -top-3 right-4 shadow-sm">
                        SAVE 16%
                    </div>
                </div>

                {/* Payment Methods */}
                <div className="space-y-6">
                    {/* Apple Pay */}
                    <button className="w-full bg-black text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.057 12.012c0-2.32 1.889-3.46 1.976-3.513-.996-1.455-2.544-1.653-3.109-1.677-1.341-.137-2.618.788-3.297.788-.678 0-1.742-.768-2.859-.747-1.468.022-2.822.855-3.578 2.169-1.523 2.664-.389 6.608 1.096 8.751.726 1.047 1.588 2.221 2.72 2.179 1.09-.043 1.503-.703 2.822-.703.116 0 .524.041.6.041 1.282 0 1.655.661 2.802.661 1.168 0 1.916-1.045 2.637-2.094.835-1.222 1.18-2.404 1.198-2.466-.025-.013-2.314-.888-2.339-3.54zM14.522 5.056c.6-.727 1.006-1.737.894-2.748-.868.035-1.921.579-2.544 1.306-.558.647-1.046 1.68-.92 2.665.968.075 1.97-.496 2.57-1.223z" />
                        </svg>
                        Pay
                    </button>

                    {/* Credit Card Form */}
                    <div className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Card number</label>
                            <div className="relative">
                                <input type="text" placeholder="Card number" className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-1 focus:ring-[#00b59b] focus:outline-none" />
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1 opacity-60">
                                    <div className="w-6 h-4 bg-gray-200 rounded flex items-center justify-center text-[6px]">VISA</div>
                                    <div className="w-6 h-4 bg-gray-200 rounded flex items-center justify-center text-[6px]">MC</div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-gray-500 uppercase">Expiration date</label>
                                <input type="text" placeholder="MM / YY" className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-1 focus:ring-[#00b59b] focus:outline-none" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-gray-500 uppercase">Security code<span className="text-red-500 ml-1">*</span></label>
                                <input type="text" placeholder="CVV/CID" className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-1 focus:ring-[#00b59b] focus:outline-none" />
                                <p className="text-[8px] text-red-500">*3-digit code on card back</p>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Name on card</label>
                            <input type="text" placeholder="Name on card" className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-1 focus:ring-[#00b59b] focus:outline-none" />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Contact information</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm flex items-center gap-1">🇰🇪 <span className="text-gray-400">+254</span></span>
                                <input type="text" placeholder="XXX XXX XXX" className="w-full border border-gray-200 rounded-lg pl-24 pr-4 py-3 text-sm focus:ring-1 focus:ring-[#00b59b] focus:outline-none" />
                            </div>
                        </div>
                    </div>

                    <button className="w-full bg-[#00b59b] hover:bg-[#00a38b] text-white py-4 rounded-lg font-bold uppercase tracking-wider transition-colors">
                        Pay by Card
                    </button>

                    <div className="text-center text-[10px] font-bold text-gray-400 flex items-center justify-center gap-2">
                        <div className="h-[1px] bg-gray-100 flex-1" /> OR USE <div className="h-[1px] bg-gray-100 flex-1" />
                    </div>

                    <button className="w-full border border-gray-100 py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors text-sm">
                        Pay via Crypto <span className="text-xl">₿ 💎</span>
                    </button>
                </div>

                {/* Footer */}
                <div className="mt-8 space-y-4 border-t border-gray-50 pt-6">
                    <div className="flex justify-center gap-8 opacity-40">
                        <div className="text-xs font-bold">VISA</div>
                        <div className="text-xs font-bold">MASTERCARD</div>
                        <div className="text-xs font-bold">DISCOVER</div>
                        <div className="text-xs font-bold">PCI DSS</div>
                    </div>
                    <p className="text-[8px] text-gray-400 text-center leading-relaxed">
                        You've selected 1500 Credits for 299 USD (please note that the given tax rate is subject to change). This recurring monthly payment will renew until you cancel by contacting Support. Your card details will be securely saved to simplify any payments you may initiate in the future. Purchase will appear on your bank statement as 'Dating.com'.
                    </p>
                    <p className="text-[8px] text-gray-300 text-center uppercase tracking-widest font-bold">
                        Payments are processed by SOL Networks Limited (Sliema, Malta). <button className="underline">Terms and Conditions</button>, <button className="underline">Privacy Policy</button>, <button className="underline">Refund and Cancellation Policy</button>.
                    </p>
                    <div className="text-center">
                        <button className="text-[8px] text-sky-400 hover:underline">If you have any questions please contact Help Center or call us at +356 2034 2195</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
