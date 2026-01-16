-- Media storage schema
-- Tracks uploaded images, videos and recorded call files

create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references profiles(user_id) on delete set null,
  storage_provider text not null default 'supabase',
  bucket text,
  path text not null,
  url text,
  mime_type text,
  size_bytes bigint,
  thumbnails jsonb default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  moderated_by uuid references auth.users(id) on delete set null,
  moderated_at timestamptz,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Mapping table for profile photos (non-destructive: keeps profiles.photos array as legacy)
create table if not exists profile_media (
  profile_id uuid not null references profiles(user_id) on delete cascade,
  media_id uuid not null references media(id) on delete cascade,
  display_order int default 0,
  is_primary boolean default false,
  created_at timestamptz default now(),
  primary key (profile_id, media_id)
);

-- Table for recorded videos of calls (stores reference to media file)
create table if not exists video_recordings (
  id uuid primary key default gen_random_uuid(),
  video_call_id uuid references video_calls(id) on delete set null,
  media_id uuid not null references media(id) on delete cascade,
  duration_seconds int,
  size_bytes bigint,
  created_at timestamptz default now()
);

-- RLS
alter table media enable row level security;
alter table profile_media enable row level security;
alter table video_recordings enable row level security;

-- Policies (use drop+create for idempotence)
drop policy if exists "Users can manage their media" on media;
create policy "Users can manage their media"
  on media for all using (auth.uid() = owner_user_id) with check (auth.uid() = owner_user_id);

drop policy if exists "Profiles can reference media" on profile_media;
create policy "Profiles can reference media"
  on profile_media for all using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

drop policy if exists "Call recording access" on video_recordings;
create policy "Call recording access"
  on video_recordings for select
  using (exists (
    select 1 from video_calls vc where vc.id = video_recordings.video_call_id and (vc.caller_id = auth.uid() or vc.callee_id = auth.uid())
  ));

-- Indexes
create index if not exists idx_media_owner on media (owner_user_id);
create index if not exists idx_media_status on media (status);
create index if not exists idx_media_mime on media (mime_type);
create index if not exists idx_profile_media_profile on profile_media (profile_id, display_order);
create index if not exists idx_video_recordings_call on video_recordings (video_call_id);

-- Helper function: register uploaded media (returns media id)
create or replace function register_media(
  p_owner uuid,
  p_provider text,
  p_bucket text,
  p_path text,
  p_url text,
  p_mime text,
  p_size bigint,
  p_metadata jsonb
)
returns uuid
language plpgsql
security definer
as $$
declare
  mid uuid;
begin
  insert into media (owner_user_id, storage_provider, bucket, path, url, mime_type, size_bytes, metadata)
  values (p_owner, p_provider, p_bucket, p_path, p_url, p_mime, p_size, coalesce(p_metadata, '{}'::jsonb))
  returning id into mid;

  return mid;
end;
$$;

-- Helper function: attach media as a profile photo
create or replace function attach_profile_media(p_profile_id uuid, p_media_id uuid, p_is_primary boolean default false)
returns void
language plpgsql
security definer
as $$
begin
  insert into profile_media (profile_id, media_id, is_primary)
  values (p_profile_id, p_media_id, p_is_primary)
  on conflict (profile_id, media_id) do update set is_primary = excluded.is_primary;
end;
$$;
