"use client";

import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { MOCK_USER_GROWTH, MOCK_REVENUE_DATA } from "@/features/admin/mocks/adminMocks";

export default function ReportsPage() {
    const geoData = [
        { country: "Kenya", users: 4520, percentage: 29 },
        { country: "Nigeria", users: 3210, percentage: 21 },
        { country: "South Africa", users: 2890, percentage: 19 },
        { country: "Ghana", users: 1560, percentage: 10 },
        { country: "Tanzania", users: 1240, percentage: 8 },
        { country: "Others", users: 2000, percentage: 13 }
    ];

    const engagementMetrics = [
        { label: "Daily Active Users", value: "8,934", change: "+5.2%" },
        { label: "Session Duration", value: "12.4 min", change: "+8.1%" },
        { label: "Messages per User", value: "24.5", change: "+3.4%" },
        { label: "Matches per User", value: "4.2", change: "+12.3%" },
        { label: "Swipes per Day", value: "156K", change: "+7.8%" },
        { label: "Photo Views", value: "2.1M", change: "+15.2%" }
    ];

    const conversionFunnel = [
        { stage: "Website Visitors", count: 50000, percentage: 100 },
        { stage: "Sign Up Started", count: 25000, percentage: 50 },
        { stage: "Profile Completed", count: 18000, percentage: 36 },
        { stage: "First Match", count: 12000, percentage: 24 },
        { stage: "First Message", count: 9000, percentage: 18 },
        { stage: "Premium Conversion", count: 2340, percentage: 4.7 }
    ];

    return (
        <AdminLayout title="Reports & Analytics">
            {/* Engagement Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
                {engagementMetrics.map((metric, index) => (
                    <div key={index} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                        <p className="text-gray-500 text-xs">{metric.label}</p>
                        <p className="text-xl font-bold text-white mt-1">{metric.value}</p>
                        <p className="text-xs text-emerald-400 mt-1">{metric.change}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* User Growth Chart */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6">User Growth</h3>
                    <div className="flex items-end gap-4 h-48">
                        {MOCK_USER_GROWTH.map((item, index) => (
                            <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                <p className="text-xs text-white font-medium">{(item.users / 1000).toFixed(1)}K</p>
                                <div
                                    className="w-full bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t-lg"
                                    style={{ height: `${(item.users / 16000) * 100}%` }}
                                ></div>
                                <span className="text-xs text-gray-500">{item.month}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Revenue Chart */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6">Revenue Trend</h3>
                    <div className="flex items-end gap-4 h-48">
                        {MOCK_REVENUE_DATA.map((item, index) => (
                            <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                <p className="text-xs text-white font-medium">${(item.revenue / 1000).toFixed(1)}K</p>
                                <div
                                    className="w-full bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t-lg"
                                    style={{ height: `${(item.revenue / 20000) * 100}%` }}
                                ></div>
                                <span className="text-xs text-gray-500">{item.month}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Geographic Distribution */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6">Geographic Distribution</h3>
                    <div className="space-y-4">
                        {geoData.map((item, index) => (
                            <div key={index} className="flex items-center gap-4">
                                <span className="w-24 text-white font-medium text-sm">{item.country}</span>
                                <div className="flex-1 h-8 bg-gray-800 rounded-lg overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-lg flex items-center justify-end pr-3"
                                        style={{ width: `${item.percentage}%` }}
                                    >
                                        <span className="text-xs text-white font-bold">{item.percentage}%</span>
                                    </div>
                                </div>
                                <span className="text-sm text-gray-500 w-16 text-right">{item.users.toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Conversion Funnel */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-white mb-6">Conversion Funnel</h3>
                    <div className="space-y-3">
                        {conversionFunnel.map((stage, index) => (
                            <div key={index} className="relative">
                                <div
                                    className="h-12 bg-gradient-to-r from-purple-500/80 to-purple-500/40 rounded-lg flex items-center px-4 justify-between"
                                    style={{ width: `${Math.max(stage.percentage, 10) * 2}%` }}
                                >
                                    <span className="text-white font-medium text-sm truncate">{stage.stage}</span>
                                </div>
                                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-3">
                                    <span className="text-white font-bold">{stage.count.toLocaleString()}</span>
                                    <span className="text-gray-500 text-sm">{stage.percentage}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Export Buttons */}
            <div className="flex items-center justify-end gap-4 mt-8">
                <button className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-medium transition-colors flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Export CSV
                </button>
                <button className="px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-medium transition-colors flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Generate Report
                </button>
            </div>
        </AdminLayout>
    );
}
