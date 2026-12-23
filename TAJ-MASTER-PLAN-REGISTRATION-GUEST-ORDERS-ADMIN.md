# TAJ COMMUNICATION — Master Product & Launch Plan

**Project status:** Front-end account page foundation added; production authentication and shared-data connection are not active yet.

## 1. Customer journeys

### Guest visitor (no account required)
- Browse home, catalogue, services, recharge and contact pages without registration.
- Every product/plan enquiry should carry the selected brand, model, variant, plan, amount and source page into a prefilled WhatsApp message.
- Guest checkout/enquiry must clearly state that WhatsApp opens a prepared message and the customer must press Send.
- If guest enquiries are to appear in the admin dashboard, submit them to a rate-limited server endpoint and store them in `guest_enquiries`. Do not trust browser-only localStorage as the shop's real order database.

### Registered customer
- Register using a verified mobile number (OTP) after Supabase Auth and an SMS provider are configured.
- Maintain a customer profile linked to `auth.users.id`.
- Create orders through a server/Edge Function; link each order to `customer_user_id`.
- Account page lists only that customer's orders, reference numbers and status history.
- Customer submits an edit/correction request; admin reviews it. Customers must not directly rewrite processed or paid order records.
- Account deletion/export and marketing consent withdrawal need owner-approved workflows.

### Admin / shop staff
- Owner invites staff and assigns least-privilege roles.
- Admin dashboard combines registered customer profiles, account-owned orders and guest enquiries. Guest contacts must be labelled as guest enquiries, not falsely shown as registered accounts.
- Admin can inspect order details, update status, add internal notes, review requested edits and keep status/audit history.
- Only owner/admin roles should access security logs, IP block controls, exports and staff permissions.

## 2. Messaging behaviour

- **Default guest enquiry channel:** WhatsApp, using the shop's configured admin number and a URL-encoded message with selected item/request details.
- The browser cannot silently send a WhatsApp message; the customer confirms by pressing Send in WhatsApp.
- Facebook Messenger needs the shop's exact public Facebook Page/Messenger destination and separate configuration. A generic Facebook redirect cannot reliably prefill arbitrary order text. Keep WhatsApp as the working channel until the page destination is supplied.
- Marketing messages are separate from service enquiries. Require an unchecked, explicit opt-in, store consent history, provide opt-out, and use an authorised business messaging integration.

## 3. Data model and access rules

- `customer_profiles`: one profile per verified auth user; customers read/update only their own profile; admin roles may view for support.
- `shop_orders`: authenticated orders have `customer_user_id`; customer sees only their own. Admin reads/updates according to role.
- `guest_enquiries`: separate guest submissions; only server function writes; admin roles read/update.
- `order_status_history`: append-only status audit trail.
- `order_edit_requests`: customer asks for a correction; admin approves/declines/completes.
- `customer_consents`: separate purpose-specific marketing permission history.
- `visitor_events`: minimal page analytics; IP security records only if disclosed, access restricted and short-lived (30 days in starter migration).
- `admin_audit_logs`: record privileged admin actions.
- `ip_blocklist`: owner-controlled, time-limited block rules; avoid broad shared-carrier IP bans and offer a support/appeal path.

## 4. Admin feature backlog

1. Overview dashboard and live order counts.
2. Registered customer directory.
3. Guest enquiry directory.
4. Customer profile details.
5. Customer order history.
6. Order detail drawer.
7. Order status management.
8. Status-change timeline.
9. Customer edit/correction requests.
10. Guest enquiry conversion to customer order (manual, verified).
11. Product catalogue management.
12. Product variants and stock.
13. Image upload and media library.
14. Brand/category management.
15. Recharge plan catalogue management.
16. SIM enquiry management.
17. EMI enquiry management.
18. WhatsApp message templates.
19. Shop contact settings.
20. Popup designer and preview.
21. Popup scheduling and global publish state.
22. Theme and layout designer.
23. Homepage section visibility.
24. Banner management.
25. SEO title/description controls.
26. Visitor analytics dashboard.
27. Privacy-conscious security event viewer.
28. Owner-only IP block/unblock.
29. Temporary IP block expiry.
30. Rate-limit and spam controls.
31. Admin audit log.
32. Staff invitations.
33. Role-based access control.
34. Owner-only security settings.
35. Two-factor admin authentication.
36. Marketing consent directory.
37. Opt-out/suppression list.
38. Approved campaign drafts.
39. CSV exports with access logging.
40. Daily database backups.
41. Restore test and recovery checklist.
42. Error monitoring.
43. Failed notification queue.
44. Customer support tickets.
45. Return/cancellation request handling.
46. Branch/shop profile support.
47. Tax/invoice settings (owner/accountant review).
48. Payment provider integration (only after merchant onboarding).
49. Inventory low-stock alerts.
50. Supplier and purchase records.
51. Staff activity report.
52. Data retention controls.
53. Customer data export request.
54. Customer account deletion request.
55. Accessibility and mobile QA checklist.

These are planned capabilities, not claims that all 55 are implemented.

## 5. Security and privacy release gates

- Use Supabase Auth OTP; never build password/OTP storage in browser code.
- Keep service-role keys only in server-side secrets. Browser receives only public anon/publishable key with strict RLS.
- Validate all inputs server-side; rate-limit guest submissions, OTP requests and order creation.
- Add bot protection/CAPTCHA only where needed and disclose relevant processing.
- Do not collect Aadhaar, OTPs, UPI PINs, bank passwords or unnecessary identity documents in enquiry forms.
- Disclose IP/security logging in a privacy notice; restrict log access and purge on schedule.
- Test RLS with anon, customer A, customer B, staff, admin and owner accounts before production.
- Back up and test restore before launch.

## 6. Launch phases

### Phase A — UI and customer flows
- Registration, login and account page visual foundation (included in this update).
- Guest browse remains open.
- Guest product cards already have WhatsApp enquiry paths; audit every service form and card to ensure item-specific text is passed.

### Phase B — Hosted identity and database
- Create staging Supabase project.
- Apply `supabase/schema.sql` and migrations in order after review.
- Configure phone OTP provider and allowed redirect URLs.
- Configure owner account, then add staff roles.
- Connect auth UI, customer profiles, order lists and edit-request workflows.

### Phase C — Guest lead + admin integration
- Deploy rate-limited guest enquiry Edge Function.
- Connect guest enquiry forms and WhatsApp click-to-chat tracking.
- Build admin tabs for customers, guest enquiries, order details and status history.

### Phase D — Security and production
- Configure hosting, HTTPS, domain, headers, backups, monitoring and privacy notice.
- Test access rules, spam controls, logs retention, exports and restore.
- Launch only after owner acceptance and real-device QA.

## 7. Current release truth

Included in this source update:
- Login, registration and account page UI routes.
- Guest access remains the default; browsing is not gated.
- Account screens explain that hosted OTP authentication is not configured, and do not fake account creation or collect passwords.
- Database migration foundation includes customer profiles, account-linked orders, guest enquiries, edit requests, consent records, audit logs and restricted IP blocklist structures.

Not yet live/connected:
- OTP delivery and real registration/login.
- Customer account sessions and order history UI backed by Supabase.
- Guest enquiry server endpoint and real admin guest directory.
- Admin UI for all new backend tables.
- Facebook Messenger integration (requires exact official Page destination); WhatsApp remains the default enquiry channel.
- Domain/hosting deployment and production secrets.

Do not describe this package as a live production store until those connections and security tests are complete.
