-- VISION INTO REALITY: private AI research history.
-- Run this in the SQL editor of a dedicated Supabase project after reviewing it.
create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('research','ideas','plan','compare','coach')),
  prompt text not null check (char_length(prompt) between 12 and 5000),
  answer text not null,
  citations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.agent_runs enable row level security;
revoke all on public.agent_runs from anon;
grant select, insert on public.agent_runs to authenticated;

create policy "Users can read their own agent runs"
  on public.agent_runs for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own agent runs"
  on public.agent_runs for insert to authenticated
  with check ((select auth.uid()) = user_id);

create index if not exists agent_runs_user_created_idx
  on public.agent_runs (user_id, created_at desc);
