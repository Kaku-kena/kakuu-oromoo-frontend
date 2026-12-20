-- Kakuu Oromoo — scheduled daily lessons
-- Run once in Supabase → SQL Editor, BEFORE deploying the matching site code.
--
-- publish_date is the day (Ethiopia time, EAT) a lesson goes live.
-- A lesson is shown to students when status = 'approved' AND
-- (publish_date IS NULL OR publish_date <= today in EAT).
-- Existing lessons keep publish_date = NULL, so they stay live.

alter table public.lessons
  add column if not exists publish_date date;

create index if not exists lessons_publish_date_idx
  on public.lessons (publish_date);
