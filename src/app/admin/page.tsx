"use client";

import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { StatsCard } from "@/features/admin/components/StatsCard";
import { MOCK_ADMIN_STATS, MOCK_REVENUE_DATA, MOCK_USER_GROWTH, MOCK_REPORTED_CONTENT } from "@/features/admin/mocks/adminMocks";

export default function AdminDashboard() {
    return (
        <AdminLayout title="Dashboard">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatsCard
                    title="Total Users"
                    value={MOCK_ADMIN_STATS.totalUsers}
                    change={12.5}
                    changeLabel="vs last month"
                    color="blue"
                    icon={
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                    }
                />
                <StatsCard
                    title="Online Now"
                    value={MOCK_ADMIN_STATS.onlineUsers}
                    color="emerald"
                    icon={
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728m-9.9-2.829a5 5 0 010-7.07m7.072 0a5 5 0 010 7.07M13 12a1 1 0 11-2 0 1 1 0 012 0z" />
                        </svg>
                    }
                />
                <StatsCard
                    title="Monthly Revenue"
                    value={`$${MOCK_ADMIN_STATS.monthlyRevenue.toLocaleString()}`}
                    change={8.2}
                    changeLabel="vs last month"
                    color="rose"
                    icon={
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    }
                />
                <StatsCard
                    title="Pending Reports"
                    value={MOCK_ADMIN_STATS.pendingReports}
                    color="amber"
                    icon={
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    }
                />
            </div>

            {/* Second Row Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatsCard
                    title="New Users Today"
                    value={MOCK_ADMIN_STATS.newUsersToday}
                    change={5.3}
                    changeLabel="vs yesterday"
                    color="purple"
                    icon={
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                    }
                />
                <StatsCard
                    title="Premium Users"
                    value={MOCK_ADMIN_STATS.premiumUsers}
                    color="amber"
                    icon={
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                    }
                />
                <StatsCard
                    title="Total Matches"
                    value={MOCK_ADMIN_STATS.totalMatches}
                    color="rose"
                    icon={
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    }
                />
                <StatsCard
                    title="Total Messages"
                    value={(MOCK_ADMIN_STATS.totalMessages / 1000000).toFixed(1) + "M"}
                    color="blue"
                    icon={
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    }
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Revenue Chart */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6">Revenue Overview</h3>
                    <div className="flex items-end gap-4 h-48">
                        {MOCK_REVENUE_DATA.map((item, index) => (
                            <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                <div
                                    className="w-full bg-gradient-to-t from-rose-500 to-pink-400 rounded-t-lg transition-all hover:from-rose-400 hover:to-pink-300"
                                    style={{ height: `${(item.revenue / 20000) * 100}%` }}
                                ></div>
                                <span className="text-xs text-gray-500">{item.month}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* User Growth Chart */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6">User Growth</h3>
                    <div className="flex items-end gap-4 h-48">
                        {MOCK_USER_GROWTH.map((item, index) => (
                            <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                <div
                                    className="w-full bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t-lg transition-all hover:from-blue-400 hover:to-cyan-300"
                                    style={{ height: `${(item.users / 16000) * 100}%` }}
                                ></div>
                                <span className="text-xs text-gray-500">{item.month}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Reports */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-white">Recent Reports</h3>
                    <a href="/admin/moderation" className="text-sm text-rose-400 hover:text-rose-300 transition-colors">
                        View All →
                    </a>
                </div>
                <div className="space-y-4">
                    {MOCK_REPORTED_CONTENT.slice(0, 3).map((report) => (
                        <div key={report.id} className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-xl">
                            <img
                                src={report.targetUserImage}
                                alt={report.targetUserName}
                                className="w-12 h-12 rounded-full object-cover"
                            />
                            <div className="flex-1">
                                <p className="text-white font-medium">{report.targetUserName}</p>
                                <p className="text-sm text-gray-500">{report.reason}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${report.type === "photo" ? "bg-purple-500/20 text-purple-400" :
                                        report.type === "profile" ? "bg-amber-500/20 text-amber-400" :
                                            "bg-blue-500/20 text-blue-400"
                                    }`}>
                                    {report.type}
                                </span>
                                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400">
                                    Pending
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
