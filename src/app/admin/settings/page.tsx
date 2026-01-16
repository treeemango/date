"use client";

import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { useState } from "react";

export default function SettingsPage() {
    const [settings, setSettings] = useState({
        siteName: "Dating.com",
        supportEmail: "support@dating.com",
        maxPhotos: 10,
        minAge: 18,
        maxAge: 99,
        autoApprovePhotos: false,
        enableVideoChat: true,
        enableSpinMatch: true,
        maintenanceMode: false,
        allowRegistration: true,
        requireEmailVerification: true,
        enableTwoFactor: false
    });

    const adminUsers = [
        { id: "1", name: "Super Admin", email: "admin@dating.com", role: "Super Admin", lastLogin: "2026-01-16 10:30" },
        { id: "2", name: "Content Manager", email: "content@dating.com", role: "Moderator", lastLogin: "2026-01-15 14:20" },
        { id: "3", name: "Support Lead", email: "support@dating.com", role: "Support", lastLogin: "2026-01-16 08:45" }
    ];

    return (
        <AdminLayout title="Settings">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* General Settings */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-6">General Settings</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Site Name</label>
                                <input
                                    type="text"
                                    value={settings.siteName}
                                    onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-rose-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Support Email</label>
                                <input
                                    type="email"
                                    value={settings.supportEmail}
                                    onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-rose-500"
                                />
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Max Photos</label>
                                    <input
                                        type="number"
                                        value={settings.maxPhotos}
                                        onChange={(e) => setSettings({ ...settings, maxPhotos: parseInt(e.target.value) })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-rose-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Min Age</label>
                                    <input
                                        type="number"
                                        value={settings.minAge}
                                        onChange={(e) => setSettings({ ...settings, minAge: parseInt(e.target.value) })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-rose-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Max Age</label>
                                    <input
                                        type="number"
                                        value={settings.maxAge}
                                        onChange={(e) => setSettings({ ...settings, maxAge: parseInt(e.target.value) })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-rose-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Feature Toggles */}
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-6">Feature Toggles</h3>
                        <div className="space-y-4">
                            {[
                                { key: "autoApprovePhotos", label: "Auto-approve uploaded photos", description: "Skip moderation queue for new photos" },
                                { key: "enableVideoChat", label: "Enable Video Chat", description: "Allow users to start video calls" },
                                { key: "enableSpinMatch", label: "Enable Spin Match", description: "Show the spin wheel feature" },
                                { key: "allowRegistration", label: "Allow New Registrations", description: "Accept new user sign ups" },
                                { key: "requireEmailVerification", label: "Require Email Verification", description: "Users must verify email before using app" },
                                { key: "enableTwoFactor", label: "Two-Factor Authentication", description: "Require 2FA for admin login" }
                            ].map((toggle) => (
                                <div key={toggle.key} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl">
                                    <div>
                                        <p className="text-white font-medium">{toggle.label}</p>
                                        <p className="text-sm text-gray-500">{toggle.description}</p>
                                    </div>
                                    <button
                                        onClick={() => setSettings({ ...settings, [toggle.key]: !settings[toggle.key as keyof typeof settings] })}
                                        className={`w-14 h-7 rounded-full transition-colors relative ${settings[toggle.key as keyof typeof settings] ? "bg-rose-500" : "bg-gray-700"
                                            }`}
                                    >
                                        <div
                                            className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${settings[toggle.key as keyof typeof settings] ? "translate-x-8" : "translate-x-1"
                                                }`}
                                        ></div>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Danger Zone */}
                    <div className="bg-gray-900 border border-rose-500/30 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-rose-400 mb-6">Danger Zone</h3>
                        <div className="flex items-center justify-between p-4 bg-rose-500/10 rounded-xl">
                            <div>
                                <p className="text-white font-medium">Maintenance Mode</p>
                                <p className="text-sm text-gray-500">Temporarily disable the app for all users</p>
                            </div>
                            <button
                                onClick={() => setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${settings.maintenanceMode
                                        ? "bg-rose-500 text-white"
                                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                                    }`}
                            >
                                {settings.maintenanceMode ? "Disable" : "Enable"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Admin Users */}
                <div className="space-y-6">
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-white">Admin Users</h3>
                            <button className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-sm font-medium transition-colors">
                                + Add Admin
                            </button>
                        </div>
                        <div className="space-y-3">
                            {adminUsers.map((admin) => (
                                <div key={admin.id} className="p-4 bg-gray-800/50 rounded-xl">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-white font-medium">{admin.name}</p>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${admin.role === "Super Admin" ? "bg-rose-500/20 text-rose-400" :
                                                admin.role === "Moderator" ? "bg-blue-500/20 text-blue-400" :
                                                    "bg-emerald-500/20 text-emerald-400"
                                            }`}>
                                            {admin.role}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-500">{admin.email}</p>
                                    <p className="text-xs text-gray-600 mt-1">Last login: {admin.lastLogin}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
                        <div className="space-y-2">
                            <button className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-sm font-medium transition-colors text-left px-4 flex items-center gap-3">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                Clear Cache
                            </button>
                            <button className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-sm font-medium transition-colors text-left px-4 flex items-center gap-3">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                                Backup Database
                            </button>
                            <button className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-sm font-medium transition-colors text-left px-4 flex items-center gap-3">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                View Logs
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end mt-8">
                <button className="px-8 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold transition-colors">
                    Save Changes
                </button>
            </div>
        </AdminLayout>
    );
}
