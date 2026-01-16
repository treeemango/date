import { Skeleton } from "@/components/ui";

export default function UpgradeLoading() {
    return (
        <div className="min-h-screen bg-theme flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full space-y-6">
                {/* Title */}
                <div className="text-center space-y-2">
                    <Skeleton className="h-8 w-48 mx-auto" />
                    <Skeleton className="h-4 w-64 mx-auto" />
                </div>

                {/* Pricing cards skeleton */}
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="bg-theme-card rounded-2xl p-6 border border-theme space-y-4">
                        <div className="flex justify-between items-center">
                            <Skeleton className="h-6 w-24" />
                            <Skeleton variant="rounded" className="h-8 w-20" />
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-3 w-full" />
                            <Skeleton className="h-3 w-4/5" />
                            <Skeleton className="h-3 w-2/3" />
                        </div>
                        <Skeleton variant="rounded" className="h-12 w-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}
