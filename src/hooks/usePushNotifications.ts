"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export function usePushNotifications(userId: string) {
    const [permission, setPermission] = useState<NotificationPermission>('default');
    const [subscription, setSubscription] = useState<PushSubscription | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (typeof window !== 'undefined' && 'Notification' in window) {
            setPermission(Notification.permission);

            // Check for existing subscription
            navigator.serviceWorker.ready.then((reg) => {
                reg.pushManager.getSubscription().then((sub) => {
                    setSubscription(sub);
                    setLoading(false);
                });
            });
        } else {
            setLoading(false);
        }
    }, []);

    const requestPermission = async () => {
        if (!('Notification' in window)) return;

        const status = await Notification.requestPermission();
        setPermission(status);

        if (status === 'granted') {
            await subscribe();
        }
    };

    const subscribe = async () => {
        try {
            const reg = await navigator.serviceWorker.ready;

            // Note: VAPID public key should be in .env.local
            // For this demo, we'll just check if it exists or use a placeholder
            const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
            if (!publicKey) {
                console.warn("VAPID Public Key missing. Push subscription skipped.");
                return;
            }

            const sub = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: publicKey,
            });

            setSubscription(sub);

            // Save to Supabase
            const { error } = await supabase
                .from('push_subscriptions')
                .upsert({
                    user_id: userId,
                    subscription: sub.toJSON(),
                });

            if (error) throw error;
            console.log("Push subscription saved successfully.");
        } catch (err) {
            console.error("Failed to subscribe to push:", err);
        }
    };

    return {
        permission,
        subscription,
        loading,
        requestPermission,
    };
}
