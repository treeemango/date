import { Skeleton, ImageSkeleton } from "@/components/ui";

export default function ProfileChatLoading() {
    return (
        <div className="min-h-screen bg-theme-secondary flex flex-col">
            {/* Header skeleton */}
            <header className="sticky top-0 z-40 w-full bg-theme-header border-b border-theme px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-8">
                    <div className="w-8 h-8 bg-theme-card rounded-lg animate-pulse" />
                    <div className="hidden md:flex items-center gap-4">
                        <Skeleton className="w-16 h-4" />
                        <Skeleton className="w-16 h-4" />
                        <Skeleton className="w-16 h-4" />
                    </div>
                </div>
                <div className="w-10 h-10 bg-theme-card rounded-full animate-pulse" />
            </header>

            <div className="flex-1 flex overflow-hidden">
                <div className="flex-1 overflow-y-auto p-4">
                    <div className="max-w-[1400px] mx-auto flex flex-col xl:flex-row gap-6">
                        {/* Profile card skeleton */}
                        <div className="flex-1 space-y-6">
                            <div className="bg-theme-card rounded-3xl overflow-hidden border border-theme">
                                {/* Banner */}
                                <div className="h-64 bg-theme-secondary animate-pulse" />
                                {/* Content */}
                                <div className="p-8 space-y-4">
                                    <div className="flex items-center gap-4">
                                        <Skeleton variant="rounded" className="w-32 h-32" />
                                        <div className="space-y-2">
                                            <Skeleton className="h-8 w-48" />
                                            <Skeleton className="h-4 w-32" />
                                        </div>
                                    </div>
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-2/3" />
                                    {/* Photos grid */}
                                    <div className="grid grid-cols-5 gap-3 mt-8">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <ImageSkeleton key={i} aspectRatio="1/1" className="rounded-xl" />
                                        ))}
                                    </div>
                                    {/* Action buttons */}
                                    <div className="flex gap-4 pt-4">
                                        <Skeleton variant="rounded" className="flex-1 h-12" />
                                        <Skeleton variant="rounded" className="flex-1 h-12" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Chat skeleton */}
                        <div className="w-full xl:w-[450px] bg-theme-card rounded-3xl border border-theme h-[600px] flex flex-col">
                            <div className="p-4 border-b border-theme flex items-center gap-3">
                                <Skeleton variant="circular" className="w-10 h-10" />
                                <div className="space-y-1">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-3 w-16" />
                                </div>
                            </div>
                            <div className="flex-1" />
                            <div className="p-4 border-t border-theme">
                                <Skeleton variant="rounded" className="h-12 w-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
