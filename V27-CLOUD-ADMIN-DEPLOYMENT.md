# V27 — TAJ COMMUNICATION cloud admin workspace

## What this branch changes

- Replaces the old admin presentation with a responsive, colourful workspace for phone, tablet and desktop.
- Adds cloud-backed overview, orders, customer profiles, order inbox, product catalogue, popup, shared design settings, broadcast, customer notifications, visitor analytics, cloud order recycle bin, CSV/PDF reports and a downloadable JSON cloud backup.
- Adds individual customer order threads. Admin replies create a notification for that order's customer only; customer replies create a shop alert.
- Adds new-order alerts created by a database trigger and polled while the admin panel is open.
- Preserves customer WhatsApp handoff. The authenticated request is saved to Supabase first; the customer still has to press Send in WhatsApp.
- Persists item/service details in `shop_orders.order_details`.
- Preserves local historical orders under a clearly labelled local-only archive.
- Exposes shared product records to the storefront catalogue.
- Publishes shared popup, brand colour/logo and broadcast settings from Supabase.
- Records only a coarse IP network and broad OS/browser category for visitor analytics; the separate IP blocklist check is not used to build visitor profiles.

## Required deployment steps

1. Apply the V25 migration first if it has not already been applied.
2. Confirm all V27 prerequisites exist, then apply `supabase/migrations/20261125_v27_cloud_admin_workspace.sql` in a staging Supabase project first. The migration now stops early with a clear error if required V25/base tables are missing.
3. Deploy the updated `create-order` Edge Function with Supabase CLI: `supabase functions deploy create-order`.
4. Test with a separate customer test account and admin account in staging before merging. After validation and owner approval, merge this PR; Cloudflare Pages should build the new frontend from `main`.

## Important workflow facts

- Payment status/method can be recorded manually after counter verification; this does not charge a card, process a gateway transaction or issue a refund. The WhatsApp message is opened with the order details; the customer must manually press Send. The website cannot silently send WhatsApp.
- EMI remains an enquiry for the shop to review. It is not lender approval or an automated repayment system.
- Recharge/SIM requests are not completed by the website. Provider confirmation is still required.
- Dashboard totals are order counts and completed request values, not verified payment settlements or cash revenue.
- Existing browser-local historical orders are not automatically imported into Supabase; the Legacy orders tab keeps them visible on the device where they exist.
- Visitor analytics are Cloudflare server-recorded HTML page requests, not exact concurrent users or every in-app hash route change. The stored visitor IP is reduced to a coarse network address, and raw user-agent strings are reduced to broad OS/browser categories. Logs carry a 30-day expiry and expired rows are purged when admin analytics is opened.
- Customer profile device fields are broad device/browser categories, not exact handset model or SIM operator. Visitor IP records are not a login-IP history linked to individual profiles.

## Not connected in V27

The following are deliberately marked as not connected rather than represented by non-working buttons: online payment gateways/refunds/settlements, operator recharge and SIM activation APIs, automated email/SMS, lender integrations and KYC document storage, support ticket assignment, coupon engine, staff roles/2FA, and CMS page publishing. Each needs a real provider configuration, schema, server-side integration and tests.

## Security

- Admin reads and writes are gated by `taj_is_admin()` and RLS.
- New order and customer message alerts are written by database triggers.
- Admin order editing, order deletion/restore, customer delete/transfer and private message send use guarded RPCs.
- No browser service-role key, password display, covert fingerprinting, precise location collection or user impersonation is added.
- IP addresses are personal data; the public privacy notice discloses server logging and retention. Business owner should review local legal requirements before launch.

## Verification still required

This branch has not been deployed to the live Cloudflare Pages site or tested against the live Supabase project from this environment. JavaScript syntax and repository-level checks must pass before staging validation; a successful preview build alone does not prove database compatibility. Validate the migration, Edge Function deployment, RLS, order creation, WhatsApp handoff, status notifications, customer messages, deletion/restore, product publishing and mobile layout using test accounts before treating V27 as production-ready.
