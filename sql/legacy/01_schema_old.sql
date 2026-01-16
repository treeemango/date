-- Archived original: src/lib/schema.sql
-- Moved to sql/ as canonical schema files. Keep archived copy for reference.

-- Enable PostGIS for location-based matching
create extension if not exists postgis;

-- Create a table for public profiles
create table profiles (
  user_id uuid primary key references auth.users(id) on delete cascade, -- Now references Supabase Auth
  first_name text not null,
  birth_date date not null,
  bio text,
  gender text check (gender in ('male', 'female', 'non-binary', 'other')),
  location geography(point), -- PostGIS geography type
  photos text[] default '{}', -- Array of image URLs
  created_at timestamptz default now(),
  
  -- Preferences
  interested_in text[] default '{"male", "female"}',
  min_age int default 18,
  max_age int default 100,
  max_distance_km int default 50
);

-- Table for Swipes (Likes/Passes)
create table likes (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references profiles(user_id) on delete cascade,
  to_user_id uuid not null references profiles(user_id) on delete cascade,
  is_like boolean not null,
  created_at timestamptz default now(),
  unique(from_user_id, to_user_id)
);

-- Table for confirmed Matches
create table matches (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid not null references profiles(user_id) on delete cascade,
  user2_id uuid not null references profiles(user_id) on delete cascade,
  created_at timestamptz default now(),
  unique(user1_id, user2_id),
  check (user1_id < user2_id)
);

-- Enable RLS
alter table profiles enable row level security;
alter table likes enable row level security;
alter table matches enable row level security;

-- Policies for Profiles
create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can insert their own profile"
  on profiles for insert with check (auth.uid() = user_id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = user_id);

-- Policies for Likes
create policy "Users can see likes they sent"
  on likes for select using (auth.uid() = from_user_id);

create policy "Users can insert likes"
  on likes for insert with check (auth.uid() = from_user_id);

-- Policies for Matches
create policy "Users can see their own matches"
  on matches for select
  using (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Table for Messages
create table messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  sender_id uuid not null references profiles(user_id) on delete cascade,
  content text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

alter table messages enable row level security;

create policy "Users can see messages in their matches"
  on messages for select
  using (
    exists (
      select 1 from matches m
      where m.id = match_id
      and (m.user1_id = auth.uid() OR m.user2_id = auth.uid())
    )
  );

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

-- Table for Reports
create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(user_id) on delete cascade,
  reported_id uuid not null references profiles(user_id) on delete cascade,
  reason text not null,
  status text default 'pending' check (status in ('pending', 'resolved', 'dismissed')),
  created_at timestamptz default now()
);

alter table reports enable row level security;

create policy "Users can insert reports"
  on reports for insert with check (auth.uid() = reporter_id);

-- Table for Push Subscriptions
create table push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  subscription jsonb not null,
  created_at timestamptz default now(),
  unique(user_id)
);

alter table push_subscriptions enable row level security;

create policy "Users can manage their own push subscriptions"
  on push_subscriptions for all using (auth.uid() = user_id);

-- Table for Subscriptions
create table subscriptions (
  user_id uuid primary key references profiles(user_id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text check (status in ('active', 'trialing', 'past_due', 'canceled', 'unpaid', 'incomplete', 'incomplete_expired')),
  tier text default 'free',
  current_period_end timestamptz,
  created_at timestamptz default now()
);

-- Table for Gift Types (The catalog of gifts)
create table gift_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_credits int not null,
  image_url text not null,
  created_at timestamptz default now()
);

-- Table for Credits (User balances)
create table user_credits (
  user_id uuid primary key references profiles(user_id) on delete cascade,
  balance int default 0,
  updated_at timestamptz default now()
);

-- Table for Sent Gifts (Transactions)
create table sent_gifts (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references profiles(user_id) on delete cascade,
  to_user_id uuid not null references profiles(user_id) on delete cascade,
  gift_type_id uuid not null references gift_types(id) on delete cascade,
  created_at timestamptz default now()
);

alter table subscriptions enable row level security;
alter table gift_types enable row level security;
alter table user_credits enable row level security;
alter table sent_gifts enable row level security;

create policy "Users can see their own subscription status"
  on subscriptions for select using (auth.uid() = user_id);

create policy "Gift types are viewable by everyone" on gift_types for select using (true);
create policy "Users can see their own credits" on user_credits for select using (auth.uid() = user_id);
create policy "Users can see gifts they sent/received" on sent_gifts for select using (auth.uid() = from_user_id or auth.uid() = to_user_id);

-- Seed data for Gift Types (based on generated icons)
insert into gift_types (name, price_credits, image_url) values
  ('Red Rose', 10, '/assets/gift_rose.png'),
  ('Diamond Ring', 500, '/assets/gift_ring.png'),
  ('Champagne', 100, '/assets/gift_champagne.png'),
  ('Private Jet', 5000, '/assets/gift_jet.png'),
  ('Red Heart', 5, '/assets/gift_heart.png'),
  ('Luxury Car', 2000, '/assets/gift_car.png'),
  ('Luxury Yacht', 10000, '/assets/gift_yacht.png'),
  ('Golden Watch', 1500, '/assets/gift_watch.png'),
  ('Royal Crown', 800, '/assets/gift_crown.png'),
  ('Plush Teddy', 50, '/assets/gift_teddy.png'),
  ('Lipstick', 30, '/assets/gift_lipstick.png'),
  ('VIP Ticket', 200, '/assets/gift_ticket.png');

-- Performance Indexes
-- PostGIS spatial index for location-based queries
create index idx_profiles_location on profiles using gist (location);

-- Indexes for common query patterns
create index idx_profiles_gender on profiles (gender);
create index idx_profiles_birth_date on profiles (birth_date);

-- Indexes for likes table
create index idx_likes_from_user on likes (from_user_id);
create index idx_likes_to_user on likes (to_user_id);
create index idx_likes_created_at on likes (created_at);
create index idx_likes_from_to on likes (from_user_id, to_user_id);

-- Indexes for matches table
create index idx_matches_user1 on matches (user1_id);
create index idx_matches_user2 on matches (user2_id);

-- Indexes for messages table
create index idx_messages_match on messages (match_id);
create index idx_messages_sender on messages (sender_id);
create index idx_messages_created_at on messages (created_at);
create index idx_messages_unread on messages (is_read) where is_read = false;

-- Indexes for reports table
create index idx_reports_reporter on reports (reporter_id);
create index idx_reports_reported on reports (reported_id);
create index idx_reports_status on reports (status);

-- Indexes for push subscriptions
create index idx_push_subscriptions_user on push_subscriptions (user_id);

-- Indexes for subscriptions
create index idx_subscriptions_status on subscriptions (status);
create index idx_subscriptions_tier on subscriptions (tier);
create index idx_subscriptions_current_period_end on subscriptions (current_period_end);

-- Triggers for automatic match creation
create or replace function trigger_create_match()
returns trigger
language plpgsql
security definer
as $$
begin
  -- Only process likes (not passes)
  if NEW.is_like = true then
    -- Check if there's a mutual like
    if exists (
      select 1 from likes
      where from_user_id = NEW.to_user_id
      and to_user_id = NEW.from_user_id
      and is_like = true
    ) then
      -- Create match (sort IDs to ensure consistency)
      insert into matches (user1_id, user2_id)
      values (
        least(NEW.from_user_id, NEW.to_user_id),
        greatest(NEW.from_user_id, NEW.to_user_id)
      )
      on conflict (user1_id, user2_id) do nothing;
    end if;
  end if;

  return NEW;
end;
$$;

-- Create trigger on likes table
create trigger trigger_create_match_on_like
  after insert on likes
  for each row execute function trigger_create_match();
