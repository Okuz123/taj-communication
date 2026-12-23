# TAJ COMMUNICATION — Production account & security starter

## Honest status
This package is still a static storefront prototype. The new SQL migration, authenticated order endpoint and Cloudflare Pages middleware are **backend starter code**, not a deployed backend. The current browser UI still uses localStorage for much of its order/catalogue/admin state. No real customer accounts, cross-device data, public domain, or IP dashboard becomes active until the steps below are completed and the UI is connected to these services.

## Architecture recommended
- Cloudflare Pages: public website hosting, HTTPS, custom domain, and edge middleware.
- Supabase: PostgreSQL, Auth, Storage and Edge Functions.
- Phone OTP: verified customer sign-in. Configure an SMS provider and rate limits; OTP costs and Indian telecom requirements may apply. Supabase documents phone OTP setup here: https://supabase.com/docs/guides/auth/phone-login
- Customer records: each account is a Supabase Auth user. `shop_orders.customer_user_id` links each order to its account. RLS lets customers read only their own orders.
- Admin: named individual accounts, MFA, role-based access. Remove the demo PIN login before launch.

## Files added
- `supabase/migrations/20261123_production_accounts_security.sql`: customer profiles, account-owned orders, consent history, order status history, admin audit table, owner-managed IP blocklist, restricted visitor IP logs and a 30-day purge function.
- `supabase/functions/create-order/index.ts`: JWT-protected order-creation endpoint; requires a verified signed-in phone account.
- `cloudflare/functions/_middleware.js`: Cloudflare Pages middleware starter that checks the edge-provided client IP against the exact-IP blocklist and logs HTML page views for 30 days. It does not log every static asset request.

## Setup sequence (adult shop owner / developer should do this)
1. Create a Supabase project and a Cloudflare Pages project. Do not paste passwords or secret keys into chat.
2. In Supabase SQL Editor, apply the existing `supabase/schema.sql`, then the new migration file. Apply to a test project first and take a backup.
3. Enable phone authentication and configure an SMS provider. Add rate limits and CAPTCHA/abuse controls. Test OTP and account recovery.
4. Create the first owner account privately, then insert that Auth user UUID into `public.admin_users` with role `owner`. Invite staff individually with least-privilege roles.
5. Deploy the `create-order` Edge Function using the Supabase CLI. Keep `verify_jwt = true`. Configure only server-side secrets in the Supabase project.
6. Deploy the site to Cloudflare Pages. The middleware is included at `functions/_middleware.js` in this package root; keep that path at the Cloudflare Pages project root. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as Cloudflare server-side secrets only. Never put the service-role key in browser JS, HTML, a public repo, or a ZIP distributed to customers.
7. Connect the browser app to Supabase using only the project URL and publishable/anon key, and implement Auth, account pages, orders, products, popup/design settings, customer consent and admin data screens. This front-end integration is still outstanding.
8. Add a custom domain in Cloudflare Pages → project → Custom domains. Buy/register a domain through a registrar, update DNS as directed, and wait for HTTPS certificate activation. Cloudflare docs: https://developers.cloudflare.com/pages/configuration/custom-domains/
9. Test with separate customer accounts and devices: customer A cannot see customer B's orders; staff cannot perform owner-only actions; blocked IP is denied at the edge; restore and backup work; deleted/expired visitor logs are purged.

## IP logs and blocking
The middleware uses Cloudflare's `CF-Connecting-IP` edge header rather than a browser-supplied IP field. It logs only HTML page requests and stores raw IPs for a 30-day window. Admin access is restricted by database RLS. The blocklist is exact-IP only; shared mobile networks, carrier-grade NAT, VPNs and changing addresses can cause false positives. Prefer temporary bans with a reason, expiry, audit entry, and an appeal/contact path. A block in the database only takes effect on the hosted site when the Cloudflare middleware is deployed. It does not work on `127.0.0.1` Termux.

## Privacy and security requirements
- Publish a clear privacy notice before collecting accounts, phone numbers, order histories or IP logs. Explain purposes, retention, contact details and user request process.
- Collect only information needed to fulfil an order or protect the service. Do not collect Aadhaar, PAN, OTP, UPI PIN, card credentials, or identity documents in ordinary website forms or WhatsApp.
- Do not use covert fingerprinting or infer a person's identity/location from IP. IP-derived network/provider data is approximate and not a verified SIM operator.
- Keep IP logs for the stated short period, restrict access, record admin access, and delete on schedule. Have an India-qualified adult business owner/legal professional review obligations under the DPDP Act and Rules before public launch. Official sources: https://www.indiacode.nic.in/ and https://www.meity.gov.in/.
- Configure CAPTCHA, request throttling, input validation, HTTPS, backups, restore tests, MFA, dependency updates, security alerts and incident response.
- Do not send marketing messages without separate, recorded opt-in. Provide a clear opt-out. Use approved WhatsApp Business channels/templates where applicable.

## Admin capabilities to implement in the connected dashboard
1. Shared order inbox and search
2. Customer accounts and order history
3. Customer profile correction workflow
4. Consent and unsubscribe records
5. Staff roles and permissions
6. Admin MFA and session revocation
7. Audit log of admin changes
8. Product/variant/stock manager
9. Supplier and purchase-order records
10. Price history
11. Product image library with rights/source tracking
12. Coupons and promotion scheduling
13. Popup/banner editor synced from database
14. Visitor analytics (aggregate first)
15. Short-retention security IP log viewer
16. Temporary IP block/unblock with expiry
17. Failed-login and rate-limit alerts
18. Support tickets
19. Order status history and staff assignment
20. Export/delete customer data workflow
21. Backup/restore manager
22. Error/health dashboard
23. Multi-branch support
24. WhatsApp opt-in campaign manager
25. Privacy notice/policy version manager

The roadmap in `ADMIN-FEATURE-ROADMAP.md` remains a planning list. Features above are not represented as already implemented in the front end.
