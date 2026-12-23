-- TAJ COMMUNICATION V19: fix customer_profiles table privileges
-- Run once in Supabase Dashboard > SQL Editor. Safe to re-run.
-- GRANT permits the SQL operation; RLS policies below still restrict each row to its owner/admin.
begin;

alter table public.customer_profiles enable row level security;

-- PostgREST needs table privileges in addition to matching RLS policies.
grant usage on schema public to authenticated;
grant select, insert, update on table public.customer_profiles to authenticated;

-- Customers may only access their own profile. Admins may read profiles for administration.
drop policy if exists "customer reads own profile" on public.customer_profiles;
create policy "customer reads own profile"
  on public.customer_profiles for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "customer inserts own profile" on public.customer_profiles;
create policy "customer inserts own profile"
  on public.customer_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "customer updates own profile" on public.customer_profiles;
create policy "customer updates own profile"
  on public.customer_profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "admins read customer profiles" on public.customer_profiles;
create policy "admins read customer profiles"
  on public.customer_profiles for select to authenticated
  using (public.taj_is_admin());

commit;
notify pgrst, 'reload schema';
