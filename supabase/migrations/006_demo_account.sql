-- MediaNeed: protection of the shared demo account behind the "Try demo" button (AUTH-14, AUTH-15).
-- Run once in Supabase after 005_created_files.sql: SQL Editor -> New query -> paste this file -> Run.
-- It does not change any saved data or other accounts. If it stops with an error, nothing is changed.
begin;

-- 1. Nobody can change the email or password of the demo account ---------------
-- Everyone who clicks "Try demo" is logged in to it, so without this one visitor could lock out the rest.
-- It works for the dashboard too: to change the password, delete the user and create it again.
create function public.protect_demo_account() returns trigger
  language plpgsql set search_path = ''
as $$
begin
  if new.email is distinct from old.email
    or new.encrypted_password is distinct from old.encrypted_password
    or coalesce(new.email_change, '') <> coalesce(old.email_change, '')
    or coalesce(new.phone, '') <> coalesce(old.phone, '')
    or coalesce(new.phone_change, '') <> coalesce(old.phone_change, '')
  then
    raise exception 'The demo account cannot be changed';
  end if;
  -- Extra data that a visitor could add would be sent with every login of every visitor.
  new.raw_user_meta_data := old.raw_user_meta_data;
  return new;
end;
$$;

create trigger protect_demo_account
  before update on auth.users
  for each row when (old.email = 'demo@example.com')
  execute function public.protect_demo_account();

-- 2. The demo account holds at most 10 files -----------------------------------
-- Otherwise visitors could fill the free 1 GB, and nobody could upload any more.
create policy "Demo account holds at most 10 files"
  on storage.objects as restrictive for insert to authenticated
  with check (
    bucket_id <> 'files'
    or (select auth.jwt() ->> 'email') is distinct from 'demo@example.com'
    or (select count(*) from public.files where owner_id = (select auth.uid())) < 10
  );

commit;
