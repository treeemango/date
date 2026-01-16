import Link from "next/link";
import { Profile } from "../../profile/types";
import { Button } from "@/components/ui/Button";

interface DiscoveryCardProps {
    profile: Profile;
    onSwipe: (isLike: boolean) => void;
}

export function DiscoveryCard({ profile, onSwipe }: DiscoveryCardProps) {
    const age = profile.birth_date
        ? new Date().getFullYear() - new Date(profile.birth_date).getFullYear()
        : "??";

    return (
        <div className="relative w-full aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl bg-zinc-200 group">
            <Link href="/profile/chat" className="absolute inset-x-0 top-0 bottom-20 z-0">
                {/* Photo */}
                <img
                    src={profile.photos[0] || "/placeholder-avatar.png"}
                    alt={profile.first_name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            </Link>

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

            {/* Info */}
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white space-y-2">
                <div className="flex items-baseline gap-2">
                    <h2 className="text-3xl font-bold">{profile.first_name}</h2>
                    <span className="text-xl opacity-90">{age}</span>
                    <div className="bg-rose-500/20 backdrop-blur-md border border-rose-500/30 text-rose-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Premium
                    </div>
                </div>
                <p className="text-sm opacity-90 line-clamp-2">
                    {profile.bio || "No bio yet."}
                </p>
            </div>

            {/* Swipe Actions */}
            <div className="absolute bottom-24 flex justify-between w-full px-12 opacity-0 group-hover:opacity-100 transition-opacity translate-y-4 group-hover:translate-y-0 duration-300">
                {/* Pass Button */}
                <button
                    onClick={() => onSwipe(false)}
                    className="h-16 w-16 bg-white/20 backdrop-blur-md border border-white/30 rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Like Button */}
                <button
                    onClick={() => onSwipe(true)}
                    className="h-16 w-16 bg-rose-500 shadow-xl rounded-full flex items-center justify-center text-white hover:bg-rose-600 transition-transform active:scale-90"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-8 h-8">
                        <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.5 3c1.928 0 3.14 1.11 3.96 2.052l.54.62.54-.62c.82-.942 2.032-2.052 3.96-2.052 2.786 0 5.25 2.322 5.25 5.25 0 3.924-2.438 7.11-4.74 9.308a25.18 25.18 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
