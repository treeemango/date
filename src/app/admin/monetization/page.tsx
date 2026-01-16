"use client";

import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { MOCK_CREDIT_PACKAGES, MOCK_GIFT_ITEMS, MOCK_REVENUE_DATA } from "@/features/admin/mocks/adminMocks";
import { useState } from "react";

export default function MonetizationPage() {
    const [activeTab, setActiveTab] = useState<"packages" | "gifts" | "subscriptions">("packages");

    const revenueStats = [
        { label: "Total Revenue", value: "$125,000", change: "+15%" },
        { label: "Monthly Revenue", value: "$18,500", change: "+8%" },
        { label: "Avg Transaction", value: "$24.99", change: "+3%" },
        { label: "Refund Rate", value: "2.1%", change: "-0.5%" }
    ];

    const subscriptionPlans = [
        { id: "1", name: "Premium Monthly", price: 19.99, subscribers: 1245, mrr: 24875.55, features: ["Unlimited swipes", "See who likes you", "Priority matching"] },
        { id: "2", name: "Premium Yearly", price: 119.88, subscribers: 890, mrr: 8890, features: ["All monthly features", "2 months free", "Profile boost/month"] },
        { id: "3", name: "VIP Monthly", price: 49.99, subscribers: 205, mrr: 10247.95, features: ["All premium features", "Concierge service", "Exclusive events access"] }
    ];

    return (
        <AdminLayout title="Monetization">
            {/* Revenue Stats */}
            <div className="grid grid-cols-4 gap-4 mb-8">
                {revenueStats.map((stat, index) => (
                    <div key={index} className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                        <p className="text-gray-500 text-sm">{stat.label}</p>
                        <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
                        <p className={`text-sm mt-1 ${stat.change.startsWith("+") || stat.change.startsWith("-0") ? "text-emerald-400" : "text-rose-400"
                            }`}>
                            {stat.change} from last month
                        </p>
                    </div>
                ))}
            </div>

            {/* Revenue Chart */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8">
                <h3 className="text-lg font-bold text-white mb-6">Revenue Trend</h3>
                <div className="flex items-end gap-6 h-48">
                    {MOCK_REVENUE_DATA.map((item, index) => (
                        <div key={index} className="flex-1 flex flex-col items-center gap-2">
                            <p className="text-sm text-white font-bold">${(item.revenue / 1000).toFixed(1)}K</p>
                            <div
                                className="w-full bg-gradient-to-t from-emerald-500 to-cyan-400 rounded-t-lg transition-all hover:from-emerald-400"
                                style={{ height: `${(item.revenue / 20000) * 100}%` }}
                            ></div>
                            <span className="text-xs text-gray-500">{item.month}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-4 mb-6">
                {["packages", "gifts", "subscriptions"].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as typeof activeTab)}
                        className={`px-6 py-3 rounded-xl font-medium transition-colors ${activeTab === tab
                                ? "bg-rose-500 text-white"
                                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                            }`}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            {/* Credit Packages */}
            {activeTab === "packages" && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {MOCK_CREDIT_PACKAGES.map((pkg) => (
                        <div key={pkg.id} className={`bg-gray-900 border rounded-2xl p-6 relative ${pkg.isPopular ? "border-rose-500" : "border-gray-800"
                            }`}>
                            {pkg.isPopular && (
                                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-rose-500 text-white text-xs font-bold rounded-full">
                                    POPULAR
                                </span>
                            )}
                            <h4 className="text-white font-bold text-lg mb-2">{pkg.name}</h4>
                            <p className="text-3xl font-bold text-white mb-1">{pkg.credits}</p>
                            <p className="text-gray-500 text-sm mb-4">credits</p>
                            <div className="flex items-center gap-2 mb-4">
                                <span className="text-2xl font-bold text-rose-400">${pkg.price}</span>
                                {pkg.discount && (
                                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded">
                                        -{pkg.discount}%
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-gray-500">{pkg.purchaseCount.toLocaleString()} purchases</p>
                            <button className="w-full mt-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm font-medium transition-colors">
                                Edit Package
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Gift Items */}
            {activeTab === "gifts" && (
                <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-800/50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase">Gift</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase">Category</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase">Cost</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase">Times Gifted</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase">Revenue</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {MOCK_GIFT_ITEMS.map((gift) => (
                                <tr key={gift.id} className="hover:bg-gray-800/30">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <span className="text-2xl">{gift.image}</span>
                                            <span className="text-white font-medium">{gift.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-400">{gift.category}</td>
                                    <td className="px-6 py-4 text-amber-400 font-bold">{gift.cost} credits</td>
                                    <td className="px-6 py-4 text-white">{gift.timesGifted.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-emerald-400 font-bold">${(gift.revenue / 100).toLocaleString()}</td>
                                    <td className="px-6 py-4">
                                        <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
                                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Subscriptions */}
            {activeTab === "subscriptions" && (
                <div className="grid grid-cols-3 gap-6">
                    {subscriptionPlans.map((plan) => (
                        <div key={plan.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                            <h4 className="text-white font-bold text-lg mb-2">{plan.name}</h4>
                            <p className="text-3xl font-bold text-rose-400 mb-4">${plan.price}<span className="text-sm text-gray-500">/mo</span></p>
                            <div className="space-y-2 mb-6">
                                {plan.features.map((feature, i) => (
                                    <div key={i} className="flex items-center gap-2 text-sm text-gray-400">
                                        <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        {feature}
                                    </div>
                                ))}
                            </div>
                            <div className="border-t border-gray-800 pt-4">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-500">Subscribers</span>
                                    <span className="text-white font-bold">{plan.subscribers.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">MRR</span>
                                    <span className="text-emerald-400 font-bold">${plan.mrr.toLocaleString()}</span>
                                </div>
                            </div>
                            <button className="w-full mt-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm font-medium transition-colors">
                                Edit Plan
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}
