-- Match creation trigger
-- Drop existing triggers/functions to make this file idempotent
drop trigger if exists trigger_create_match_on_like on likes;
drop function if exists trigger_create_match();

create or replace function trigger_create_match()
returns trigger
language plpgsql
security definer
as $$
begin
  if NEW.is_like = true then
    if exists (
      select 1 from likes
      where from_user_id = NEW.to_user_id
      and to_user_id = NEW.from_user_id
      and is_like = true
    ) then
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

create trigger trigger_create_match_on_like
  after insert on likes
  for each row execute function trigger_create_match();

-- Profile audit trigger
drop trigger if exists trigger_log_profile_change_on_profiles on profiles;
drop function if exists trigger_log_profile_change();

create or replace function trigger_log_profile_change()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into user_activity_logs (user_id, action, metadata)
  values (
    NEW.user_id,
    case when TG_OP = 'INSERT' then 'profile_created' else 'profile_updated' end,
    jsonb_build_object('changed_at', now())
  );

  return NEW;
end;
$$;

create trigger trigger_log_profile_change_on_profiles
  after insert or update on profiles
  for each row execute function trigger_log_profile_change();

-- Credit management for gifts
drop trigger if exists trigger_validate_gift_credits_before on sent_gifts;
drop trigger if exists trigger_deduct_gift_credits_after on sent_gifts;
drop function if exists trigger_validate_gift_credits();
drop function if exists trigger_deduct_gift_credits();

create or replace function trigger_validate_gift_credits()
returns trigger
language plpgsql
security definer
as $$
declare
  gift_cost int;
  current_balance int;
begin
  select price_credits into gift_cost from gift_types where id = NEW.gift_type_id;
  if gift_cost is null then
    raise exception 'Invalid gift type';
  end if;

  select balance into current_balance from user_credits where user_id = NEW.from_user_id for update;
  if current_balance is null then
    insert into user_credits (user_id, balance) values (NEW.from_user_id, 0) returning balance into current_balance;
  end if;

  if current_balance < gift_cost then
    raise exception 'Insufficient credits';
  end if;

  return NEW;
end;
$$;

create or replace function trigger_deduct_gift_credits()
returns trigger
language plpgsql
security definer
as $$
declare
  gift_cost int;
  new_balance int;
begin
  select price_credits into gift_cost from gift_types where id = NEW.gift_type_id;

  update user_credits
  set balance = balance - gift_cost,
      updated_at = now()
  where user_id = NEW.from_user_id
  returning balance into new_balance;

  insert into credit_transactions (user_id, amount, reason, metadata)
  values (
    NEW.from_user_id,
    -gift_cost,
    'gift_sent',
    jsonb_build_object('gift_type_id', NEW.gift_type_id, 'to_user_id', NEW.to_user_id)
  );

  if new_balance < 10 then
    insert into user_notifications (user_id, title, body, data)
    values (
      NEW.from_user_id,
      'Low credit balance',
      'Your credit balance is running low. Top up to keep sending gifts.',
      jsonb_build_object('balance', new_balance)
    );
  end if;

  return NEW;
end;
$$;

create trigger trigger_validate_gift_credits_before
  before insert on sent_gifts
  for each row execute function trigger_validate_gift_credits();

create trigger trigger_deduct_gift_credits_after
  after insert on sent_gifts
  for each row execute function trigger_deduct_gift_credits();
