import { createClient } from "@/lib/supabase/client";
import { SpinCandidate, SpinMatchResult } from "./types";
import { videoService } from "@/features/video";

const getSupabase = () => createClient();

export const spinMatchService = {
    /**
     * Get candidates for the spin wheel (8 random compatible users)
     */
    async getSpinCandidates(
        userId: string,
        lat: number,
        lng: number,
        maxDistKm: number = 50,
        minAge: number = 18,
        maxAge: number = 100,
        interestedIn: string[] = ['male', 'female']
    ): Promise<SpinCandidate[]> {
        const supabase = getSupabase();
        const { data, error } = await supabase.rpc('get_spin_candidates', {
            p_user_id: userId,
            p_lat: lat,
            p_lng: lng,
            p_max_dist_km: maxDistKm,
            p_min_age: minAge,
            p_max_age: maxAge,
            p_interested_in: interestedIn,
        });

        if (error) throw error;
        return data || [];
    },

    /**
     * Create instant match from spin result
     */
    async createSpinMatch(fromUserId: string, toUserId: string): Promise<string> {
        const supabase = getSupabase();
        const { data, error } = await supabase.rpc('create_spin_match', {
            p_from_user_id: fromUserId,
            p_to_user_id: toUserId,
        });

        if (error) throw error;
        return data;
    },

    /**
     * Start video call with spin match
     */
    async startSpinVideoCall(matchId: string, callerId: string, calleeId: string) {
        return videoService.initiateCall(matchId, callerId, calleeId);
    },
};
