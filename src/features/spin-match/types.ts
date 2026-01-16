export interface SpinCandidate {
    user_id: string;
    first_name: string;
    bio?: string;
    photos: string[];
    birth_date: string;
    gender: string;
    created_at: string;
    interested_in?: string[];
    min_age?: number;
    max_age?: number;
    max_distance_km?: number;
}

export interface SpinMatchResult {
    matchId: string;
    matchedUser: SpinCandidate;
    createdAt: string;
}

export type SpinState = 'idle' | 'spinning' | 'matched' | 'video-calling';
