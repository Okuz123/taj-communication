# TAJ COMMUNICATION — full admin audit (V25)

Audit date: 2026-11-25
Repository: 100 tracked files on main at audit time.

## Verified implementation status

The admin screen is a mixture of two different systems: some customer account actions use Supabase, while many other tabs are still local browser demos. This is why changes made on one phone are not visible on another phone.

### Currently cloud-backed or partly cloud-backed
- Supabase Auth sign-in and server-checked admin role.
- Customer profile listing, block/unblock, delete/archive, transfer and profile order editing (V21–V23).
- Customer registration profile fields include name, email, phone, city/state when entered, device category and browser category.
- Supabase schema includes products, orders, customer consent, order messages, audit logs and visitor event tables.
- Database policies restrict customer profiles and order messages to the owning customer/admin roles.

### Still local-only / not production-wide
- Main admin dashboard totals and order list read Store.all() from localStorage.
- Order status dropdowns, order deletion/recycle bin and PDF exports operate on local Store records.
- Customer inbox and replies use local Store message arrays; they do not read/write order_messages.
- Product editor reads/writes Catalogue local storage, despite a products table existing.
- Design studio and logo upload save to localStorage.
- Popup designer saves taj.promo.popup in localStorage; public popup reads that same local key.
- Live broadcast saves taj.broadcast.v1 in localStorage; public banner reads the same local key.
- Customer updates are written to local TajNotifications storage, not the shared notification table.
- Visitor analytics are local browser counters. The dashboard itself labels them "this device only".
- Reports, recycle bin, audit activity, backup/import/export and legacy customer directory are browser-local.
- Shop details save through the local Shop data module.
- Separate admin.html is still in the repository and needs a route/dependency review before retiring it.

## V25 database foundation added on this branch

Migration: supabase/migrations/20261125_v25_shared_admin_publishing.sql

Adds:
- site_settings table with public read only for explicitly public keys and admin-only writes;
- customer_notifications table with customer-own read access;
- guarded admin RPC to create an in-app notice for all registered customer profiles;
- guarded order status update RPC with status history and audit logging;
- explicit grants for the existing cloud message/history and product tables.

This migration is a database foundation, not proof that all admin tabs are converted. The frontend adapters and live tests still have to be completed before describing popup, broadcast, notifications, orders, products or analytics as working across all devices.

## Recommended full production admin structure

1. Overview: cloud totals, pending work, sales summary, stock alerts and live activity.
2. Orders & service desk: recharge, new SIM, porting, phone, EMI, guest enquiries; filters; assign staff; status history; tracking; internal notes; receipts.
3. Customer CRM: registered profile, verified contact fields, consent, account state, customer's cloud orders and message threads.
4. Inbox: per-order private customer messages, replies and delivery state.
5. Broadcast centre: website announcement, popup ON/OFF, start/end time, audience, preview and publish history.
6. Product inventory: shared products, price, stock, variants, images, availability and publish status.
7. SIM/recharge operations: operator and circle recorded only when customer/admin provides or verifies it; no pretending browser can read a SIM's carrier.
8. Analytics: aggregated page views, referral and device/browser category with a privacy notice and limited retention.
9. Reports: server-side totals and exports, role-gated.
10. Staff/security: owner/admin/staff roles, least privilege, audit logs, session management and backup/restore.

## Privacy and technical limits

- A website cannot reliably read a phone's SIM operator or the user's exact phone model. Browser/device category is an estimate from user-agent metadata; it should be labelled as such.
- IP addresses are personal data. If server-side security logs are enabled, disclose the purpose, restrict access and set a short retention period. Do not build covert fingerprinting.
- Never expose Supabase service-role keys in browser JavaScript.
- Bulk marketing requires recorded opt-in and opt-out. In-account service notifications are not SMS/WhatsApp.
- Customer passwords, OTPs and authentication tokens must never be displayed in the admin.

## Verification still needed

Repository inspection cannot verify the live Supabase project's actual rows, RLS state, Auth email-confirmation configuration, Edge Function secrets, Cloudflare deployment or a real Android browser. Each migrated module needs staging tests with test accounts/orders before production rollout.
