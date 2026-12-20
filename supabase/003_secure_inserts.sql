-- Kakuu Oromoo — who may ADD rows.
-- Run once in Supabase → SQL Editor (new query), after 002_admin_only_writes.sql.
--
-- Before this, all insert policies were `to public with check (true)`: anyone,
-- even logged out, could add contributors, lessons (already "approved"), and
-- quiz questions on any lesson.

-- Remove the open insert rules.
drop policy if exists "Users can insert author profile"      on public.authors;
drop policy if exists "Users can insert their author profile" on public.authors;
drop policy if exists "Authors can insert lessons"            on public.lessons;
drop policy if exists "Authors can insert quiz"               on public.quiz_questions;

drop policy if exists "Users apply as contributor"   on public.authors;
drop policy if exists "Approved authors add lessons" on public.lessons;
drop policy if exists "Authors add quiz to own pending lessons" on public.quiz_questions;

-- Contributors: a logged-in user may apply once, for themselves, unapproved.
create policy "Users apply as contributor" on public.authors
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and coalesce(is_approved, false) = false
  );

-- Lessons: only an approved contributor, under their own author profile,
-- and always as "pending" (the admin approves).
create policy "Approved authors add lessons" on public.lessons
  for insert to authenticated
  with check (
    status = 'pending'
    and exists (
      select 1 from public.authors a
      where a.id = author_id
        and a.user_id = auth.uid()
        and a.is_approved = true
    )
  );

-- Quiz questions: only on your own lesson while it is still pending.
create policy "Authors add quiz to own pending lessons" on public.quiz_questions
  for insert to authenticated
  with check (
    exists (
      select 1
      from public.lessons l
      join public.authors a on a.id = l.author_id
      where l.id = lesson_id
        and l.status = 'pending'
        and a.user_id = auth.uid()
    )
  );

notify pgrst, 'reload schema';

-- Check: should list exactly the three new insert rules, all for {authenticated}.
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename in ('lessons','authors','quiz_questions')
  and cmd in ('INSERT','ALL')
order by tablename;
