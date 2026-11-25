-- V25 shared settings and customer notifications. Apply after V24.
begin;
create table if not exists public.site_settings (
 setting_key text primary key,
 setting_value jsonb not null default '{}'::jsonb,
 updated_by uuid references auth.users(id),
 updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
drop policy if exists "public read published site settings" on public.site_settings;
create policy "public read published site settings" on public.site_settings for select to anon,authenticated using (setting_key in ('popup','broadcast','shop_public'));
drop policy if exists "admins manage site settings" on public.site_settings;
create policy "admins manage site settings" on public.site_settings for all to authenticated using (public.taj_is_admin()) with check (public.taj_is_admin());
grant select on public.site_settings to anon,authenticated;
grant insert,update,delete on public.site_settings to authenticated;

create table if not exists public.customer_notifications (
 id uuid primary key default gen_random_uuid(),
 customer_user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(trim(title)) between 1 and 120),
 message text not null check (char_length(trim(message)) between 1 and 2000),
 notification_type text not null default 'shop_update' check (notification_type in ('shop_update','order_update','important')),
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now(),
 read_at timestamptz
);
create index if not exists customer_notifications_user_created_idx on public.customer_notifications(customer_user_id,created_at desc);
alter table public.customer_notifications enable row level security;
drop policy if exists "customers read own notifications" on public.customer_notifications;
create policy "customers read own notifications" on public.customer_notifications for select to authenticated using (customer_user_id=auth.uid());
drop policy if exists "customers mark own notifications read" on public.customer_notifications;
create policy "customers mark own notifications read" on public.customer_notifications for update to authenticated using (customer_user_id=auth.uid()) with check (customer_user_id=auth.uid());
drop policy if exists "admins read notifications" on public.customer_notifications;
create policy "admins read notifications" on public.customer_notifications for select to authenticated using (public.taj_is_admin());
grant select,update on public.customer_notifications to authenticated;

create or replace function public.taj_admin_broadcast_customer_notice(p_title text,p_message text,p_type text default 'shop_update')
returns integer language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare inserted_count integer;
begin
 if not coalesce(public.taj_is_admin(),false) then raise exception 'Not authorised'; end if;
 if length(trim(coalesce(p_title,''))) not between 1 and 120 then raise exception 'Title must be 1 to 120 characters'; end if;
 if length(trim(coalesce(p_message,''))) not between 1 and 2000 then raise exception 'Message must be 1 to 2000 characters'; end if;
 if p_type not in ('shop_update','order_update','important') then raise exception 'Invalid notification type'; end if;
 insert into public.customer_notifications(customer_user_id,title,message,notification_type,created_by)
 select user_id,trim(p_title),trim(p_message),p_type,auth.uid() from public.customer_profiles;
 get diagnostics inserted_count=row_count;
 insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
 values(auth.uid(),'customer_notice_broadcast','customers','all',jsonb_build_object('count',inserted_count,'type',p_type,'title',trim(p_title)));
 return inserted_count;
end; $$;
revoke all on function public.taj_admin_broadcast_customer_notice(text,text,text) from public,anon;
grant execute on function public.taj_admin_broadcast_customer_notice(text,text,text) to authenticated;

create or replace function public.taj_admin_update_order(p_order_id uuid,p_status text,p_tracking_code text default null,p_admin_notes text default null)
returns public.shop_orders language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare old_row public.shop_orders; new_row public.shop_orders;
begin
 if not coalesce(public.taj_is_admin(),false) then raise exception 'Not authorised'; end if;
 if p_status not in ('pending','processing','approved','ready','completed','failed','cancelled') then raise exception 'Invalid order status'; end if;
 select * into old_row from public.shop_orders where id=p_order_id for update;
 if not found then raise exception 'Order not found'; end if;
 update public.shop_orders set status=p_status,tracking_code=coalesce(nullif(trim(p_tracking_code),''),tracking_code),admin_notes=coalesce(p_admin_notes,admin_notes),updated_at=now()
 where id=p_order_id returning * into new_row;
 if old_row.status is distinct from new_row.status then
  insert into public.order_status_history(order_id,old_status,new_status,changed_by,note) values(p_order_id,old_row.status,new_row.status,auth.uid(),'Updated from TAJ admin panel');
 end if;
 insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
 values(auth.uid(),'order_updated','order',p_order_id::text,jsonb_build_object('old_status',old_row.status,'new_status',new_row.status));
 return new_row;
end; $$;
revoke all on function public.taj_admin_update_order(uuid,text,text,text) from public,anon;
grant execute on function public.taj_admin_update_order(uuid,text,text,text) to authenticated;
grant select,insert on public.order_messages to authenticated;
grant select on public.order_status_history to authenticated;
grant select,insert,update,delete on public.products to authenticated;
commit;
notify pgrst,'reload schema';
