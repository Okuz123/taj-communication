-- TAJ COMMUNICATION V32 — recoverable customer account archive
-- Existing customer logins are preserved; this replaces permanent deletion in the Accounts UI.
create or replace function public.taj_admin_archive_customer(p_user_id uuid)
returns boolean language plpgsql security definer
set search_path = public, auth, pg_temp as $function$
begin
  if not coalesce(public.taj_is_admin(), false) then raise exception 'Not authorised'; end if;
  if p_user_id is null then raise exception 'Customer ID is required'; end if;
  if exists (select 1 from public.admin_users where user_id = p_user_id) then
    raise exception 'Admin accounts cannot be archived as customers';
  end if;
  update public.customer_profiles
     set is_blocked = true, blocked_at = now(),
         blocked_reason = 'ACCOUNT_ARCHIVED', updated_at = now()
   where user_id = p_user_id;
  if not found then raise exception 'Customer account not found'; end if;
  insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
  values(auth.uid(),'customer_account_archived','customer',p_user_id::text,jsonb_build_object('recoverable',true));
  return true;
end; $function$;

create or replace function public.taj_admin_restore_customer(p_user_id uuid)
returns boolean language plpgsql security definer
set search_path = public, auth, pg_temp as $function$
begin
  if not coalesce(public.taj_is_admin(), false) then raise exception 'Not authorised'; end if;
  if p_user_id is null then raise exception 'Customer ID is required'; end if;
  update public.customer_profiles
     set is_blocked = false, blocked_at = null, blocked_reason = null, updated_at = now()
   where user_id = p_user_id and is_blocked = true and blocked_reason = 'ACCOUNT_ARCHIVED';
  if not found then raise exception 'Recoverable archived account not found'; end if;
  insert into public.admin_audit_logs(actor_user_id,action,target_type,target_id,details)
  values(auth.uid(),'customer_account_restored','customer',p_user_id::text,jsonb_build_object('login_preserved',true));
  return true;
end; $function$;

revoke all on function public.taj_admin_archive_customer(uuid) from public, anon;
revoke all on function public.taj_admin_restore_customer(uuid) from public, anon;
grant execute on function public.taj_admin_archive_customer(uuid) to authenticated;
grant execute on function public.taj_admin_restore_customer(uuid) to authenticated;
notify pgrst, 'reload schema';
