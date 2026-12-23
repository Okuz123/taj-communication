-- TAJ COMMUNICATION hosted backend starter schema (Supabase/PostgreSQL)
-- Apply only after creating a Supabase project. Never put service_role keys in browser code.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('owner','admin','staff')),
  created_at timestamptz not null default now()
);


create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.customer_profiles enable row level security;
grant usage on schema public to authenticated;
grant select, insert, update on table public.customer_profiles to authenticated;
drop policy if exists "customer reads own profile" on public.customer_profiles;
create policy "customer reads own profile" on public.customer_profiles for select to authenticated using (user_id = auth.uid());
drop policy if exists "customer updates own profile" on public.customer_profiles;
create policy "customer updates own profile" on public.customer_profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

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
