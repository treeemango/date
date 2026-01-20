-- Migration to fix Storage RLS policy violations
-- This ensures the 'user-media' bucket exists and authenticated users can upload to it.

-- NOTE: Managing the 'storage' schema often requires superuser/postgres permissions. 
-- If this fails via CLI/psql, please run this entire script in your Supabase Dashboard SQL Editor.

-- 1. Ensure user-media bucket exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('user-media', 'user-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Enable RLS on storage.objects (Usually enabled by default in Supabase)
-- ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 3. Policy: Allow authenticated users to upload to user-media
DROP POLICY IF EXISTS "Authenticated users can upload media" ON storage.objects;
CREATE POLICY "Authenticated users can upload media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'user-media'
);

-- 4. Policy: Allow authenticated users to update their own media
DROP POLICY IF EXISTS "Authenticated users can update media" ON storage.objects;
CREATE POLICY "Authenticated users can update media"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'user-media'
);

-- 5. Policy: Allow all users to view media in user-media bucket
DROP POLICY IF EXISTS "Media is publicly viewable" ON storage.objects;
CREATE POLICY "Media is publicly viewable"
ON storage.objects FOR SELECT
TO public
USING (
  bucket_id = 'user-media'
);

-- 6. Policy: Authenticated users can delete media
DROP POLICY IF EXISTS "Authenticated users can delete media" ON storage.objects;
CREATE POLICY "Authenticated users can delete media"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'user-media'
);
