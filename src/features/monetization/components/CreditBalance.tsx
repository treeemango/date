"use client";

import { useState } from "react";

export function CreditBalance() {
    const [balance, setBalance] = useState(1250);
    const [showBuyModal, setShowBuyModal] = useState(false);

    return (
        <>
            <button
                onClick={() => setShowBuyModal(true)}
                className="flex items-center gap-2 bg-yellow-400/10 hover:bg-yellow-400/20 border border-yellow-400/20 px-3 py-1.5 rounded-full transition-colors"
            >
                <div className="w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center text-[11px] font-bold text-black shadow-lg shadow-yellow-400/20">C</div>
                <span className="text-yellow-400 font-bold text-sm">{balance}</span>
                <span className="text-yellow-400/40 text-[10px] uppercase font-bold tracking-widest pl-1 border-l border-yellow-400/20">Buy</span>
            </button>

            {showBuyModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="w-full max-w-sm bg-[#1A1A1A] rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="p-8 text-center">
                            <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 shadow-2xl shadow-yellow-400/20 animate-bounce">
                                💰
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Buy Credits</h2>
                            <p className="text-white/60 mb-8">Get more credits to send gifts and wow your matches!</p>

                            <div className="space-y-3">
                                {[
                                    { credits: 100, price: "$0.99", label: "Starter Pack" },
                                    { credits: 500, price: "$4.99", label: "Popular Choice", bestValue: true },
                                    { credits: 2000, price: "$14.99", label: "Pro Pack" },
                                ].map((pack) => (
                                    <button
                                        key={pack.credits}
                                        onClick={() => {
                                            setBalance(b => b + pack.credits);
                                            setShowBuyModal(false);
                                            alert(`Added ${pack.credits} credits!`);
                                        }}
                                        className={`w-full p-4 rounded-2xl flex items-center justify-between border transition-all active:scale-95 ${pack.bestValue
                                                ? "bg-yellow-400 border-yellow-400 text-black shadow-lg shadow-yellow-400/20"
                                                : "bg-white/5 border-white/10 text-white hover:border-white/20"
                                            }`}
                                    >
                                        <div className="text-left">
                                            <p className="text-[10px] uppercase font-bold tracking-widest opacity-60">{pack.label}</p>
                                            <p className="text-lg font-bold">{pack.credits} Credits</p>
                                        </div>
                                        <span className={`px-4 py-1.5 rounded-full font-bold ${pack.bestValue ? "bg-black text-white" : "bg-white/10"}`}>
                                            {pack.price}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() => setShowBuyModal(false)}
                                className="mt-6 text-white/40 font-bold uppercase text-xs tracking-widest hover:text-white transition-colors"
                            >
                                Maybe Later
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
