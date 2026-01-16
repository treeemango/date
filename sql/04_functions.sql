-- Core RPC functions
DROP FUNCTION IF EXISTS get_discovery_queue(text, float, float, int, int, int, text[]);
DROP FUNCTION IF EXISTS get_user_matches(text);
DROP FUNCTION IF EXISTS get_unread_message_count(text);
DROP FUNCTION IF EXISTS create_match_if_mutual(text, text);
DROP FUNCTION IF EXISTS update_subscription_status(text, text, text, text, text, timestamptz);
DROP FUNCTION IF EXISTS get_user_stats(text);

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
    p.user_id != p_user_id
    and p.gender = any(p_interested_in)
    and extract(year from age(p.birth_date)) >= p_min_age
    and extract(year from age(p.birth_date)) <= p_max_age
    and st_dwithin(
      p.location,
      st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography,
      p_max_dist_km * 1000
    )
    and not exists (
      select 1 from likes l
      where l.from_user_id = p_user_id
      and l.to_user_id = p.user_id
    )
  order by p.location <-> st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography
  limit 20;
end;
$$;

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

create or replace function create_match_if_mutual(p_from_user_id uuid, p_to_user_id uuid)
returns uuid
language plpgsql
security definer
as $$
declare
  match_id uuid;
begin
  if exists (
    select 1 from likes
    where from_user_id = p_to_user_id
    and to_user_id = p_from_user_id
    and is_like = true
  ) then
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

-- Admin analytics
create or replace function get_admin_stats()
returns json
language plpgsql
security definer
as $$
declare
  result json;
begin
  select json_build_object(
    'total_users', (select count(*) from profiles),
    'active_subscriptions', (select count(*) from subscriptions where status = 'active'),
    'pending_reports', (select count(*) from reports where status = 'pending'),
    'pending_photos', (select count(*) from photo_moderation_queue where status = 'pending'),
    'gifts_sent', (select count(*) from sent_gifts)
  ) into result;

  return result;
end;
$$;

create or replace function get_recent_users(p_limit int default 20)
returns setof profiles
language sql
security definer
as $$
  select * from profiles order by created_at desc limit p_limit;
$$;

create or replace function get_top_gifters(p_limit int default 10)
returns table (
  user_id uuid,
  gifts_sent bigint,
  credits_spent bigint
)
language sql
security definer
as $$
  select
    sg.from_user_id as user_id,
    count(*) as gifts_sent,
    sum(gt.price_credits) as credits_spent
  from sent_gifts sg
  join gift_types gt on gt.id = sg.gift_type_id
  group by 1
  order by credits_spent desc
  limit p_limit;
$$;

create or replace function get_revenue_analytics(p_days int default 30)
returns table (
  revenue_day date,
  credits_spent bigint,
  gifts_sent bigint
)
language sql
security definer
as $$
  select
    date_trunc('day', sg.created_at)::date as revenue_day,
    sum(gt.price_credits) as credits_spent,
    count(*) as gifts_sent
  from sent_gifts sg
  join gift_types gt on gt.id = sg.gift_type_id
  where sg.created_at >= now() - make_interval(days => p_days)
  group by 1
  order by 1 desc;
$$;

-- User management
create or replace function suspend_user(p_user_id uuid, p_admin_id uuid, p_until timestamptz, p_reason text)
returns void
language plpgsql
security definer
as $$
begin
  insert into user_bans (user_id, banned_by, reason, is_permanent, banned_until)
  values (p_user_id, p_admin_id, p_reason, false, p_until);

  insert into admin_audit_logs (admin_id, action, target_user_id, metadata)
  values (p_admin_id, 'suspend_user', p_user_id, jsonb_build_object('until', p_until, 'reason', p_reason));
end;
$$;

create or replace function verify_user(p_user_id uuid, p_admin_id uuid, p_status text, p_notes text)
returns void
language plpgsql
security definer
as $$
begin
  insert into user_verifications (user_id, status, reviewed_by, reviewed_at, notes)
  values (p_user_id, p_status, p_admin_id, now(), p_notes)
  on conflict (user_id) do update set
    status = excluded.status,
    reviewed_by = excluded.reviewed_by,
    reviewed_at = excluded.reviewed_at,
    notes = excluded.notes;

  insert into admin_audit_logs (admin_id, action, target_user_id, metadata)
  values (p_admin_id, 'verify_user', p_user_id, jsonb_build_object('status', p_status, 'notes', p_notes));
end;
$$;

create or replace function ban_user(p_user_id uuid, p_admin_id uuid, p_reason text)
returns void
language plpgsql
security definer
as $$
begin
  insert into user_bans (user_id, banned_by, reason, is_permanent)
  values (p_user_id, p_admin_id, p_reason, true);

  insert into admin_audit_logs (admin_id, action, target_user_id, metadata)
  values (p_admin_id, 'ban_user', p_user_id, jsonb_build_object('reason', p_reason));
end;
$$;

create or replace function unblock_user(p_blocker_id uuid, p_blocked_id uuid)
returns void
language sql
security definer
as $$
  delete from blocked_users where blocker_id = p_blocker_id and blocked_id = p_blocked_id;
$$;

-- Content moderation
create or replace function moderate_photo(p_queue_id uuid, p_admin_id uuid, p_status text, p_reason text)
returns void
language plpgsql
security definer
as $$
begin
  update photo_moderation_queue
  set status = p_status,
      reason = p_reason,
      reviewed_by = p_admin_id,
      reviewed_at = now()
  where id = p_queue_id;

  insert into admin_audit_logs (admin_id, action, target_user_id, metadata)
  select p_admin_id, 'moderate_photo', user_id, jsonb_build_object('status', p_status, 'reason', p_reason)
  from photo_moderation_queue
  where id = p_queue_id;
end;
$$;

create or replace function bulk_report_action(p_report_ids uuid[], p_status text)
returns void
language sql
security definer
as $$
  update reports set status = p_status where id = any(p_report_ids);
$$;

create or replace function auto_flag_content(p_user_id uuid, p_content_type text, p_content_id uuid, p_reason text, p_metadata jsonb)
returns void
language sql
security definer
as $$
  insert into content_flags (user_id, content_type, content_id, reason, metadata)
  values (p_user_id, p_content_type, p_content_id, p_reason, coalesce(p_metadata, '{}'::jsonb));
$$;

-- Monetization
create or replace function deduct_credits(p_user_id uuid, p_amount int, p_reason text, p_metadata jsonb)
returns void
language plpgsql
security definer
as $$
declare
  current_balance int;
begin
  select balance into current_balance from user_credits where user_id = p_user_id for update;
  if current_balance is null then
    insert into user_credits (user_id, balance) values (p_user_id, 0) returning balance into current_balance;
  end if;

  if current_balance < p_amount then
    raise exception 'Insufficient credits';
  end if;

  update user_credits set balance = balance - p_amount, updated_at = now() where user_id = p_user_id;
  insert into credit_transactions (user_id, amount, reason, metadata)
  values (p_user_id, -p_amount, p_reason, coalesce(p_metadata, '{}'::jsonb));
end;
$$;

create or replace function refund_credits(p_user_id uuid, p_amount int, p_reason text, p_metadata jsonb)
returns void
language plpgsql
security definer
as $$
begin
  insert into user_credits (user_id, balance)
  values (p_user_id, p_amount)
  on conflict (user_id) do update set
    balance = user_credits.balance + excluded.balance,
    updated_at = now();

  insert into credit_transactions (user_id, amount, reason, metadata)
  values (p_user_id, p_amount, p_reason, coalesce(p_metadata, '{}'::jsonb));
end;
$$;

create or replace function get_credit_balance(p_user_id uuid)
returns int
language sql
security definer
as $$
  select coalesce((select balance from user_credits where user_id = p_user_id), 0);
$$;

-- Rate limiting
create or replace function check_rate_limit(p_user_id uuid, p_action text, p_max_count int, p_window_seconds int)
returns boolean
language plpgsql
security definer
as $$
declare
  window_start timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  current_count int;
begin
  select coalesce(sum(count), 0)
  into current_count
  from rate_limits rl
  where rl.user_id = p_user_id
    and rl.action = p_action
    and rl.window_start = window_start;

  return current_count < p_max_count;
end;
$$;

create or replace function increment_action_count(p_user_id uuid, p_action text, p_window_seconds int)
returns void
language plpgsql
security definer
as $$
declare
  window_start timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
begin
  insert into rate_limits (user_id, action, window_start, count)
  values (p_user_id, p_action, window_start, 1)
  on conflict (user_id, action, window_start) do update set
    count = rate_limits.count + 1;
end;
$$;

-- Content safety helpers
create or replace function validate_photo_content(p_photo_url text)
returns boolean
language sql
security definer
as $$
  select true;
$$;

create or replace function check_profanity(p_message text)
returns boolean
language plpgsql
security definer
as $$
declare
  bad_words text[] := array['abuse', 'spam', 'scam'];
  word text;
begin
  if p_message is null then
    return false;
  end if;

  foreach word in array bad_words loop
    if position(word in lower(p_message)) > 0 then
      return true;
    end if;
  end loop;

  return false;
end;
$$;
