-- Kakuu Oromoo — live classes (Zoom / Google Meet) shown at kakuuoromoo.com/live.
-- Run once in Supabase → SQL Editor (new query), after 002_admin_only_writes.sql.
--
-- Anyone can read the schedule and join links (they are public on /live).
-- Only admins (public.admins) can add, change or delete classes.

create table if not exists public.live_classes (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (char_length(title) between 1 and 200),
  title_en         text check (char_length(title_en) <= 200),
  subject          text check (subject in ('afaan', 'herrega', 'seenaa', 'dandeettii', 'biroo')),
  teacher          text check (char_length(teacher) <= 120),
  description      text check (char_length(description) <= 2000),
  starts_at        timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes between 5 and 600),
  meeting_url      text not null check (meeting_url ~ '^https://[^\s<>"]+$'),
  created_at       timestamptz not null default now()
);
create index if not exists live_classes_starts_at_idx on public.live_classes (starts_at);
alter table public.live_classes enable row level security;

drop policy if exists "Anyone can view live classes" on public.live_classes;
create policy "Anyone can view live classes" on public.live_classes
  for select to anon, authenticated
  using (true);

drop policy if exists "Admins add live classes" on public.live_classes;
create policy "Admins add live classes" on public.live_classes
  for insert to authenticated
  with check (public.is_kakuu_admin());

drop policy if exists "Admins update live classes" on public.live_classes;
create policy "Admins update live classes" on public.live_classes
  for update to authenticated
  using (public.is_kakuu_admin()) with check (public.is_kakuu_admin());

drop policy if exists "Admins delete live classes" on public.live_classes;
create policy "Admins delete live classes" on public.live_classes
  for delete to authenticated
  using (public.is_kakuu_admin());

notify pgrst, 'reload schema';

-- Check: should list the 4 rules above.
select policyname, cmd, roles from pg_policies
where schemaname = 'public' and tablename = 'live_classes'
order by cmd;
