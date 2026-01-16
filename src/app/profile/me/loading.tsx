import { Skeleton, ImageSkeleton } from "@/components/ui";

export default function ProfileMeLoading() {
    return (
        <div className="min-h-screen bg-theme-secondary flex flex-col">
            {/* Header skeleton */}
            <header className="sticky top-0 z-40 w-full bg-theme-header border-b border-theme px-4 h-16 flex items-center justify-between">
                <div className="w-8 h-8 bg-theme-card rounded-lg animate-pulse" />
                <div className="w-10 h-10 bg-theme-card rounded-full animate-pulse" />
            </header>

            <div className="flex-1 overflow-y-auto p-4">
                {/* Hero section skeleton */}
                <div className="relative h-64 bg-theme-card rounded-3xl overflow-hidden animate-pulse mb-8">
                    <div className="absolute bottom-4 left-4 flex items-end gap-4">
                        <Skeleton variant="rounded" className="w-28 h-28" />
                        <div className="space-y-2 pb-2">
                            <Skeleton className="h-6 w-40" />
                            <Skeleton className="h-3 w-24" />
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* About section */}
                    <div className="bg-theme-card rounded-3xl p-6 border border-theme space-y-4">
                        <Skeleton className="h-5 w-48" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                    </div>

                    {/* Photos grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <ImageSkeleton className="rounded-3xl" aspectRatio="4/5" />
                        <ImageSkeleton className="rounded-3xl" aspectRatio="4/5" />
                    </div>

                    {/* Interests */}
                    <div className="bg-theme-card rounded-3xl p-6 border border-theme">
                        <Skeleton className="h-5 w-32 mb-6" />
                        <div className="grid grid-cols-4 gap-6">
                            {Array.from({ length: 8 }).map((_, i) => (
                                <div key={i} className="flex flex-col items-center gap-2">
                                    <Skeleton variant="circular" className="w-12 h-12" />
                                    <Skeleton className="h-2 w-12" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
