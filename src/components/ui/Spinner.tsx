"use client";

interface SpinnerProps {
    size?: "sm" | "md" | "lg";
    className?: string;
}

export function Spinner({ size = "md", className = "" }: SpinnerProps) {
    const sizeClasses = {
        sm: "w-5 h-5",
        md: "w-8 h-8",
        lg: "w-12 h-12",
    };

    return (
        <div className={`relative ${sizeClasses[size]} ${className}`}>
            {/* Outer ring */}
            <div className="absolute inset-0 rounded-full border-2 border-theme opacity-20" />
            {/* Spinning gradient ring */}
            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-rose-500 border-r-pink-500 animate-spin" />
            {/* Inner pulse */}
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-rose-500/20 to-pink-500/20 animate-pulse" />
        </div>
    );
}

export function PageLoader() {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-theme">
            <div className="flex flex-col items-center gap-4">
                {/* Animated heart logo */}
                <div className="relative">
                    <div className="w-16 h-16 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-rose-500/50 animate-pulse">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-white">
                            <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.5 3c1.928 0 3.14 1.11 3.96 2.052l.54.62.54-.62c.82-.942 2.032-2.052 3.96-2.052 2.786 0 5.25 2.322 5.25 5.25 0 3.924-2.438 7.11-4.74 9.308a25.18 25.18 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                        </svg>
                    </div>
                    {/* Ripple effect */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 animate-ping opacity-30" />
                </div>
                {/* Loading text */}
                <div className="flex items-center gap-1.5">
                    <span className="text-theme-muted text-sm font-medium">Loading</span>
                    <div className="flex gap-0.5">
                        <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export function LoadingOverlay({ message = "Loading..." }: { message?: string }) {
    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-theme/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-3">
                <Spinner size="lg" />
                <span className="text-theme-muted text-sm">{message}</span>
            </div>
        </div>
    );
}
