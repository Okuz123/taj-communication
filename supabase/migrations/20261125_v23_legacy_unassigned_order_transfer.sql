-- TAJ COMMUNICATION V23: safely reassign older archived orders whose original
-- customer ID was not retained by the pre-V22 deletion workflow.
-- Run after V22. Each legacy order is assigned individually by an authorised admin.
begin;

create or replace function public.taj_admin_transfer_unassigned_order(
  p_order_id uuid,
  p_to_user_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  target_exists boolean;
begin
  if not coalesce(public.taj_is_admin(), false) then
    raise exception 'Not authorised';
  end if;
  if p_order_id is null or p_to_user_id is null then
    raise exception 'Order and destination customer are required';
  end if;
  if exists (select 1 from public.admin_users where user_id = p_to_user_id) then
    raise exception 'An admin account cannot receive customer orders';
  end if;
  select exists (
    select 1 from public.customer_profiles
    where user_id = p_to_user_id and is_blocked = false
  ) into target_exists;
  if not target_exists then
    raise exception 'Destination customer does not exist or is blocked';
  end if;

  perform 1
  from public.shop_orders
  where id = p_order_id
    and customer_user_id is null
    and archived_at is not null
    and previous_customer_user_id is null
  for update;
  if not found then
    raise exception 'This order is not an unassigned legacy archived order';
  end if;

  update public.shop_orders
  set customer_user_id = p_to_user_id,
      archived_at = null,
      updated_at = now()
  where id = p_order_id;

  insert into public.admin_audit_logs(actor_user_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    'legacy_unassigned_order_transferred',
    'order',
    p_order_id::text,
    jsonb_build_object('destination_user_id', p_to_user_id)
  );
  return true;
end;
$$;

revoke all on function public.taj_admin_transfer_unassigned_order(uuid,uuid) from public, anon;
grant execute on function public.taj_admin_transfer_unassigned_order(uuid,uuid) to authenticated;

commit;
notify pgrst, 'reload schema';
