"use client";

import { useState } from "react";

interface SearchModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const zodiacSigns = [
    { name: "Aries", icon: "♈" }, { name: "Taurus", icon: "♉" }, { name: "Gemini", icon: "♊" },
    { name: "Cancer", icon: "♋" }, { name: "Leo", icon: "♌" }, { name: "Virgo", icon: "♍" },
    { name: "Libra", icon: "♎" }, { name: "Scorpio", icon: "♏" }, { name: "Sagittarius", icon: "♐" },
    { name: "Capricorn", icon: "♑" }, { name: "Aquarius", icon: "♒" }, { name: "Pisces", icon: "♓" },
];

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl animate-in fade-in duration-200" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Search for Your Matches</h2>
                    <button className="text-sky-500 text-sm font-medium hover:underline">Set to default</button>
                </div>

                <div className="space-y-6">
                    {/* Basic Filters */}
                    <div className="flex gap-4 items-center">
                        <div className="flex-1">
                            <select className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-rose-500">
                                <option>Woman Looking for a ...</option>
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">Ages</span>
                            <select className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none">
                                <option>20</option>
                            </select>
                            <span className="text-gray-400">—</span>
                            <select className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none">
                                <option>35</option>
                            </select>
                        </div>
                    </div>

                    {/* Location */}
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Enter city or country"
                            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:border-rose-500 outline-none"
                        />
                    </div>

                    {/* Options */}
                    <div className="space-y-3">
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-rose-500 focus:ring-rose-500" />
                            <span className="text-sm text-gray-600 group-hover:text-gray-900">Available for Video Chat</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-rose-500 focus:ring-rose-500" />
                            <span className="text-sm text-gray-600 group-hover:text-gray-900">Show only the Zodiac Signs that are compatible with me</span>
                        </label>
                    </div>

                    {/* Zodiac Signs */}
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-tight">Zodiac Signs</h3>
                            <button className="text-sky-500 text-sm font-medium hover:underline">Select all</button>
                        </div>
                        <div className="grid grid-cols-3 gap-y-3">
                            {zodiacSigns.map(sign => (
                                <label key={sign.name} className="flex items-center gap-2 cursor-pointer group">
                                    <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-rose-500 focus:ring-rose-500" />
                                    <span className="text-rose-500">{sign.icon}</span>
                                    <span className="text-sm text-gray-600 group-hover:text-gray-900">{sign.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="text-center">
                        <button className="text-sky-500 text-sm font-medium underline decoration-dotted underline-offset-4">Add more options</button>
                    </div>

                    <button className="w-full bg-[#e11d48] text-white font-bold py-3 rounded-lg hover:bg-rose-700 transition-colors uppercase tracking-wide shadow-lg shadow-rose-200">
                        Show Matches
                    </button>
                </div>
            </div>
        </div>
    );
}
