import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/discovery");
  }

  return (
    <div className="min-h-screen bg-theme selection:bg-gold selection:text-black">
      {/* Sticky Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 accent-bg rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-xl">💕</span>
            </div>
            <span className="text-2xl font-black text-white tracking-tighter uppercase italic">
              DATE<span className="gold-text">CENTER</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/sign-in" className="text-white font-bold hover:gold-text transition-colors">
              Login
            </Link>
            <Link
              href="/sign-up"
              className="gold-bg text-black px-6 py-2.5 rounded-full font-bold shadow-lg transform hover:scale-105 transition-all"
            >
              Join Us!
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section (Sticky Layer 1) */}
      <section className="sticky top-0 h-screen flex items-center justify-center overflow-hidden -z-10 bg-theme-secondary">
        {/* Fallback Gradient/Image since generation failed */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#2a0000] to-[#000000] opacity-80" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=2864&auto=format&fit=crop')] bg-cover bg-center opacity-50 mix-blend-overlay" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-7xl md:text-9xl font-black text-white uppercase italic tracking-tighter leading-none mb-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            YOUR <br />
            <span className="gold-text drop-shadow-[0_0_30px_rgba(255,204,0,0.5)]">DREAMS</span>
          </h1>
          <p className="text-2xl text-white/80 font-medium tracking-widest uppercase mb-10">
            Start your journey today
          </p>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <span className="text-white/50 text-sm uppercase tracking-widest">Scroll to Explore</span>
        </div>
      </section>

      {/* Video Overlay Section (Layer 2) */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden z-10 bg-black/90 shadow-[0_-50px_100px_rgba(0,0,0,1)]">
        {/* Background Video */}
        <video
          autoPlay
          muted
          loop
          playsInline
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
            Join the biggest dating challenge ever. Sign up now and change your life forever!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/sign-up"
              className="group relative gold-bg text-black px-12 py-5 rounded-full text-xl font-black uppercase tracking-widest shadow-[0_0_50px_rgba(255,204,0,0.3)] hover:shadow-[0_0_60px_rgba(255,204,0,0.5)] transform hover:-translate-y-1 transition-all"
            >
              Sign Up Now!
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-black"></span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Join Us Section */}
      <section className="relative bg-theme border-t border-white/5 py-24 px-6 overflow-hidden">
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
                title: "Top matches daily",
                desc: "Our algorithm finds the most compatible partners for you in real-time.",
                icon: "💎",
                high: true
              },
              {
                title: "Verified profiles",
                desc: "Every profile is manually verified to ensure high-quality interactions.",
                icon: "✅",
                high: false
              },
              {
                title: "Private & Secure",
                desc: "Your privacy is our priority with industry-leading encryption.",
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

      {/* Feature Showcase Section */}
      <section className="bg-black/40 py-24 px-6 relative overflow-hidden">
        {/* Decorative Gradients */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold/10 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/20 blur-[150px] rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
          <div className="space-y-8">
            <h2 className="text-5xl md:text-6xl font-black text-white uppercase italic tracking-tighter leading-tight">
              Dating <br />
              <span className="gold-text">On The Go</span>
            </h2>
            <p className="text-xl text-white/70 leading-relaxed font-medium">
              Available on all your devices. Experience the power of connection wherever you are. Our mobile platform is optimized for speed, reliability, and ease of use.
            </p>
            <ul className="space-y-4">
              {["24/7 Global Access", "Geo-blocking Privacy", "Instant Messaging", "Video Chat Ready"].map((feat, i) => (
                <li key={i} className="flex items-center gap-3 text-white font-bold">
                  <span className="gold-text text-xl">⚡</span> {feat}
                </li>
              ))}
            </ul>
            <div className="pt-4">
              <Link
                href="/sign-up"
                className="inline-block bg-white text-black px-10 py-4 rounded-full font-black uppercase tracking-widest hover:gold-bg transition-all"
              >
                Get Started
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="relative z-10 mx-auto w-full max-w-[300px] aspect-[9/19] bg-zinc-900 rounded-[3rem] border-[8px] border-zinc-800 shadow-2xl overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-6 bg-zinc-800 flex justify-center items-end pb-1">
                <div className="w-16 h-4 bg-zinc-900 rounded-full" />
              </div>
              <div className="p-4 space-y-4 mt-8">
                <div className="h-40 w-full rounded-2xl bg-white/10 animate-pulse" />
                <div className="space-y-2">
                  <div className="h-4 w-3/4 bg-white/20 rounded" />
                  <div className="h-4 w-1/2 bg-white/20 rounded" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-20 bg-white/10 rounded-xl" />
                  <div className="h-20 bg-white/10 rounded-xl" />
                </div>
              </div>
            </div>
            {/* Background accents for depth */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gold/5 blur-3xl -z-10" />
          </div>
        </div>
      </section>

      {/* Trust Footer */}
      <footer className="py-12 px-6 border-t border-white/5 text-center bg-black/60">
        <p className="text-white/40 font-bold uppercase tracking-[0.3em] mb-4">
          Trusted by over 10 million users worldwide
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
