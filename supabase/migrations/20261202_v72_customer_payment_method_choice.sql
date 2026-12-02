-- V72: let an authenticated customer choose UPI or pay-at-counter for their own order.
-- This RPC cannot mark an order paid; only the admin verification flow can do that.
create or replace function public.taj_customer_choose_order_payment_method(
  p_order_id uuid,
  p_method text
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_order public.shop_orders;
begin
  if (select auth.uid()) is null then
    raise exception 'Please sign in before choosing a payment method';
  end if;

  if p_method not in ('upi','cash') then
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
  set payment_method = p_method,
      payment_status = case
        when payment_status = 'not_applicable' then 'unpaid'
        else payment_status
      end,
      updated_at = now()
  where id = v_order.id;

  return jsonb_build_object(
    'order_id', v_order.id,
    'payment_method', p_method,
    'payment_status', case
      when v_order.payment_status = 'not_applicable' then 'unpaid'
      else v_order.payment_status
    end
  );
end;
$$;

revoke all on function public.taj_customer_choose_order_payment_method(uuid,text) from public, anon;
grant execute on function public.taj_customer_choose_order_payment_method(uuid,text) to authenticated;
