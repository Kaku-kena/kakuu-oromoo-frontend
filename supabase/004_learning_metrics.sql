-- Kakuu Oromoo — learning metrics: sign-ups, lessons finished, 7-day return.
-- Run once in Supabase → SQL Editor (new query), BEFORE deploying the matching
-- site code (kakuu-track.js and the "Lakkoofsa Torbanii" card on the admin page).
--
-- Records two things from logged-in pages:
--   user_activity      one row per user per day they open the site (EAT day)
--   lesson_completions one row each time a user finishes a lesson's quiz
-- Sign-ups come from auth.users, so they go back to the start.

-- 1. Daily visits -----------------------------------------------------------
create table if not exists public.user_activity (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day     date not null default (now() at time zone 'Africa/Addis_Ababa')::date,
  primary key (user_id, day)
);
alter table public.user_activity enable row level security;

drop policy if exists "Users log own visits" on public.user_activity;
create policy "Users log own visits" on public.user_activity
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and day = (now() at time zone 'Africa/Addis_Ababa')::date
  );

-- Needed so a second visit the same day ("on conflict do nothing") is allowed.
drop policy if exists "Users read own visits" on public.user_activity;
create policy "Users read own visits" on public.user_activity
  for select to authenticated
  using (user_id = auth.uid());

-- 2. Finished lessons -------------------------------------------------------
create table if not exists public.lesson_completions (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_key   text not null check (char_length(lesson_key) between 1 and 80),
  score        smallint check (score >= 0),
  total        smallint check (total > 0),
  completed_at timestamptz not null default now()
);
create index if not exists lesson_completions_user_idx on public.lesson_completions (user_id, completed_at);
alter table public.lesson_completions enable row level security;

drop policy if exists "Users log own completions" on public.lesson_completions;
create policy "Users log own completions" on public.lesson_completions
  for insert to authenticated
  with check (user_id = auth.uid() and (score is null or total is null or score <= total));

drop policy if exists "Users read own completions" on public.lesson_completions;
create policy "Users read own completions" on public.lesson_completions
  for select to authenticated
  using (user_id = auth.uid());

-- 3. Weekly report, admins only ---------------------------------------------
-- Weeks start on Monday, Ethiopia time. Per week:
--   signups             new accounts that week
--   active_learners     users who opened the site that week
--   lessons_finished    different lessons finished (retakes not counted twice)
--   lessons_per_learner lessons_finished / users who finished at least one
--   cohort_returned_7d  of that week's sign-ups, how many came back 7+ days
--                       after signing up. NULL until the week's last sign-up is
--                       7 days old, and for sign-up weeks whose 7-day mark came
--                       before visit tracking started (no data to tell).
create or replace function public.kakuu_weekly_metrics(weeks int default 8)
returns table (
  week_start          date,
  signups             int,
  active_learners     int,
  lessons_finished    int,
  lessons_per_learner numeric,
  cohort_returned_7d  int,
  return_rate_7d_pct  numeric
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  today date := (now() at time zone 'Africa/Addis_Ababa')::date;
  tracking_start date;
begin
  if not public.is_kakuu_admin() then
    raise exception 'admins only' using errcode = '42501';
  end if;
  select min(a.day) into tracking_start from public.user_activity a;

  return query
  with w as (
    select generate_series(
      date_trunc('week', today - (greatest(least(weeks, 52), 1) - 1) * 7)::date,
      date_trunc('week', today)::date,
      interval '7 days'
    )::date as ws
  ),
  u as (
    select id, (created_at at time zone 'Africa/Addis_Ababa')::date as signup_day
    from auth.users
  ),
  c as (
    select user_id, lesson_key, (completed_at at time zone 'Africa/Addis_Ababa')::date as d
    from public.lesson_completions
  )
  select
    w.ws,
    (select count(*) from u where u.signup_day >= w.ws and u.signup_day < w.ws + 7)::int,
    (select count(distinct a.user_id) from public.user_activity a
       where a.day >= w.ws and a.day < w.ws + 7)::int,
    (select count(*) from (select distinct c.user_id, c.lesson_key from c
       where c.d >= w.ws and c.d < w.ws + 7) x)::int,
    (select round(count(*)::numeric / nullif(count(distinct x.user_id), 0), 1)
       from (select distinct c.user_id, c.lesson_key from c
             where c.d >= w.ws and c.d < w.ws + 7) x),
    case when w.ws + 13 <= today and tracking_start is not null and w.ws + 7 >= tracking_start then
      (select count(*) from u
        where u.signup_day >= w.ws and u.signup_day < w.ws + 7
          and exists (select 1 from public.user_activity a
                      where a.user_id = u.id and a.day >= u.signup_day + 7))::int
    end,
    case when w.ws + 13 <= today and tracking_start is not null and w.ws + 7 >= tracking_start then
      (select round(100.0 * count(*) filter (where exists (
                 select 1 from public.user_activity a
                 where a.user_id = u.id and a.day >= u.signup_day + 7))
               / nullif(count(*), 0), 0)
         from u where u.signup_day >= w.ws and u.signup_day < w.ws + 7)
    end
  from w
  order by w.ws desc;
end;
$$;
revoke all on function public.kakuu_weekly_metrics(int) from public;
grant execute on function public.kakuu_weekly_metrics(int) to authenticated;

notify pgrst, 'reload schema';

-- Check: run as SQL Editor, this should list both tables with RLS on.
select relname, relrowsecurity from pg_class
where relname in ('user_activity', 'lesson_completions');
