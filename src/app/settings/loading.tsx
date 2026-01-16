import { Skeleton } from "@/components/ui";

export default function SettingsLoading() {
    return (
        <div className="min-h-screen bg-theme-secondary flex flex-col">
            {/* Header skeleton */}
            <header className="sticky top-0 z-40 w-full bg-theme-header border-b border-theme px-4 h-16 flex items-center">
                <div className="w-8 h-8 bg-theme-card rounded-lg animate-pulse" />
                <Skeleton className="h-5 w-24 ml-4" />
            </header>

            <div className="flex-1 p-4 max-w-2xl mx-auto w-full space-y-6">
                {/* Settings sections skeleton */}
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="bg-theme-card rounded-2xl p-6 border border-theme space-y-4">
                        <Skeleton className="h-5 w-32" />
                        <div className="space-y-3">
                            {Array.from({ length: 3 }).map((_, j) => (
                                <div key={j} className="flex items-center justify-between py-2">
                                    <Skeleton className="h-4 w-40" />
                                    <Skeleton variant="rounded" className="h-6 w-12" />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
