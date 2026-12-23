# TAJ COMMUNICATION — online deployment plan

## What is ready in this package
- Existing responsive storefront and local admin demo.
- Premium navy, champagne-gold and ivory visual refresh.
- Local demo visitor/page-view counter in Admin → Visitors. It counts only this browser/device.
- Hosted PostgreSQL schema starter in `supabase/schema.sql` for products, admin roles, anonymous aggregate events and orders.

## What is not connected yet
The storefront currently saves products, orders, popup settings and admin demo state in browser storage. The SQL file is a backend schema starter, not a live connection. A Supabase project, Auth setup, storage bucket, server/Edge Functions and front-end API integration are still required before public launch. Do not advertise the demo visitor counter as total website traffic.

## Recommended production architecture
1. Supabase Auth for named admin accounts; create the first owner account privately and insert its user UUID into `admin_users` using the SQL editor.
2. PostgreSQL tables from `supabase/schema.sql` for catalogue, orders and analytics.
3. Supabase Storage bucket for product photos. Upload only images TAJ owns or is licensed to publish.
4. Edge Functions/server endpoints for customer order submission, validation, spam/rate limits and any privileged operations.
5. Admin-only analytics queries. Keep public events anonymous; do not store IP addresses, device fingerprints or precise location. Add a clear privacy notice and retention policy.
6. Connect the front end to Supabase using only the public anon key and RLS. Never include a service-role key, database password or admin secret in HTML/JavaScript.
7. Test on a staging URL, then deploy to a production domain with HTTPS and backups.

## Product catalogue data
Do not scrape retailer/manufacturer sites or copy image galleries without permission. Import product facts from an authorised provider or official manufacturer pages, keep the source URL and verification status, and require admin review before publishing. India variants, RAM/storage combinations, launch dates, warranty and shop price must be checked separately. An automated feed cannot guarantee every model or current retail price.

## Termux test
This is a static local demo and needs no Node packages:

```sh
pkg update -y
pkg install python unzip -y
cd /storage/emulated/0/Download
unzip -o TAJ-COMMUNICATION-PREMIUM-TERMUX-TEST.zip -d taj-communication
cd taj-communication/shop-app
python -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080` in the same phone's browser. Admin is `#/admin`. Demo PIN is `123456`; it is not secure and must never be used on a public deployment. Local browser storage and visitor counts do not sync to other phones. Keep the server running while testing; stop it with Ctrl+C.

## Before public launch
- Replace demo PIN login with Supabase Auth and server-enforced roles.
- Connect all catalogue/order/settings/recycle-bin operations to the hosted database.
- Add image upload storage and access rules.
- Connect hosted analytics and show aggregate counts in the admin dashboard.
- Configure domain, HTTPS, backups, error monitoring, privacy notice and retention.
- Test access controls, form validation, rate limiting, restore/export and mobile browsers.
- Remove demo credentials and all test customer records.
