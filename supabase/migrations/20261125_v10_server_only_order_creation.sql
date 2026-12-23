-- TAJ COMMUNICATION V10 security hardening
-- Apply to a staging Supabase project first, after reviewing existing policies.
-- The create-order Edge Function uses SUPABASE_SERVICE_ROLE_KEY server-side only.
-- Never put that key in browser JavaScript, HTML, GitHub, or this chat.

-- Customers may read only their own orders, but may not insert directly.
-- All order creation must pass through the validated Edge Function.
drop policy if exists "customers create own orders" on public.shop_orders;
drop policy if exists "customer creates own orders" on public.shop_orders;
revoke insert on table public.shop_orders from anon, authenticated;

-- Rate-limit records are readable/writable only by the service role (RLS has no client policies).
create table if not exists public.order_request_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists order_request_attempts_user_created_idx
  on public.order_request_attempts(user_id, created_at desc);
alter table public.order_request_attempts enable row level security;
revoke all on table public.order_request_attempts from anon, authenticated;
grant all on table public.order_request_attempts to service_role;

-- Ensure client roles cannot use the server-only visitor IP log table.
revoke insert, update, delete on table public.visitor_events from anon, authenticated;

comment on table public.order_request_attempts is
  'Server-only order request rate-limit records; short-lived operational security data.';
