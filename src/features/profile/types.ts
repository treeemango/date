export type Gender = 'male' | 'female' | 'non-binary' | 'other';
export type Mood = 'serious' | 'pen_pal' | 'romantic' | 'flirty' | 'naughty';

export interface Profile {
    user_id: string;
    first_name: string;
    birth_date: string;
    bio: string | null;
    gender: Gender | null;
    location: {
        latitude: number;
        longitude: number;
    } | string | null;
    photos: string[];
    created_at: string;
    interests?: string[];
    wishlist?: string[];
    min_age?: number;
    max_age?: number;
    mood?: Mood | null;
}

export interface ProfileUpdate extends Partial<Omit<Profile, 'user_id' | 'created_at'>> {
    photos?: string[];
}
