-- Add mood column to profiles table with full range of options
alter table profiles add column if not exists mood text check (mood in ('spicy', 'flirty', 'naughty', 'wild', 'mild', 'sleepy'));
