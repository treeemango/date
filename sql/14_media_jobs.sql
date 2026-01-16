-- Table for background transcode/upload jobs
create table if not exists media_transcode_jobs (
  id uuid primary key default gen_random_uuid(),
  media_id uuid references media(id) on delete set null,
  src_bucket text not null,
  src_path text not null,
  dest_bucket text not null,
  dest_path text not null,
  target_bitrate_kbps int not null default 1500,
  status text not null default 'pending' check (status in ('pending','processing','failed','completed')),
  attempts int not null default 0,
  last_error text,
  created_at timestamptz default now(),
  started_at timestamptz,
  finished_at timestamptz
);

create index if not exists idx_media_transcode_jobs_status on media_transcode_jobs (status, created_at);

-- Helper function to enqueue a job
create or replace function enqueue_media_transcode(
  p_media_id uuid,
  p_src_bucket text,
  p_src_path text,
  p_dest_bucket text,
  p_dest_path text,
  p_target_bitrate_kbps int default 1500
)
returns uuid
language plpgsql
security definer
as $$
declare
  jid uuid;
begin
  insert into media_transcode_jobs (media_id, src_bucket, src_path, dest_bucket, dest_path, target_bitrate_kbps)
  values (p_media_id, p_src_bucket, p_src_path, p_dest_bucket, p_dest_path, p_target_bitrate_kbps)
  returning id into jid;

  return jid;
end;
$$;
