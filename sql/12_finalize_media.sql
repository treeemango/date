-- Finalize media migration: drop legacy `profiles.photos` only when fully migrated
-- This script is safe to run repeatedly. It will abort if any photo URL remains unmigrated.

DO $$
DECLARE
  col_exists boolean;
  unmigrated_count bigint;
BEGIN
  -- Check if photos column exists
  select exists(
    select 1
    from information_schema.columns
    where table_schema = current_schema()
      and table_name = 'profiles'
      and column_name = 'photos'
  ) into col_exists;

  if not col_exists then
    raise notice 'Column profiles.photos does not exist; nothing to do.';
    return;
  end if;

  -- Count any photo URLs that don't have corresponding media rows
  select count(*) into unmigrated_count
  from profiles p
  join lateral unnest(coalesce(p.photos, ARRAY[]::text[])) as t(photo) on true
  where not exists (
    select 1 from media m where m.owner_user_id = p.user_id and m.url = t.photo
  );

  if unmigrated_count > 0 then
    raise exception 'Migration incomplete: % photo URLs have no media row. Fix or run sql/11_migrate_photos.sql again before dropping column.', unmigrated_count;
  end if;

  -- Safe to drop the column
  alter table profiles drop column if exists photos;
  raise notice 'Dropped profiles.photos successfully.';
END;
$$;
