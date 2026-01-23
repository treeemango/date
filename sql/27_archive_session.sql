-- Function to archive the current active advisor session for a user
create or replace function archive_advisor_session(user_uuid uuid)
returns void
language plpgsql
security definer
as $$
begin
  update advisor_chat_sessions
  set is_active = false
  where user_id = user_uuid and is_active = true;
end;
$$;
