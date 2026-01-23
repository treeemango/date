"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });

    // Handle advisor=open from URL
    const params = new URLSearchParams(window.location.search);
    if (params.get('advisor') === 'open') {
      window.dispatchEvent(new CustomEvent('open-advisor'));
      // Clean up URL
      window.history.replaceState({}, document.title, "/");
    }
  }, []);


  const handleAiAction = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      // Redirect to login if not authenticated
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      return;
    }
    window.dispatchEvent(new CustomEvent('open-advisor'));
  };

  return (
    <div className="min-h-screen bg-theme selection:bg-gold selection:text-black">
      {/* Sticky Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 accent-bg rounded-xl flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-6 transition-transform">
              <span className="text-xl">💕</span>
            </div>
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase italic leading-none drop-shadow-md">
              CHAT<span className="gold-text">CENTER</span>
            </span>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            {user && (
              <button
                onClick={handleAiAction}
                className="hidden sm:block text-white/60 font-bold hover:text-white transition-colors uppercase tracking-widest text-xs border border-white/10 px-4 py-2 rounded-lg"
              >
                Talk to AI Coach
              </button>
            )}
            {user ? (
              <button
                onClick={async () => {
                  await supabase.auth.signOut();
                  window.location.reload();
                }}
                className="gold-bg text-black px-6 py-2.5 rounded-full font-bold shadow-lg transform hover:scale-105 transition-all"
              >
                Log out
              </button>
            ) : (
              <>
                <button
                  onClick={async () => {
                    await supabase.auth.signInWithOAuth({
                      provider: 'google',
                      options: { redirectTo: `${window.location.origin}/auth/callback` },
                    });
                  }}
                  className="text-white font-bold hover:gold-text transition-colors"
                >
                  Login
                </button>
                <button
                  onClick={async () => {
                    await supabase.auth.signInWithOAuth({
                      provider: 'google',
                      options: { redirectTo: `${window.location.origin}/auth/callback` },
                    });
                  }}
                  className="gold-bg text-black px-6 py-2.5 rounded-full font-bold shadow-lg transform hover:scale-105 transition-all"
                >
                  Join Us!
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section (Sticky Layer 1) */}
      <section className="sticky top-0 h-screen flex items-center justify-center overflow-hidden z-0 bg-theme-secondary">
        {/* Hero Composition Background */}
        <div className="absolute inset-0 grid grid-cols-1 md:grid-cols-3 gap-1 opacity-80">
          <div className="relative h-full w-full overflow-hidden">
            <img src="/images/hero_1.jpg" alt="Hero 1" className="h-full w-full object-cover animate-in slide-in-from-left duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2a0000] to-transparent/20" />
          </div>
          <div className="hidden md:block relative h-full w-full overflow-hidden">
            <img src="/images/hero_2.jpg" alt="Hero 2" className="h-full w-full object-cover scale-110 motion-safe:animate-pulse-slow" />
            <div className="absolute inset-0 bg-black/30" />
          </div>
          <div className="hidden md:block relative h-full w-full overflow-hidden">
            <img src="/images/hero_3.jpg" alt="Hero 3" className="h-full w-full object-cover animate-in slide-in-from-right duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-l from-[#2a0000] to-transparent/20" />
          </div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-[#2a0000] z-0" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-7xl md:text-9xl font-black text-white uppercase italic tracking-tighter leading-none mb-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            YOUR <br />
            <span className="gold-text drop-shadow-[0_0_30px_rgba(255,204,0,0.5)]">DREAMS</span>
          </h1>
          <p className="text-2xl text-white/80 font-medium tracking-widest uppercase mb-10">
            Start your journey today
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
            <button
              onClick={handleAiAction}
              className="gold-bg text-black px-12 py-5 rounded-full text-xl font-black uppercase tracking-widest shadow-2xl transform hover:scale-110 active:scale-95 transition-all"
            >
              {user ? "Resume Coaching" : "Meet Your AI Wingman"}
            </button>
            {!user && (
              <button
                onClick={async () => {
                  await supabase.auth.signInWithOAuth({
                    provider: 'google',
                    options: { redirectTo: `${window.location.origin}/auth/callback` },
                  });
                }}
                className="bg-white/5 backdrop-blur-md text-white border border-white/20 px-12 py-5 rounded-full text-xl font-black uppercase tracking-widest hover:bg-white/10 transition-all"
              >
                Join Us
              </button>
            )}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <span className="text-white/50 text-sm uppercase tracking-widest">Scroll to Explore</span>
        </div>
      </section>

      {/* Video Overlay Section (Layer 2) */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden z-10 bg-black/90 shadow-[0_-50px_100px_rgba(0,0,0,1)]">
        {/* Background Video - Lazy loaded for performance */}
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster="/images/hero_1.jpg"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        >
          <source src="/hero-bg.mp4" type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-gradient-to-t from-theme via-transparent to-black/80" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-6xl md:text-8xl font-black text-white uppercase italic tracking-tighter leading-none mb-6">
            YOUR <br />
            <span className="text-theme drop-shadow-[0_0_30px_rgba(255,23,68,0.5)]">RULES</span>
          </h2>
          <p className="text-xl md:text-2xl text-white/90 font-medium max-w-2xl mx-auto mb-10 drop-shadow-md">
            Join the revolution. Stop guessing and start connecting with confidence.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleAiAction}
              className="group relative gold-bg text-black px-12 py-5 rounded-full text-xl font-black uppercase tracking-widest shadow-[0_0_50px_rgba(255,204,0,0.3)] hover:shadow-[0_0_60px_rgba(255,204,0,0.5)] transform hover:-translate-y-1 transition-all"
            >
              {user ? "Unlock AI Secrets" : "Join the Challenge"}
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-black"></span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Why Join Us Section */}
      <section className="relative bg-theme border-t border-white/5 py-24 pb-48 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-white uppercase mb-4">
              Why Choose <span className="gold-text">Us?</span>
            </h2>
            <div className="h-1.5 w-24 gold-bg mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Custom Personalities",
                desc: "Choose an AI companion that matches your mood and style.",
                icon: "🧠",
                high: true
              },
              {
                title: "Endless Conversation",
                desc: "Never run out of things to say. Your AI is always ready to chat.",
                icon: "💬",
                high: false
              },
              {
                title: "100% Private",
                desc: "Share your secrets safely. Your conversations effectively vanish.",
                icon: "🔒",
                high: false
              }
            ].map((card, i) => (
              <div
                key={i}
                className={`group p-10 rounded-[3rem] border transition-all duration-500 hover:-translate-y-2 ${card.high
                  ? "bg-gradient-to-br from-gold to-yellow-600 border-gold/50 shadow-[0_20px_50px_rgba(255,204,0,0.2)]"
                  : "bg-white/5 border-white/10 hover:border-gold/30"
                  }`}
              >
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">{card.icon}</div>
                <h3 className={`text-2xl font-black uppercase mb-4 ${card.high ? "text-black" : "text-white"}`}>
                  {card.title}
                </h3>
                <p className={`text-lg font-medium leading-relaxed ${card.high ? "text-black/80" : "text-white/60"}`}>
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Exclusive Models Gallery */}
      <section className="relative py-24 px-6 bg-[#1a0505] overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter mb-4">
              Choose Your <span className="gold-text">Advisor</span>
            </h2>
            <p className="text-white/60 text-xl font-medium max-w-2xl mx-auto">
              Select an AI personality that fits your needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-auto md:h-[600px]">
            {/* Large Featured Item */}
            <button
              onClick={handleAiAction}
              className="md:col-span-6 h-[400px] md:h-full relative group overflow-hidden rounded-3xl border border-white/10 text-left w-full"
            >
              <img src="/images/model_3.jpg" alt="Model Featured" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-0 left-0 p-8 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                <h3 className="text-3xl font-black text-white uppercase">Sarah</h3>
                <p className="gold-text font-bold">The Relationship Expert</p>
              </div>
            </button>

            <div className="md:col-span-6 grid grid-cols-2 gap-4 h-full">
              <button
                onClick={handleAiAction}
                className="relative group overflow-hidden rounded-3xl border border-white/10 h-[200px] md:h-full text-left w-full"
              >
                <img src="/images/model_4.jpg" alt="Model" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
              </button>
              <button
                onClick={handleAiAction}
                className="relative group overflow-hidden rounded-3xl border border-white/10 h-[200px] md:h-full text-left w-full"
              >
                <img src="/images/model_5.jpg" alt="Model" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              </button>
              <button
                onClick={handleAiAction}
                className="relative group overflow-hidden rounded-3xl border border-white/10 text-left w-full"
              >
                <img src="/images/model_6.jpg" alt="Model" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              </button>
              <button
                onClick={handleAiAction}
                className="relative group overflow-hidden rounded-3xl border border-white/10 text-left w-full"
              >
                <img src="/images/model_7.jpg" alt="Model" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute bottom-4 right-4 bg-gold/90 text-black text-xs font-black px-3 py-1 rounded-full">
                  POPULAR
                </div>
              </button>
            </div>
          </div>
        </div>

      </section>

      {/* Feature Showcase Section */}
      <section className="bg-black/40 py-24 px-6 relative overflow-hidden">
        {/* Decorative Gradients */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold/10 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/20 blur-[150px] rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
          <div className="space-y-8">
            <h2 className="text-5xl md:text-6xl font-black text-white uppercase italic tracking-tighter leading-tight">
              AI Companion <br />
              <span className="gold-text">On The Go</span>
            </h2>
            <p className="text-xl text-white/70 leading-relaxed font-medium">
              Available on all your devices. Experience the power of connection wherever you are. Our mobile platform is optimized for speed, reliability, and ease of use.
            </p>
            <ul className="space-y-4">
              {["24/7 AI Dating Coach", "Uncensored Advice", "Real-time Confidence Boost", "Privacy First"].map((feat, i) => (
                <li key={i} className="flex items-center gap-3 text-white font-bold">
                  <span className="gold-text text-xl">⚡</span> {feat}
                </li>
              ))}
            </ul>
            <div className="pt-4">
              <button
                onClick={handleAiAction}
                className="inline-block gold-bg text-black px-10 py-4 rounded-full font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-gold/20"
              >
                {user ? "Ask AI Anything" : "Get Started Now"}
              </button>
            </div>
          </div>
          <div className="relative">
            <div className="relative z-10 mx-auto w-full max-w-[360px] transform hover:scale-105 transition-transform duration-700">
              <img
                src="/images/mobile_mockup.png"
                alt="ChatCenter Mobile App"
                className="w-full h-auto drop-shadow-2xl"
              />
            </div>
            {/* Background accents for depth */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gold/5 blur-3xl -z-10" />
          </div>
        </div>
      </section>

      {/* Trust Footer */}
      <footer className="py-12 px-6 border-t border-white/5 text-center bg-black/60">
        <p className="text-white/40 font-bold uppercase tracking-[0.3em] mb-4">
          AI-Powered connections for over 10 million users
        </p>
        <div className="flex justify-center gap-8 mb-8">
          <span className="text-white/60 font-black italic">CLUTCH</span>
          <span className="text-white/60 font-black italic">G2 CROWD</span>
          <span className="text-white/60 font-black italic">TRUSTPILOT</span>
        </div>
        <p className="text-white/20 text-xs">
          © 2026 DATE CENTER. ALL RIGHTS RESERVED.
        </p>
      </footer>
    </div>
  );
}
