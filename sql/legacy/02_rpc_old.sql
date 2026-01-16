-- Archived original: src/lib/rpc.sql
-- Moved to sql/ as canonical RPC files. Keep archived copy for reference.

-- Drop existing functions first to prevent overloading conflicts
DROP FUNCTION IF EXISTS get_discovery_queue(text, float, float, int, int, int, text[]);
DROP FUNCTION IF EXISTS get_user_matches(text);
DROP FUNCTION IF EXISTS get_unread_message_count(text);
DROP FUNCTION IF EXISTS create_match_if_mutual(text, text);
DROP FUNCTION IF EXISTS update_subscription_status(text, text, text, text, text, timestamptz);
DROP FUNCTION IF EXISTS get_user_stats(text);

-- RPC for getting discovery queue with PostGIS distance filtering
-- This avoids returning users the current user has already swiped on.
create or replace function get_discovery_queue(
  p_user_id uuid,
  p_lat float,
  p_lng float,
  p_max_dist_km int,
  p_min_age int,
  p_max_age int,
  p_interested_in text[]
)
returns setof profiles
language plpgsql
security definer
as $$
begin
  return query
  select p.*
  from profiles p
  where
    -- 1. Exclude the current user
    p.user_id != p_user_id

    -- 2. Match gender preference
    and p.gender = any(p_interested_in)

    -- 3. Age filter (calculated from birth_date)
    and extract(year from age(p.birth_date)) >= p_min_age
    and extract(year from age(p.birth_date)) <= p_max_age

    -- 4. Distance filter using PostGIS geography
    and st_dwithin(
      p.location,
      st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography,
      p_max_dist_km * 1000 -- Convert km to meters
    )

    -- 5. Exclude users already swiped on
    and not exists (
      select 1 from likes l
      where l.from_user_id = p_user_id
      and l.to_user_id = p.user_id
    )

  order by
    -- Order by closer users first
    p.location <-> st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography
  limit 20;
end;
$$;

-- RPC for getting user matches
create or replace function get_user_matches(p_user_id uuid)
returns table (
  match_id uuid,
  other_user_id uuid,
  other_user profiles,
  last_message text,
  last_message_time timestamptz,
  unread_count bigint
)
language plpgsql
security definer
as $$
begin
  return query
  select
    m.id as match_id,
    case when m.user1_id = p_user_id then m.user2_id else m.user1_id end as other_user_id,
    p.* as other_user,
    msg.content as last_message,
    msg.created_at as last_message_time,
    coalesce(unread.unread_count, 0) as unread_count
  from matches m
  join profiles p on p.user_id = case when m.user1_id = p_user_id then m.user2_id else m.user1_id end
  left join lateral (
    select content, created_at
    from messages
    where match_id = m.id
    order by created_at desc
    limit 1
  ) msg on true
  left join lateral (
    select count(*) as unread_count
    from messages
    where match_id = m.id
    and sender_id != p_user_id
    and is_read = false
  ) unread on true
  where m.user1_id = p_user_id or m.user2_id = p_user_id
  order by coalesce(msg.created_at, m.created_at) desc;
end;
$$;

-- RPC for getting unread message count across all matches
create or replace function get_unread_message_count(p_user_id uuid)
returns bigint
language plpgsql
security definer
as $$
declare
  unread_count bigint;
begin
  select count(*)
  into unread_count
  from messages m
  join matches mt on mt.id = m.match_id
  where (mt.user1_id = p_user_id or mt.user2_id = p_user_id)
  and m.sender_id != p_user_id
  and m.is_read = false;

  return unread_count;
end;
$$;

-- RPC for creating match if mutual like exists
create or replace function create_match_if_mutual(p_from_user_id uuid, p_to_user_id uuid)
returns uuid
language plpgsql
security definer
as $$
declare
  match_id uuid;
begin
  -- Check if mutual like exists
  if exists (
    select 1 from likes
    where from_user_id = p_to_user_id
    and to_user_id = p_from_user_id
    and is_like = true
  ) then
    -- Create match (sort IDs to ensure consistency)
    insert into matches (user1_id, user2_id)
    values (
      least(p_from_user_id, p_to_user_id),
      greatest(p_from_user_id, p_to_user_id)
    )
    on conflict (user1_id, user2_id) do nothing
    returning id into match_id;

    return match_id;
  end if;

  return null;
end;
$$;

-- RPC for updating subscription status
create or replace function update_subscription_status(
  p_user_id uuid,
  p_stripe_customer_id text,
  p_stripe_subscription_id text,
  p_status text,
  p_tier text,
  p_current_period_end timestamptz
)
returns void
language plpgsql
security definer
as $$
begin
  insert into subscriptions (
    user_id,
    stripe_customer_id,
    stripe_subscription_id,
    status,
    tier,
    current_period_end
  ) values (
    p_user_id,
    p_stripe_customer_id,
    p_stripe_subscription_id,
    p_status,
    p_tier,
    p_current_period_end
  )
  on conflict (user_id) do update set
    stripe_customer_id = excluded.stripe_customer_id,
    stripe_subscription_id = excluded.stripe_subscription_id,
    status = excluded.status,
    tier = excluded.tier,
    current_period_end = excluded.current_period_end;
end;
$$;

-- RPC for getting user statistics
create or replace function get_user_stats(p_user_id uuid)
returns json
language plpgsql
security definer
as $$
declare
  result json;
begin
  select json_build_object(
    'likes_sent', coalesce(likes_sent.count, 0),
    'likes_received', coalesce(likes_received.count, 0),
    'matches', coalesce(matches_count.count, 0),
    'messages_sent', coalesce(messages_sent.count, 0)
  ) into result
  from
    (select count(*) from likes where from_user_id = p_user_id) likes_sent,
    (select count(*) from likes where to_user_id = p_user_id and is_like = true) likes_received,
    (select count(*) from matches where user1_id = p_user_id or user2_id = p_user_id) matches_count,
    (select count(*) from messages where sender_id = p_user_id) messages_sent;

  return result;
end;
$$;
