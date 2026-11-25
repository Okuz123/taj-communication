-- TAJ COMMUNICATION corrected database setup
-- Review and apply to a fresh/staging Supabase project first.

-- TAJ COMMUNICATION hosted backend starter schema (Supabase/PostgreSQL)
-- Apply only after creating a Supabase project. Never put service_role keys in browser code.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('owner','admin','staff')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  variant text,
  price numeric(12,2),
  mrp numeric(12,2),
  stock integer not null default 0 check (stock >= 0),
  availability text not null default 'hidden' check (availability in ('available','out-of-stock','hidden')),
  image_url text,
  specifications jsonb not null default '{}'::jsonb,
  highlights text[] not null default '{}',
  source_url text,
  spec_verified boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.visitor_events (
  id bigint generated always as identity primary key,
  event_type text not null check (event_type in ('visit','page_view')),
  page_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  public_reference text unique not null,
  order_type text not null,
  status text not null default 'pending',
  customer_name text,
  customer_phone text,
  item_summary text,
  amount numeric(12,2),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.visitor_events enable row level security;
alter table public.shop_orders enable row level security;

-- Public users can read published catalogue entries only.
drop policy if exists "public read published products" on public.products;
create policy "public read published products" on public.products for select to anon, authenticated using (published = true and availability <> 'hidden');

-- Only authenticated users listed in admin_users can manage products and orders.
drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products for all to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "admins read orders" on public.shop_orders;
create policy "admins read orders" on public.shop_orders for select to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
drop policy if exists "admins update orders" on public.shop_orders;
create policy "admins update orders" on public.shop_orders for update to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Public visit/page-view events are anonymous and intentionally store no IP, fingerprint or exact location.
drop policy if exists "anonymous analytics insert" on public.visitor_events;
create policy "anonymous analytics insert" on public.visitor_events for insert to anon, authenticated with check (true);
drop policy if exists "admins read analytics" on public.visitor_events;
create policy "admins read analytics" on public.visitor_events for select to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Customer order creation should be exposed through a server/Edge Function with validation,
-- rate limiting and spam protection. Do not open anonymous direct table inserts for production.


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


-- TAJ COMMUNICATION: order tracking references and private customer/admin message threads.
-- Apply only to the production Supabase project after reviewing existing schema and RLS policies.
-- Never place the service_role key in browser code.

alter table public.shop_orders
  add column if not exists tracking_code text unique;

update public.shop_orders
set tracking_code = coalesce(tracking_code, 'TAJ-' || upper(replace(gen_random_uuid()::text, '-', '')))
where tracking_code is null;

alter table public.shop_orders alter column tracking_code set not null;

create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.shop_orders(id) on delete cascade,
  sender_user_id uuid references auth.users(id) on delete set null,
  sender_role text not null check (sender_role in ('customer','admin')),
  message text not null check (length(trim(message)) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists order_messages_order_created_idx
  on public.order_messages(order_id, created_at asc);
alter table public.order_messages enable row level security;

-- Customer can read messages only for their own authenticated order.
drop policy if exists "customers read own order messages" on public.order_messages;
create policy "customers read own order messages" on public.order_messages
  for select to authenticated using (
    exists (select 1 from public.shop_orders o
      where o.id = order_id and o.customer_user_id = auth.uid())
  );

-- Admin staff can read all order messages after server-side role membership check.
drop policy if exists "admins read order messages" on public.order_messages;
create policy "admins read order messages" on public.order_messages
  for select to authenticated using (public.taj_is_admin());

-- Customers can send a message only to an order belonging to their own auth identity.
drop policy if exists "customers send own order messages" on public.order_messages;
create policy "customers send own order messages" on public.order_messages
  for insert to authenticated with check (
    sender_role = 'customer' and sender_user_id = auth.uid() and
    exists (select 1 from public.shop_orders o
      where o.id = order_id and o.customer_user_id = auth.uid())
  );

-- Admin replies require a real admin_users role; no browser-only admin flag.
drop policy if exists "admins send order replies" on public.order_messages;
create policy "admins send order replies" on public.order_messages
  for insert to authenticated with check (
    sender_role = 'admin' and sender_user_id = auth.uid() and public.taj_is_admin()
  );

-- Admins alone can change tracking codes. Customers can only read their own order row
-- through the customer order policy established in the production security migration.
drop policy if exists "admins update tracking code" on public.shop_orders;
create policy "admins update tracking code" on public.shop_orders
  for update to authenticated using (public.taj_is_admin())
  with check (public.taj_is_admin());

comment on table public.order_messages is 'Private per-order customer/admin message thread. RLS restricts customers to their own order and admin users to authorised roles.';
comment on column public.shop_orders.tracking_code is 'Customer-visible order reference assigned/updated by authorised admin.';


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



-- Final TAJ COMMUNICATION administrator policy corrections
drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products
for all to authenticated
using (public.taj_is_admin())
with check (public.taj_is_admin());

drop policy if exists "admins read orders" on public.shop_orders;
create policy "admins read orders" on public.shop_orders
for select to authenticated
using (public.taj_is_admin());

drop policy if exists "admins update orders" on public.shop_orders;
create policy "admins update orders" on public.shop_orders
for update to authenticated
using (public.taj_is_admin())
with check (public.taj_is_admin());

drop policy if exists "admins read analytics" on public.visitor_events;
create policy "admins read analytics" on public.visitor_events
for select to authenticated
using (public.taj_is_admin());
