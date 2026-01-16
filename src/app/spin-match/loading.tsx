import { Spinner } from "@/components/ui";

export default function SpinMatchLoading() {
    return (
        <div className="min-h-screen bg-theme flex flex-col items-center justify-center">
            {/* Animated spin wheel placeholder */}
            <div className="relative">
                {/* Outer ring */}
                <div className="w-64 h-64 rounded-full border-4 border-theme-card animate-pulse" />

                {/* Center spinner */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <Spinner size="lg" />
                        <span className="text-theme-muted text-lg font-semibold">Loading Spin Match...</span>
                    </div>
                </div>

                {/* Decorative segments */}
                {Array.from({ length: 8 }).map((_, i) => (
                    <div
                        key={i}
                        className="absolute w-16 h-16 rounded-full bg-theme-card animate-pulse"
                        style={{
                            top: `${50 + 40 * Math.sin((i * Math.PI * 2) / 8)}%`,
                            left: `${50 + 40 * Math.cos((i * Math.PI * 2) / 8)}%`,
                            transform: "translate(-50%, -50%)",
                        }}
                    />
                ))}
            </div>
        </div>
    );
}
