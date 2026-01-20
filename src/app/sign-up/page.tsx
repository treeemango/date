"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";

export default function SignUpPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${window.location.origin}/onboarding`,
            },
        });

        if (error) {
            setError(error.message);
            setLoading(false);
            return;
        }

        setSuccess(true);
        setLoading(false);
    };

    if (success) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-theme p-6">
                <div className="w-full max-w-md text-center space-y-4 bg-theme-card p-8 rounded-3xl shadow-sm border border-theme">
                    <div className="h-16 w-16 mx-auto bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 text-2xl">
                        ✓
                    </div>
                    <h2 className="text-xl font-bold text-theme">Check your email</h2>
                    <p className="text-theme-muted">
                        We've sent you a confirmation link. Click it to activate your account.
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen flex items-center justify-center bg-theme p-6">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-extrabold text-theme">Create Account</h1>
                    <p className="text-theme-muted">Join thousands finding love today</p>
                </div>

                <form onSubmit={handleSignUp} className="bg-theme-card p-8 rounded-3xl shadow-sm border border-theme space-y-6">
                    {error && (
                        <div className="p-3 bg-[var(--accent-muted)] border border-[var(--accent)] text-[var(--accent)] text-sm rounded-xl">
                            {error}
                        </div>
                    )}

                    <Input
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <Input
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? "Creating account..." : "Sign Up"}
                    </Button>
                </form>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-theme" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-theme px-2 text-theme-muted">Or continue with</span>
                    </div>
                </div>

                <Button
                    variant="outline"
                    className="w-full flex items-center justify-center gap-2"
                    onClick={async () => {
                        await supabase.auth.signInWithOAuth({
                            provider: 'google',
                            options: {
                                redirectTo: `${window.location.origin}/auth/callback`,
                            },
                        });
                    }}
                >
                    <svg className="h-5 w-5" aria-hidden="true" viewBox="0 0 24 24">
                        <path
                            d="M12.0003 20.45c4.656 0 8.544-3.168 9.984-7.44h-9.984v-4.08h14.784c.144.72.24 1.44.24 2.16 0 8.016-5.376 13.92-14.784 13.92-8.208 0-14.928-6.72-14.928-15.024S4.032 0 12.0003 0c4.08 0 7.776 1.488 10.656 4.176l-3.072 3.072c-1.968-1.872-4.512-2.928-7.584-2.928-6.144 0-11.232 4.416-12.864 10.128l-.048.336-3.84-2.976-.384-.048c1.824-5.616 7.104-9.6 13.296-9.6"
                            fill="currentColor"
                        />
                    </svg>
                    Continue with Google
                </Button>

                <p className="text-center text-sm text-theme-muted">
                    Already have an account?{" "}
                    <Link href="/sign-in" className="accent-text font-semibold hover:underline">
                        Sign In
                    </Link>
                </p>
            </div>
        </main>
    );
}
