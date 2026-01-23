"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MobileBottomNav() {
    const pathname = usePathname();

    const tabs = [
        {
            label: "Home",
            icon: (active: boolean) => (
                <svg className={`w-7 h-7 ${active ? 'text-rose-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            ),
            href: "/",
            active: pathname === "/"
        },
        {
            label: "AI Chat",
            icon: (active: boolean) => (
                <svg className={`w-7 h-7 ${active ? 'text-rose-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
            ),
            onClick: () => window.dispatchEvent(new CustomEvent('open-advisor')),
            active: false
        }
    ];

    return (
        <nav className="fixed bottom-0 inset-x-0 h-16 bg-white border-t border-gray-100 flex items-center justify-around px-2 z-50 lg:hidden">
            {tabs.map((tab, idx) => {
                const content = tab.icon(tab.active);
                const className = "flex-1 flex items-center justify-center h-full active:scale-90 transition-transform";

                if (tab.onClick) {
                    return (
                        <button
                            key={idx}
                            onClick={tab.onClick}
                            className={className}
                        >
                            {content}
                        </button>
                    );
                }

                return (
                    <Link
                        key={idx}
                        href={tab.href!}
                        className={className}
                    >
                        {content}
                    </Link>
                );
            })}
        </nav>
    );
}
