-- TAJ COMMUNICATION V27 — cloud admin workspace foundation
-- Apply after V25. Keeps WhatsApp as the customer handoff; this does not process payments or operator transactions.
begin;
-- Fail early with a useful message instead of leaving a partially applied V27 schema.
do $preflight$
declare
  missing text[] := array[]::text[];
begin
  if to_regclass('public.site_settings') is null then missing := array_append(missing, 'site_settings (apply V25 first)'); end if;
  if to_regclass('public.customer_notifications') is null then missing := array_append(missing, 'customer_notifications (apply V25 first)'); end if;
  if to_regclass('public.shop_orders') is null then missing := array_append(missing, 'shop_orders'); end if;
  if to_regclass('public.products') is null then missing := array_append(missing, 'products'); end if;
  if to_regclass('public.customer_profiles') is null then missing := array_append(missing, 'customer_profiles'); end if;
  if to_regclass('public.order_messages') is null then missing := array_append(missing, 'order_messages'); end if;
  if to_regclass('public.admin_audit_logs') is null then missing := array_append(missing, 'admin_audit_logs'); end if;
  if to_regclass('public.visitor_events') is null then missing := array_append(missing, 'visitor_events'); end if;
  if to_regclass('public.order_status_history') is null then missing := array_append(missing, 'order_status_history'); end if;
  if to_regprocedure('public.taj_is_admin()') is null then missing := array_append(missing, 'taj_is_admin()'); end if;
  if cardinality(missing) > 0 then
    raise exception 'V27 prerequisites are missing: %. Apply the earlier TAJ migrations in order, then retry V27.', array_to_string(missing, ', ');
  end if;
end;
$preflight$;

-- Public design tokens/logo URL are safe to publish and must be readable on visitor devices.
drop policy if exists "public read published site settings" on public.site_settings;
create policy "public read published site settings" on public.site_settings
 for select to anon,authenticated using (setting_key in ('popup','broadcast','shop_public','design'));


alter table public.shop_orders
  add column if not exists deleted_at timestamptz,
  add column if not exists deleted_by uuid references auth.users(id),
  add column if not exists payment_status text not null default 'not_applicable',
  add column if not exists payment_method text,
  add column if not exists order_details jsonb not null default '{}'::jsonb;
alter table public.products add column if not exists category text not null default 'phone';
create index if not exists shop_orders_admin_active_idx on public.shop_orders(created_at desc) where deleted_at is null;

-- Admin alerts are generated on the server when a new cloud order is created.
create table if not exists public.admin_alerts (
  id uuid primary key default gen_random_uuid(),
  alert_type text not null default 'new_order',
  order_id uuid references public.shop_orders(id) on delete set null,
  title text not null,
  message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  read_by uuid references auth.users(id)
);
create index if not exists admin_alerts_unread_idx on public.admin_alerts(created_at desc) where read_at is null;
alter table public.admin_alerts enable row level security;
drop policy if exists "admins read alerts" on public.admin_alerts;
create policy "admins read alerts" on public.admin_alerts for select to authenticated using (public.taj_is_admin());
drop policy if exists "admins update alerts" on public.admin_alerts;
create policy "admins update alerts" on public.admin_alerts for update to authenticated using (public.taj_is_admin()) with check (public.taj_is_admin());
grant select,update on public.admin_alerts to authenticated;

create or replace function public.taj_admin_new_order_alert()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
 insert into public.admin_alerts(alert_type,order_id,title,message)
 values('new_order',new.id,'New TAJ order received',
   coalesce(new.order_type,'service')||' · '||coalesce(new.customer_name,'Customer')||' · '||coalesce(new.public_reference,new.id::text));
 return new;
end; $$;
revoke all on function public.taj_admin_new_order_alert() from public,anon,authenticated;
drop trigger if exists taj_admin_new_order_alert_trigger on public.shop_orders;
create trigger taj_admin_new_order_alert_trigger after insert on public.shop_orders
for each row execute function public.taj_admin_new_order_alert();

-- Keep deleted orders recoverable. archived_at remains reserved for deleted-customer order retention.
create or replace function public.taj_admin_soft_delete_order(p_order_id uuid)
returns boolean language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
 if not coalesce(public.taj_is_admin(),false) then raise exception 'Not authorised'; end if;
 update public.shop_orders set deleted_at=now(),deleted_by=auth.uid(),updated_at=now()
 where id=p_order_id and deleted_at is null;
 if not found then raise exception 'Order not found or already deleted'; end if;
 insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
 values(auth.uid(),'order_soft_deleted','order',p_order_id::text,'{}'::jsonb);
 return true;
end; $$;
revoke all on function public.taj_admin_soft_delete_order(uuid) from public,anon;
grant execute on function public.taj_admin_soft_delete_order(uuid) to authenticated;

create or replace function public.taj_admin_restore_order(p_order_id uuid)
returns boolean language plpgsql security definer set search_path=public,auth,pg_temp as $$
begin
 if not coalesce(public.taj_is_admin(),false) then raise exception 'Not authorised'; end if;
 update public.shop_orders set deleted_at=null,deleted_by=null,updated_at=now()
 where id=p_order_id and deleted_at is not null;
 if not found then raise exception 'Deleted order not found'; end if;
 insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
 values(auth.uid(),'order_restored','order',p_order_id::text,'{}'::jsonb);
 return true;
end; $$;
revoke all on function public.taj_admin_restore_order(uuid) from public,anon;
grant execute on function public.taj_admin_restore_order(uuid) to authenticated;

-- Individual order reply: only the customer linked to this order receives the in-account notice.
create or replace function public.taj_admin_send_order_message(p_order_id uuid,p_message text)
returns uuid language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare o public.shop_orders; msg_id uuid;
begin
 if not coalesce(public.taj_is_admin(),false) then raise exception 'Not authorised'; end if;
 if length(trim(coalesce(p_message,''))) not between 1 and 2000 then raise exception 'Message must be 1 to 2000 characters'; end if;
 select * into o from public.shop_orders where id=p_order_id and deleted_at is null for update;
 if not found then raise exception 'Active order not found'; end if;
 insert into public.order_messages(order_id,sender_user_id,sender_role,message)
 values(p_order_id,auth.uid(),'admin',trim(p_message)) returning id into msg_id;
 if o.customer_user_id is not null then
  insert into public.customer_notifications(customer_user_id,title,message,notification_type,created_by)
  values(o.customer_user_id,'Update for order '||coalesce(o.public_reference,p_order_id::text),trim(p_message),'order_update',auth.uid());
 end if;
 insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
 values(auth.uid(),'order_message_sent','order',p_order_id::text,jsonb_build_object('message_id',msg_id));
 return msg_id;
end; $$;
revoke all on function public.taj_admin_send_order_message(uuid,text) from public,anon;
grant execute on function public.taj_admin_send_order_message(uuid,text) to authenticated;

-- Customer replies also create a shared alert for the shop admin.
create or replace function public.taj_admin_customer_message_alert()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $function$
declare o public.shop_orders;
begin
 if new.sender_role='customer' then
  select * into o from public.shop_orders where id=new.order_id;
  insert into public.admin_alerts(alert_type,order_id,title,message)
  values('customer_message',new.order_id,'New customer message',
    coalesce(o.customer_name,'Customer')||' · '||coalesce(o.public_reference,new.order_id::text)||' sent a message');
 end if;
 return new;
end; $function$;
revoke all on function public.taj_admin_customer_message_alert() from public,anon,authenticated;
drop trigger if exists taj_admin_customer_message_alert_trigger on public.order_messages;
create trigger taj_admin_customer_message_alert_trigger after insert on public.order_messages
for each row execute function public.taj_admin_customer_message_alert();

-- Extend the V25 status RPC so that the customer's own account receives the update.
create or replace function public.taj_admin_update_order(p_order_id uuid,p_status text,p_tracking_code text default null,p_admin_notes text default null)
returns public.shop_orders language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare old_row public.shop_orders; new_row public.shop_orders;
begin
 if not coalesce(public.taj_is_admin(),false) then raise exception 'Not authorised'; end if;
 if p_status not in ('pending','processing','approved','ready','completed','success','failed','cancelled','shipped','delivered') then raise exception 'Invalid order status'; end if;
 select * into old_row from public.shop_orders where id=p_order_id and deleted_at is null for update;
 if not found then raise exception 'Active order not found'; end if;
 update public.shop_orders set status=p_status,
  tracking_code=coalesce(nullif(trim(p_tracking_code),''),tracking_code),
  admin_notes=coalesce(p_admin_notes,admin_notes),updated_at=now()
 where id=p_order_id returning * into new_row;
 if old_row.status is distinct from new_row.status then
  insert into public.order_status_history(order_id,old_status,new_status,changed_by,note)
  values(p_order_id,old_row.status,new_row.status,auth.uid(),'Updated by TAJ admin');
  if new_row.customer_user_id is not null then
   insert into public.customer_notifications(customer_user_id,title,message,notification_type,created_by)
   values(new_row.customer_user_id,'Order status updated: '||coalesce(new_row.public_reference,p_order_id::text),
    'Your order status is now: '||p_status,'order_update',auth.uid());
  end if;
 end if;
 insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
 values(auth.uid(),'order_updated','order',p_order_id::text,jsonb_build_object('old_status',old_row.status,'new_status',new_row.status));
 return new_row;
end; $$;
revoke all on function public.taj_admin_update_order(uuid,text,text,text) from public,anon;
grant execute on function public.taj_admin_update_order(uuid,text,text,text) to authenticated;

-- Full cloud order edit RPC: item, amount, status, tracking and private admin note.
create or replace function public.taj_admin_update_customer_order(
 p_order_id uuid,p_item_summary text,p_amount numeric,p_status text,
 p_tracking_code text default null,p_admin_notes text default null
)
returns public.shop_orders language plpgsql security definer set search_path=public,auth,pg_temp as $function$
declare old_row public.shop_orders; new_row public.shop_orders;
begin
 if not coalesce(public.taj_is_admin(),false) then raise exception 'Not authorised'; end if;
 if length(trim(coalesce(p_item_summary,''))) not between 1 and 2000 then raise exception 'Order description must be 1 to 2000 characters'; end if;
 if p_amount is null or p_amount < 0 or p_amount > 999999999 then raise exception 'Enter a valid non-negative amount'; end if;
 if p_status not in ('pending','processing','approved','ready','success','completed','failed','cancelled','shipped','delivered') then raise exception 'Invalid order status'; end if;
 select * into old_row from public.shop_orders where id=p_order_id and deleted_at is null and archived_at is null for update;
 if not found then raise exception 'Active order not found'; end if;
 update public.shop_orders set item_summary=trim(p_item_summary),amount=p_amount,status=p_status,
  tracking_code=coalesce(nullif(trim(p_tracking_code),''),tracking_code),
  admin_notes=left(trim(coalesce(p_admin_notes,'')),2000),updated_at=now()
 where id=p_order_id returning * into new_row;
 if old_row.status is distinct from new_row.status then
  insert into public.order_status_history(order_id,old_status,new_status,changed_by,note)
  values(p_order_id,old_row.status,new_row.status,auth.uid(),'Updated by TAJ admin');
  if new_row.customer_user_id is not null then
   insert into public.customer_notifications(customer_user_id,title,message,notification_type,created_by)
   values(new_row.customer_user_id,'Order updated: '||coalesce(new_row.public_reference,p_order_id::text),
    'Your order status is now: '||p_status,'order_update',auth.uid());
  end if;
 end if;
 insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
 values(auth.uid(),'customer_order_updated','order',p_order_id::text,
  jsonb_build_object('old_status',old_row.status,'new_status',new_row.status,'amount',p_amount));
 return new_row;
end; $function$;
revoke all on function public.taj_admin_update_customer_order(uuid,text,numeric,text,text,text) from public,anon;
grant execute on function public.taj_admin_update_customer_order(uuid,text,numeric,text,text,text) to authenticated;

-- Record counter/payment state manually. This never calls a gateway or performs a refund.
create or replace function public.taj_admin_record_order_payment(
 p_order_id uuid,p_payment_status text,p_payment_method text default null
)
returns public.shop_orders language plpgsql security definer set search_path=public,auth,pg_temp as $function$
declare updated_row public.shop_orders;
begin
 if not coalesce(public.taj_is_admin(),false) then raise exception 'Not authorised'; end if;
 if p_payment_status not in ('not_applicable','unpaid','pending','paid_at_counter','failed','refunded') then raise exception 'Invalid payment status'; end if;
 if coalesce(p_payment_method,'') not in ('','cash','upi_at_counter','bank_transfer','other','not_applicable') then raise exception 'Invalid payment method'; end if;
 update public.shop_orders set payment_status=p_payment_status,payment_method=nullif(p_payment_method,''),updated_at=now()
 where id=p_order_id and deleted_at is null and archived_at is null returning * into updated_row;
 if not found then raise exception 'Active order not found'; end if;
 insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
 values(auth.uid(),'order_payment_recorded','order',p_order_id::text,
  jsonb_build_object('payment_status',p_payment_status,'payment_method',p_payment_method,'note','Manual record only; no gateway transaction performed'));
 return updated_row;
end; $function$;
revoke all on function public.taj_admin_record_order_payment(uuid,text,text) from public,anon;
grant execute on function public.taj_admin_record_order_payment(uuid,text,text) to authenticated;

-- Purge visitor IP/user-agent logs after their declared 30-day retention window.
create or replace function public.taj_admin_purge_expired_visitor_events()
returns integer language plpgsql security definer set search_path=public,pg_temp as $function$
declare removed_count integer;
begin
 if not coalesce(public.taj_is_admin(),false) then raise exception 'Not authorised'; end if;
 delete from public.visitor_events where expires_at is not null and expires_at < now();
 get diagnostics removed_count = row_count;
 return removed_count;
end; $function$;
revoke all on function public.taj_admin_purge_expired_visitor_events() from public,anon;
grant execute on function public.taj_admin_purge_expired_visitor_events() to authenticated;

-- Customer notification read/mark-read policy remains per-account.
grant select,update on public.customer_notifications to authenticated;
grant select,insert on public.order_messages to authenticated;
grant select on public.order_status_history to authenticated;
grant select on public.products to anon,authenticated;
grant insert,update on public.products to authenticated;
grant select on public.visitor_events to authenticated;

commit;
notify pgrst,'reload schema';
