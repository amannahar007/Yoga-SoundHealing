-- Migration 0009: Admin CRM update policy on orders & Realtime enablement on enquiries

drop policy if exists "Allowlisted admins can update orders" on public.orders;
create policy "Allowlisted admins can update orders"
  on public.orders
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

do $$
begin
  if exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) then
    begin
      alter publication supabase_realtime add table public.enquiries;
    exception
      when duplicate_object then null;
      when undefined_table then null;
    end;
  end if;
end $$;
