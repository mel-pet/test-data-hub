-- MediaNeed: the database checks new files and History entries itself (UPL-11, AUTH-15).
-- Run once in Supabase after 006_demo_account.sql: SQL Editor -> New query -> paste this file -> Run.
-- Files and History that are already saved stay as they are: only new ones are checked.
-- If it stops with an error, nothing is changed.
begin;

-- 1. The name of a file ends the way its type does ------------------------------
-- The same endings as in src/lib/files/detect.ts. "not valid" means: do not check the rows already saved.
alter table public.files add constraint files_name_ending_check check (
  lower(name) ~ case format
    when 'jpg' then '\.(jpg|jpeg|jpe|jfif)$'
    when 'mp4' then '\.(mp4|m4v)$'
    when 'mov' then '\.(mov|qt)$'
    when 'wav' then '\.(wav|wave)$'
    when 'ogg' then '\.(ogg|oga|opus)$'
    else '\.' || format || '$'
  end
) not valid;

-- 2. A file is listed only when its content is stored ------------------------------
alter policy "Users can add their own files" on public.files
  with check (
    owner_id = auth.uid()
    and split_part(storage_path, '/', 1) = auth.uid()::text
    and exists (
      select 1 from storage.objects o where o.bucket_id = 'files' and o.name = files.storage_path
    )
    and (
      preview_path is null
      or (
        split_part(preview_path, '/', 1) = auth.uid()::text
        and exists (
          select 1 from storage.objects o where o.bucket_id = 'files' and o.name = files.preview_path
        )
      )
    )
  );

-- 3. Names in History are as long as file names can be ------------------------------
alter table public.history add constraint history_file_name_length_check
  check (char_length(file_name) between 1 and 255) not valid;

-- 4. The limit of the demo account counts what is in the storage ----------------------
-- 10 files and their 10 small pictures. Nothing more is accepted once 520 MB is used, about half of the free 1 GB.
drop policy if exists "Demo account holds at most 10 files" on storage.objects;
create policy "Demo account holds at most 10 files"
  on storage.objects as restrictive for insert to authenticated
  with check (
    bucket_id <> 'files'
    or (select auth.jwt() ->> 'email') is distinct from 'demo@example.com'
    or (
      select count(*) < 20 and coalesce(sum((o.metadata ->> 'size')::bigint), 0) < 520 * 1024 * 1024
      from storage.objects o
      where o.bucket_id = 'files' and (storage.foldername(o.name))[1] = (select auth.uid())::text
    )
  );

commit;
