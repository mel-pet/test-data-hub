-- MediaNeed: Upload page, uploaded files in Search, "Your files" and History.
-- Run once in Supabase after 001_init.sql: SQL Editor -> New query -> paste this file -> Run.
-- If it stops with an error, nothing is changed.
begin;

-- 1. Open the table to the site ---------------------------------------------
-- New Supabase projects keep every table closed until it is opened like this.
-- The Row Level Security policies still decide which rows each person can see.
grant select on public.files to anon;
grant select, insert, delete on public.files to authenticated;
grant select, insert on public.downloads to authenticated;

-- 2. Guests can search and download uploaded files too (GEN-2) ----------------
create policy "Guests can view files"
  on public.files for select to anon using (true);

-- Everyone may download every file, so the files get simple public addresses.
-- Uploading and deleting still need an account.
update storage.buckets set public = true where id = 'files';

-- 3. A small picture of the image or video for the list ------------------------
alter table public.files add column preview_path text;

-- The files of a row must be in the folder of the person who adds it.
alter policy "Users can add their own files" on public.files
  with check (
    owner_id = auth.uid()
    and split_part(storage_path, '/', 1) = auth.uid()::text
    and (preview_path is null or split_part(preview_path, '/', 1) = auth.uid()::text)
  );

-- 4. History: uploads as well as downloads (ACC-3) ----------------------------
-- The table was made for downloads only and is still empty.
alter table public.downloads rename to history;
alter table public.history
  add column action text not null default 'download' check (action in ('upload', 'download'));
alter policy "Users can view their own downloads" on public.history
  rename to "Users can view their own history";
alter policy "Users can add their own downloads" on public.history
  rename to "Users can add to their own history";

commit;
