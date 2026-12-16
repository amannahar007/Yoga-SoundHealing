-- Migration 0003: Lead details, child enrollment, health waiver, and shared family phone support
alter table public.members
  add column if not exists interested_class text,
  add column if not exists preferred_mode text check (preferred_mode in ('Online', 'Offline', 'Either')),
  add column if not exists registering_for text not null default 'Myself' check (registering_for in ('Myself', 'My child')),
  add column if not exists child_name text check (child_name is null or char_length(child_name) between 2 and 100),
  add column if not exists child_age int check (child_age is null or (child_age between 3 and 17)),
  add column if not exists waiver_accepted_at timestamptz,
  add column if not exists parent_consent_at timestamptz;

-- Families may share phone numbers and parent emails across parent + child enrollments
drop index if exists public.members_phone_uidx;
drop index if exists public.members_email_lower_uidx;

create index if not exists members_email_lower_idx
  on public.members (lower(email));

create unique index if not exists members_email_name_child_uidx
  on public.members (lower(email), lower(full_name), coalesce(lower(child_name), ''));
