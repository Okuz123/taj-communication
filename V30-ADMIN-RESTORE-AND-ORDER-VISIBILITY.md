# TAJ COMMUNICATION — V30 admin restoration and order visibility repair

Date: 2026-11-26

## Goals

Preserve the established TAJ customer-facing pages and familiar admin sections. Improve the admin styling without replacing the original navigation with a 50+ shortcut wall or adding unnecessary complexity.

## Changes in this branch

- Removed the V29 58-shortcut wall from the overview. The dashboard returns to its cloud metrics, order alerts, recent orders and service mix.
- Restored the familiar admin sections: Orders, Customer inbox, Customers, Accounts, Data PDF, Live broadcast, Customer updates, Design studio, Popup designer, Offers & consent, Visitors, Products, Recycle Bin, Shop details, Reports, Users & privacy, Site security, Backup & reset and Legacy orders.
- Added/retained the Support tickets, Payments, Coupons, Settings, Security logs and CMS navigation labels. Support and payment pages use real data where available; Coupons and CMS remain clearly unconnected until their backend workflows are implemented.
- The payment register opens the cloud order detail where an authorised admin can record counter-verified payment status/method. It does not process online payments or refunds.
- The support page reads the existing RLS-protected guest_enquiries table and provides a WhatsApp follow-up link. Guest enquiries are kept separate from registered customer profiles.
- Product category choices are now only Phone and Accessory. SIM and recharge remain service requests, not catalogue products.
- Cloud order cards display the customer's name, contact number and email when available. Order detail continues to show profile, order details, status history, payment record and private account messages.
- EMI order detail explicitly shows the customer's preferred finance provider and requested tenure. Existing provider choices remain DMI Finance, Chola Finance, TVS Credit, Bajaj Finance, Axio Finance and Other Finance Provider; these are preferences only and do not imply lender approval.
- Phone catalogue WhatsApp actions now route through the phone detail page. A signed-in customer request is saved to the authenticated Supabase order endpoint first, linked to their profile, and only then opens the WhatsApp confirmation. The saved record includes customer account ID/email/name/contact and selected phone details.
- The order bridge now uses the customer's profile contact number for recharge callback contact (while preserving the recharge destination number in order details). If the cloud save fails, it does not open WhatsApp and falsely imply that the shared admin has received the request.
- The public broadcast marquee displays the message once rather than repeating the same text twice.
- Visitor reporting continues to show broad device/browser categories and masked network IPs. The middleware stores masked network addresses with a 30-day expiry; no covert fingerprinting or exact handset identification is used.
- Asset versions are bumped to V30 to avoid stale browser caches.
- The admin retains the V28 responsive shell isolation and has a cleaner TAJ red/white style while keeping the established navigation.

## Live Supabase observations before this change

- `shop_orders`: 0 rows
- `guest_enquiries`: 0 rows
- `customer_profiles`: 2 rows
- `visitor_events`: 8 rows
- `site_settings`: 3 rows
- `create-order` Edge Function: ACTIVE, version 3, JWT verification enabled
- The `guest_enquiries` table has admin SELECT and UPDATE RLS policies.

The admin's empty order list therefore reflects an empty cloud order table, not a filter hiding existing cloud orders. Prior browser-local requests remain device-local legacy records and are not silently imported or claimed as cloud orders.

## Verification performed

- JavaScript syntax checks passed for `views.js`, `taj-order-bridge.js` and `taj-admin-cloud-v27.js`.
- Static checks confirmed phone enquiry cloud-save-before-WhatsApp behavior, profile contact details, phone/accessory product categories, single broadcast text, restored admin navigation, payments/support pages, finance details, V30 asset versions and responsive shell isolation.
- No customer records or database schema were modified.

## Still required before production approval

- Deploy a Cloudflare Pages preview from this branch.
- Test using a separate customer test account and the authorised admin account: phone enquiry, SIM, recharge, EMI, customer order history, admin order list, private inbox, popup, broadcast, product publishing and mobile drawer.
- Confirm the Supabase Edge Function's allowed origin and server-side secrets are configured for the deployed Pages domain.
- Confirm a real test order appears in `shop_orders` and `admin_alerts` before enabling the public production flow.
- Review the preview on phone, tablet and desktop.

No real customer data is to be used for test submissions. WhatsApp remains a manual handoff: the customer must press Send in WhatsApp.
