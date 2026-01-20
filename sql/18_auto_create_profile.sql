-- Migration to auto-create profiles on signup
-- 1. Relax NOT NULL constraints to allow skeleton profiles
alter table public.profiles 
  alter column first_name drop not null,
  alter column birth_date drop not null;

-- 2. Create the trigger function
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (user_id, first_name)
  values (NEW.id, coalesce(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'first_name', ''));
  return NEW;
end;
$$;

-- 3. Create the trigger
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
