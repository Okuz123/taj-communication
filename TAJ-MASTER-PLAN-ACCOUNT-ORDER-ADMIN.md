# TAJ COMMUNICATION — master implementation plan

## Customer experience
1. Public visitors can browse catalogue, services, contact details and offers without an account.
2. Registration uses name, mobile number, optional email and password (no OTP requirement in the requested UX). Add a secure password-reset process before public launch.
3. Login is required before placing recharge, SIM, phone, EMI or other order requests.
4. If a visitor submits an order while logged out, preserve the form in that browser session, prompt Login / Create account, then return them to the form after successful login.
5. Each authenticated order belongs to the signed-in account. Customers can view their own order history and request permitted edits/cancellations.
6. Guest browsing and non-order contact/enquiry links remain accessible.

## Admin experience
- Overview: orders, pending requests, registered customers, guest enquiries, stock alerts and broadcast status.
- Accounts: search accounts, view profile/contact/creation date/order counts, disable/enable account, review related orders. Never display password or password hash.
- Orders: view full order details, search/filter, status timeline, add internal notes, assign staff, request customer clarification, approve/reject edit requests, export business reports.
- Broadcast: publish a scrolling top-of-site notice, choose icon/message, schedule start/end, preview, pause and remove. Production broadcasts must be stored in shared database/realtime service.
- Design studio: logo, red/white theme, typography, cards, spacing, navigation, page sections, popup and mobile preview.
- Catalogue: product CRUD, categories, model details, image rights/credits, stock, pricing, availability and archive.
- Customer care: support tickets, message history, contact preferences, consent and opt-out.
- Security: staff roles, MFA, admin audit log, rate limits, abuse reports, temporary blocks, backup and restore.

## 60 admin feature roadmap
1 Dashboard KPIs; 2 live order inbox; 3 order search; 4 order filters; 5 order detail view; 6 status timeline; 7 internal notes; 8 staff assignment; 9 edit-request approvals; 10 cancellation workflow; 11 customer directory; 12 account detail view; 13 account block/unblock; 14 password reset support; 15 customer tags; 16 customer segments; 17 consent history; 18 unsubscribe management; 19 guest enquiry inbox; 20 guest-to-account merge workflow; 21 CSV export; 22 PDF reports; 23 daily sales report; 24 monthly report; 25 service-wise report; 26 pending-order alerts; 27 stock management; 28 low-stock alerts; 29 product CRUD; 30 product image manager; 31 brand/category manager; 32 pricing manager; 33 promotion manager; 34 coupon manager; 35 broadcast composer; 36 broadcast preview; 37 broadcast scheduler; 38 broadcast expiry; 39 announcement history; 40 popup designer; 41 popup preview; 42 page builder; 43 theme editor; 44 navigation editor; 45 homepage section editor; 46 mobile layout preview; 47 staff roles; 48 permission matrix; 49 admin MFA; 50 admin session list; 51 audit log; 52 security event log; 53 rate-limit settings; 54 temporary IP blocklist; 55 backup scheduler; 56 restore testing; 57 data-retention controls; 58 privacy request workflow; 59 support ticket inbox; 60 multi-branch settings.

## Production architecture
- Frontend hosting: Cloudflare Pages or equivalent, custom domain and HTTPS.
- Authentication: hosted email/password or phone/password-capable auth. No OTP is required by the requested customer UX, but recovery and account abuse protection still need design. Do not build a DIY password database in frontend JavaScript for public use.
- Database: Supabase/Postgres or equivalent. Tables: profiles, orders, order_items, order_events, order_edit_requests, products, inventory, guest_enquiries, broadcasts, support_tickets, admin_roles, audit_events, consent_records.
- Authorization: database row-level security. A customer can read/update only their own profile and read only their own orders. Admin permissions are enforced server-side, not by hiding buttons.
- Admin access: owner and staff roles, least privilege, MFA for administrators, audit every sensitive action.
- Orders: create via validated server endpoint; derive customer ID from authenticated session, never trust a submitted account ID.
- Broadcasts: shared database record and realtime subscription so every visitor receives current active announcement.
- Monitoring: privacy notice, minimised event collection, limited retention, restricted access, incident process and rate limiting.
- Backups: automated backups, restore tests, export procedure and retention policy.

## Launch checklist
- Adult business owner controls domain, hosting, payment and messaging provider accounts.
- Replace local demo admin PIN with hosted admin authentication and MFA.
- Connect frontend forms to authenticated server endpoints.
- Enable row-level security on every exposed table and test policies with separate customer accounts.
- Test that customer A cannot read customer B's profile/orders.
- Test guest order submission is blocked and form values survive login.
- Test order edit permissions and status history.
- Test broadcast publish/update/expiry on multiple devices.
- Add privacy notice, terms, customer support and data retention/deletion process.
- Use authorised product images and confirm commercial usage rights.
- Test mobile accessibility, backups, recovery, rate limits and error handling before public launch.
