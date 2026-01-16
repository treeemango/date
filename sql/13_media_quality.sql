-- Track compression/quality metadata for media
alter table media
  add column if not exists compressed boolean default false,
  add column if not exists original_size_bytes bigint,
  add column if not exists compressed_size_bytes bigint,
  add column if not exists bitrate_kbps int,
  add column if not exists duration_seconds int,
  add column if not exists storage_class text default 'standard';

-- Indexes for quick lookups
create index if not exists idx_media_compressed on media (compressed);
create index if not exists idx_media_bitrate on media (bitrate_kbps);
create index if not exists idx_media_storage_class on media (storage_class);
