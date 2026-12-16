-- Migration 0007: Orders, order items, payments & private digital delivery metadata
-- NOTE: Create private Storage bucket `digital-products` in Supabase Dashboard -> Storage
-- with Public = false so signed download URLs are only issued server-side after paid order verification.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  status text not null default 'pending' check (
    status in ('pending', 'paid', 'failed', 'refunded', 'cancelled')
  ),
  currency text not null default 'INR' check (currency = 'INR'),
  subtotal_inr integer not null check (subtotal_inr >= 0),
  shipping_inr integer not null default 0 check (shipping_inr >= 0),
  total_inr integer not null check (total_inr >= 0),
  contains_physical boolean not null default false,
  shipping_name text not null default '',
  shipping_phone text not null default '',
  shipping_address text not null default '',
  shipping_city text not null default '',
  shipping_state text not null default '',
  shipping_pincode text not null default '',
  razorpay_order_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_created_at_desc_idx on public.orders (created_at desc);

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row
  execute function public.touch_profile_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete restrict,
  target_type text not null check (target_type in ('course', 'product')),
  target_id text not null,
  title text not null,
  item_kind text not null check (item_kind in ('course', 'digital', 'physical')),
  quantity integer not null check (quantity between 1 and 20),
  unit_price_inr integer not null check (unit_price_inr > 0),
  line_total_inr integer not null check (line_total_inr > 0),
  digital_storage_path text,
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_items_user_id_idx on public.order_items (user_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete restrict,
  provider text not null default 'razorpay',
  razorpay_order_id text not null,
  razorpay_payment_id text not null,
  status text not null check (status in ('captured', 'authorized', 'failed', 'refunded')),
  amount_paise integer not null check (amount_paise >= 0),
  method text not null default '',
  raw_payload jsonb not null default '{}'::jsonb,
  verified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create unique index if not exists payments_razorpay_payment_id_uidx
  on public.payments (razorpay_payment_id);
create index if not exists payments_order_id_idx on public.payments (order_id);
create index if not exists payments_user_id_idx on public.payments (user_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

drop policy if exists "Users can read own orders" on public.orders;
create policy "Users can read own orders"
  on public.orders
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Allowlisted admins can read all orders" on public.orders;
create policy "Allowlisted admins can read all orders"
  on public.orders
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_allowlist a
      where lower(a.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    )
  );

drop policy if exists "Users can read own order items" on public.order_items;
create policy "Users can read own order items"
  on public.order_items
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Allowlisted admins can read all order items" on public.order_items;
create policy "Allowlisted admins can read all order items"
  on public.order_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_allowlist a
      where lower(a.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    )
  );

drop policy if exists "Users can read own payments" on public.payments;
create policy "Users can read own payments"
  on public.payments
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Allowlisted admins can read all payments" on public.payments;
create policy "Allowlisted admins can read all payments"
  on public.payments
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.admin_allowlist a
      where lower(a.email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    )
  );
