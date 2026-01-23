-- Core schema
create table if not exists profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null,
  birth_date date not null,
  bio text,
  gender text check (gender in ('male', 'female', 'non-binary', 'other')),
  location geography(point),
  photos text[] default '{}',
  created_at timestamptz default now(),
  interested_in text[] default '{"male", "female"}',
  min_age int default 18,
  max_age int default 100,
  max_distance_km int default 50,
  personalization_data jsonb default '{}'::jsonb
);

create table if not exists likes (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references profiles(user_id) on delete cascade,
  to_user_id uuid not null references profiles(user_id) on delete cascade,
  is_like boolean not null,
  created_at timestamptz default now(),
  unique(from_user_id, to_user_id)
);

create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid not null references profiles(user_id) on delete cascade,
  user2_id uuid not null references profiles(user_id) on delete cascade,
  created_at timestamptz default now(),
  unique(user1_id, user2_id),
  check (user1_id < user2_id)
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  sender_id uuid not null references profiles(user_id) on delete cascade,
  content text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(user_id) on delete cascade,
  reported_id uuid not null references profiles(user_id) on delete cascade,
  reason text not null,
  status text default 'pending' check (status in ('pending', 'resolved', 'dismissed')),
  created_at timestamptz default now()
);

create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  subscription jsonb not null,
  created_at timestamptz default now(),
  unique(user_id)
);

create table if not exists subscriptions (
  user_id uuid primary key references profiles(user_id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text check (status in ('active', 'trialing', 'past_due', 'canceled', 'unpaid', 'incomplete', 'incomplete_expired')),
  tier text default 'free',
  current_period_end timestamptz,
  created_at timestamptz default now()
);

create table if not exists gift_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_credits int not null,
  image_url text not null,
  created_at timestamptz default now()
);

create table if not exists user_credits (
  user_id uuid primary key references profiles(user_id) on delete cascade,
  balance int default 0,
  updated_at timestamptz default now()
);

create table if not exists sent_gifts (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references profiles(user_id) on delete cascade,
  to_user_id uuid not null references profiles(user_id) on delete cascade,
  gift_type_id uuid not null references gift_types(id) on delete cascade,
  created_at timestamptz default now()
);

-- RLS
alter table profiles enable row level security;
alter table likes enable row level security;
alter table matches enable row level security;
alter table messages enable row level security;
alter table reports enable row level security;
alter table push_subscriptions enable row level security;
alter table subscriptions enable row level security;
alter table gift_types enable row level security;
alter table user_credits enable row level security;
alter table sent_gifts enable row level security;

-- Policies
-- Policies (use drop+create because PostgreSQL doesn't support IF NOT EXISTS for policies)
drop policy if exists "Public profiles are viewable by everyone" on profiles;
create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

drop policy if exists "Users can insert their own profile" on profiles;
create policy "Users can insert their own profile"
  on profiles for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update own profile" on profiles;
create policy "Users can update own profile"
  on profiles for update using (auth.uid() = user_id);

drop policy if exists "Users can see likes they sent" on likes;
create policy "Users can see likes they sent"
  on likes for select using (auth.uid() = from_user_id);

drop policy if exists "Users can insert likes" on likes;
create policy "Users can insert likes"
  on likes for insert with check (auth.uid() = from_user_id);

drop policy if exists "Users can see their own matches" on matches;
create policy "Users can see their own matches"
  on matches for select using (auth.uid() = user1_id OR auth.uid() = user2_id);

drop policy if exists "Users can see messages in their matches" on messages;
create policy "Users can see messages in their matches"
  on messages for select
  using (
    exists (
      select 1 from matches m
      where m.id = match_id
      and (m.user1_id = auth.uid() OR m.user2_id = auth.uid())
    )
  );

drop policy if exists "Users can send messages to their matches" on messages;
create policy "Users can send messages to their matches"
  on messages for insert
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from matches m
      where m.id = match_id
      and (m.user1_id = auth.uid() OR m.user2_id = auth.uid())
    )
  );

drop policy if exists "Users can insert reports" on reports;
create policy "Users can insert reports"
  on reports for insert with check (auth.uid() = reporter_id);

drop policy if exists "Users can manage their own push subscriptions" on push_subscriptions;
create policy "Users can manage their own push subscriptions"
  on push_subscriptions for all using (auth.uid() = user_id);

drop policy if exists "Users can see their own subscription status" on subscriptions;
create policy "Users can see their own subscription status"
  on subscriptions for select using (auth.uid() = user_id);

drop policy if exists "Gift types are viewable by everyone" on gift_types;
create policy "Gift types are viewable by everyone" on gift_types for select using (true);

drop policy if exists "Users can see their own credits" on user_credits;
create policy "Users can see their own credits" on user_credits for select using (auth.uid() = user_id);

drop policy if exists "Users can see gifts they sent/received" on sent_gifts;
create policy "Users can see gifts they sent/received" on sent_gifts for select using (auth.uid() = from_user_id or auth.uid() = to_user_id);
