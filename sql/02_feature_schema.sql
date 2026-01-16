-- Safety, moderation, and realtime tables
create table if not exists user_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  verification_type text default 'photo',
  document_url text,
  selfie_url text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz default now()
);

create table if not exists blocked_users (
  blocker_id uuid not null references profiles(user_id) on delete cascade,
  blocked_id uuid not null references profiles(user_id) on delete cascade,
  created_at timestamptz default now(),
  primary key (blocker_id, blocked_id)
);

create table if not exists user_activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  action text not null,
  metadata jsonb default '{}'::jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz default now()
);

create table if not exists admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  target_user_id uuid references profiles(user_id) on delete set null,
  metadata jsonb default '{}'::jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz default now()
);

create table if not exists user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  device_id text,
  online boolean default true,
  last_seen timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists notification_preferences (
  user_id uuid primary key references profiles(user_id) on delete cascade,
  push_enabled boolean default true,
  email_enabled boolean default false,
  sms_enabled boolean default false,
  marketing_enabled boolean default false,
  match_notifications boolean default true,
  message_notifications boolean default true,
  gift_notifications boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists photo_moderation_queue (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  photo_url text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reason text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists user_bans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  banned_by uuid references auth.users(id) on delete set null,
  reason text,
  is_permanent boolean default false,
  banned_until timestamptz,
  created_at timestamptz default now(),
  lifted_at timestamptz
);

create table if not exists user_presence (
  user_id uuid primary key references profiles(user_id) on delete cascade,
  status text not null default 'offline' check (status in ('online', 'offline', 'away')),
  last_seen timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists typing_indicators (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  user_id uuid not null references profiles(user_id) on delete cascade,
  is_typing boolean default false,
  updated_at timestamptz default now(),
  unique(match_id, user_id)
);

create table if not exists notification_templates (
  key text primary key,
  title_template text not null,
  body_template text not null,
  default_data jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists user_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  template_key text references notification_templates(key) on delete set null,
  title text not null,
  body text not null,
  data jsonb default '{}'::jsonb,
  is_read boolean default false,
  created_at timestamptz default now()
);

create table if not exists rate_limits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  action text not null,
  window_start timestamptz not null,
  count int not null default 0
);

create table if not exists credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  amount int not null,
  reason text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table if not exists content_flags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  content_type text not null,
  content_id uuid,
  reason text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- RLS
alter table user_verifications enable row level security;
alter table blocked_users enable row level security;
alter table user_activity_logs enable row level security;
alter table admin_audit_logs enable row level security;
alter table user_sessions enable row level security;
alter table notification_preferences enable row level security;
alter table photo_moderation_queue enable row level security;
alter table user_bans enable row level security;
alter table user_presence enable row level security;
alter table typing_indicators enable row level security;
alter table notification_templates enable row level security;
alter table user_notifications enable row level security;
alter table rate_limits enable row level security;
alter table credit_transactions enable row level security;
alter table content_flags enable row level security;

-- Policies
-- Policies (use drop+create because PostgreSQL doesn't support IF NOT EXISTS for policies)
drop policy if exists "Users can manage their verification requests" on user_verifications;
create policy "Users can manage their verification requests"
  on user_verifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can manage their blocks" on blocked_users;
create policy "Users can manage their blocks"
  on blocked_users for all using (auth.uid() = blocker_id) with check (auth.uid() = blocker_id);

drop policy if exists "Users can see their activity logs" on user_activity_logs;
create policy "Users can see their activity logs"
  on user_activity_logs for select using (auth.uid() = user_id);

drop policy if exists "Users can insert their activity logs" on user_activity_logs;
create policy "Users can insert their activity logs"
  on user_activity_logs for insert with check (auth.uid() = user_id);

drop policy if exists "Users can manage their sessions" on user_sessions;
create policy "Users can manage their sessions"
  on user_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can manage their notification preferences" on notification_preferences;
create policy "Users can manage their notification preferences"
  on notification_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can manage their presence" on user_presence;
create policy "Users can manage their presence"
  on user_presence for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Match participants can manage typing status" on typing_indicators;
create policy "Match participants can manage typing status"
  on typing_indicators for all
  using (
    exists (
      select 1 from matches m
      where m.id = match_id
      and (m.user1_id = auth.uid() OR m.user2_id = auth.uid())
    )
  )
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from matches m
      where m.id = match_id
      and (m.user1_id = auth.uid() OR m.user2_id = auth.uid())
    )
  );

drop policy if exists "Notification templates are viewable" on notification_templates;
create policy "Notification templates are viewable"
  on notification_templates for select using (true);

drop policy if exists "Users can manage their notifications" on user_notifications;
create policy "Users can manage their notifications"
  on user_notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can see their credit transactions" on credit_transactions;
create policy "Users can see their credit transactions"
  on credit_transactions for select using (auth.uid() = user_id);

drop policy if exists "Users can submit content flags" on content_flags;
create policy "Users can submit content flags"
  on content_flags for insert with check (auth.uid() = user_id);
