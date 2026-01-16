import { ProfileGridSkeleton, StoriesRowSkeleton } from "@/components/ui";

export default function DiscoveryLoading() {
    return (
        <div className="min-h-screen bg-theme-secondary flex flex-col">
            {/* Header skeleton */}
            <header className="sticky top-0 z-40 w-full bg-theme-header border-b border-theme px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-8">
                    <div className="w-8 h-8 bg-theme-card rounded-lg animate-pulse" />
                    <div className="hidden md:flex items-center gap-4">
                        <div className="w-16 h-4 bg-theme-card rounded animate-pulse" />
                        <div className="w-16 h-4 bg-theme-card rounded animate-pulse" />
                        <div className="w-16 h-4 bg-theme-card rounded animate-pulse" />
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="w-24 h-8 bg-theme-card rounded-lg animate-pulse" />
                    <div className="w-10 h-10 bg-theme-card rounded-full animate-pulse" />
                </div>
            </header>

            {/* Stories skeleton */}
            <StoriesRowSkeleton count={12} />

            {/* Grid skeleton */}
            <ProfileGridSkeleton count={10} />
        </div>
    );
}
