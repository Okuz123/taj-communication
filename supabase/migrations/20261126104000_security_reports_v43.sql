-- V43: private admin security reports and dashboard alerts
create table if not exists public.security_reports (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid not null references auth.users(id) on delete cascade,
  severity text not null default 'info' check (severity in ('info','warning','critical')),
  status text not null default 'open' check (status in ('open','reviewing','resolved')),
  summary text not null check (char_length(summary) between 1 and 240),
  checks jsonb not null default '[]'::jsonb check (jsonb_typeof(checks) = 'array'),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id) on delete set null,
  admin_note text
);

create index if not exists security_reports_created_at_idx
  on public.security_reports (created_at desc);
create index if not exists security_reports_status_created_idx
  on public.security_reports (status, created_at desc);

alter table public.security_reports enable row level security;
revoke all on public.security_reports from anon;
revoke all on public.security_reports from authenticated;
grant select, insert, update on public.security_reports to authenticated;

drop policy if exists "admins read security reports" on public.security_reports;
create policy "admins read security reports"
  on public.security_reports for select to authenticated
  using (public.taj_is_admin());

drop policy if exists "admins submit security reports" on public.security_reports;
create policy "admins submit security reports"
  on public.security_reports for insert to authenticated
  with check (public.taj_is_admin() and actor_user_id = (select auth.uid()));

drop policy if exists "admins update security reports" on public.security_reports;
create policy "admins update security reports"
  on public.security_reports for update to authenticated
  using (public.taj_is_admin())
  with check (public.taj_is_admin());

comment on table public.security_reports is
  'Private admin-only diagnostics reports. Contains sanitized check summaries; never store IPs, credentials, tokens or full request URLs.';

-- Each authorised report also creates a dashboard alert. The trigger function
-- is not exposed as an API operation and uses a fixed search_path.
create or replace function public.taj_security_report_alert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.admin_alerts (alert_type, title, message, created_at)
  values (
    'security_report',
    'Security diagnostics: ' || upper(new.severity),
    left(new.summary, 500),
    new.created_at
  );
  return new;
end;
$$;

revoke all on function public.taj_security_report_alert() from public, anon, authenticated;
drop trigger if exists security_report_admin_alert on public.security_reports;
create trigger security_report_admin_alert
  after insert on public.security_reports
  for each row execute function public.taj_security_report_alert();

notify pgrst, 'reload schema';
