import Link from "next/link";
import { Profile } from "../../profile/types";
import { Button } from "@/components/ui/Button";
import { getAvatarUrl } from "@/lib/utils";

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
                    src={profile.photos?.[0] || getAvatarUrl(profile.first_name)}
                    alt={profile.first_name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            </Link>

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

            {/* Online Status Badge */}
            <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-xs text-white font-medium">Online with Cam</span>
            </div>

            {/* Quick Action CTAs - Chat & Video */}
            <div className="absolute top-4 right-4 flex gap-2">
                <Link
                    href={profile.user_id ? `/profile/chat?id=${profile.user_id}&view=chat` : "/sign-in"}
                    onClick={(e) => {
                        if (!profile.user_id) {
                            e.preventDefault();
                            window.location.href = "/sign-in";
                        }
                    }}
                    className="bg-emerald-500/90 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 border border-emerald-400/30 hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-500/20 active:scale-95"
                    title="Chat Now"
                >
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                    </svg>
                    <span className="text-xs text-white font-bold uppercase tracking-wide">Chat</span>
                </Link>
                <Link
                    href={profile.user_id ? `/profile/chat?id=${profile.user_id}&view=video` : "/sign-in"}
                    onClick={(e) => {
                        if (!profile.user_id) {
                            e.preventDefault();
                            window.location.href = "/sign-in";
                        }
                    }}
                    className="bg-sky-500/90 backdrop-blur-md p-2 rounded-full flex items-center justify-center border border-sky-400/30 hover:bg-sky-500 transition-colors shadow-lg shadow-sky-500/20 active:scale-95"
                    title="Video Call"
                >
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                    </svg>
                </Link>
            </div>

            {/* Advisor Quick Advice Chip */}
            <div className="absolute top-20 left-4">
                <button
                    onClick={(e) => {
                        e.preventDefault();
                        const prompt = `Tell me about ${profile.first_name}. Looking at her vibe, what's a good spicy conversation starter? 😈`;
                        // Dispatch a custom event to open AdvisorFAB with prompt
                        window.dispatchEvent(new CustomEvent('open-advisor', { detail: { prompt } }));
                    }}
                    className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-rose-500/30 hover:border-rose-500 transition-all active:scale-95 group/advisor"
                >
                    <span className="text-rose-500 animate-pulse">🔥</span>
                    <span className="text-[10px] text-white font-bold uppercase tracking-wider group-hover/advisor:text-rose-400">Get Advice</span>
                </button>
            </div>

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
                    onClick={() => {
                        if (!profile.user_id) {
                            window.location.href = "/sign-in";
                            return;
                        }
                        onSwipe(false);
                    }}
                    className="h-16 w-16 bg-white/20 backdrop-blur-md border border-white/30 rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Like Button */}
                <button
                    onClick={() => {
                        if (!profile.user_id) {
                            window.location.href = "/sign-in";
                            return;
                        }
                        onSwipe(true);
                    }}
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
