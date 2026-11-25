-- TAJ COMMUNICATION V17: customer profile phone + self-registration permissions
-- Run this in Supabase Dashboard > SQL Editor > New query.
begin;

alter table public.customer_profiles
  add column if not exists phone text;

drop policy if exists "customer inserts own profile" on public.customer_profiles;
create policy "customer inserts own profile"
  on public.customer_profiles
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "customer reads own profile" on public.customer_profiles;
create policy "customer reads own profile"
  on public.customer_profiles
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "customer updates own profile" on public.customer_profiles;
create policy "customer updates own profile"
  on public.customer_profiles
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Admins can view customer profiles through the existing secure role function.
drop policy if exists "admins read customer profiles" on public.customer_profiles;
create policy "admins read customer profiles"
  on public.customer_profiles
  for select
  to authenticated
  using (public.taj_is_admin());

commit;

NOTIFY pgrst, 'reload schema';
