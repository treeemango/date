"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { Button } from "@/components/ui/Button";
import { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { BottomNav } from "@/components/layout/BottomNav";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";

export default function SettingsPage() {
    const [user, setUser] = useState<User | null>(null);
    const supabase = createClient();
    const router = useRouter();
    const { permission, requestPermission, loading } = usePushNotifications(user?.id || "");

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            setUser(data.user);
        });
    }, [supabase.auth]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push("/sign-in");
        router.refresh();
    };

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-theme">
                <Spinner size="lg" className="text-accent" />
                <p className="mt-4 text-theme-muted animate-pulse">Loading your settings...</p>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-theme-secondary p-6 flex flex-col items-center">
            <div className="w-full max-w-md space-y-8">
                <header className="flex flex-col items-center gap-4">
                    <div className="h-24 w-24 rounded-full overflow-hidden border-4 border-theme shadow-lg bg-theme-secondary flex items-center justify-center text-3xl text-theme">
                        {user.email?.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-center">
                        <h1 className="text-2xl font-bold text-theme">{user.email}</h1>
                        <p className="text-theme-muted">Member since {new Date(user.created_at).toLocaleDateString()}</p>
                    </div>
                </header>

                <section className="bg-theme rounded-3xl p-6 shadow-sm border border-theme-subtle space-y-6">
                    <h2 className="text-lg font-bold text-theme">App Settings</h2>

                    <div className="flex items-center justify-between py-2 border-b border-theme-subtle">
                        <div>
                            <p className="font-semibold text-theme">Push Notifications</p>
                            <p className="text-xs text-theme-muted">Get alerts for matches and messages</p>
                        </div>
                        <Button
                            variant={permission === 'granted' ? 'ghost' : 'outline'}
                            size="sm"
                            onClick={requestPermission}
                            disabled={loading || permission === 'granted'}
                            className={permission === 'granted' ? 'text-accent' : ''}
                        >
                            {permission === 'granted' ? 'Enabled' : 'Enable'}
                        </Button>
                    </div>

                    <div className="flex items-center justify-between py-2">
                        <div>
                            <p className="font-semibold text-theme">Account</p>
                            <p className="text-xs text-theme-muted">Sign out of your session</p>
                        </div>
                        <Button variant="ghost" size="sm" className="text-rose-500 hover:text-rose-600 font-bold" onClick={handleSignOut}>
                            Sign Out
                        </Button>
                    </div>
                </section>

                <footer className="text-center">
                    <p className="text-xs text-theme-muted">Dating PWA v1.0.0</p>
                </footer>
            </div>
            <BottomNav />
        </main>
    );
}
