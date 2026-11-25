-- TAJ COMMUNICATION V20: sync Supabase Auth registrations into customer_profiles
-- Safe to run once; also repairs profiles for users who registered before this trigger existed.
begin;

alter table public.customer_profiles
  add column if not exists display_name text,
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.customer_profiles enable row level security;
grant usage on schema public to authenticated;
grant select, insert, update on table public.customer_profiles to authenticated;

drop policy if exists "customer reads own profile" on public.customer_profiles;
create policy "customer reads own profile"
  on public.customer_profiles for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "customer inserts own profile" on public.customer_profiles;
create policy "customer inserts own profile"
  on public.customer_profiles for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "customer updates own profile" on public.customer_profiles;
create policy "customer updates own profile"
  on public.customer_profiles for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "admins read customer profiles" on public.customer_profiles;
create policy "admins read customer profiles"
  on public.customer_profiles for select to authenticated
  using (public.taj_is_admin());

create or replace function public.taj_sync_customer_profile_from_auth()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  profile_name text;
  profile_phone text;
begin
  profile_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), '')
  );
  profile_phone := nullif(regexp_replace(coalesce(new.raw_user_meta_data ->> 'phone', ''), '[^0-9]', '', 'g'), '');

  insert into public.customer_profiles (user_id, display_name, email, phone, created_at, updated_at)
  values (new.id, profile_name, lower(new.email), profile_phone, coalesce(new.created_at, now()), now())
  on conflict (user_id) do update
    set display_name = coalesce(excluded.display_name, public.customer_profiles.display_name),
        email = coalesce(excluded.email, public.customer_profiles.email),
        phone = coalesce(excluded.phone, public.customer_profiles.phone),
        updated_at = now();

  return new;
end;
$$;

revoke all on function public.taj_sync_customer_profile_from_auth() from public, anon, authenticated;

drop trigger if exists taj_auth_user_customer_profile_sync on auth.users;
create trigger taj_auth_user_customer_profile_sync
  after insert or update of email, raw_user_meta_data on auth.users
  for each row execute function public.taj_sync_customer_profile_from_auth();

-- Backfill Auth users that already exist, including users who have not logged in since V20.
insert into public.customer_profiles (user_id, display_name, email, phone, created_at, updated_at)
select
  u.id,
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''),
           nullif(trim(u.raw_user_meta_data ->> 'name'), '')),
  lower(u.email),
  nullif(regexp_replace(coalesce(u.raw_user_meta_data ->> 'phone', ''), '[^0-9]', '', 'g'), ''),
  coalesce(u.created_at, now()),
  now()
from auth.users u
on conflict (user_id) do update
  set display_name = coalesce(excluded.display_name, public.customer_profiles.display_name),
      email = coalesce(excluded.email, public.customer_profiles.email),
      phone = coalesce(excluded.phone, public.customer_profiles.phone),
      updated_at = now();

commit;
