-- Migration 0008: Verified customer and student reviews with moderation

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  author_name text not null check (char_length(author_name) between 2 and 100),
  target_type text not null check (target_type in ('product', 'course', 'service')),
  target_id text not null,
  rating smallint not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 10 and 1200),
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'rejected')
  ),
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists reviews_user_target_uidx
  on public.reviews (user_id, target_type, target_id);

create index if not exists reviews_target_status_idx
  on public.reviews (target_type, target_id, status);

create index if not exists reviews_user_id_idx
  on public.reviews (user_id);

create index if not exists reviews_created_at_desc_idx
  on public.reviews (created_at desc);

alter table public.reviews enable row level security;

drop policy if exists "Public can read approved reviews" on public.reviews;
create policy "Public can read approved reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (status = 'approved');

drop policy if exists "Users can read own reviews" on public.reviews;
create policy "Users can read own reviews"
  on public.reviews
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own pending reviews" on public.reviews;
create policy "Users can insert own pending reviews"
  on public.reviews
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'pending'
  );

drop policy if exists "Allowlisted admins can read all reviews" on public.reviews;
create policy "Allowlisted admins can read all reviews"
  on public.reviews
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_allowlist a
      where lower(a.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    )
  );

drop policy if exists "Allowlisted admins can moderate reviews" on public.reviews;
create policy "Allowlisted admins can moderate reviews"
  on public.reviews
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
