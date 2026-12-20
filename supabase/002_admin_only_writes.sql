-- Kakuu Oromoo — only admins may approve, reject, reschedule or delete.
-- Run once in Supabase → SQL Editor (as its own query).
--
-- Before this, the policies "Admin can update/delete lessons/authors" used
-- USING (true) with no role, so ANY visitor — even logged out — could change
-- or delete every lesson and contributor through the public API key.

-- 1. Admin list (not readable through the API: RLS on, no policies).
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;

-- Add admin accounts by email (replace with the admin's login email):
-- insert into public.admins (user_id)
--   select id from auth.users where email = 'ADMIN_EMAIL_HERE'
--   on conflict do nothing;

-- 2. "Is the logged-in user an admin?" — checked by the database from the
--    login token, so it cannot be faked from the browser.
create or replace function public.is_kakuu_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_kakuu_admin() to anon, authenticated;

-- 3. Replace the open policies with admin-only ones.
drop policy if exists "Admin can update authors" on public.authors;
drop policy if exists "Admin can delete authors" on public.authors;
drop policy if exists "Admin can update lessons" on public.lessons;
drop policy if exists "Admin can delete lessons" on public.lessons;

create policy "Admins update authors" on public.authors
  for update to authenticated
  using (public.is_kakuu_admin()) with check (public.is_kakuu_admin());

create policy "Admins delete authors" on public.authors
  for delete to authenticated
  using (public.is_kakuu_admin());

create policy "Admins update lessons" on public.lessons
  for update to authenticated
  using (public.is_kakuu_admin()) with check (public.is_kakuu_admin());

create policy "Admins delete lessons" on public.lessons
  for delete to authenticated
  using (public.is_kakuu_admin());

-- 4. Show every policy on these tables, to spot any other open rule.
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('lessons', 'authors', 'quiz_questions', 'admins')
order by tablename, cmd;
