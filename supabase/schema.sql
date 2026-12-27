-- Big Odyssey: saved progress. Paste all of this into Supabase > SQL Editor and press Run.
-- One row for each stage a player has cleared. XP and locks are worked out from these rows.
create table if not exists public.cleared_stages (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  mission text not null check (mission ~ '^[a-z0-9-]{1,60}$'),
  stage text not null check (stage ~ '^[a-z]{1,20}$'),
  cleared_at timestamptz not null default now(),
  primary key (user_id, mission, stage)
);

-- Players can reach only their own rows. Visitors who aren't signed in can reach nothing.
alter table public.cleared_stages enable row level security;
revoke all on public.cleared_stages from anon, authenticated;
grant select, delete on public.cleared_stages to authenticated;
grant insert (user_id, mission, stage) on public.cleared_stages to authenticated;

drop policy if exists "Players read their own progress" on public.cleared_stages;
create policy "Players read their own progress" on public.cleared_stages
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Players add their own progress" on public.cleared_stages;
create policy "Players add their own progress" on public.cleared_stages
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Players erase their own progress" on public.cleared_stages;
create policy "Players erase their own progress" on public.cleared_stages
  for delete to authenticated using ((select auth.uid()) = user_id);
