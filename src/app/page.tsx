import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // If user is logged in, redirect to discovery
  if (user) {
    redirect("/discovery");
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-pink-50 flex flex-col items-center justify-center p-6">
      {/* Hero Section */}
      <div className="max-w-md w-full text-center space-y-8">
        {/* Logo/Icon */}
        <div className="relative mx-auto">
          <div className="h-24 w-24 mx-auto bg-gradient-to-br from-rose-500 to-pink-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-rose-200 rotate-6 animate-pulse">
            <span className="text-4xl -rotate-6">💕</span>
          </div>
        </div>

        {/* Headline */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight">
            Find Your <span className="bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent">Perfect Match</span>
          </h1>
          <p className="text-zinc-500 text-lg">
            Join millions discovering meaningful connections every day.
          </p>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-8 py-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-zinc-900">10M+</p>
            <p className="text-xs text-zinc-500">Active Users</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-zinc-900">500K+</p>
            <p className="text-xs text-zinc-500">Matches Daily</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-zinc-900">4.8★</p>
            <p className="text-xs text-zinc-500">App Store</p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="space-y-3 pt-4">
          <Link
            href="/sign-up"
            className="block w-full py-4 px-6 bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold rounded-2xl shadow-lg shadow-rose-200 hover:shadow-xl hover:scale-[1.02] transition-all"
          >
            Get Started Free
          </Link>
          <Link
            href="/sign-in"
            className="block w-full py-4 px-6 bg-white text-zinc-800 font-bold rounded-2xl border border-zinc-200 hover:bg-zinc-50 transition-all"
          >
            Sign In
          </Link>
        </div>

        {/* Trust Badge */}
        <p className="text-xs text-zinc-400 pt-4">
          🔒 100% Free to Join · No Credit Card Required
        </p>
      </div>
    </main>
  );
}
