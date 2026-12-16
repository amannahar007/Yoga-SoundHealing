-- Migration 0005: Permanent user identity (public.profiles), auto-sync trigger, and members.user_id link

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete restrict,
  full_name text not null default '',
  email text,
  phone text check (phone is null or phone ~ '^\+[1-9][0-9]{7,14}$'),
  consent_at timestamptz,
  consent_policy_version text,
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_email_lower_uidx
  on public.profiles (lower(email))
  where email is not null;

create unique index if not exists profiles_phone_uidx
  on public.profiles (phone)
  where phone is not null;

create or replace function public.touch_profile_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.touch_profile_updated_at();

alter table public.members
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists members_user_id_idx
  on public.members (user_id);

-- Security definer sync triggered on auth.users creation and contact updates
create or replace function public.sync_profile_from_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_phone text;
  v_name text;
begin
  v_email := nullif(lower(trim(coalesce(new.email, ''))), '');
  v_phone := nullif(trim(coalesce(new.phone, '')), '');
  v_name := trim(coalesce(new.raw_user_meta_data ->> 'full_name', ''));

  insert into public.profiles (id, full_name, email, phone)
  values (new.id, v_name, v_email, v_phone)
  on conflict (id) do update
    set
      email = coalesce(excluded.email, public.profiles.email),
      phone = coalesce(excluded.phone, public.profiles.phone),
      full_name = case
        when public.profiles.full_name <> '' then public.profiles.full_name
        else excluded.full_name
      end,
      updated_at = now();

  if v_email is not null then
    update public.members
      set user_id = new.id
      where lower(email) = v_email
        and user_id is null;
  end if;

  return new;
end;
$$;

revoke all on function public.sync_profile_from_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_profile_sync on auth.users;
create trigger on_auth_user_profile_sync
  after insert or update of email, phone, raw_user_meta_data on auth.users
  for each row
  execute function public.sync_profile_from_auth_user();

-- Backfill existing auth.users into public.profiles and link members by lower(email)
insert into public.profiles (id, full_name, email, phone)
select
  u.id,
  trim(coalesce(u.raw_user_meta_data ->> 'full_name', '')),
  nullif(lower(trim(coalesce(u.email, ''))), ''),
  nullif(trim(coalesce(u.phone, '')), '')
from auth.users u
on conflict (id) do nothing;

update public.members m
set user_id = u.id
from auth.users u
where m.user_id is null
  and u.email is not null
  and lower(m.email) = lower(u.email);

alter table public.profiles enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Allowlisted admins can read all profiles" on public.profiles;
create policy "Allowlisted admins can read all profiles"
  on public.profiles
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_allowlist a
      where lower(a.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    )
  );

drop policy if exists "Users can read own member registrations" on public.members;
create policy "Users can read own member registrations"
  on public.members
  for select
  to authenticated
  using ((select auth.uid()) = user_id);
