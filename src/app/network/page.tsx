"use client";

import { useState, useEffect } from "react";
import { DatingHeader } from "@/features/matching/components/DatingHeader";
import { BottomNav } from "@/components/layout/BottomNav";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";

const networks = [
    { name: "SouthAfricanCupid", label: "Meet South African Singles", image: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61" },
    { name: "ChinaLoveCupid", label: "Meet Chinese Singles", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d" },
    { name: "UkraineDate", label: "Meet Ukrainian Singles", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2" },
    { name: "Amolatina", label: "Real-time dating with Latin Singles", image: "https://images.unsplash.com/photo-1531746020798-e795c5399c47" },
    { name: "InternationalCupid", label: "Meet International Singles", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d" },
    { name: "MilitaryCupid", label: "Meet Military Singles", image: "https://images.unsplash.com/photo-1488161628813-04466f872be2" },
    { name: "Flure", label: "A Space for Thoughtful Conversation", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330" },
    { name: "PinkCupid", label: "Meet Lesbian Singles", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1" },
    { name: "YourChristianDate", label: "Meet Christian Singles", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e" },
    { name: "InterracialCupid", label: "Meet Your Interracial Match", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb" },
    { name: "YourTravelMates", label: "Epic travel dating for perfect companions", image: "https://images.unsplash.com/photo-1517841905240-472988babdf9" },
    { name: "ThaiCupid", label: "Meet Thai Singles", image: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e" },
    { name: "IndonesianCupid", label: "Meet Indonesian Singles", image: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df" },
    { name: "SingaporeLoveLinks", label: "Meet Singaporean Singles", image: "https://images.unsplash.com/photo-1531123897727-8f129e16fd8c" },
    { name: "MalaysianCupid", label: "Meet Malaysian Singles", image: "https://images.unsplash.com/photo-1542206395-9feb3edaa68d" },
    { name: "ColombianCupid", label: "Meet Colombian Singles", image: "https://images.unsplash.com/photo-1512484776495-a09d92e87c3b" },
    { name: "BBWCupid", label: "Meet BBW Singles", image: "https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43" },
    { name: "MexicanCupid", label: "Meet Mexican Singles", image: "https://images.unsplash.com/photo-1509062522246-3755977927d7" },
    { name: "EuroDate", label: "Elite dating with European singles", image: "https://images.unsplash.com/photo-1522204538334-9c280521ca46" },
    { name: "IndianCupid", label: "Meet NRI Singles", image: "https://images.unsplash.com/photo-1504257406239-8b51740abd71" },
    { name: "AsianDating", label: "Meet Asian Singles", image: "https://images.unsplash.com/photo-1500917293891-ef795e70e1f6" },
    { name: "ChristianCupid", label: "Find Your Christian Life Partner", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e" },
    { name: "SilverLoveCupid", label: "Meet Middle Aged Singles", image: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61" },
    { name: "FilipinoCupid", label: "Meet Filipino Singles", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1" },
    { name: "AfroIntroductions", label: "Meet African Singles", image: "https://images.unsplash.com/photo-1531123897727-8f129e16fd8c" },
];

export default function NetworkPage() {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 1500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="min-h-screen bg-theme flex flex-col">
            <DatingHeader />

            <main className="flex-1 max-w-[1200px] mx-auto p-8 text-center relative">
                {isLoading && (
                    <div className="absolute inset-x-0 top-0 bottom-0 z-50 flex items-center justify-center bg-theme-secondary/20 backdrop-blur-[1px] pointer-events-none">
                        <Spinner size="lg" className="text-accent" />
                    </div>
                )}

                <h1 className="text-2xl font-bold text-theme mb-2">Meet Millions More Single Men!</h1>
                <p className="text-theme-muted text-sm font-semibold mb-12">Try another of our great services within the Dating Network</p>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 pb-20">
                    {isLoading ? (
                        Array.from({ length: 15 }).map((_, i) => (
                            <div key={i} className="flex flex-col h-full">
                                <Skeleton className="aspect-[3/4] rounded-lg mb-2" />
                                <Skeleton className="h-10 w-full rounded" />
                            </div>
                        ))
                    ) : (
                        networks.map((network, i) => (
                            <div key={i} className="flex flex-col group h-full">
                                <div className="relative aspect-[3/4] rounded-lg overflow-hidden flex-1 shadow-sm border border-theme-subtle mb-2">
                                    <img src={network.image} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                    <div className="absolute inset-x-0 bottom-0 bg-black/60 backdrop-blur-sm p-4 text-center">
                                        <h3 className="text-white text-[11px] font-bold uppercase tracking-tight leading-tight group-hover:text-rose-400 transition-colors">
                                            {network.name}
                                        </h3>
                                        <p className="text-white/80 text-[10px] mt-1 leading-tight font-medium">
                                            {network.label}
                                        </p>
                                    </div>
                                </div>
                                <button className="accent-bg hover:opacity-90 text-white text-[10px] font-bold py-2.5 rounded shadow-sm transition-all uppercase tracking-widest">
                                    JOIN
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </main>

            <BottomNav />
        </div>
    );
}
