import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/**
 * Generates a fallback avatar URL using UI Avatars service (Gravatar-style).
 * This is used when a user has no profile photo.
 * @param name - The user's name or ID to generate the initials from.
 * @param email - Optional email, currently not used but reserved for future Gravatar integration.
 * @returns A URL to a generated avatar image.
 */
export function getAvatarUrl(name?: string | null, email?: string | null): string {
    const displayName = name || 'User';
    // Use UI Avatars, a simple service for generating initials-based avatars
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=e11d48&color=fff&bold=true&size=256`;
}
