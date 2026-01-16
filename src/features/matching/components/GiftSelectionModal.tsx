"use client";

interface GiftSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectGift: (gift: any) => void;
}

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
    { id: "g11", name: "Luxury Perfume", cost: 150, image: "/assets/gifts/perfume.png" },
    { id: "g12", name: "Box of Chocolates", cost: 40, image: "/assets/gifts/chocolate.png" },
    { id: "g13", name: "Flower Bouquet", cost: 25, image: "/assets/gifts/bouquet.png" },
    { id: "g14", name: "VIP Ticket", cost: 300, image: "/assets/gifts/ticket.png" },
    { id: "g15", name: "Heart Candy", cost: 5, image: "/assets/gifts/candy.png" },
];

export function GiftSelectionModal({ isOpen, onClose, onSelectGift }: GiftSelectionModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
            <div
                className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-center w-full text-gray-800">Start conversation with Virtual Gift!</h2>
                    <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-5 gap-4 overflow-y-auto max-h-[60vh] p-2 no-scrollbar">
                    {gifts.map((gift) => (
                        <div
                            key={gift.id}
                            onClick={() => onSelectGift(gift)}
                            className="flex flex-col items-center gap-1 cursor-pointer group"
                        >
                            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-gray-100 group-hover:border-rose-400 group-hover:shadow-md transition-all p-1">
                                <img src={gift.image} alt={gift.name} className="w-full h-full object-contain" />
                            </div>
                            <span className="text-[10px] font-bold text-gray-500">{gift.cost} Credits</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
