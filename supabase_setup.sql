-- ZenTask — Supabase database setup
-- Run this in your Supabase project: SQL Editor -> New query -> paste -> Run.
-- It creates the tasks table and Row Level Security (RLS) so each user can
-- only read and write their own rows (this is the "authorization" half of
-- extended criterion B).

-- 1. Table -----------------------------------------------------------------
create table if not exists public.tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  description text,
  priority    text not null default 'medium'
              check (priority in ('low', 'medium', 'high')),
  due_date    timestamptz,
  completed   boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Helpful index for the "my tasks, newest first" query.
create index if not exists tasks_user_created_idx
  on public.tasks (user_id, created_at desc);

-- 2. Row Level Security ----------------------------------------------------
alter table public.tasks enable row level security;

-- Each policy restricts rows to the currently authenticated user.
create policy "Users can read their own tasks"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "Users can insert their own tasks"
  on public.tasks for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own tasks"
  on public.tasks for update
  using (auth.uid() = user_id);

create policy "Users can delete their own tasks"
  on public.tasks for delete
  using (auth.uid() = user_id);
