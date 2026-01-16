-- Archived original: src/lib/spin_match_schema.sql
-- Moved to sql/ as canonical spin match files. Keep archived copy for reference.

-- Spin Match RPC - Returns candidates for the spin wheel and creates instant matches

-- Drop existing function if it exists
DROP FUNCTION IF EXISTS get_spin_candidates(uuid, float, float, int, int, int, text[]);
DROP FUNCTION IF EXISTS create_spin_match(uuid, uuid);

-- RPC to get candidates for the spin wheel (8 random compatible users)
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
    -- Exclude current user
    p.user_id != p_user_id
    
    -- Match gender preference
    and p.gender = any(p_interested_in)
    
    -- Age filter
    and extract(year from age(p.birth_date)) >= p_min_age
    and extract(year from age(p.birth_date)) <= p_max_age
    
    -- Distance filter
    and st_dwithin(
      p.location,
      st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography,
      p_max_dist_km * 1000
    )
    
    -- Exclude existing matches
    and not exists (
      select 1 from matches m
      where (m.user1_id = p_user_id and m.user2_id = p.user_id)
         or (m.user2_id = p_user_id and m.user1_id = p.user_id)
    )
    
  -- Random order for variety
  order by random()
  limit 8;
end;
$$;

-- RPC to create instant spin match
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
  -- Create mutual likes (both users "like" each other via spin)
  insert into likes (from_user_id, to_user_id, is_like)
  values (p_from_user_id, p_to_user_id, true)
  on conflict (from_user_id, to_user_id) do nothing;
  
  insert into likes (from_user_id, to_user_id, is_like)
  values (p_to_user_id, p_from_user_id, true)
  on conflict (from_user_id, to_user_id) do nothing;
  
  -- Create the match (sort IDs for consistency)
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
