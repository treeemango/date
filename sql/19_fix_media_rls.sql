-- Fix RLS policies to allow public read access to media and profile_media

-- 1. Media table
-- Drop restrictions and existing policies to ensure idempotence
DROP POLICY IF EXISTS "Users can manage their media" ON media;
DROP POLICY IF EXISTS "Media is viewable by everyone" ON media;
DROP POLICY IF EXISTS "Users can insert their own media" ON media;
DROP POLICY IF EXISTS "Users can update their own media" ON media;
DROP POLICY IF EXISTS "Users can delete their own media" ON media;

-- Create a new policy specifically for viewing (public)
CREATE POLICY "Media is viewable by everyone"
    ON media FOR SELECT
    USING (true);

-- Re-create policies for modification (owner only)
CREATE POLICY "Users can insert their own media"
    ON media FOR INSERT
    WITH CHECK (auth.uid() = owner_user_id);

CREATE POLICY "Users can update their own media"
    ON media FOR UPDATE
    USING (auth.uid() = owner_user_id);

CREATE POLICY "Users can delete their own media"
    ON media FOR DELETE
    USING (auth.uid() = owner_user_id);


-- 2. Profile_media table
-- Drop restrictions and existing policies
DROP POLICY IF EXISTS "Profiles can reference media" ON profile_media;
DROP POLICY IF EXISTS "Profile media links are viewable by everyone" ON profile_media;
DROP POLICY IF EXISTS "Users can insert their own profile media links" ON profile_media;
DROP POLICY IF EXISTS "Users can update their own profile media links" ON profile_media;
DROP POLICY IF EXISTS "Users can delete their own profile media links" ON profile_media;

-- Create public view policy
CREATE POLICY "Profile media links are viewable by everyone"
    ON profile_media FOR SELECT
    USING (true);

-- Re-create modification policies (owner only)
CREATE POLICY "Users can insert their own profile media links"
    ON profile_media FOR INSERT
    WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users can update their own profile media links"
    ON profile_media FOR UPDATE
    USING (auth.uid() = profile_id);

CREATE POLICY "Users can delete their own profile media links"
    ON profile_media FOR DELETE
    USING (auth.uid() = profile_id);
