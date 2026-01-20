-- Story replies
create table if not exists story_replies (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references stories(id) on delete cascade,
  from_user_id uuid not null references profiles(user_id) on delete cascade,
  to_user_id uuid not null references profiles(user_id) on delete cascade,
  message text not null,
  created_at timestamptz default now()
);

create index if not exists idx_story_replies_story on story_replies (story_id);
create index if not exists idx_story_replies_from on story_replies (from_user_id);
create index if not exists idx_story_replies_to on story_replies (to_user_id);

alter table story_replies enable row level security;

-- Policies
-- (use drop+create because PostgreSQL doesn't support IF NOT EXISTS for policies)
drop policy if exists "Users can send story replies" on story_replies;
create policy "Users can send story replies"
  on story_replies for insert with check (auth.uid() = from_user_id);

drop policy if exists "Users can view their story replies" on story_replies;
create policy "Users can view their story replies"
  on story_replies for select using (auth.uid() = from_user_id or auth.uid() = to_user_id);
