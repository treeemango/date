-- Rate Limiting Logic (The "Expert Move")
-- Instead of Redis, we use Postgres Triggers to enforce limits at the data layer.

-- 1. Rate Limit for Messages (Anti-Spam)
-- Limit: 20 messages per minute
CREATE OR REPLACE FUNCTION check_message_rate_limit()
RETURNS TRIGGER AS $$
DECLARE
  msg_count INTEGER;
BEGIN
  SELECT COUNT(*)
  INTO msg_count
  FROM messages
  WHERE sender_id = auth.uid()
  AND created_at > now() - INTERVAL '1 minute';

  IF msg_count >= 20 THEN
    RAISE EXCEPTION 'Rate limit exceeded: You can only send 20 messages per minute.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_rate_limit_messages ON messages;
CREATE TRIGGER tr_rate_limit_messages
  BEFORE INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION check_message_rate_limit();


-- 2. Rate Limit for Likes (Anti-Bot)
-- Limit: 100 likes per hour
CREATE OR REPLACE FUNCTION check_like_rate_limit()
RETURNS TRIGGER AS $$
DECLARE
  like_count INTEGER;
BEGIN
  SELECT COUNT(*)
  INTO like_count
  FROM likes
  WHERE from_user_id = auth.uid()
  AND created_at > now() - INTERVAL '1 hour'
  AND is_like = true; -- Only count likes, not passes

  IF like_count >= 100 THEN
    RAISE EXCEPTION 'Rate limit exceeded: You have reached your hourly like limit.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_rate_limit_likes ON likes;
CREATE TRIGGER tr_rate_limit_likes
  BEFORE INSERT ON likes
  FOR EACH ROW
  EXECUTE FUNCTION check_like_rate_limit();

-- Comment explaining the strategy
COMMENT ON FUNCTION check_message_rate_limit IS 'Enforces rate limiting on messages without external middleware';
COMMENT ON FUNCTION check_like_rate_limit IS 'Enforces rate limiting on likes to prevent botting';
