"use client";

import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { DataTable } from "@/features/admin/components/DataTable";
import { MOCK_ADMIN_USERS, AdminUser } from "@/features/admin/mocks/adminMocks";
import { useState } from "react";

export default function UsersPage() {
    const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

    const columns = [
        {
            key: "user",
            header: "User",
            render: (user: AdminUser) => (
                <div className="flex items-center gap-3">
                    <img
                        src={user.image}
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                        <p className="text-white font-medium">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                </div>
            )
        },
        {
            key: "status",
            header: "Status",
            sortable: true,
            render: (user: AdminUser) => (
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${user.status === "active" ? "bg-emerald-500/20 text-emerald-400" :
                        user.status === "pending" ? "bg-amber-500/20 text-amber-400" :
                            "bg-rose-500/20 text-rose-400"
                    }`}>
                    {user.status}
                </span>
            )
        },
        {
            key: "isVerified",
            header: "Verified",
            render: (user: AdminUser) => (
                <span className={user.isVerified ? "text-emerald-400" : "text-gray-500"}>
                    {user.isVerified ? "✓ Yes" : "No"}
                </span>
            )
        },
        {
            key: "isPremium",
            header: "Premium",
            render: (user: AdminUser) => (
                <span className={user.isPremium ? "text-amber-400" : "text-gray-500"}>
                    {user.isPremium ? "⭐ Yes" : "No"}
                </span>
            )
        },
        {
            key: "joinDate",
            header: "Joined",
            sortable: true,
            render: (user: AdminUser) => (
                <span className="text-gray-400">{new Date(user.joinDate).toLocaleDateString()}</span>
            )
        },
        {
            key: "totalMatches",
            header: "Matches",
            sortable: true,
            render: (user: AdminUser) => (
                <span className="text-white">{user.totalMatches}</span>
            )
        },
        {
            key: "actions",
            header: "Actions",
            render: (user: AdminUser) => (
                <div className="flex items-center gap-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedUser(user);
                        }}
                        className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                    >
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                    </button>
                    <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </button>
                </div>
            )
        }
    ];

    return (
        <AdminLayout title="User Management">
            {/* Header Actions */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <span className="text-gray-400 text-sm">{MOCK_ADMIN_USERS.length} total users</span>
                </div>
                <div className="flex items-center gap-3">
                    <select className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-rose-500">
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="pending">Pending</option>
                        <option value="suspended">Suspended</option>
                    </select>
                    <select className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-rose-500">
                        <option value="">All Types</option>
                        <option value="premium">Premium Only</option>
                        <option value="verified">Verified Only</option>
                    </select>
                </div>
            </div>

            {/* Users Table */}
            <DataTable
                data={MOCK_ADMIN_USERS}
                columns={columns}
                searchKeys={["name", "email"]}
                onRowClick={setSelectedUser}
            />

            {/* User Detail Modal */}
            {selectedUser && (
                <>
                    <div
                        className="fixed inset-0 bg-black/60 z-50"
                        onClick={() => setSelectedUser(null)}
                    />
                    <div className="fixed inset-y-0 right-0 w-[480px] bg-gray-900 border-l border-gray-800 z-50 overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-white">User Details</h2>
                                <button
                                    onClick={() => setSelectedUser(null)}
                                    className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                                >
                                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            {/* Profile Header */}
                            <div className="flex items-center gap-4 mb-8">
                                <img
                                    src={selectedUser.image}
                                    alt={selectedUser.name}
                                    className="w-20 h-20 rounded-2xl object-cover"
                                />
                                <div>
                                    <h3 className="text-lg font-bold text-white">{selectedUser.name}</h3>
                                    <p className="text-gray-500 text-sm">{selectedUser.email}</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        {selectedUser.isVerified && (
                                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400">
                                                Verified
                                            </span>
                                        )}
                                        {selectedUser.isPremium && (
                                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400">
                                                Premium
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-3 gap-4 mb-8">
                                <div className="bg-gray-800 rounded-xl p-4 text-center">
                                    <p className="text-2xl font-bold text-white">{selectedUser.totalMatches}</p>
                                    <p className="text-xs text-gray-500 mt-1">Matches</p>
                                </div>
                                <div className="bg-gray-800 rounded-xl p-4 text-center">
                                    <p className="text-2xl font-bold text-white">{selectedUser.totalMessages}</p>
                                    <p className="text-xs text-gray-500 mt-1">Messages</p>
                                </div>
                                <div className="bg-gray-800 rounded-xl p-4 text-center">
                                    <p className="text-2xl font-bold text-white">{selectedUser.reportCount}</p>
                                    <p className="text-xs text-gray-500 mt-1">Reports</p>
                                </div>
                            </div>

                            {/* Info */}
                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between py-3 border-b border-gray-800">
                                    <span className="text-gray-500">Age</span>
                                    <span className="text-white">{selectedUser.age} years</span>
                                </div>
                                <div className="flex justify-between py-3 border-b border-gray-800">
                                    <span className="text-gray-500">Join Date</span>
                                    <span className="text-white">{new Date(selectedUser.joinDate).toLocaleDateString()}</span>
                                </div>
                                <div className="flex justify-between py-3 border-b border-gray-800">
                                    <span className="text-gray-500">Last Active</span>
                                    <span className="text-white">{new Date(selectedUser.lastActive).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between py-3 border-b border-gray-800">
                                    <span className="text-gray-500">Status</span>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${selectedUser.status === "active" ? "bg-emerald-500/20 text-emerald-400" :
                                            selectedUser.status === "pending" ? "bg-amber-500/20 text-amber-400" :
                                                "bg-rose-500/20 text-rose-400"
                                        }`}>
                                        {selectedUser.status}
                                    </span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="space-y-3">
                                <button className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-colors">
                                    Verify User
                                </button>
                                <button className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold transition-colors">
                                    Grant Premium
                                </button>
                                <button className="w-full py-3 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 rounded-xl font-bold transition-colors">
                                    Suspend User
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </AdminLayout>
    );
}
