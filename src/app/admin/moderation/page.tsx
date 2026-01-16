"use client";

import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { MOCK_REPORTED_CONTENT, ReportedContent } from "@/features/admin/mocks/adminMocks";
import { useState } from "react";

export default function ModerationPage() {
    const [reports, setReports] = useState(MOCK_REPORTED_CONTENT);
    const [selectedReport, setSelectedReport] = useState<ReportedContent | null>(null);
    const [filter, setFilter] = useState<string>("all");

    const filteredReports = reports.filter(report => {
        if (filter === "all") return true;
        return report.type === filter;
    });

    const handleApprove = (reportId: string) => {
        setReports(reports.map(r =>
            r.id === reportId ? { ...r, status: "approved" as const } : r
        ));
        setSelectedReport(null);
    };

    const handleReject = (reportId: string) => {
        setReports(reports.map(r =>
            r.id === reportId ? { ...r, status: "rejected" as const } : r
        ));
        setSelectedReport(null);
    };

    return (
        <AdminLayout title="Content Moderation">
            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 mb-8">
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                    <p className="text-gray-500 text-sm">Pending</p>
                    <p className="text-2xl font-bold text-amber-400 mt-1">
                        {reports.filter(r => r.status === "pending").length}
                    </p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                    <p className="text-gray-500 text-sm">Photo Reports</p>
                    <p className="text-2xl font-bold text-purple-400 mt-1">
                        {reports.filter(r => r.type === "photo").length}
                    </p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                    <p className="text-gray-500 text-sm">Profile Reports</p>
                    <p className="text-2xl font-bold text-blue-400 mt-1">
                        {reports.filter(r => r.type === "profile").length}
                    </p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                    <p className="text-gray-500 text-sm">Message Reports</p>
                    <p className="text-2xl font-bold text-rose-400 mt-1">
                        {reports.filter(r => r.type === "message").length}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3 mb-6">
                {["all", "photo", "profile", "message"].map((type) => (
                    <button
                        key={type}
                        onClick={() => setFilter(type)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${filter === type
                                ? "bg-rose-500 text-white"
                                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                            }`}
                    >
                        {type === "all" ? "All" : type.charAt(0).toUpperCase() + type.slice(1) + "s"}
                    </button>
                ))}
            </div>

            {/* Reports List */}
            <div className="space-y-4">
                {filteredReports.map((report) => (
                    <div
                        key={report.id}
                        className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-colors"
                    >
                        <div className="flex items-start gap-4">
                            <img
                                src={report.targetUserImage}
                                alt={report.targetUserName}
                                className="w-16 h-16 rounded-xl object-cover"
                            />
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-white font-bold">{report.targetUserName}</h3>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${report.type === "photo" ? "bg-purple-500/20 text-purple-400" :
                                            report.type === "profile" ? "bg-blue-500/20 text-blue-400" :
                                                "bg-rose-500/20 text-rose-400"
                                        }`}>
                                        {report.type}
                                    </span>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${report.status === "pending" ? "bg-amber-500/20 text-amber-400" :
                                            report.status === "approved" ? "bg-emerald-500/20 text-emerald-400" :
                                                "bg-gray-500/20 text-gray-400"
                                        }`}>
                                        {report.status}
                                    </span>
                                </div>
                                <p className="text-rose-400 font-medium mb-1">{report.reason}</p>
                                <p className="text-gray-500 text-sm mb-3">{report.description}</p>
                                {report.contentPreview && (
                                    <div className="bg-gray-800 rounded-lg p-3 mb-3">
                                        <p className="text-gray-400 text-sm italic">"{report.contentPreview}"</p>
                                    </div>
                                )}
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <span>Reported by {report.reporterName}</span>
                                    <span>•</span>
                                    <span>{new Date(report.createdAt).toLocaleString()}</span>
                                </div>
                            </div>
                            {report.status === "pending" && (
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleApprove(report.id)}
                                        className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg font-medium transition-colors"
                                    >
                                        ✓ Dismiss
                                    </button>
                                    <button
                                        onClick={() => handleReject(report.id)}
                                        className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 rounded-lg font-medium transition-colors"
                                    >
                                        ✗ Take Action
                                    </button>
                                    <button
                                        onClick={() => setSelectedReport(report)}
                                        className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                                    >
                                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {filteredReports.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-gray-500">No reports to review</p>
                </div>
            )}
        </AdminLayout>
    );
}
