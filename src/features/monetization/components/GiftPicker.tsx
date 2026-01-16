"use client";

import { useState } from "react";
import "./GiftIcons.css";

interface GiftType {
    id: string;
    name: string;
    price: number;
    image: string;
}

const GIFTS: GiftType[] = [
    { id: "1", name: "Red Rose", price: 10, image: "/assets/gifts/rose.png" },
    { id: "2", name: "Diamond Ring", price: 500, image: "/assets/gifts/ring.png" },
    { id: "3", name: "Champagne", price: 100, image: "/assets/gifts/champagne.png" },
    { id: "4", name: "Private Jet", price: 5000, image: "/assets/gifts/jet.png" },
    { id: "5", name: "Luxury Car", price: 2000, image: "/assets/gifts/car.png" },
    { id: "6", name: "Luxury Yacht", price: 10000, image: "/assets/gifts/yacht.png" },
    { id: "7", name: "Golden Watch", price: 1500, image: "/assets/gifts/watch.png" },
    { id: "8", name: "Royal Crown", price: 800, image: "/assets/gifts/crown.png" },
    { id: "9", name: "Plush Teddy", price: 50, image: "/assets/gifts/teddy.png" },
    { id: "10", name: "Lipstick", price: 30, image: "/assets/gifts/lipstick.png" },
    { id: "11", name: "Luxury Perfume", price: 150, image: "/assets/gifts/perfume.png" },
    { id: "12", name: "Box of Chocolates", price: 40, image: "/assets/gifts/chocolate.png" },
    { id: "13", name: "Flower Bouquet", price: 25, image: "/assets/gifts/bouquet.png" },
    { id: "14", name: "VIP Ticket", price: 300, image: "/assets/gifts/ticket.png" },
    { id: "15", name: "Heart Candy", price: 5, image: "/assets/gifts/candy.png" },
];

export function GiftPicker({ onSend, onClose }: { onSend: (gift: GiftType) => void; onClose: () => void }) {
    const [balance, setBalance] = useState(1250); // Mock balance
    const [showBuyModal, setShowBuyModal] = useState(false);

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="w-full max-w-md bg-[#1A1A1A] rounded-t-[32px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-white tracking-tight">Send a Gift</h2>
                        <div className="flex items-center gap-1.5 mt-1">
                            <div className="w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-[10px] font-bold text-black">C</div>
                            <span className="text-yellow-400 font-bold text-sm">{balance} Credits</span>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                        <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Gifts Grid */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    {GIFTS.map((gift) => (
                        <button
                            key={gift.id}
                            onClick={() => {
                                if (balance >= gift.price) {
                                    onSend(gift);
                                    setBalance(b => b - gift.price);
                                } else {
                                    alert("Not enough credits!");
                                }
                            }}
                            className="group flex flex-col items-center gap-2 p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-rose-500/50 hover:bg-rose-500/5 transition-all active:scale-95"
                        >
                            <div className="w-20 h-20 flex items-center justify-center p-1">
                                <img
                                    src={gift.image}
                                    alt={gift.name}
                                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300 drop-shadow-xl"
                                />
                            </div>
                            <div className="text-center">
                                <p className="text-[11px] font-medium text-white/60 group-hover:text-white transition-colors">{gift.name}</p>
                                <div className="flex items-center justify-center gap-1 mt-0.5">
                                    <span className="text-yellow-400 font-bold text-xs">{gift.price}</span>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                {/* Footer */}
                <button
                    onClick={() => setShowBuyModal(true)}
                    className="w-full py-4 bg-gradient-to-r from-rose-500 to-pink-600 text-white font-bold rounded-2xl hover:opacity-90 transition-opacity active:scale-[0.98] shadow-lg shadow-rose-500/20"
                >
                    Get More Credits
                </button>
            </div>

            {showBuyModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="w-full max-w-sm bg-[#1A1A1A] rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="p-8 text-center">
                            <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 shadow-2xl shadow-yellow-400/20">💰</div>
                            <h2 className="text-2xl font-bold text-white mb-2">Buy Credits</h2>
                            <div className="space-y-3 mb-6">
                                {[
                                    { credits: 100, price: "$0.99" },
                                    { credits: 500, price: "$4.99", popular: true },
                                    { credits: 2000, price: "$14.99" },
                                ].map((pack) => (
                                    <button
                                        key={pack.credits}
                                        onClick={() => {
                                            setBalance(b => b + pack.credits);
                                            setShowBuyModal(false);
                                        }}
                                        className={`w-full p-4 rounded-2xl flex items-center justify-between border transition-all ${pack.popular ? "bg-yellow-400 border-yellow-400 text-black" : "bg-white/5 border-white/10 text-white"
                                            }`}
                                    >
                                        <span className="font-bold">{pack.credits} Credits</span>
                                        <span className="opacity-60">{pack.price}</span>
                                    </button>
                                ))}
                            </div>
                            <button onClick={() => setShowBuyModal(false)} className="text-white/40 font-bold uppercase text-xs tracking-widest">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
