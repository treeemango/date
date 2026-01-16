import { Skeleton, SidebarContactSkeleton } from "@/components/ui";

export default function MessagesLoading() {
    return (
        <div className="min-h-screen bg-theme-secondary flex flex-col">
            {/* Header skeleton */}
            <header className="sticky top-0 z-40 w-full bg-theme-header border-b border-theme px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-8">
                    <div className="w-8 h-8 bg-theme-card rounded-lg animate-pulse" />
                    <div className="hidden md:flex items-center gap-4">
                        <Skeleton className="w-16 h-4" />
                        <Skeleton className="w-16 h-4" />
                    </div>
                </div>
                <div className="w-10 h-10 bg-theme-card rounded-full animate-pulse" />
            </header>

            <div className="flex-1 flex">
                {/* Messages list skeleton */}
                <div className="w-80 border-r border-theme bg-theme-card p-4 space-y-4">
                    <Skeleton className="h-10 w-full rounded-lg" />
                    {Array.from({ length: 8 }).map((_, i) => (
                        <SidebarContactSkeleton key={i} />
                    ))}
                </div>

                {/* Chat area skeleton */}
                <div className="flex-1 bg-theme-secondary flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4 text-theme-muted">
                        <Skeleton variant="circular" className="w-20 h-20" />
                        <Skeleton className="h-4 w-40" />
                    </div>
                </div>
            </div>
        </div>
    );
}
