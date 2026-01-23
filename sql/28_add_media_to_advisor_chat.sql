-- Add media columns to advisor_chat_messages for the Tease System
alter table advisor_chat_messages add column if not exists media_url text;
alter table advisor_chat_messages add column if not exists is_locked boolean default false;
