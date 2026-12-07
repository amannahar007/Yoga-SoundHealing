-- Migration 0002: Privacy-safe hashed rate limit counters for serverless API routes
create table if not exists public.rate_limits (
  key text primary key,
  hits int not null default 0,
  reset_at timestamptz not null
);

alter table public.rate_limits enable row level security;

create or replace function public.consume_rate_limit(
  p_key text,
  p_limit int,
  p_window_seconds int
)
returns table (
  allowed boolean,
  remaining int,
  reset_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := now();
  v_hits int;
  v_reset timestamptz;
begin
  insert into public.rate_limits (key, hits, reset_at)
  values (p_key, 1, v_now + make_interval(secs => p_window_seconds))
  on conflict (key) do update
    set
      hits = case
        when public.rate_limits.reset_at <= v_now then 1
        else public.rate_limits.hits + 1
      end,
      reset_at = case
        when public.rate_limits.reset_at <= v_now then v_now + make_interval(secs => p_window_seconds)
        else public.rate_limits.reset_at
      end
  returning public.rate_limits.hits, public.rate_limits.reset_at
  into v_hits, v_reset;

  return query
  select
    (v_hits <= p_limit) as allowed,
    greatest(0, p_limit - v_hits) as remaining,
    v_reset as reset_at;
end;
$$;

revoke all on function public.consume_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, int, int) to service_role;
