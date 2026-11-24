-- TAJ COMMUNICATION: order tracking references and private customer/admin message threads.
-- Apply only to the production Supabase project after reviewing existing schema and RLS policies.
-- Never place the service_role key in browser code.

alter table public.shop_orders
  add column if not exists tracking_code text unique;

update public.shop_orders
set tracking_code = coalesce(tracking_code, 'TAJ-' || upper(substr(replace(public_reference, '-', ''), 1, 16)))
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
