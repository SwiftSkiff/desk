-- 只新增 platform_ 表。不要改 office_store、office_members、can_register。
-- 在 Supabase SQL Editor 人工执行。可重复执行。

create table if not exists public.platform_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null default '',
  bio text not null default '',
  avatar_url text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.platform_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  log_date date,
  project text not null default '',
  problem text not null default '',
  approach text not null default '',
  ai_note text not null default '',
  result text not null default '',
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.platform_experiments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  note text not null default '',
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.platform_profiles enable row level security;
alter table public.platform_logs enable row level security;
alter table public.platform_experiments enable row level security;

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'platform_role', '') = 'admin';
$$;

revoke all on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to anon, authenticated;

grant select, insert, update, delete on public.platform_profiles to authenticated;
grant select on public.platform_logs to anon, authenticated;
grant insert, update, delete on public.platform_logs to authenticated;
grant select on public.platform_experiments to anon, authenticated;
grant insert, update, delete on public.platform_experiments to authenticated;

drop policy if exists platform_profiles_admin on public.platform_profiles;
create policy platform_profiles_admin on public.platform_profiles
  for all to authenticated
  using (public.is_platform_admin() and id = auth.uid())
  with check (public.is_platform_admin() and id = auth.uid());

drop policy if exists platform_logs_public_read on public.platform_logs;
create policy platform_logs_public_read on public.platform_logs
  for select to anon, authenticated
  using (published = true);

drop policy if exists platform_logs_admin on public.platform_logs;
create policy platform_logs_admin on public.platform_logs
  for all to authenticated
  using (public.is_platform_admin() and owner_id = auth.uid())
  with check (public.is_platform_admin() and owner_id = auth.uid());

drop policy if exists platform_experiments_public_read on public.platform_experiments;
create policy platform_experiments_public_read on public.platform_experiments
  for select to anon, authenticated
  using (published = true);

drop policy if exists platform_experiments_admin on public.platform_experiments;
create policy platform_experiments_admin on public.platform_experiments
  for all to authenticated
  using (public.is_platform_admin() and owner_id = auth.uid())
  with check (public.is_platform_admin() and owner_id = auth.uid());
