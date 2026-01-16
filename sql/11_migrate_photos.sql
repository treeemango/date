-- Migrate existing profiles.photos URLs into `media` and `profile_media`.
-- Run this once after deploying the schema (it is idempotent for existing media URLs).

DO $$
DECLARE
  rec record;
  mid uuid;
BEGIN
  FOR rec IN
    SELECT p.user_id, photo, ord
    FROM profiles p
    JOIN LATERAL unnest(p.photos) WITH ORDINALITY AS t(photo, ord) ON true
    WHERE p.photos IS NOT NULL
  LOOP
    -- If the same URL already exists for this owner, skip insertion
    SELECT id INTO mid FROM media WHERE owner_user_id = rec.user_id AND url = rec.photo LIMIT 1;

    IF mid IS NULL THEN
      INSERT INTO media (owner_user_id, storage_provider, bucket, path, url, mime_type, size_bytes, thumbnails, status, created_at)
      VALUES (rec.user_id, 'supabase', NULL, rec.photo, rec.photo, NULL, NULL, '{}'::jsonb, 'approved', now())
      RETURNING id INTO mid;
    END IF;

    -- Attach to profile_media if not already attached
    INSERT INTO profile_media (profile_id, media_id, display_order, is_primary, created_at)
    VALUES (rec.user_id, mid, rec.ord, (rec.ord = 1), now())
    ON CONFLICT (profile_id, media_id) DO UPDATE SET display_order = EXCLUDED.display_order, is_primary = EXCLUDED.is_primary;
  END LOOP;
END;
$$;
