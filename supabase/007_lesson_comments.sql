-- Kakuu Oromoo — comments on lessons, shown only after an admin approves them.
-- Run once in Supabase → SQL Editor (new query), BEFORE deploying the matching
-- site code (kakuu-comments.js and the "Comments" tab on the admin page).
-- Needs public.is_kakuu_admin() from 002_admin_only_writes.sql.
--
-- lesson_key uses the same keys as kakuu-track.js:
--   afaan:1  herrega:2  seenaa:1  dandeettii:1  db:<lesson uuid>

create table if not exists public.lesson_comments (
  id          bigint generated always as identity primary key,
  lesson_key  text not null check (char_length(lesson_key) between 1 and 80),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name text not null default 'Barataa' check (char_length(author_name) between 1 and 60),
  body        text not null check (char_length(btrim(body)) between 1 and 1000),
  status      text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at  timestamptz not null default now()
);
create index if not exists lesson_comments_key_idx
  on public.lesson_comments (lesson_key, status, created_at);
alter table public.lesson_comments enable row level security;

-- The database, not the browser, decides who wrote a comment, the name shown,
-- and that every new comment starts as "pending".
create or replace function public.lesson_comments_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.user_id := auth.uid();
  new.status := 'pending';
  new.created_at := now();
  new.body := btrim(new.body);
  select coalesce(nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''), 'Barataa')
    into new.author_name
    from auth.users u
   where u.id = auth.uid();
  new.author_name := left(coalesce(new.author_name, 'Barataa'), 60);
  return new;
end;
$$;

drop trigger if exists lesson_comments_before_insert on public.lesson_comments;
create trigger lesson_comments_before_insert
  before insert on public.lesson_comments
  for each row execute function public.lesson_comments_before_insert();

-- Policies ------------------------------------------------------------------
drop policy if exists "Anyone reads approved comments" on public.lesson_comments;
drop policy if exists "Users read own comments"        on public.lesson_comments;
drop policy if exists "Admins read all comments"       on public.lesson_comments;
drop policy if exists "Users add comments"             on public.lesson_comments;
drop policy if exists "Admins moderate comments"       on public.lesson_comments;
drop policy if exists "Users or admins delete comments" on public.lesson_comments;

create policy "Anyone reads approved comments" on public.lesson_comments
  for select to anon, authenticated
  using (status = 'approved');

create policy "Users read own comments" on public.lesson_comments
  for select to authenticated
  using (user_id = auth.uid());

create policy "Admins read all comments" on public.lesson_comments
  for select to authenticated
  using (public.is_kakuu_admin());

create policy "Users add comments" on public.lesson_comments
  for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');

create policy "Admins moderate comments" on public.lesson_comments
  for update to authenticated
  using (public.is_kakuu_admin()) with check (public.is_kakuu_admin());

create policy "Users or admins delete comments" on public.lesson_comments
  for delete to authenticated
  using (user_id = auth.uid() or public.is_kakuu_admin());

notify pgrst, 'reload schema';

-- Check: should list the 6 policies above.
select policyname, cmd, roles
from pg_policies
where schemaname = 'public' and tablename = 'lesson_comments'
order by cmd, policyname;
