-- Core performance indexes
create index if not exists idx_profiles_location on profiles using gist (location);
create index if not exists idx_profiles_gender on profiles (gender);
create index if not exists idx_profiles_birth_date on profiles (birth_date);
create index if not exists idx_profiles_created_at on profiles (created_at);

create index if not exists idx_likes_from_user on likes (from_user_id);
create index if not exists idx_likes_to_user on likes (to_user_id);
create index if not exists idx_likes_created_at on likes (created_at);
create index if not exists idx_likes_from_to on likes (from_user_id, to_user_id);
create index if not exists idx_likes_created_at_from_user on likes (from_user_id, created_at);

create index if not exists idx_matches_user1 on matches (user1_id);
create index if not exists idx_matches_user2 on matches (user2_id);
create index if not exists idx_matches_created_at_users on matches (created_at, user1_id, user2_id);

create index if not exists idx_messages_match on messages (match_id);
create index if not exists idx_messages_sender on messages (sender_id);
create index if not exists idx_messages_created_at on messages (created_at);
create index if not exists idx_messages_sender_created_at on messages (sender_id, created_at);
create index if not exists idx_messages_unread on messages (is_read) where is_read = false;

create index if not exists idx_reports_reporter on reports (reporter_id);
create index if not exists idx_reports_reported on reports (reported_id);
create index if not exists idx_reports_status on reports (status);
create index if not exists idx_reports_status_created_at on reports (status, created_at);

create index if not exists idx_push_subscriptions_user on push_subscriptions (user_id);
create index if not exists idx_subscriptions_status on subscriptions (status);
create index if not exists idx_subscriptions_tier on subscriptions (tier);
create index if not exists idx_subscriptions_current_period_end on subscriptions (current_period_end);

create index if not exists idx_sent_gifts_from on sent_gifts (from_user_id);
create index if not exists idx_sent_gifts_to on sent_gifts (to_user_id);
create index if not exists idx_sent_gifts_created_at on sent_gifts (created_at);
create unique index if not exists idx_gift_types_name_unique on gift_types (name);

-- Composite indexes for discovery
create index if not exists idx_profiles_location_gender_age
  on profiles (gender, birth_date, created_at);

-- New feature indexes
create index if not exists idx_user_verifications_user on user_verifications (user_id, status);
create unique index if not exists idx_user_verifications_unique on user_verifications (user_id);
create index if not exists idx_blocked_users_blocker on blocked_users (blocker_id);
create index if not exists idx_user_activity_logs_user on user_activity_logs (user_id, created_at);
create index if not exists idx_admin_audit_logs_admin on admin_audit_logs (admin_id, created_at);
create index if not exists idx_user_sessions_user on user_sessions (user_id, last_seen);
create index if not exists idx_notification_preferences_user on notification_preferences (user_id);
create index if not exists idx_photo_moderation_status on photo_moderation_queue (status, created_at);
create index if not exists idx_user_bans_user on user_bans (user_id, created_at);
create index if not exists idx_user_presence_status on user_presence (status, updated_at);
create index if not exists idx_typing_indicators_match on typing_indicators (match_id, updated_at);
create index if not exists idx_user_notifications_user on user_notifications (user_id, created_at);
create index if not exists idx_rate_limits_user_action on rate_limits (user_id, action, window_start);
create unique index if not exists idx_rate_limits_unique on rate_limits (user_id, action, window_start);
create index if not exists idx_credit_transactions_user on credit_transactions (user_id, created_at);
create index if not exists idx_content_flags_user on content_flags (user_id, created_at);
