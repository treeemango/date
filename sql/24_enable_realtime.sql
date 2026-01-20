-- Enable real-time for core chat and matching tables
-- This ensures that the subscribeToMessages and other realtime hooks work correctly

-- Check if publication exists and add tables to it
-- If you get an error that the publication doesn't exist, it means the platform hasn't initialized it yet
-- but in a standard Supabase setup, 'supabase_realtime' is the default.

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    -- Try to add tables, ignoring errors if already added
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE messages;
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;
    
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE matches;
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;

    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE video_calls;
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;
  END IF;
END $$;
