import { createClient } from "@/lib/supabase/client";
import { Profile, ProfileUpdate, Mood } from "./types";

function parseSupabaseStoragePublicUrl(url: string): { bucket: string; path: string } | null {
    // Example:
    // https://<project>.supabase.co/storage/v1/object/public/<bucket>/<path>
    try {
        const u = new URL(url);
        const marker = '/storage/v1/object/public/';
        const idx = u.pathname.indexOf(marker);
        if (idx !== -1) {
            const rest = u.pathname.slice(idx + marker.length);
            const slash = rest.indexOf('/');
            if (slash !== -1) {
                const bucket = rest.slice(0, slash);
                const path = rest.slice(slash + 1);
                return { bucket, path };
            }
        }
        return null;
    } catch {
        return null;
    }
}

function getStorageInfo(url: string): { provider: string; bucket?: string; path: string } {
    // 1. Try Supabase
    const supabaseInfo = parseSupabaseStoragePublicUrl(url);
    if (supabaseInfo) {
        return { provider: 'supabase', ...supabaseInfo };
    }

    // 2. Try R2 (heuristic detection)
    // Common R2 patterns or custom domains. 
    // Ideally we'd match against our configured R2 domain, but we can default to 'r2' if it's not Supabase
    // and looks like a URL we managed. 
    try {
        const u = new URL(url);
        // If the path contains our known folders like 'profiles/' or 'uploads/'
        // This is a weak check but sufficient if we assume mostly valid inputs from our own UI
        if (u.pathname.includes('/profiles/') || u.pathname.includes('/uploads/') || u.pathname.includes('/stories/')) {
            // For R2, we stored key as path. 
            // For a URL like https://pub-<hash>.r2.dev/stories/user/key, path is stories/user/key
            return { provider: 'r2', path: u.pathname.replace(/^\//, '') };
        }
    } catch { }

    // Fallback
    return { provider: 'external', path: url };
}

// Use a function to get the client, ensuring fresh auth state
const getSupabase = () => createClient();

export const profileService = {
    async getProfile(userId: string): Promise<Profile | null> {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('profiles')
            .select('user_id, first_name, birth_date, bio, gender, location, created_at, interested_in, min_age, max_age, max_distance_km, personalization_data, profile_media(is_primary, display_order, media(url))')
            .eq('user_id', userId)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null; // Not found
            throw error;
        }

        // Map profile_media to photos array
        // Sort by display_order, using is_primary as tie-breaker/first item
        const profile = data as any;
        const profileMedia = profile.profile_media || [];
        profileMedia.sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0));

        const photos = profileMedia
            .map((pm: any) => pm.media?.url)
            .filter((url: string | null) => url !== null);

        // Remove the nested object from result
        const { profile_media, ...profileData } = profile;
        return { ...profileData, photos } as Profile;
    },

    async getCurrentUserProfile(): Promise<Profile | null> {
        const supabase = getSupabase();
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
        // Convert location object to PostGIS POINT format (WKT)
        // Note: PostGIS uses POINT(longitude latitude) ordering
        const profileData = { ...profile } as any;

        // Extract photos to handle separately
        const photos = profileData.photos;
        delete profileData.photos;

        if (profileData.location && typeof profileData.location === 'object' && 'latitude' in profileData.location && 'longitude' in profileData.location) {
            profileData.location = `POINT(${profileData.location.longitude} ${profileData.location.latitude})`;
        }

        const supabase = getSupabase();

        // 1. Upsert profile data
        const { data, error } = await supabase
            .from('profiles')
            .upsert(profileData)
            .select()
            .single();

        if (error) throw error;

        // 2. Handle photos if provided
        if (photos) {
            // First delete existing profile_media links
            await supabase
                .from('profile_media')
                .delete()
                .eq('profile_id', profile.user_id);

            // Insert new photos
            if (photos.length > 0) {
                // For each photo URL, we need to ensure a media record exists
                // Then link it in profile_media
                for (let i = 0; i < photos.length; i++) {
                    const url = photos[i];

                    // 1. Check if media exists
                    const { data: existingMedia, error: existingMediaError } = await supabase
                        .from('media')
                        .select('id')
                        .eq('owner_user_id', profile.user_id)
                        .eq('url', url)
                        .maybeSingle();

                    if (existingMediaError) {
                        console.error(`Error checking media for url ${url}:`, existingMediaError);
                    }

                    let mediaData = existingMedia ?? null;

                    // 2. If not, create it
                    if (!mediaData) {
                        const info = getStorageInfo(url);
                        const { data: newMedia, error: createError } = await supabase
                            .from('media')
                            .insert({
                                owner_user_id: profile.user_id,
                                url: url,
                                bucket: info.bucket ?? (info.provider === 'r2' ? 'default' : null), // 'default' or config bucket
                                path: info.path,
                                storage_provider: info.provider,
                                status: 'approved' // Auto-approve for now
                            })
                            .select('id')
                            .single();

                        if (createError) {
                            console.error(`Error creating media for url ${url}:`, createError);
                            continue;
                        }
                        mediaData = newMedia;
                    }

                    if (mediaData) {
                        // 3. Link in profile_media
                        const { error: linkError } = await supabase
                            .from('profile_media')
                            .insert({
                                profile_id: profile.user_id,
                                media_id: mediaData.id,
                                display_order: i,
                                is_primary: i === 0
                            });

                        if (linkError) {
                            console.error(`Error linking media ${mediaData.id}:`, linkError);
                        }
                    }
                }
            }
        }

        return { ...data, photos: photos || [] };
    },

    async updateMood(mood: Mood): Promise<void> {
        const supabase = getSupabase();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Not authenticated");

        const { error } = await supabase
            .from('profiles')
            .update({ mood })
            .eq('user_id', user.id);

        if (error) throw error;
    },

    async getDiscoveryProfiles(limit = 20): Promise<Profile[]> {
        const supabase = getSupabase();
        const { data, error } = await supabase
            .from('profiles')
            .select('user_id, first_name, birth_date, bio, gender, location, created_at, interested_in, min_age, max_age, max_distance_km, profile_media(is_primary, display_order, media(url))')
            .limit(limit);

        if (error) throw error;

        return (data || []).map((profile: any) => {
            const profileMedia = profile.profile_media || [];
            profileMedia.sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0));

            const photos = profileMedia
                .map((pm: any) => pm.media?.url)
                .filter((url: string | null) => url !== null);

            const { profile_media, ...profileData } = profile;
            return {
                ...profileData,
                photos
            } as Profile;
        });
    }
};
