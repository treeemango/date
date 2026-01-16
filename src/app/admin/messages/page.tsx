"use client";

import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { MOCK_ADMIN_STATS } from "@/features/admin/mocks/adminMocks";

export default function MessagesPage() {
    const messageStats = [
        { label: "Total Messages", value: "2.45M", change: "+12%", color: "blue" },
        { label: "Messages Today", value: "15,420", change: "+8%", color: "emerald" },
        { label: "Avg Response Time", value: "2.4 min", change: "-15%", color: "amber" },
        { label: "Reported Messages", value: "23", change: "-5%", color: "rose" }
    ];

    const recentConversations = [
        { id: 1, user1: "Ivy Anyango", user2: "John Doe", messages: 45, lastMessage: "5 min ago", status: "active" },
        { id: 2, user1: "Angela Smith", user2: "Michael Chen", messages: 128, lastMessage: "12 min ago", status: "active" },
        { id: 3, user1: "Sarah Johnson", user2: "Spam Bot", messages: 3, lastMessage: "1 hour ago", status: "reported" },
        { id: 4, user1: "Betsy", user2: "Stan", messages: 67, lastMessage: "2 hours ago", status: "active" },
        { id: 5, user1: "Elizabeth", user2: "Alejandro", messages: 234, lastMessage: "3 hours ago", status: "active" }
    ];

    return (
        <AdminLayout title="Messages">
            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 mb-8">
                {messageStats.map((stat, index) => (
                    <div key={index} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                        <p className="text-gray-500 text-sm">{stat.label}</p>
                        <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
                        <p className={`text-sm mt-1 ${stat.change.startsWith("+") ? "text-emerald-400" : "text-rose-400"
                            }`}>
                            {stat.change} from last week
                        </p>
                    </div>
                ))}
            </div>

            {/* Message Activity Chart */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8">
                <h3 className="text-lg font-bold text-white mb-6">Message Activity (Last 24 Hours)</h3>
                <div className="flex items-end gap-2 h-32">
                    {Array.from({ length: 24 }).map((_, i) => {
                        const height = Math.random() * 80 + 20;
                        return (
                            <div
                                key={i}
                                className="flex-1 bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t transition-all hover:from-blue-400"
                                style={{ height: `${height}%` }}
                            ></div>
                        );
                    })}
                </div>
                <div className="flex justify-between mt-2">
                    <span className="text-xs text-gray-500">12 AM</span>
                    <span className="text-xs text-gray-500">6 AM</span>
                    <span className="text-xs text-gray-500">12 PM</span>
                    <span className="text-xs text-gray-500">6 PM</span>
                    <span className="text-xs text-gray-500">Now</span>
                </div>
            </div>

            {/* Recent Conversations */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-gray-800">
                    <h3 className="text-lg font-bold text-white">Recent Conversations</h3>
                </div>
                <div className="divide-y divide-gray-800">
                    {recentConversations.map((conv) => (
                        <div key={conv.id} className="p-4 hover:bg-gray-800/50 transition-colors">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="flex -space-x-2">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white font-bold text-sm border-2 border-gray-900">
                                            {conv.user1[0]}
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white font-bold text-sm border-2 border-gray-900">
                                            {conv.user2[0]}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-white font-medium">{conv.user1} ↔ {conv.user2}</p>
                                        <p className="text-sm text-gray-500">{conv.messages} messages</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-sm text-gray-500">{conv.lastMessage}</span>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${conv.status === "active" ? "bg-emerald-500/20 text-emerald-400" :
                                            "bg-rose-500/20 text-rose-400"
                                        }`}>
                                        {conv.status}
                                    </span>
                                    <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
