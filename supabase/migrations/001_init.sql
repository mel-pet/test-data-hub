-- Test Data Hub: initial database and storage setup.
-- Run once in Supabase: SQL Editor -> New query -> paste this file -> Run.

-- 1. Files that users upload ------------------------------------------------
create table public.files (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 255),
  kind         text not null check (kind in ('image', 'video', 'audio')),
  format       text not null check (
                 (kind = 'image' and format in ('jpg', 'png', 'gif')) or
                 (kind = 'video' and format in ('mp4', 'webm', 'mov')) or
                 (kind = 'audio' and format in ('mp3', 'wav', 'ogg'))
               ),
  size_bytes   bigint not null check (size_bytes > 0 and size_bytes <= 52428800),
  storage_path text not null unique,
  created_at   timestamptz not null default now()
);

create index files_search_idx on public.files (kind, format, size_bytes);
create index files_owner_idx on public.files (owner_id);

-- 2. Download history --------------------------------------------------------
create table public.downloads (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  file_id    uuid references public.files (id) on delete set null,
  file_name  text not null,
  created_at timestamptz not null default now()
);

create index downloads_user_idx on public.downloads (user_id, created_at desc);

-- 3. Row Level Security: who can do what -------------------------------------
alter table public.files enable row level security;
alter table public.downloads enable row level security;

-- Any logged-in user can see all files (to search and download them).
create policy "Logged-in users can view files"
  on public.files for select to authenticated using (true);

-- Users can add files only as themselves.
create policy "Users can add their own files"
  on public.files for insert to authenticated with check (owner_id = auth.uid());

-- Only the uploader can delete a file (ACC-2).
create policy "Users can delete their own files"
  on public.files for delete to authenticated using (owner_id = auth.uid());

-- Users see and add only their own download history (ACC-3).
create policy "Users can view their own downloads"
  on public.downloads for select to authenticated using (user_id = auth.uid());

create policy "Users can add their own downloads"
  on public.downloads for insert to authenticated with check (user_id = auth.uid());

-- 4. Storage bucket for the files themselves ---------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'files', 'files', false, 52428800,
  array[
    'image/jpeg', 'image/png', 'image/gif',
    'video/mp4', 'video/webm', 'video/quicktime',
    'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/wave', 'audio/ogg'
  ]
);

-- Files are stored as <user id>/<file name>, so the first folder is the owner.
create policy "Logged-in users can download files"
  on storage.objects for select to authenticated
  using (bucket_id = 'files');

create policy "Users can upload into their own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete from their own folder"
  on storage.objects for delete to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = auth.uid()::text);
