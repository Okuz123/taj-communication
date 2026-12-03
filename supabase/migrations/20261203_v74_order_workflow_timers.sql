-- TAJ COMMUNICATION V74: server-side order workflow timers and admin reminders.
-- Automatic stages never mark an order completed; only an authorised admin can do that.
begin;

create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

alter table public.shop_orders
  add column if not exists workflow_received_at timestamptz,
  add column if not exists workflow_review_started_at timestamptz,
  add column if not exists workflow_processing_started_at timestamptz,
  add column if not exists workflow_ready_at timestamptz,
  add column if not exists workflow_completed_at timestamptz,
  add column if not exists workflow_last_admin_update_at timestamptz,
  add column if not exists workflow_overdue_notified_at timestamptz;

update public.shop_orders
set workflow_received_at = coalesce(workflow_received_at, created_at)
where workflow_received_at is null;

alter table public.shop_orders
  alter column workflow_received_at set default now();

-- Existing active stages get a fresh stage clock; do not instantly mark old work ready.
update public.shop_orders set workflow_review_started_at = now()
where status = 'under_review' and workflow_review_started_at is null;
update public.shop_orders set workflow_processing_started_at = now()
where status = 'processing' and workflow_processing_started_at is null;
update public.shop_orders set workflow_ready_at = coalesce(workflow_ready_at, updated_at)
where status = 'ready' and workflow_ready_at is null;
update public.shop_orders set workflow_completed_at = coalesce(workflow_completed_at, updated_at)
where status in ('completed', 'success', 'delivered') and workflow_completed_at is null;
update public.shop_orders o
set workflow_last_admin_update_at = (
  select max(h.created_at) from public.order_status_history h
  where h.order_id = o.id and h.changed_by is not null
)
where o.workflow_last_admin_update_at is null
  and exists (select 1 from public.order_status_history h where h.order_id = o.id and h.changed_by is not null);

create index if not exists shop_orders_workflow_due_idx
  on public.shop_orders(status, created_at)
  where deleted_at is null and archived_at is null;

-- This function is called only by pg_cron. It runs as its owner and is not
-- executable by browser roles. All transitions are persisted and recorded.
create or replace function public.taj_process_order_workflow()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $workflow$
declare
  v_order public.shop_orders;
  v_updated public.shop_orders;
  v_next_status text;
  v_note text;
begin
  for v_order in
    select *
    from public.shop_orders
    where deleted_at is null
      and archived_at is null
      and (
        (status = 'pending' and coalesce(workflow_received_at, created_at) <= now() - interval '25 minutes')
        or
        (status = 'under_review' and coalesce(workflow_review_started_at, created_at + interval '25 minutes') <= now() - interval '25 minutes')
        or
        (status = 'processing' and coalesce(workflow_processing_started_at, created_at + interval '50 minutes') <= now() - interval '4 hours')
      )
    order by created_at
    for update skip locked
    limit 500
  loop
    v_next_status := null;
    v_note := 'Automatically advanced by the TAJ order workflow timer';
    if v_order.status = 'pending' then
      v_next_status := 'under_review';
    elsif v_order.status = 'under_review' then
      v_next_status := 'processing';
    elsif v_order.status = 'processing' then
      v_next_status := 'ready';
    end if;

    if v_next_status is not null then
      update public.shop_orders
      set status = v_next_status,
          workflow_review_started_at = case when v_next_status = 'under_review' then now() else workflow_review_started_at end,
          workflow_processing_started_at = case when v_next_status = 'processing' then now() else workflow_processing_started_at end,
          workflow_ready_at = case when v_next_status = 'ready' then now() else workflow_ready_at end,
          updated_at = now()
      where id = v_order.id
      returning * into v_updated;

      insert into public.order_status_history(order_id, old_status, new_status, changed_by, note)
      values (v_order.id, v_order.status, v_next_status, null, v_note);

      if v_updated.customer_user_id is not null then
        insert into public.customer_notifications(customer_user_id, title, message, notification_type, created_by)
        values (
          v_updated.customer_user_id,
          'Order update: ' || coalesce(v_updated.public_reference, v_updated.id::text),
          'Your order is now ' || replace(v_next_status, '_', ' ') || '. This is an automatic progress update; completion is confirmed by TAJ staff.',
          'order_update',
          null
        );
      end if;
    end if;
  end loop;

  -- One reminder per order until an admin takes an action on it.
  for v_order in
    select *
    from public.shop_orders
    where deleted_at is null
      and archived_at is null
      and status in ('pending', 'under_review', 'processing', 'ready')
      and workflow_overdue_notified_at is null
      and coalesce(workflow_last_admin_update_at, workflow_received_at, created_at) <= now() - interval '1 hour'
    order by created_at
    for update skip locked
    limit 500
  loop
    insert into public.admin_alerts(alert_type, order_id, title, message)
    values (
      'order_overdue',
      v_order.id,
      'Order needs an admin update',
      coalesce(v_order.public_reference, v_order.id::text) || ' has had no admin update for at least one hour. Current stage: ' || replace(v_order.status, '_', ' ') || '.'
    );

    update public.shop_orders
    set workflow_overdue_notified_at = now()
    where id = v_order.id;
  end loop;
end;
$workflow$;

revoke all on function public.taj_process_order_workflow() from public, anon, authenticated;

-- Admin status updates record staff activity and reset the overdue reminder.
create or replace function public.taj_admin_update_customer_order(
  p_order_id uuid,
  p_item_summary text,
  p_amount numeric,
  p_status text,
  p_tracking_code text default null,
  p_admin_notes text default null
)
returns public.shop_orders
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $admin_update$
declare
  old_row public.shop_orders;
  new_row public.shop_orders;
begin
  if not coalesce(public.taj_is_admin(), false) then
    raise exception 'Not authorised';
  end if;
  if length(trim(coalesce(p_item_summary, ''))) not between 1 and 2000 then
    raise exception 'Order description must be 1 to 2000 characters';
  end if;
  if p_amount is null or p_amount < 0 or p_amount > 999999999 then
    raise exception 'Enter a valid non-negative amount';
  end if;
  if p_status not in ('pending', 'under_review', 'processing', 'approved', 'ready', 'success', 'completed', 'failed', 'cancelled', 'shipped', 'delivered') then
    raise exception 'Invalid order status';
  end if;

  select * into old_row
  from public.shop_orders
  where id = p_order_id and deleted_at is null and archived_at is null
  for update;
  if not found then
    raise exception 'Active order not found';
  end if;

  update public.shop_orders
  set item_summary = trim(p_item_summary),
      amount = p_amount,
      status = p_status,
      tracking_code = coalesce(nullif(trim(p_tracking_code), ''), tracking_code),
      admin_notes = left(trim(coalesce(p_admin_notes, '')), 2000),
      workflow_last_admin_update_at = now(),
      workflow_review_started_at = case
        when p_status = 'under_review' and old_row.status is distinct from p_status then now()
        when p_status = 'pending' then null
        else workflow_review_started_at end,
      workflow_processing_started_at = case
        when p_status = 'processing' and old_row.status is distinct from p_status then now()
        when p_status in ('pending', 'under_review') then null
        else workflow_processing_started_at end,
      workflow_ready_at = case
        when p_status = 'ready' and old_row.status is distinct from p_status then now()
        when p_status in ('pending', 'under_review', 'processing') then null
        else workflow_ready_at end,
      workflow_completed_at = case
        when p_status in ('completed', 'success', 'delivered') then coalesce(workflow_completed_at, now())
        else null end,
      workflow_overdue_notified_at = null,
      updated_at = now()
  where id = p_order_id
  returning * into new_row;

  if old_row.status is distinct from new_row.status then
    insert into public.order_status_history(order_id, old_status, new_status, changed_by, note)
    values (p_order_id, old_row.status, new_row.status, auth.uid(), 'Updated by TAJ admin');

    if new_row.customer_user_id is not null then
      insert into public.customer_notifications(customer_user_id, title, message, notification_type, created_by)
      values (
        new_row.customer_user_id,
        'Order updated: ' || coalesce(new_row.public_reference, p_order_id::text),
        'Your order status is now: ' || replace(p_status, '_', ' '),
        'order_update',
        auth.uid()
      );
    end if;
  end if;

  insert into public.admin_audit_logs(actor_user_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    'customer_order_updated',
    'order',
    p_order_id::text,
    jsonb_build_object('old_status', old_row.status, 'new_status', new_row.status, 'amount', p_amount)
  );
  return new_row;
end;
$admin_update$;

revoke all on function public.taj_admin_update_customer_order(uuid, text, numeric, text, text, text) from public, anon;
grant execute on function public.taj_admin_update_customer_order(uuid, text, numeric, text, text, text) to authenticated;

create or replace function public.taj_admin_update_order(
  p_order_id uuid,
  p_status text,
  p_tracking_code text default null,
  p_admin_notes text default null
)
returns public.shop_orders
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $admin_update$
declare
  old_row public.shop_orders;
  new_row public.shop_orders;
begin
  if not coalesce(public.taj_is_admin(), false) then
    raise exception 'Not authorised';
  end if;
  if p_status not in ('pending', 'under_review', 'processing', 'approved', 'ready', 'completed', 'success', 'failed', 'cancelled', 'shipped', 'delivered') then
    raise exception 'Invalid order status';
  end if;

  select * into old_row from public.shop_orders
  where id = p_order_id and deleted_at is null
  for update;
  if not found then
    raise exception 'Active order not found';
  end if;

  update public.shop_orders
  set status = p_status,
      tracking_code = coalesce(nullif(trim(p_tracking_code), ''), tracking_code),
      admin_notes = coalesce(p_admin_notes, admin_notes),
      workflow_last_admin_update_at = now(),
      workflow_review_started_at = case when p_status = 'under_review' and old_row.status is distinct from p_status then now() when p_status = 'pending' then null else workflow_review_started_at end,
      workflow_processing_started_at = case when p_status = 'processing' and old_row.status is distinct from p_status then now() when p_status in ('pending', 'under_review') then null else workflow_processing_started_at end,
      workflow_ready_at = case when p_status = 'ready' and old_row.status is distinct from p_status then now() when p_status in ('pending', 'under_review', 'processing') then null else workflow_ready_at end,
      workflow_completed_at = case when p_status in ('completed', 'success', 'delivered') then coalesce(workflow_completed_at, now()) else null end,
      workflow_overdue_notified_at = null,
      updated_at = now()
  where id = p_order_id
  returning * into new_row;

  if old_row.status is distinct from new_row.status then
    insert into public.order_status_history(order_id, old_status, new_status, changed_by, note)
    values (p_order_id, old_row.status, new_row.status, auth.uid(), 'Updated by TAJ admin');
    if new_row.customer_user_id is not null then
      insert into public.customer_notifications(customer_user_id, title, message, notification_type, created_by)
      values (
        new_row.customer_user_id,
        'Order status updated: ' || coalesce(new_row.public_reference, p_order_id::text),
        'Your order status is now: ' || replace(p_status, '_', ' '),
        'order_update',
        auth.uid()
      );
    end if;
  end if;

  insert into public.admin_audit_logs(actor_user_id, action, target_type, target_id, details)
  values (auth.uid(), 'order_updated', 'order', p_order_id::text,
    jsonb_build_object('old_status', old_row.status, 'new_status', new_row.status));
  return new_row;
end;
$admin_update$;

revoke all on function public.taj_admin_update_order(uuid, text, text, text) from public, anon;
grant execute on function public.taj_admin_update_order(uuid, text, text, text) to authenticated;

-- Schedule/replace by job name through the pg_cron API (not direct cron.job writes).
select cron.schedule(
  'taj-order-workflow-minute',
  '* * * * *',
  'select public.taj_process_order_workflow();'
);

commit;
