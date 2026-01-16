"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MobileBottomNav() {
    const pathname = usePathname();

    const tabs = [
        {
            icon: (active: boolean) => (
                <svg className={`w-7 h-7 ${active ? 'text-[#00b59b]' : 'text-gray-400'}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                </svg>
            ),
            href: "/profile/chat",
            active: pathname === "/profile/chat"
        },
        {
            icon: (active: boolean) => (
                <svg className={`w-7 h-7 ${active ? 'text-rose-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
            ),
            href: "/messages",
            active: pathname === "/messages"
        },
        {
            icon: (active: boolean) => (
                <svg className={`w-7 h-7 ${active ? 'text-rose-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
            ),
            href: "/",
            active: pathname === "/"
        },
        {
            icon: (active: boolean) => (
                <svg className={`w-7 h-7 ${active ? 'text-rose-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
            ),
            href: "/spin-match",
            active: pathname === "/spin-match"
        },
        {
            icon: (active: boolean) => (
                <svg className={`w-7 h-7 ${active ? 'text-rose-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
            ),
            href: "/profile/me",
            active: pathname === "/profile/me"
        }
    ];

    return (
        <nav className="fixed bottom-0 inset-x-0 h-16 bg-white border-t border-gray-100 flex items-center justify-around px-2 z-50 lg:hidden">
            {tabs.map((tab, idx) => (
                <Link
                    key={idx}
                    href={tab.href}
                    className="flex-1 flex items-center justify-center h-full active:scale-90 transition-transform"
                >
                    {tab.icon(tab.active)}
                </Link>
            ))}
        </nav>
    );
}
