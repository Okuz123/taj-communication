-- V70: customer-submitted UPI proof with admin-only verification.
-- Manual verification only: this does not connect to a bank or payment gateway.
alter table public.shop_orders
  add column if not exists payment_status text not null default 'not_applicable',
  add column if not exists payment_method text;

create table if not exists public.payment_submissions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.shop_orders(id) on delete restrict,
  customer_user_id uuid not null references auth.users(id) on delete restrict,
  amount_paid numeric(12,2) not null check (amount_paid > 0),
  utr_number text not null check (length(trim(utr_number)) between 6 and 40),
  proof_path text not null,
  status text not null default 'submitted'
    check (status in ('submitted','under_review','paid','rejected','cancelled')),
  admin_note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id)
);
create unique index if not exists payment_submissions_one_active_per_order
  on public.payment_submissions(order_id)
  where status in ('submitted','under_review','paid');
create unique index if not exists payment_submissions_utr_unique
  on public.payment_submissions(lower(utr_number));
create index if not exists payment_submissions_admin_queue
  on public.payment_submissions(status, submitted_at desc);

alter table public.payment_submissions enable row level security;
drop policy if exists "customers read own payment submissions" on public.payment_submissions;
create policy "customers read own payment submissions" on public.payment_submissions
 for select to authenticated using (customer_user_id = (select auth.uid()) or coalesce(public.taj_is_admin(),false));
drop policy if exists "customers submit own payment proof" on public.payment_submissions;
create policy "customers submit own payment proof" on public.payment_submissions
 for insert to authenticated with check (
   customer_user_id = (select auth.uid())
   and status = 'submitted'
   and exists (
     select 1 from public.shop_orders o
     where o.id = order_id and o.customer_user_id = (select auth.uid())
       and o.deleted_at is null and o.archived_at is null
       and coalesce(o.amount,0) > 0
       and abs(o.amount - amount_paid) < 0.01
       and o.status <> 'cancelled'\n       and coalesce(o.payment_status,'unpaid') not in ('paid_upi','paid_at_counter','refunded')
   )
 );
drop policy if exists "admins update payment submissions" on public.payment_submissions;
create policy "admins update payment submissions" on public.payment_submissions
 for update to authenticated using (coalesce(public.taj_is_admin(),false))
 with check (
   coalesce(public.taj_is_admin(),false)
   and status in ('submitted','under_review','paid','rejected','cancelled')
 );
grant select, insert on public.payment_submissions to authenticated;
grant update on public.payment_submissions to authenticated;

-- Private proof bucket: customers upload/read only their own files; admins can read all.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('payment-proofs','payment-proofs',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "customers upload own payment proof" on storage.objects;
create policy "customers upload own payment proof" on storage.objects
 for insert to authenticated with check (
   bucket_id='payment-proofs'
   and (storage.foldername(name))[1]=(select auth.uid())::text
   and exists (
     select 1 from public.shop_orders o
     where o.id::text=(storage.foldername(name))[2]
       and o.customer_user_id=(select auth.uid())
       and o.deleted_at is null and o.archived_at is null
   )
 );
drop policy if exists "customers and admins read payment proof" on storage.objects;
create policy "customers and admins read payment proof" on storage.objects
 for select to authenticated using (
   bucket_id='payment-proofs'
   and (
     (storage.foldername(name))[1]=(select auth.uid())::text
     or coalesce(public.taj_is_admin(),false)
   )
 );

-- Public QR image bucket: readable publicly, writable only by an authorised admin.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('payment-qr','payment-qr',true,2097152,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=2097152,allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "admins upload payment qr" on storage.objects;
create policy "admins upload payment qr" on storage.objects
 for insert to authenticated with check (bucket_id='payment-qr' and coalesce(public.taj_is_admin(),false));
drop policy if exists "admins delete payment qr" on storage.objects;
create policy "admins delete payment qr" on storage.objects
 for delete to authenticated using (bucket_id='payment-qr' and coalesce(public.taj_is_admin(),false));

-- Allow the public payment page to read only the non-secret payment display configuration.
drop policy if exists "public read published site settings" on public.site_settings;
create policy "public read published site settings" on public.site_settings
 for select to anon,authenticated
 using (setting_key = any(array['popup','broadcast','shop_public','design','payment_config']));

create or replace function public.taj_payment_submission_insert_guard()
returns trigger language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare o public.shop_orders;
begin
 if new.customer_user_id is distinct from auth.uid() then raise exception 'Payment submission owner mismatch'; end if;
 select * into o from public.shop_orders
 where id=new.order_id and customer_user_id=auth.uid()
   and deleted_at is null and archived_at is null
 for update;
 if not found then raise exception 'Order not found for this account'; end if;
 if coalesce(o.amount,0)<=0 or abs(o.amount-new.amount_paid)>=0.01 then
   raise exception 'Payment amount must match the current order amount';
 end if;
 if coalesce(o.payment_status,'unpaid') in ('paid_upi','paid_at_counter','refunded') then
   raise exception 'This order is already marked as paid';
 end if;
 new.status:='submitted';
 new.submitted_at:=now();
 update public.shop_orders set payment_status='pending',payment_method='upi',updated_at=now() where id=o.id;
 insert into public.admin_alerts(alert_type,order_id,title,message)
 values('payment_submitted',o.id,'UPI payment proof submitted',
   coalesce(o.public_reference,o.id::text)||' · UTR '||new.utr_number);
 return new;
end; $$;
revoke all on function public.taj_payment_submission_insert_guard() from public,anon,authenticated;
drop trigger if exists taj_payment_submission_insert_guard_trigger on public.payment_submissions;
create trigger taj_payment_submission_insert_guard_trigger
 before insert on public.payment_submissions
 for each row execute function public.taj_payment_submission_insert_guard();

create or replace function public.taj_payment_submission_status_sync()
returns trigger language plpgsql security definer set search_path=public,auth,pg_temp as $$
declare o public.shop_orders;
begin
 if new.status is distinct from old.status then
   if not coalesce(public.taj_is_admin(),false) then raise exception 'Only an authorised admin can verify a payment'; end if;
   new.reviewed_at:=now();
   new.reviewed_by:=auth.uid();
   select * into o from public.shop_orders where id=new.order_id for update;
   if new.status='paid' then
     update public.shop_orders set payment_status='paid_upi',payment_method='upi',updated_at=now() where id=o.id;
   elsif new.status in ('rejected','cancelled') then
     update public.shop_orders set payment_status='unpaid',payment_method='upi',updated_at=now() where id=o.id;
   else
     update public.shop_orders set payment_status='pending',payment_method='upi',updated_at=now() where id=o.id;
   end if;
   if o.customer_user_id is not null then
     insert into public.customer_notifications(customer_user_id,title,message,notification_type,created_by)
     values(o.customer_user_id,'UPI payment update · '||coalesce(o.public_reference,o.id::text),
       case new.status
         when 'paid' then 'Your UPI payment was verified by TAJ COMMUNICATION.'
         when 'rejected' then 'Your payment proof could not be verified. Please contact the shop before submitting again.'
         when 'cancelled' then 'The submitted payment record was cancelled by the shop.'
         when 'under_review' then 'Your UPI payment proof is under review.'
         else 'Your UPI payment submission status was updated.'
       end,'order_update',auth.uid());
   end if;
   insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
   values(auth.uid(),'payment_submission_'||new.status,'payment_submission',new.id::text,
     jsonb_build_object('order_id',new.order_id,'utr_number',new.utr_number));
 end if;
 return new;
end; $$;
revoke all on function public.taj_payment_submission_status_sync() from public,anon,authenticated;
drop trigger if exists taj_payment_submission_status_sync_trigger on public.payment_submissions;
create trigger taj_payment_submission_status_sync_trigger
 before update on public.payment_submissions
 for each row execute function public.taj_payment_submission_status_sync();
