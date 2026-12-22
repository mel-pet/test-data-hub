-- MediaNeed: the "Clear history" button (ACC-5).
-- Run once in Supabase after 002_upload_and_history.sql: SQL Editor -> New query -> paste this file -> Run.
-- It deletes nothing by itself. If it stops with an error, nothing is changed.
begin;

grant delete on public.history to authenticated;

-- Users can delete only their own history.
create policy "Users can clear their own history"
  on public.history for delete to authenticated using (user_id = auth.uid());

commit;
