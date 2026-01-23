"use client";

import { Star } from "lucide-react";
import { Profile } from "../../types";
import { useState } from "react";

interface ProfileDetailHeaderProps {
    profile: Profile;
}

export function ProfileDetailHeader({ profile }: ProfileDetailHeaderProps) {
    const [activeTab, setActiveTab] = useState("All Content");
    const tabs = ["All Content", "Free Content", "Premium Content"];

    return (
        <div className="bg-[#330000] px-4 py-4 flex items-center justify-between border-b border-black/20">
            <div className="flex items-center gap-8">
                <h1 className="text-3xl font-black text-white tracking-tighter uppercase italic">
                    {profile.first_name}<span className="text-white/80">{profile.last_name || ""}</span>
                </h1>

                <nav className="flex items-center gap-6">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`text-sm font-bold transition-all ${activeTab === tab
                                    ? "text-white border-b-2 border-amber-400 pb-1"
                                    : "text-gray-400 hover:text-white"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>

            <button className="bg-amber-400 hover:bg-amber-500 text-black font-black px-6 py-2.5 rounded-lg flex items-center gap-2 shadow-lg transition-all active:scale-95 text-xs uppercase tracking-tight">
                <Star className="w-4 h-4 fill-black" />
                Join My Fan Club
            </button>
        </div>
    );
}
