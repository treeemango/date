import { createClient } from "@/lib/supabase/client";
import { DiscoveryFilters, Match, Swipe } from "./types";
import { Profile } from "../profile/types";

const getSupabase = () => createClient();

export const matchingService = {
    /**
     * Finds profiles based on location and preferences using PostGIS
     */
    async getDiscoveryQueue(
        userId: string,
        lat: number,
        lng: number,
        filters: DiscoveryFilters
    ): Promise<Profile[]> {
        const supabase = getSupabase();
        // 1. Check subscription status
        const { data: subscription } = await supabase
            .from('subscriptions')
            .select('status, tier')
            .eq('user_id', userId)
            .single();

        const isPremium = subscription?.status === 'active' && subscription.tier === 'premium';

        // 2. Fetch queue from RPC
        const { data, error } = await supabase.rpc('get_discovery_queue', {
            p_user_id: userId,
            p_lat: lat,
            p_lng: lng,
            p_max_dist_km: isPremium ? 1000 : (filters.max_distance_km || 50),
            p_min_age: filters.min_age || 18,
            p_max_age: filters.max_age || 100,
            p_interested_in: filters.interested_in || 'all'
        });

        if (error) throw error;
        return data || [];
    },

    /**
     * Records a swipe and checks for a mutual match
     */
    async recordSwipe(fromId: string, toId: string, isLike: boolean): Promise<{ match: Match | null }> {
        const supabase = getSupabase();
        // 1. Check subscription status
        const { data: subscription } = await supabase
            .from('subscriptions')
            .select('status, tier')
            .eq('user_id', fromId)
            .single();

        const isPremium = subscription?.status === 'active' && subscription.tier === 'premium';

        if (!isPremium) {
            // Check daily swipe count for free users
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const { count, error: countError } = await supabase
                .from('likes')
                .select('*', { count: 'exact', head: true })
                .eq('from_user_id', fromId)
                .gte('created_at', today.toISOString());

            if (countError) throw countError;

            if (count && count >= 5) { // 5 likes per day for free users
                throw new Error("Daily swipe limit reached. Upgrade to Premium for unlimited swipes!");
            }
        }

        // 2. Record the swipe
        const { error: swipeError } = await supabase
            .from('likes')
            .upsert({ from_user_id: fromId, to_user_id: toId, is_like: isLike });

        if (swipeError) throw swipeError;

        if (!isLike) return { match: null };

        // 3. Check if match was created by trigger
        const { data: match, error: matchError } = await supabase
            .from('matches')
            .select('*')
            .or(`and(user1_id.eq.${fromId},user2_id.eq.${toId}),and(user1_id.eq.${toId},user2_id.eq.${fromId})`)
            .single();

        if (matchError && matchError.code !== 'PGRST116') throw matchError;

        return { match: match || null };
    }
};
