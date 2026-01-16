-- Spin Match RPC
DROP FUNCTION IF EXISTS get_spin_candidates(uuid, float, float, int, int, int, text[]);
DROP FUNCTION IF EXISTS create_spin_match(uuid, uuid);

create or replace function get_spin_candidates(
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
      select 1 from matches m
      where (m.user1_id = p_user_id and m.user2_id = p.user_id)
         or (m.user2_id = p_user_id and m.user1_id = p.user_id)
    )
  order by random()
  limit 8;
end;
$$;

create or replace function create_spin_match(
  p_from_user_id uuid,
  p_to_user_id uuid
)
returns uuid
language plpgsql
security definer
as $$
declare
  new_match_id uuid;
begin
  insert into likes (from_user_id, to_user_id, is_like)
  values (p_from_user_id, p_to_user_id, true)
  on conflict (from_user_id, to_user_id) do nothing;

  insert into likes (from_user_id, to_user_id, is_like)
  values (p_to_user_id, p_from_user_id, true)
  on conflict (from_user_id, to_user_id) do nothing;

  insert into matches (user1_id, user2_id)
  values (
    least(p_from_user_id, p_to_user_id),
    greatest(p_from_user_id, p_to_user_id)
  )
  on conflict (user1_id, user2_id) do update set id = matches.id
  returning id into new_match_id;

  return new_match_id;
end;
$$;
