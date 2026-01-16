export interface VideoCall {
    id: string;
    match_id: string;
    caller_id: string;
    callee_id: string;
    status: 'ringing' | 'active' | 'ended' | 'declined' | 'missed';
    started_at: string | null;
    ended_at: string | null;
    created_at: string;
}

export interface SignalingMessage {
    type: 'offer' | 'answer' | 'ice-candidate';
    payload: RTCSessionDescriptionInit | RTCIceCandidateInit;
    from: string;
}

export interface CallParticipant {
    user_id: string;
    first_name: string;
    photos: string[];
}
