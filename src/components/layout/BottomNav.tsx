"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
    {
        href: "/",
        label: "Home",
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
            </svg>
        ),
    },
    {
        label: "AI Chat",
        onClick: () => window.dispatchEvent(new CustomEvent('open-advisor')),
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
        ),
    },
];

export function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-theme-card border-t border-theme z-50 md:hidden shadow-[0_-8px_30px_rgb(0,0,0,0.12)]">
            <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
                {navItems.map((item) => {
                    const isActive = item.href ? (pathname === item.href || pathname.startsWith(item.href + "/")) : false;
                    const content = (
                        <>
                            {item.icon}
                            <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label}</span>
                        </>
                    );
                    const className = `flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all ${isActive
                        ? "text-accent scale-110"
                        : "text-theme-muted hover:text-theme"
                        }`;

                    if (item.onClick) {
                        return (
                            <button
                                key={item.label}
                                onClick={item.onClick}
                                className={className}
                            >
                                {content}
                            </button>
                        );
                    }

                    return (
                        <Link
                            key={item.href}
                            href={item.href!}
                            className={className}
                        >
                            {content}
                        </Link>
                    );
                })}
            </div>
            {/* Safe area padding for iOS */}
            <div className="h-safe-area-inset-bottom bg-theme-card" />
        </nav>
    );
}
