"use client";

import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { useState } from "react";

interface SpinPrize {
    id: string;
    name: string;
    type: "credits" | "premium" | "boost" | "match";
    value: string;
    probability: number;
    color: string;
}

const defaultPrizes: SpinPrize[] = [
    { id: "1", name: "50 Credits", type: "credits", value: "50", probability: 30, color: "bg-blue-500" },
    { id: "2", name: "100 Credits", type: "credits", value: "100", probability: 20, color: "bg-emerald-500" },
    { id: "3", name: "500 Credits", type: "credits", value: "500", probability: 5, color: "bg-amber-500" },
    { id: "4", name: "1 Day Premium", type: "premium", value: "1", probability: 15, color: "bg-purple-500" },
    { id: "5", name: "Profile Boost", type: "boost", value: "1", probability: 20, color: "bg-pink-500" },
    { id: "6", name: "Super Like", type: "match", value: "1", probability: 10, color: "bg-rose-500" }
];

export default function SpinMatchPage() {
    const [prizes, setPrizes] = useState(defaultPrizes);

    const spinStats = [
        { label: "Total Spins", value: "45,230", change: "+18%" },
        { label: "Spins Today", value: "1,234", change: "+5%" },
        { label: "Credits Won", value: "890K", change: "+22%" },
        { label: "Premium Days Won", value: "2,340", change: "+12%" }
    ];

    const recentSpins = [
        { user: "Ivy Anyango", prize: "100 Credits", time: "2 min ago" },
        { user: "John Doe", prize: "Profile Boost", time: "5 min ago" },
        { user: "Angela Smith", prize: "50 Credits", time: "8 min ago" },
        { user: "Michael Chen", prize: "500 Credits", time: "12 min ago" },
        { user: "Sarah Johnson", prize: "1 Day Premium", time: "15 min ago" }
    ];

    return (
        <AdminLayout title="Spin Match">
            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 mb-8">
                {spinStats.map((stat, index) => (
                    <div key={index} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                        <p className="text-gray-500 text-sm">{stat.label}</p>
                        <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
                        <p className="text-sm mt-1 text-emerald-400">{stat.change} from last week</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Prize Configuration */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6">Prize Configuration</h3>
                    <div className="space-y-4">
                        {prizes.map((prize) => (
                            <div key={prize.id} className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-xl">
                                <div className={`w-12 h-12 ${prize.color} rounded-xl flex items-center justify-center`}>
                                    {prize.type === "credits" && (
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    )}
                                    {prize.type === "premium" && (
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                                        </svg>
                                    )}
                                    {prize.type === "boost" && (
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    )}
                                    {prize.type === "match" && (
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                        </svg>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className="text-white font-medium">{prize.name}</p>
                                    <p className="text-sm text-gray-500 capitalize">{prize.type}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <p className="text-white font-bold">{prize.probability}%</p>
                                        <p className="text-xs text-gray-500">probability</p>
                                    </div>
                                    <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="w-full mt-4 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold transition-colors">
                        + Add New Prize
                    </button>
                </div>

                {/* Recent Spins */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6">Recent Spins</h3>
                    <div className="space-y-3">
                        {recentSpins.map((spin, index) => (
                            <div key={index} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white font-bold text-sm">
                                        {spin.user[0]}
                                    </div>
                                    <div>
                                        <p className="text-white font-medium">{spin.user}</p>
                                        <p className="text-sm text-gray-500">{spin.time}</p>
                                    </div>
                                </div>
                                <span className="px-3 py-1 rounded-full text-sm font-bold bg-emerald-500/20 text-emerald-400">
                                    {spin.prize}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
