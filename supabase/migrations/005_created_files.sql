-- MediaNeed: created files in "Your files" (CRT-10).
-- Run once in Supabase after 004_create_in_history.sql: SQL Editor -> New query -> paste this file -> Run.
-- It only adds a new table. If it stops with an error, nothing is changed.
begin;

-- Only the choices are kept (type, size, width, height), not the file, so it takes almost no space.
-- The browser makes the same file again when it is downloaded.
create table public.created_files (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  format     text not null check (format in ('jpg', 'png', 'gif', 'mp4', 'webm', 'mov', 'mp3', 'wav', 'ogg')),
  size       numeric not null check (size > 0),
  unit       text not null check (unit in ('KB', 'MB')),
  width      integer check (width between 1 and 4096),
  height     integer check (height between 1 and 4096),
  created_at timestamptz not null default now(),
  -- 50 MB at most
  check (size * (case unit when 'MB' then 1024 else 1 end) <= 51200),
  -- Only images have a chosen width and height, and they always have both.
  check ((format in ('jpg', 'png', 'gif')) = (width is not null) and (width is null) = (height is null))
);

create index created_files_owner_idx on public.created_files (owner_id, created_at desc);

-- Users see, add and delete only their own created files. Guests have no access.
alter table public.created_files enable row level security;
grant select, insert, delete on public.created_files to authenticated;

create policy "Users can view their own created files"
  on public.created_files for select to authenticated using (owner_id = auth.uid());

create policy "Users can add their own created files"
  on public.created_files for insert to authenticated with check (owner_id = auth.uid());

create policy "Users can delete their own created files"
  on public.created_files for delete to authenticated using (owner_id = auth.uid());

commit;
