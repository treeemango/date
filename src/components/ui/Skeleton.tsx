"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps {
    className?: string;
    variant?: "default" | "circular" | "rounded";
}

export function Skeleton({ className, variant = "default" }: SkeletonProps) {
    const variantClasses = {
        default: "rounded",
        circular: "rounded-full",
        rounded: "rounded-xl",
    };

    return (
        <div
            className={cn(
                "bg-gradient-to-r from-[var(--background-card)] via-[var(--background-hover)] to-[var(--background-card)] bg-[length:200%_100%] animate-shimmer",
                variantClasses[variant],
                className
            )}
        />
    );
}

export function ImageSkeleton({ className, aspectRatio = "4/5" }: { className?: string; aspectRatio?: string }) {
    return (
        <div
            className={cn(
                "relative overflow-hidden bg-theme-card",
                className
            )}
            style={{ aspectRatio }}
        >
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--background-card)] via-[var(--background-hover)] to-[var(--background-card)] bg-[length:200%_100%] animate-shimmer" />
            {/* Image icon placeholder */}
            <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-12 h-12 text-theme-muted opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            </div>
        </div>
    );
}

export function ProfileCardSkeleton() {
    return (
        <div className="bg-theme-card rounded-xl overflow-hidden border border-theme-subtle">
            {/* Image skeleton */}
            <ImageSkeleton className="w-full" aspectRatio="4/5" />
            {/* Info skeleton */}
            <div className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton variant="circular" className="w-2 h-2" />
                </div>
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
            </div>
        </div>
    );
}

export function ProfileGridSkeleton({ count = 8 }: { count?: number }) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
            {Array.from({ length: count }).map((_, i) => (
                <ProfileCardSkeleton key={i} />
            ))}
        </div>
    );
}

export function StorySkeleton() {
    return (
        <div className="flex flex-col items-center gap-2">
            <Skeleton variant="circular" className="w-16 h-16" />
            <Skeleton className="h-2 w-10" />
        </div>
    );
}

export function StoriesRowSkeleton({ count = 10 }: { count?: number }) {
    return (
        <div className="flex gap-4 overflow-hidden px-4 py-3">
            {Array.from({ length: count }).map((_, i) => (
                <StorySkeleton key={i} />
            ))}
        </div>
    );
}

export function ChatMessageSkeleton({ isOwn = false }: { isOwn?: boolean }) {
    return (
        <div className={cn("flex gap-2", isOwn ? "justify-end" : "justify-start")}>
            {!isOwn && <Skeleton variant="circular" className="w-8 h-8 flex-shrink-0" />}
            <div className={cn("space-y-1", isOwn ? "items-end" : "items-start")}>
                <Skeleton variant="rounded" className={cn("h-10", isOwn ? "w-40" : "w-48")} />
                <Skeleton className="h-2 w-12" />
            </div>
        </div>
    );
}

export function SidebarContactSkeleton() {
    return (
        <div className="flex gap-3 items-center p-2">
            <Skeleton variant="rounded" className="w-12 h-12" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-2 w-32" />
            </div>
        </div>
    );
}
