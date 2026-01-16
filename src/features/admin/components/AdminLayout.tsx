"use client";

import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";

interface AdminLayoutProps {
    title: string;
    children: React.ReactNode;
}

export function AdminLayout({ title, children }: AdminLayoutProps) {
    return (
        <div className="flex min-h-screen bg-gray-950">
            <AdminSidebar />

            <div className="flex-1 flex flex-col">
                <AdminHeader title={title} />

                <main className="flex-1 p-6 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
