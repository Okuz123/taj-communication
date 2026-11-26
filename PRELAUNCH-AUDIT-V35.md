# TAJ COMMUNICATION — V35 pre-launch audit

Audit date: 2026-11-26  
Review branch: `fix/customer-experience-and-shared-publishing-v35`

## Changes in this review branch

- Connected the public website to the shared Supabase `site_settings` and `products` records through an exported `TAJ_CLOUD_V27` public-settings bridge.
- Made the public header use the shared broadcast setting instead of the older browser-local broadcast value.
- Removed the duplicate broadcast insertion in the page chrome. The banner now renders once and the message itself is not repeated in a marquee.
- Connected the shared popup settings to public page startup, with the existing schedule, audience and frequency checks.
- Merged published cloud phone products into the public catalogue while retaining the existing built-in catalogue.
- Updated order tracking to search the signed-in customer's shared cloud orders as well as unsynced device-only requests. Synced local copies are excluded from the device-only results to prevent duplicate cards.
- Added a customer Alerts shortcut with an unread count, linking to the account notification inbox.
- Added a bottom-right Contact TAJ control with WhatsApp and phone contact options.
- Restyled the customer account dashboard, notice cards, tracking cards and small-screen alert/contact controls.
- Added an Overview tab to the admin workspace.
- Changed the admin Accounts tab to show shared Supabase profiles and their cloud order history, rather than presenting the old browser-local account manager as the main accounts view.
- Changed Data PDF / exports to use cloud orders, cloud customer profiles and cloud products.
- Updated stale privacy guidance to describe the current shared database and visitor analytics accurately; clarified that the legacy Shop Details editor remains browser-local.

## Static checks completed

- All 13 JavaScript files referenced by `index.html` parse successfully with JavaScript syntax checks.
- Modified CSS has balanced braces.
- The customer order tracking code calls the authenticated `TAJ_ORDERS.mine()` path and filters synced device copies.
- The admin action audit found handlers for the concrete `data-act` actions and generated action buttons; the remaining dynamic action token is the generic button helper placeholder.
- Public reads for `site_settings` and `products`, and authenticated reads/updates for customer notifications and reads for customer orders/messages, have the required table grants and RLS policies.
- Admin SECURITY DEFINER RPCs reviewed in the database all include an admin-role check before performing privileged actions. Trigger functions are not executable by anon/authenticated clients.
- The deployed `create-order` Edge Function is active at version 5 with JWT verification enabled.

## Existing product boundaries — do not present these as connected integrations

- Recharge and SIM requests are shop enquiries; no mobile operator activation/recharge API is connected.
- EMI is an application/enquiry workflow; no lender approval or loan-processing integration is connected.
- Payments are manual counter records only. There is no online payment gateway or automated refund integration.
- WhatsApp remains a customer-initiated handoff. The site does not send automatic WhatsApp messages or SMS.
- Support Tickets currently displays records in `guest_enquiries`; it is not an external helpdesk integration.
- Offers & Consent reads older browser-local request records. WhatsApp opens a draft for staff review and manual sending.
- Legacy Orders are browser-local records and must be explicitly synced by the customer before they appear in cloud orders.
- Shop Details remains a legacy browser-local editor; it is not yet a shared cloud shop-profile editor.
- No staff-role management screen is implemented. Server-side admin RPCs enforce the existing `admin_users` role checks.
- Site Security is guidance for hosting/domain configuration, not a live security-control console.

## Supabase security and performance follow-ups

- Supabase's security advisor reports leaked-password protection is disabled. Enable it in Supabase Auth settings before production launch.
- The advisor reports RLS-enabled tables `admin_users` and `order_request_attempts` have no direct RLS policies. Current access is intentionally via privileged helper/service-role paths; keep those tables inaccessible to ordinary client roles.
- Performance advisor warnings remain for indexes/policy planning and should be reviewed before larger customer/order volumes.

## Required manual verification before production

1. On a Cloudflare preview, test register, email confirmation (if enabled), login, logout, password reset and blocked-account handling.
2. Submit one controlled test recharge, SIM, phone and EMI enquiry with the test account. Confirm each appears once in customer history and admin Orders.
3. Test syncing an older local request; confirm the same request is not duplicated and that the original local reference is retained.
4. Test cloud tracking by public reference, tracking code and the signed-in account's mobile number. Confirm one result per cloud order.
5. Publish a harmless test broadcast, popup and design change in preview only. Confirm each appears once on a separate browser/device.
6. Publish a test in-account notification in preview. Confirm the alert count, read state and account inbox work.
7. Test admin order details, status updates, private messages, product create/edit/hide, customer details, recycle/restore, exports and backup with test records only.
8. Test mobile, tablet and desktop layouts, keyboard navigation and focus states.
9. Review privacy wording and confirm the configured visitor-event retention period.
10. Confirm Cloudflare preview build and authenticated end-to-end checks before merging or deploying.

## Safety of this audit

No customer profile, order, notification, product or visitor record was created, edited or deleted during this audit. No broadcast was sent. This review branch is not a production deployment.
