-- TAJ COMMUNICATION V22: repair cloud customer deletion, order transfer and order editing.
-- Apply after V21. All privileged mutations are server-side SECURITY DEFINER RPCs.
begin;

alter table public.shop_orders add column if not exists previous_customer_user_id uuid;

grant usage on schema public to authenticated;
grant select on public.customer_profiles, public.shop_orders to authenticated;
grant update on public.shop_orders to authenticated;

-- Replace policies that directly query admin_users (which must remain private).
drop policy if exists "admins read customer profiles" on public.customer_profiles;
create policy "admins read customer profiles" on public.customer_profiles
  for select to authenticated using (coalesce(public.taj_is_admin(), false));

drop policy if exists "admins read orders" on public.shop_orders;
drop policy if exists "admins update orders" on public.shop_orders;
drop policy if exists "admins read all orders" on public.shop_orders;
drop policy if exists "admins update all orders" on public.shop_orders;
create policy "admins read orders" on public.shop_orders
  for select to authenticated using (coalesce(public.taj_is_admin(), false));
create policy "admins update orders" on public.shop_orders
  for update to authenticated using (coalesce(public.taj_is_admin(), false))
  with check (coalesce(public.taj_is_admin(), false));

-- Move every order to one existing, unblocked customer. A single transaction prevents partial moves.
create or replace function public.taj_admin_transfer_customer_orders(p_from_user_id uuid, p_to_user_id uuid)
returns integer
language plpgsql security definer
set search_path = public, auth, pg_temp
as $$
declare moved integer;
begin
  if not coalesce(public.taj_is_admin(), false) then raise exception 'Not authorised'; end if;
  if p_from_user_id is null or p_to_user_id is null or p_from_user_id = p_to_user_id then
    raise exception 'Choose two different customer accounts';
  end if;
  if exists (select 1 from public.admin_users where user_id in (p_from_user_id,p_to_user_id)) then
    raise exception 'Admin accounts cannot be used for customer order transfers';
  end if;
  if not exists (select 1 from public.customer_profiles where user_id=p_from_user_id) and not exists (select 1 from public.shop_orders where previous_customer_user_id=p_from_user_id) then
    raise exception 'Source customer or archived orders not found';
  end if;
  if not exists (select 1 from public.customer_profiles where user_id=p_to_user_id and is_blocked=false) then
    raise exception 'Destination customer does not exist or is blocked';
  end if;
  update public.shop_orders
    set customer_user_id=p_to_user_id, previous_customer_user_id=null, archived_at=null, updated_at=now()
    where customer_user_id=p_from_user_id or previous_customer_user_id=p_from_user_id;
  get diagnostics moved = row_count;
  insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
    values(auth.uid(),'customer_orders_transferred','customer',p_from_user_id::text,
      jsonb_build_object('destination_user_id',p_to_user_id,'order_count',moved));
  return moved;
end;
$$;

-- Preserve historical orders as unassigned/archived before removing the Auth identity.
create or replace function public.taj_admin_delete_customer(p_user_id uuid)
returns boolean
language plpgsql security definer
set search_path = public, auth, pg_temp
as $$
declare retained integer;
begin
  if not coalesce(public.taj_is_admin(), false) then raise exception 'Not authorised'; end if;
  if p_user_id is null then raise exception 'Customer ID is required'; end if;
  if exists (select 1 from public.admin_users where user_id=p_user_id) then
    raise exception 'Admin accounts cannot be deleted from customer management';
  end if;
  if not exists (select 1 from public.customer_profiles where user_id=p_user_id) then
    raise exception 'Customer profile not found';
  end if;
  update public.shop_orders set previous_customer_user_id=p_user_id, customer_user_id=null, archived_at=now(), updated_at=now()
    where customer_user_id=p_user_id;
  get diagnostics retained = row_count;
  insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
    values(auth.uid(),'customer_account_deleted','customer',p_user_id::text,
      jsonb_build_object('retained_archived_orders',retained));
  delete from auth.users where id=p_user_id;
  if not found then raise exception 'Auth account deletion did not complete'; end if;
  return true;
end;
$$;

-- Edit the customer-visible order fields and private admin notes through a guarded RPC.
create or replace function public.taj_admin_update_customer_order(
  p_order_id uuid,
  p_item_summary text,
  p_amount numeric,
  p_status text,
  p_tracking_code text default null,
  p_admin_notes text default null
)
returns public.shop_orders
language plpgsql security definer
set search_path = public, auth, pg_temp
as $$
declare updated_order public.shop_orders;
begin
  if not coalesce(public.taj_is_admin(), false) then raise exception 'Not authorised'; end if;
  if p_order_id is null then raise exception 'Order ID is required'; end if;
  if p_item_summary is null or length(trim(p_item_summary)) not between 1 and 2000 then
    raise exception 'Order details must contain 1 to 2000 characters';
  end if;
  if p_amount is null or p_amount < 0 or p_amount > 999999999 then
    raise exception 'Enter a valid non-negative order amount';
  end if;
  if p_status not in ('pending','processing','approved','ready','completed','cancelled') then
    raise exception 'Invalid order status';
  end if;
  update public.shop_orders set
    item_summary=trim(p_item_summary),
    amount=p_amount,
    status=p_status,
    tracking_code=nullif(trim(coalesce(p_tracking_code,'')),''),
    admin_notes=left(trim(coalesce(p_admin_notes,'')),2000),
    updated_at=now()
  where id=p_order_id
  returning * into updated_order;
  if not found then raise exception 'Order not found'; end if;
  insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
    values(auth.uid(),'customer_order_updated','order',p_order_id::text,
      jsonb_build_object('status',p_status,'amount',p_amount));
  return updated_order;
end;
$$;

revoke all on function public.taj_admin_transfer_customer_orders(uuid,uuid) from public,anon;
revoke all on function public.taj_admin_delete_customer(uuid) from public,anon;
revoke all on function public.taj_admin_update_customer_order(uuid,text,numeric,text,text,text) from public,anon;
grant execute on function public.taj_admin_transfer_customer_orders(uuid,uuid) to authenticated;
grant execute on function public.taj_admin_delete_customer(uuid) to authenticated;
grant execute on function public.taj_admin_update_customer_order(uuid,text,numeric,text,text,text) to authenticated;

commit;
notify pgrst, 'reload schema';
