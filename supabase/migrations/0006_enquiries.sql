-- Migration 0006: Generic enquiries table for bookings, corporate, retreats, courses, products & general contact

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  kind text not null check (
    kind in ('booking', 'corporate', 'retreat', 'course', 'product', 'general')
  ),
  target_type text,
  target_id text,
  target_title text not null default '',
  full_name text not null check (char_length(full_name) between 2 and 100),
  email text not null,
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  mode text check (mode is null or mode in ('Online', 'Offline', 'Home')),
  preferred_date_text text not null default '',
  locality text not null default '',
  team_size text not null default '',
  company_name text not null default '',
  message text not null default '',
  status text not null default 'new' check (
    status in ('new', 'contacted', 'enrolled', 'attended', 'not_interested')
  ),
  notes text not null default '',
  consent_at timestamptz not null default now(),
  consent_policy_version text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists enquiries_user_id_idx
  on public.enquiries (user_id);

create index if not exists enquiries_created_at_desc_idx
  on public.enquiries (created_at desc);

create index if not exists enquiries_kind_status_idx
  on public.enquiries (kind, status);

create index if not exists enquiries_lower_email_idx
  on public.enquiries (lower(email));

-- Backfill existing enquiries when matching auth.users email exists
update public.enquiries e
set user_id = u.id
from auth.users u
where e.user_id is null
  and u.email is not null
  and lower(e.email) = lower(u.email);

alter table public.enquiries enable row level security;

drop policy if exists "Users can read own enquiries" on public.enquiries;
create policy "Users can read own enquiries"
  on public.enquiries
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Allowlisted admins can read all enquiries" on public.enquiries;
create policy "Allowlisted admins can read all enquiries"
  on public.enquiries
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_allowlist a
      where lower(a.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    )
  );

drop policy if exists "Allowlisted admins can update enquiries" on public.enquiries;
create policy "Allowlisted admins can update enquiries"
  on public.enquiries
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.admin_allowlist a
      where lower(a.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    )
  )
  with check (
    exists (
      select 1
      from public.admin_allowlist a
      where lower(a.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    )
  );
