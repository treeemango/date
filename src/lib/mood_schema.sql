-- Add mood column to profiles table
-- Run this in Supabase SQL Editor

ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS mood text 
CHECK (mood IN ('serious', 'pen_pal', 'romantic', 'flirty', 'naughty', null));

-- Add index for mood filtering
CREATE INDEX IF NOT EXISTS idx_profiles_mood ON profiles (mood);

-- Comment for documentation
COMMENT ON COLUMN profiles.mood IS 'Current dating mood: serious, pen_pal, romantic, flirty, naughty';
