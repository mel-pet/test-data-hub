-- MediaNeed: files made on the Create page are shown in History (CRT-7).
-- Run once in Supabase after 003_clear_history.sql: SQL Editor -> New query -> paste this file -> Run.
-- It does not change or delete any saved data. If it stops with an error, nothing is changed.
begin;

alter table public.history drop constraint history_action_check;
alter table public.history
  add constraint history_action_check check (action in ('upload', 'download', 'create'));

commit;
