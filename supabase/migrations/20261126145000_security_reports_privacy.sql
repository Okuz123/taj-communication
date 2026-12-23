-- TAJ COMMUNICATION V42 — privacy-minimised visitor records and admin security reports.
begin;

-- Stop retaining raw visitor IP addresses. Keep historical visit counts and timestamps.
update public.visitor_events set ip_address = null where ip_address is not null;

create or replace function public.taj_privacy_strip_visitor_ip()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  new.ip_address := null;
  return new;
end;
$$;
revoke all on function public.taj_privacy_strip_visitor_ip() from public, anon, authenticated;
drop trigger if exists taj_privacy_strip_visitor_ip_trigger on public.visitor_events;
create trigger taj_privacy_strip_visitor_ip_trigger
before insert or update of ip_address on public.visitor_events
for each row execute function public.taj_privacy_strip_visitor_ip();

-- Reports are written only by the authenticated, admin-verified Edge Function.
create table if not exists public.security_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by uuid not null references auth.users(id) on delete restrict,
  severity text not null check (severity in ('critical','warning','info')),
  status text not null default 'open' check (status in ('open','acknowledged','resolved')),
  summary text not null check (char_length(summary) between 1 and 200),
  checks jsonb not null default '[]'::jsonb check (jsonb_typeof(checks) = 'array')
);
create index if not exists security_reports_created_idx on public.security_reports(created_at desc);
create index if not exists security_reports_status_idx on public.security_reports(status, created_at desc);
alter table public.security_reports enable row level security;
revoke all on public.security_reports from anon, authenticated;
grant select, update on public.security_reports to authenticated;
grant select, insert on public.security_reports to service_role;

drop policy if exists "admins read security reports" on public.security_reports;
create policy "admins read security reports"
on public.security_reports for select to authenticated
using (public.taj_is_admin());

drop policy if exists "admins update security reports" on public.security_reports;
create policy "admins update security reports"
on public.security_reports for update to authenticated
using (public.taj_is_admin())
with check (public.taj_is_admin());

-- A report also appears in the existing admin alert feed.
create or replace function public.taj_security_report_admin_alert()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  insert into public.admin_alerts(alert_type, title, message)
  values (
    'security_report',
    'Website security report',
    left(new.summary, 180) || ' · Severity: ' || new.severity
  );
  return new;
end;
$$;
revoke all on function public.taj_security_report_admin_alert() from public, anon, authenticated;
drop trigger if exists taj_security_report_admin_alert_trigger on public.security_reports;
create trigger taj_security_report_admin_alert_trigger
after insert on public.security_reports
for each row execute function public.taj_security_report_admin_alert();

commit;
