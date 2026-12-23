-- V72: let an authenticated customer choose UPI or pay-at-counter for their own order.
-- This RPC cannot mark an order paid; only the admin verification flow can do that.
-- Customers may update only the payment_method field on their own active orders.
-- The admin RPCs and payment-verification trigger retain privileged order updates.
revoke update on table public.shop_orders from authenticated;
grant update (payment_method) on table public.shop_orders to authenticated;

drop policy if exists "customers choose own order payment method" on public.shop_orders;
create policy "customers choose own order payment method"
on public.shop_orders for update to authenticated
using (
  customer_user_id = (select auth.uid())
  and deleted_at is null
  and archived_at is null
  and lower(coalesce(status,'')) <> 'cancelled'
  and coalesce(payment_status,'not_applicable') not in ('paid_upi','paid_at_counter','refunded')
)
with check (
  customer_user_id = (select auth.uid())
  and deleted_at is null
  and archived_at is null
  and lower(coalesce(status,'')) <> 'cancelled'
  and coalesce(payment_status,'not_applicable') not in ('paid_upi','paid_at_counter','refunded')
  and payment_method in ('upi','cash')
);

create or replace function public.taj_customer_choose_order_payment_method(
  p_order_id uuid,
  p_method text
)
returns jsonb
language plpgsql
security invoker
set search_path = public, auth, pg_temp
as $$
declare
  v_order public.shop_orders;
begin
  if (select auth.uid()) is null then
    raise exception 'Please sign in before choosing a payment method';
  end if;

  if p_method is null or p_method not in ('upi','cash') then
    raise exception 'Choose online UPI or pay at the shop counter';
  end if;

  select * into v_order
  from public.shop_orders
  where id = p_order_id
    and customer_user_id = (select auth.uid())
    and deleted_at is null
    and archived_at is null
    and lower(coalesce(status,'')) <> 'cancelled'
  for update;

  if not found then
    raise exception 'This active order was not found in your account';
  end if;

  if coalesce(v_order.amount,0) <= 0 then
    raise exception 'The shop must confirm the order amount before payment';
  end if;

  if coalesce(v_order.payment_status,'not_applicable') in ('paid_upi','paid_at_counter','refunded') then
    raise exception 'This order is already paid or closed for payment';
  end if;

  if p_method = 'cash' and exists (
    select 1 from public.payment_submissions ps
    where ps.order_id = v_order.id and ps.status in ('submitted','under_review')
  ) then
    raise exception 'Your UPI proof is awaiting review. Contact the shop before changing payment method';
  end if;

  update public.shop_orders
  set payment_method = p_method
  where id = v_order.id;

  return jsonb_build_object(
    'order_id', v_order.id,
    'payment_method', p_method,
    'payment_status', v_order.payment_status
  );
end;
$$;

revoke all on function public.taj_customer_choose_order_payment_method(uuid,text) from public, anon;
grant execute on function public.taj_customer_choose_order_payment_method(uuid,text) to authenticated;

-- Keep the admin order editor aligned with the statuses written by the UPI review trigger.
create or replace function public.taj_admin_record_order_payment(
  p_order_id uuid,
  p_payment_status text,
  p_payment_method text default null
)
returns public.shop_orders
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $function$
declare
  updated_row public.shop_orders;
begin
  if not coalesce(public.taj_is_admin(),false) then
    raise exception 'Not authorised';
  end if;
  if p_payment_status not in ('not_applicable','unpaid','pending','paid_upi','paid_at_counter','failed','refunded') then
    raise exception 'Invalid payment status';
  end if;
  if coalesce(p_payment_method,'') not in ('','upi','cash','upi_at_counter','bank_transfer','other','not_applicable') then
    raise exception 'Invalid payment method';
  end if;
  update public.shop_orders
  set payment_status=p_payment_status,
      payment_method=nullif(p_payment_method,''),
      updated_at=now()
  where id=p_order_id and deleted_at is null and archived_at is null
  returning * into updated_row;
  if not found then
    raise exception 'Active order not found';
  end if;
  insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
  values(auth.uid(),'order_payment_recorded','order',p_order_id::text,
    jsonb_build_object('payment_status',p_payment_status,'payment_method',p_payment_method,
      'note','Manual record only; no gateway transaction performed'));
  return updated_row;
end;
$function$;
