import { Profile } from "../profile/types";

export interface Message {
    id: string;
    match_id: string;
    sender_id: string;
    content: string;
    media_url?: string;
    media_type?: 'image' | 'video' | 'audio';
    is_read: boolean;
    created_at: string;
}

export interface ChatParticipant extends Profile {
    online?: boolean;
    typing?: boolean;
}

export interface Chat {
    match_id: string;
    recipient: ChatParticipant;
    last_message?: Message;
}
