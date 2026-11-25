-- TAJ V28: allow the Cloudflare service role to perform the limited
-- server-side visitor logging and IP-blocklist lookup used by middleware.
-- No browser/anon/authenticated grants are added.
begin;
grant select, insert on table public.visitor_events to service_role;
grant select on table public.ip_blocklist to service_role;
commit;
