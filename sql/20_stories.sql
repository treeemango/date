-- Stories (ephemeral media)
create table if not exists stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  media_url text not null,
  created_at timestamptz default now(),
  expires_at timestamptz default (now() + interval '24 hours')
);

create index if not exists idx_stories_user on stories (user_id);
create index if not exists idx_stories_expires on stories (expires_at);

alter table stories enable row level security;

-- Policies
-- (use drop+create because PostgreSQL doesn't support IF NOT EXISTS for policies)
drop policy if exists "Stories are viewable by everyone" on stories;
create policy "Stories are viewable by everyone"
  on stories for select using (true);

drop policy if exists "Users can create stories" on stories;
create policy "Users can create stories"
  on stories for insert with check (auth.uid() = user_id);

drop policy if exists "Users can delete their stories" on stories;
create policy "Users can delete their stories"
  on stories for delete using (auth.uid() = user_id);
