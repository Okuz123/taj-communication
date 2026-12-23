-- TAJ COMMUNICATION V21: customer details, voluntary location, device category,
-- admin block/unblock, order reassignment and account deletion.
-- Admin actions are SECURITY DEFINER RPCs guarded by taj_is_admin().
begin;

alter table public.customer_profiles
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists device_label text,
  add column if not exists browser_label text,
  add column if not exists is_blocked boolean not null default false,
  add column if not exists blocked_at timestamptz,
  add column if not exists blocked_reason text;

-- Keep metadata supplied at signup; no GPS, IP address, or device fingerprint is collected.
create or replace function public.taj_sync_customer_profile_from_auth()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  profile_name text;
  profile_phone text;
begin
  profile_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), nullif(trim(new.raw_user_meta_data ->> 'name'), ''));
  profile_phone := nullif(regexp_replace(coalesce(new.raw_user_meta_data ->> 'phone', ''), '[^0-9]', '', 'g'), '');
  insert into public.customer_profiles (user_id, display_name, email, phone, city, state, device_label, browser_label, created_at, updated_at)
  values (
    new.id, profile_name, lower(new.email), profile_phone,
    nullif(trim(new.raw_user_meta_data ->> 'city'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'state'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'device_label'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'browser_label'), ''),
    coalesce(new.created_at, now()), now()
  )
  on conflict (user_id) do update set
    display_name = coalesce(excluded.display_name, public.customer_profiles.display_name),
    email = coalesce(excluded.email, public.customer_profiles.email),
    phone = coalesce(excluded.phone, public.customer_profiles.phone),
    city = coalesce(excluded.city, public.customer_profiles.city),
    state = coalesce(excluded.state, public.customer_profiles.state),
    device_label = coalesce(excluded.device_label, public.customer_profiles.device_label),
    browser_label = coalesce(excluded.browser_label, public.customer_profiles.browser_label),
    updated_at = now();
  return new;
end;
$$;

-- Backfill new metadata fields where Auth user metadata already contains them.
update public.customer_profiles p set
  city = coalesce(p.city, nullif(trim(u.raw_user_meta_data ->> 'city'), '')),
  state = coalesce(p.state, nullif(trim(u.raw_user_meta_data ->> 'state'), '')),
  device_label = coalesce(p.device_label, nullif(trim(u.raw_user_meta_data ->> 'device_label'), '')),
  browser_label = coalesce(p.browser_label, nullif(trim(u.raw_user_meta_data ->> 'browser_label'), '')),
  updated_at = now()
from auth.users u where u.id = p.user_id;


-- Enforce blocked status for customer-side cloud order access.
drop policy if exists "customers read own orders" on public.shop_orders;
create policy "customers read own orders" on public.shop_orders
  for select to authenticated
  using (customer_user_id = auth.uid() and not exists (
    select 1 from public.customer_profiles cp where cp.user_id = auth.uid() and cp.is_blocked = true
  ));

-- Admins can read profiles and orders via existing RLS policies. These RPCs
-- perform privileged changes only after checking the signed-in admin role.
create or replace function public.taj_admin_set_customer_blocked(p_user_id uuid, p_blocked boolean, p_reason text default null)
returns boolean language plpgsql security definer set search_path = public, auth, pg_temp
as $$
begin
  if not coalesce(public.taj_is_admin(), false) then raise exception 'Not authorised'; end if;
  if exists (select 1 from public.admin_users where user_id = p_user_id) then raise exception 'Admin accounts cannot be blocked from customer management'; end if;
  update public.customer_profiles set
    is_blocked = p_blocked,
    blocked_at = case when p_blocked then now() else null end,
    blocked_reason = case when p_blocked then nullif(left(trim(coalesce(p_reason,'')),300),'') else null end,
    updated_at = now()
  where user_id = p_user_id;
  if not found then raise exception 'Customer profile not found'; end if;
  insert into public.admin_audit_logs(actor_user_id, action, target_type, target_id, details)
  values (auth.uid(), case when p_blocked then 'customer_blocked' else 'customer_unblocked' end, 'customer', p_user_id::text, jsonb_build_object('reason', left(coalesce(p_reason,''),300)));
  return true;
end;
$$;

create or replace function public.taj_admin_transfer_customer_orders(p_from_user_id uuid, p_to_user_id uuid)
returns integer language plpgsql security definer set search_path = public, auth, pg_temp
as $$
declare moved integer;
begin
  if not coalesce(public.taj_is_admin(), false) then raise exception 'Not authorised'; end if;
  if p_from_user_id = p_to_user_id then raise exception 'Choose a different destination account'; end if;
  if not exists (select 1 from public.customer_profiles where user_id = p_to_user_id and is_blocked = false) then raise exception 'Destination customer does not exist or is blocked'; end if;
  if exists (select 1 from public.admin_users where user_id = p_from_user_id or user_id = p_to_user_id) then raise exception 'Admin accounts cannot be used for customer order transfers'; end if;
  update public.shop_orders set customer_user_id = p_to_user_id, archived_at = null, updated_at = now()
  where customer_user_id = p_from_user_id;
  get diagnostics moved = row_count;
  insert into public.admin_audit_logs(actor_user_id, action, target_type, target_id, details)
  values (auth.uid(), 'customer_orders_transferred', 'customer', p_from_user_id::text, jsonb_build_object('destination_user_id', p_to_user_id, 'order_count', moved));
  return moved;
end;
$$;

create or replace function public.taj_admin_delete_customer(p_user_id uuid)
returns boolean language plpgsql security definer set search_path = public, auth, pg_temp
as $$
declare retained integer;
begin
  if not coalesce(public.taj_is_admin(), false) then raise exception 'Not authorised'; end if;
  if exists (select 1 from public.admin_users where user_id = p_user_id) then raise exception 'Admin accounts cannot be deleted from customer management'; end if;
  if not exists (select 1 from public.customer_profiles where user_id = p_user_id) then raise exception 'Customer profile not found'; end if;
  -- Retain orders as unassigned/archived records before deleting the Auth identity.
  update public.shop_orders set customer_user_id = null, archived_at = now(), updated_at = now()
  where customer_user_id = p_user_id;
  get diagnostics retained = row_count;
  insert into public.admin_audit_logs(actor_user_id, action, target_type, target_id, details)
  values (auth.uid(), 'customer_account_deleted', 'customer', p_user_id::text, jsonb_build_object('retained_archived_orders', retained));
  delete from auth.users where id = p_user_id;
  return found;
end;
$$;

revoke all on function public.taj_admin_set_customer_blocked(uuid, boolean, text) from public, anon;
revoke all on function public.taj_admin_transfer_customer_orders(uuid, uuid) from public, anon;
revoke all on function public.taj_admin_delete_customer(uuid) from public, anon;
grant execute on function public.taj_admin_set_customer_blocked(uuid, boolean, text) to authenticated;
grant execute on function public.taj_admin_transfer_customer_orders(uuid, uuid) to authenticated;
grant execute on function public.taj_admin_delete_customer(uuid) to authenticated;

commit;
