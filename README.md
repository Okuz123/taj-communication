# TAJ COMMUNICATION

Responsive storefront and Supabase-connected admin workspace for TAJ COMMUNICATION, Mirbazar, Jammu and Kashmir.

## Pages and routes

- `index.html` — storefront, services, smartphone catalogue, customer account routes and admin application.
- `admin.html` — forwards to the protected admin route at `index.html#/admin`.
- `#/register`, `#/login`, `#/account` — customer account routes.
- `#/admin` — Supabase-authenticated admin workspace.

## Admin workspace

The restored admin navigation includes:

- Overview and live shop metrics
- Orders, order workflow, customer inbox, customer accounts
- Product catalogue and shop settings
- Design studio, announcement popup, offers and consent
- Customer notifications and broadcast tools
- Visitor activity, reports, privacy and security tools
- Payments, EMI and SIM/recharge request queues
- Support, recycle bin, legacy orders, data/PDF exports, backup tools and version library

The main cloud workspace is implemented in `assets/js/taj-admin-cloud-v27.js`, with the order workflow, payment review, security/maintenance and presentation modules loaded by `index.html`.

## Supabase connection

The browser uses the public project URL and publishable key in `assets/js/supabase-config.js`. These are public client settings; never put a Supabase service-role/secret key or database password in the repository.

Admin sign-in uses Supabase Auth and checks `public.taj_is_admin()`. The live project currently has an owner role record and the role-check RPC. Exposed application tables have RLS enabled.

The connected database already contains the tables used by the restored application, including:

- `admin_users`, `products`, `shop_orders`, `guest_enquiries`
- `customer_profiles`, `customer_consents`, `customer_notifications`
- `order_messages`, `order_status_history`, `order_edit_requests`
- `payment_submissions`, `admin_alerts`, `admin_audit_logs`
- `visitor_events`, `site_settings`, `security_reports`, `ip_blocklist`

No new tables or old migrations were applied as part of the source restoration. The repository contains the historical migration files for reference; do not replay them blindly against the live project.

## Operating limits

- SIM issuance/KYC, mobile recharge transactions and EMI/finance approval are not performed by this website; those requests need the relevant authorised provider.
- The payment module supports manual UPI proof submission/review. It is not an automatic payment gateway.
- WhatsApp actions prepare an enquiry/message for the customer to review and send; they do not silently send messages through the WhatsApp Business API.
- PDF/export downloads are client-side exports, not a managed encrypted database backup service.
- Product prices, stock and specifications must be verified by the shop before publishing. No unverified catalogue values are seeded.

Do not collect Aadhaar, PAN, OTPs, passwords, SIM KYC files or finance documents through ordinary website forms or WhatsApp.

## Run locally

```bash
python -m http.server 8080
```

Open `http://127.0.0.1:8080`.

## Cloudflare Pages

The repository is connected to a Cloudflare Pages project named `taj-communication`. Deploy the repository root from the `main` branch. Confirm the production deployment and test the live storefront and admin login after each release.

## Security follow-up

Supabase's current security checks report that leaked-password protection is disabled and flag 16 SECURITY DEFINER RPCs as executable by authenticated users. Sampled admin RPCs check `taj_is_admin()`, but the complete function set should be reviewed before treating the site as production-hardened. Keep RLS enabled, use MFA for owner accounts, and never disable server-side role checks to bypass an access error.
