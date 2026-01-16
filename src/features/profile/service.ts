import { supabase } from "@/lib/supabase";
import { Profile, ProfileUpdate, Mood } from "./types";

export const profileService = {
    async getProfile(userId: string): Promise<Profile | null> {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null; // Not found
            throw error;
        }
        return data;
    },

    async getCurrentUserProfile(): Promise<Profile | null> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;
        return this.getProfile(user.id);
    },

    calculateAge(birthDate: string): number {
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const m = today.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age;
    },

    async upsertProfile(profile: ProfileUpdate & { user_id: string }): Promise<Profile> {
        const { data, error } = await supabase
            .from('profiles')
            .upsert(profile)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateMood(mood: Mood): Promise<void> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const { error } = await supabase
            .from('profiles')
            .update({ mood })
            .eq('user_id', user.id);

        if (error) throw error;
    },

    async getDiscoveryProfiles(limit = 20): Promise<Profile[]> {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .limit(limit);

        if (error) throw error;
        return data || [];
    }
};
