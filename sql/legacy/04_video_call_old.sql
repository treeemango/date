-- Archived original: src/lib/video_call_schema.sql
-- Moved to sql/ as canonical video call files. Keep archived copy for reference.

-- Video Calls Table for WebRTC signaling state management
create table video_calls (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  caller_id uuid not null references profiles(user_id) on delete cascade,
  callee_id uuid not null references profiles(user_id) on delete cascade,
  status text not null default 'ringing' check (status in ('ringing', 'active', 'ended', 'declined', 'missed')),
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz default now()
);

-- Enable RLS
alter table video_calls enable row level security;

-- Policies: Only call participants can see/modify their calls
create policy "Users can see their own video calls"
  on video_calls for select
  using (auth.uid() = caller_id OR auth.uid() = callee_id);

create policy "Users can initiate calls to their matches"
  on video_calls for insert
  with check (
    auth.uid() = caller_id
    and exists (
      select 1 from matches m
      where m.id = match_id
      and (m.user1_id = auth.uid() OR m.user2_id = auth.uid())
    )
  );

create policy "Call participants can update call status"
  on video_calls for update
  using (auth.uid() = caller_id OR auth.uid() = callee_id);

-- Indexes for performance
create index idx_video_calls_match on video_calls (match_id);
create index idx_video_calls_caller on video_calls (caller_id);
create index idx_video_calls_callee on video_calls (callee_id);
create index idx_video_calls_status on video_calls (status) where status = 'ringing';
create index idx_video_calls_created on video_calls (created_at);
