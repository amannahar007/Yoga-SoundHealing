-- Migration 0001: Members table, exact indexes, admin allowlist, and strict RLS
create extension if not exists pgcrypto;

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  email text not null,
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  consent_at timestamptz not null,
  consent_policy_version text not null,
  email_verified_at timestamptz,
  created_at timestamptz not null default now(),
  sheet_synced_at timestamptz,
  sheet_sync_attempts int not null default 0
);

create unique index if not exists members_email_lower_uidx
  on public.members (lower(email));

create unique index if not exists members_phone_uidx
  on public.members (phone);

create index if not exists members_created_at_desc_idx
  on public.members (created_at desc);

create index if not exists members_unsynced_created_at_idx
  on public.members (created_at)
  where sheet_synced_at is null;

create table if not exists public.admin_allowlist (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.members enable row level security;
alter table public.admin_allowlist enable row level security;

-- No public policies on members or admin_allowlist.
-- Only authenticated users whose verified JWT email is in admin_allowlist can read members.
drop policy if exists "Allowlisted admins can read members" on public.members;
create policy "Allowlisted admins can read members"
  on public.members
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_allowlist a
      where lower(a.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    )
  );

-- Enable Realtime broadcasts for members (restricted by the RLS select policy above)
do $$
begin
  alter publication supabase_realtime add table public.members;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;
