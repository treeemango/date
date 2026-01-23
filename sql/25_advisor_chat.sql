-- Advisor Chat Tables for addictive personalization and memory

-- Table for storing advisor chat messages per user
create table advisor_chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  session_id uuid not null, -- Group messages by conversation session
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  language_preference text default 'english' check (language_preference in ('english', 'kiswahili', 'sheng_mix')),
  created_at timestamptz default now()
);

-- Table for tracking chat sessions and gamification
create table advisor_chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  started_at timestamptz default now(),
  last_message_at timestamptz default now(),
  message_count int default 0,
  intimacy_level int default 1 check (intimacy_level between 1 and 10),
  total_duration interval default '0 seconds',
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Enable RLS
alter table advisor_chat_messages enable row level security;
alter table advisor_chat_sessions enable row level security;

-- Policies
create policy "Users can manage their advisor chat messages"
  on advisor_chat_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage their advisor chat sessions"
  on advisor_chat_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Indexes for performance
create index idx_advisor_messages_user_session on advisor_chat_messages (user_id, session_id);
create index idx_advisor_messages_created_at on advisor_chat_messages (created_at desc);
create index idx_advisor_sessions_user on advisor_chat_sessions (user_id);
create index idx_advisor_sessions_active on advisor_chat_sessions (is_active) where is_active = true;

-- Function to get or create active session for user
create or replace function get_or_create_advisor_session(user_uuid uuid)
returns uuid
language plpgsql
security definer
as $$
declare
  session_uuid uuid;
begin
  -- Try to find active session
  select id into session_uuid
  from advisor_chat_sessions
  where user_id = user_uuid and is_active = true
  order by last_message_at desc
  limit 1;

  -- If no active session, create one
  if session_uuid is null then
    insert into advisor_chat_sessions (user_id) values (user_uuid)
    returning id into session_uuid;
  end if;

  return session_uuid;
end;
$$;

-- Trigger to update session stats on new message
create or replace function update_session_on_message()
returns trigger
language plpgsql
security definer
as $$
begin
  -- Update session last_message_at and message_count
  update advisor_chat_sessions
  set last_message_at = now(),
      message_count = message_count + 1,
      total_duration = case
        when message_count = 0 then '0 seconds'
        else total_duration + (now() - last_message_at)
      end
  where id = NEW.session_id;

  -- Calculate intimacy level based on message count and keywords
  -- Simple logic: level increases with more messages
  update advisor_chat_sessions
  set intimacy_level = least(10, greatest(1, message_count / 5 + 1))
  where id = NEW.session_id;

  return NEW;
end;
$$;

create trigger trigger_update_session_on_message
  after insert on advisor_chat_messages
  for each row execute function update_session_on_message();
