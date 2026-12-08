-- Admin CRM workflow: status progression and studio notes on public.members
alter table public.members
  add column if not exists status text not null default 'New'
    check (status in ('New', 'Contacted', 'Enrolled', 'Not interested')),
  add column if not exists notes text not null default ''
    check (char_length(notes) <= 2000);

drop policy if exists "Allowlisted admins can update members" on public.members;
create policy "Allowlisted admins can update members"
  on public.members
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
