export type Gender = 'male' | 'female' | 'non-binary' | 'other';
export type Mood = 'spicy' | 'flirty' | 'naughty' | 'sleepy' | 'wild' | 'mild' | 'serious' | 'pen_pal' | 'romantic';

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
    personalization_data?: {
        dating_personality?: string;
        ai_dynamic?: string;
        spicy_level?: string;
    } | null;
    token_balance: number;
}

export interface ProfileUpdate extends Partial<Omit<Profile, 'user_id' | 'created_at'>> {
    photos?: string[];
}
