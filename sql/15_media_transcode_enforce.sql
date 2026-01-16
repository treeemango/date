-- Add columns to track compression and enqueue transcode jobs automatically

alter table media add column if not exists compressed boolean default false;
alter table media add column if not exists compressed_path text;
alter table media add column if not exists compressed_url text;
alter table media add column if not exists compressed_size_bytes bigint;
alter table media add column if not exists target_bitrate_kbps int default 1500;

-- Function: enqueue transcode job for newly inserted media when appropriate
drop function if exists media_enqueue_transcode_trigger() cascade;
create function media_enqueue_transcode_trigger()
returns trigger
language plpgsql
security definer
as $$
begin
  -- only enqueue for videos (and optionally large images)
  if (NEW.mime_type is not null and (NEW.mime_type like 'video/%' or (NEW.mime_type like 'image/%' and coalesce(NEW.size_bytes,0) > 2000000))) then
    -- avoid enqueuing if already marked compressed
    if (coalesce(NEW.compressed, false) = false) then
      perform enqueue_media_transcode(
        NEW.id,
        NEW.bucket,
        NEW.path,
        coalesce(NEW.bucket, coalesce(current_setting('app.user_media_bucket', true), 'user-media')),
        ('compressed/' || NEW.path),
        NEW.target_bitrate_kbps
      );
    end if;
  end if;
  return NEW;
end;
$$;

drop trigger if exists trg_media_enqueue_transcode on media;
create trigger trg_media_enqueue_transcode
  after insert on media
  for each row
  execute function media_enqueue_transcode_trigger();

-- Index to find unprocessed media quickly
create index if not exists idx_media_compressed_status on media (compressed, status, created_at);
