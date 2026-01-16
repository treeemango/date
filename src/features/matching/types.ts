import { Profile } from "../profile/types";

export interface Swipe {
    from_user_id: string;
    to_user_id: string;
    is_like: boolean;
    created_at?: string;
}

export interface Match {
    id: string;
    user1_id: string;
    user2_id: string;
    created_at: string;
    profile?: Profile; // To attach the other user's profile for UI
}

export interface DiscoveryFilters {
    interested_in: string[];
    min_age: number;
    max_age: number;
    max_distance_km: number;
}
