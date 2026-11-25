-- TAJ COMMUNICATION production foundation migration
-- Run only in a new/staging Supabase project first. Back up before applying.
-- This migration adds account-owned orders, consent records, restricted security logs,
-- IP blocklist and admin audit history. It does not connect the existing browser UI by itself.

create extension if not exists pgcrypto;

-- Reusable role checks. SECURITY DEFINER avoids recursive RLS checks on admin_users.
create or replace function public.taj_is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.admin_users a
    where a.user_id = auth.uid() and a.role in ('owner','admin','staff')
  );
$$;

create or replace function public.taj_is_owner()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.admin_users a
    where a.user_id = auth.uid() and a.role = 'owner'
  );
$$;

revoke all on function public.taj_is_admin() from public;
revoke all on function public.taj_is_owner() from public;
grant execute on function public.taj_is_admin() to authenticated;
grant execute on function public.taj_is_owner() to authenticated;

-- A customer account is a verified Supabase Auth identity. Phone is verified by Auth,
-- not by trusting a phone number typed into an ordinary form.
create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.customer_profiles add column if not exists phone text;
alter table public.customer_profiles enable row level security;
drop policy if exists "customer reads own profile" on public.customer_profiles;
create policy "customer reads own profile" on public.customer_profiles
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "customer inserts own profile" on public.customer_profiles;
create policy "customer inserts own profile" on public.customer_profiles
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "customer updates own profile" on public.customer_profiles;
create policy "customer updates own profile" on public.customer_profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "admins read customer profiles" on public.customer_profiles;
create policy "admins read customer profiles" on public.customer_profiles
  for select to authenticated using (public.taj_is_admin());

-- Tie each order to the signed-in account. Existing guest/demo orders remain unowned
-- until the owner verifies and imports them; never auto-claim by matching a typed phone.
alter table public.shop_orders
  add column if not exists customer_user_id uuid references auth.users(id) on delete set null,
  add column if not exists customer_email text,
  add column if not exists archived_at timestamptz;
create index if not exists shop_orders_customer_user_created_idx
  on public.shop_orders(customer_user_id, created_at desc);
drop policy if exists "customers read own orders" on public.shop_orders;
create policy "customers read own orders" on public.shop_orders
  for select to authenticated using (customer_user_id = auth.uid());
drop policy if exists "customers create own orders" on public.shop_orders;
create policy "customers create own orders" on public.shop_orders
  for insert to authenticated with check (customer_user_id = auth.uid());

-- Consent history for optional promotional contact. One row per consent event;
-- do not treat a checkout phone number as marketing consent.
create table if not exists public.customer_consents (
  id uuid primary key default gen_random_uuid(),
  customer_user_id uuid references auth.users(id) on delete cascade,
  phone_e164 text,
  purpose text not null check (purpose in ('whatsapp_marketing','sms_marketing','email_marketing')),
  granted boolean not null,
  source text not null default 'website',
  policy_version text not null default '1',
  recorded_at timestamptz not null default now(),
  withdrawn_at timestamptz
);
create index if not exists customer_consents_user_idx on public.customer_consents(customer_user_id, recorded_at desc);
alter table public.customer_consents enable row level security;
drop policy if exists "customers read own consent" on public.customer_consents;
create policy "customers read own consent" on public.customer_consents
  for select to authenticated using (customer_user_id = auth.uid());
drop policy if exists "admins read consent" on public.customer_consents;
create policy "admins read consent" on public.customer_consents
  for select to authenticated using (public.taj_is_admin());
-- Consent writes should be made through a validated server endpoint to preserve history.

-- Privacy-conscious aggregate analytics plus short-lived IP security logs.
-- IP is personal data: disclose it, restrict it to owner/admin roles and purge after 30 days.
alter table public.visitor_events
  add column if not exists ip_address inet,
  add column if not exists user_agent text,
  add column if not exists expires_at timestamptz default (now() + interval '30 days');
create index if not exists visitor_events_created_idx on public.visitor_events(created_at desc);
create index if not exists visitor_events_ip_idx on public.visitor_events(ip_address, created_at desc);
-- Remove the previous anonymous direct-insert policy: only trusted server middleware
-- using a server-only service key should record visitor IP information.
drop policy if exists "anonymous analytics insert" on public.visitor_events;
drop policy if exists "admins read analytics" on public.visitor_events;
create policy "admins read analytics" on public.visitor_events
  for select to authenticated using (public.taj_is_admin());

create table if not exists public.ip_blocklist (
  id uuid primary key default gen_random_uuid(),
  ip_address inet not null unique,
  reason text not null,
  blocked_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  active boolean not null default true
);
alter table public.ip_blocklist enable row level security;
drop policy if exists "owners manage ip blocklist" on public.ip_blocklist;
create policy "owners manage ip blocklist" on public.ip_blocklist
  for all to authenticated using (public.taj_is_owner()) with check (public.taj_is_owner());

create table if not exists public.admin_audit_logs (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id),
  action text not null,
  target_type text,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_logs_created_idx on public.admin_audit_logs(created_at desc);
alter table public.admin_audit_logs enable row level security;
drop policy if exists "admins read audit logs" on public.admin_audit_logs;
create policy "admins read audit logs" on public.admin_audit_logs
  for select to authenticated using (public.taj_is_admin());
-- Inserts should be performed by trusted server functions only.

create table if not exists public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.shop_orders(id) on delete cascade,
  old_status text,
  new_status text not null,
  changed_by uuid references auth.users(id),
  note text,
  created_at timestamptz not null default now()
);
alter table public.order_status_history enable row level security;
drop policy if exists "customers read own order history" on public.order_status_history;
create policy "customers read own order history" on public.order_status_history
  for select to authenticated using (
    exists (select 1 from public.shop_orders o where o.id = order_id and o.customer_user_id = auth.uid())
  );
drop policy if exists "admins read order history" on public.order_status_history;
create policy "admins read order history" on public.order_status_history
  for select to authenticated using (public.taj_is_admin());

-- Owner-run cleanup. Schedule this daily using Supabase Cron or a protected scheduled function.
create or replace function public.taj_purge_expired_visitor_events()
returns bigint language plpgsql security definer set search_path = public
as $$
declare deleted_count bigint;
begin
  delete from public.visitor_events where expires_at is not null and expires_at < now();
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;
revoke all on function public.taj_purge_expired_visitor_events() from public, anon, authenticated;

comment on table public.visitor_events is 'Visitor page events. IP addresses are short-lived security data; purge after 30 days and disclose in privacy notice.';
comment on table public.ip_blocklist is 'Owner-managed exact-IP block list. Enforcement must happen at the hosting edge, not only in browser JavaScript.';
comment on table public.customer_consents is 'Marketing opt-in/withdrawal history. A service enquiry is not marketing consent.';

-- Guest enquiries are kept separate from authenticated customer orders.
-- Create/write only through a rate-limited server function; never allow anonymous table writes.
create table if not exists public.guest_enquiries (
  id uuid primary key default gen_random_uuid(),
  public_reference text unique not null,
  enquiry_type text not null check (enquiry_type in ('recharge','sim','phone','emi','support')),
  customer_name text,
  customer_phone text,
  item_summary text not null,
  amount numeric(12,2),
  source_page text,
  status text not null default 'new' check (status in ('new','contacted','converted','closed','spam')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.guest_enquiries enable row level security;
drop policy if exists "admins read guest enquiries" on public.guest_enquiries;
create policy "admins read guest enquiries" on public.guest_enquiries
  for select to authenticated using (public.taj_is_admin());
drop policy if exists "admins update guest enquiries" on public.guest_enquiries;
create policy "admins update guest enquiries" on public.guest_enquiries
  for update to authenticated using (public.taj_is_admin()) with check (public.taj_is_admin());

-- Customers can request an order correction; they cannot directly rewrite paid/processed order data.
create table if not exists public.order_edit_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.shop_orders(id) on delete cascade,
  customer_user_id uuid not null references auth.users(id) on delete cascade,
  requested_change text not null check (char_length(requested_change) between 5 and 1000),
  status text not null default 'pending' check (status in ('pending','approved','declined','completed')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.order_edit_requests enable row level security;
drop policy if exists "customers create own edit requests" on public.order_edit_requests;
create policy "customers create own edit requests" on public.order_edit_requests
  for insert to authenticated with check (
    customer_user_id = auth.uid() and exists (
      select 1 from public.shop_orders o where o.id = order_id and o.customer_user_id = auth.uid()
    )
  );
drop policy if exists "customers read own edit requests" on public.order_edit_requests;
create policy "customers read own edit requests" on public.order_edit_requests
  for select to authenticated using (customer_user_id = auth.uid());
drop policy if exists "admins manage edit requests" on public.order_edit_requests;
create policy "admins manage edit requests" on public.order_edit_requests
  for all to authenticated using (public.taj_is_admin()) with check (public.taj_is_admin());
