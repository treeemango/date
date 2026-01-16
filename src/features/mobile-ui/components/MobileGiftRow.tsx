import { useState } from "react";

const gifts = [
    { id: "g1", name: "Red Rose", cost: 10, image: "/assets/gifts/rose.png" },
    { id: "g2", name: "Diamond Ring", cost: 500, image: "/assets/gifts/ring.png" },
    { id: "g3", name: "Champagne", cost: 100, image: "/assets/gifts/champagne.png" },
    { id: "g4", name: "Private Jet", cost: 5000, image: "/assets/gifts/jet.png" },
    { id: "g5", name: "Luxury Car", cost: 2000, image: "/assets/gifts/car.png" },
    { id: "g6", name: "Luxury Yacht", cost: 10000, image: "/assets/gifts/yacht.png" },
    { id: "g7", name: "Golden Watch", cost: 1500, image: "/assets/gifts/watch.png" },
    { id: "g8", name: "Royal Crown", cost: 800, image: "/assets/gifts/crown.png" },
    { id: "g9", name: "Plush Teddy", cost: 50, image: "/assets/gifts/teddy.png" },
    { id: "g10", name: "Lipstick", cost: 30, image: "/assets/gifts/lipstick.png" },
];

export function MobileGiftRow() {
    const [selectedId, setSelectedId] = useState<string | null>(null);

    return (
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar py-3 px-6 bg-theme-card/40 backdrop-blur-md border-t border-theme-subtle">
            {gifts.map((gift) => (
                <div
                    key={gift.id}
                    onClick={() => setSelectedId(gift.id === selectedId ? null : gift.id)}
                    className="flex-shrink-0 flex flex-col items-center gap-1 cursor-pointer group transition-all duration-300"
                >
                    <div className={`w-14 h-14 flex items-center justify-center transition-all duration-300 ${selectedId === gift.id ? 'scale-125' : 'group-hover:scale-110'}`}>
                        <img
                            src={gift.image}
                            alt={gift.name}
                            className={`w-12 h-12 object-contain drop-shadow-lg ${selectedId === gift.id ? 'brightness-110' : 'brightness-90 group-hover:brightness-100'}`}
                        />
                    </div>
                    {(selectedId === gift.id) && (
                        <span className="text-[10px] font-black text-white bg-black/40 px-2 py-0.5 rounded-full animate-in fade-in zoom-in-95 duration-200">
                            {gift.cost} Credits
                        </span>
                    )}
                </div>
            ))}
            <button className="flex-shrink-0 w-10 h-10 rounded-full bg-theme-secondary/50 flex items-center justify-center text-theme-muted hover:text-white hover:bg-theme-secondary transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
                </svg>
            </button>
        </div>
    );
}
