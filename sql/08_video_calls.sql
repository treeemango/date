-- Video calls
create table if not exists video_calls (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  caller_id uuid not null references profiles(user_id) on delete cascade,
  callee_id uuid not null references profiles(user_id) on delete cascade,
  status text not null default 'ringing' check (status in ('ringing', 'active', 'ended', 'declined', 'missed')),
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz default now()
);

alter table video_calls enable row level security;

drop policy if exists "Users can see their own video calls" on video_calls;
create policy "Users can see their own video calls"
  on video_calls for select
  using (auth.uid() = caller_id OR auth.uid() = callee_id);

drop policy if exists "Users can initiate calls to their matches" on video_calls;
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

drop policy if exists "Call participants can update call status" on video_calls;
create policy "Call participants can update call status"
  on video_calls for update
  using (auth.uid() = caller_id OR auth.uid() = callee_id);
