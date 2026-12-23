# TAJ COMMUNICATION V10 — deployment pack

## What this version gives you
- Premium red, white and charcoal visual refresh with responsive layouts for phones, tablets, laptops and desktops.
- Larger touch targets, visible keyboard focus, reduced-motion support and cleaner cards/forms.
- Cloudflare Pages security headers and bounded, best-effort IP blocklist/logging calls.
- Public demo admin PIN disabled. Browser-only customer password registration/login disabled.
- A Supabase migration that removes direct customer order inserts.
- An updated authenticated order Edge Function with origin allowlisting, confirmed-phone check, input limits and per-user rate limiting.

## Important: this is a safe storefront/enquiry deployment, not a fully connected commerce backend
The current website's product catalogue, existing order history, account UI and several admin features were originally browser-local. V10 deliberately disables the insecure demo admin and local-password account flow, but it does **not** magically convert all those screens into a hosted multi-user Supabase app. Do not collect sensitive identity, finance, payment, Aadhaar, PAN, OTP or password data with this static build.

A website cannot be guaranteed "unhackable". Security requires correct hosting account protection, MFA, server-side authorization, database RLS, secrets management, backups, updates and testing. The browser must never receive a Supabase service-role key.

## Before public launch — adult shop owner should own the accounts
1. Create a private GitHub repository and upload this project.
2. The ZIP contains a top-level `shop-app/` folder. In Cloudflare Pages, set the repository root directory to `shop-app`, leave the build command blank, and set the output directory to `.`. Alternatively, upload the *contents* of `shop-app/` to the repository root and use `.`.
3. Add the custom domain in Cloudflare and enable HTTPS.
4. Create a Supabase project. Keep the project owner account under the adult shop owner and enable MFA.
5. In Supabase SQL Editor, review and apply in order:
   - `supabase/schema.sql` (only if creating a new database)
   - `supabase/migrations/20261123_production_accounts_security.sql`
   - `supabase/migrations/20261124_order_inbox_tracking_messages.sql`
   - `supabase/migrations/20261125_v10_server_only_order_creation.sql`
   Do not blindly rerun old migrations against an existing production database. Back up first and test in a staging project.
6. Deploy the Edge Function:
   `supabase functions deploy create-order`
7. Set Edge Function secrets in Supabase (never in the browser):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ALLOWED_ORIGINS` = exact website origins, comma-separated, e.g. `https://your-domain.example,https://your-project.pages.dev`
8. In Cloudflare Pages → Settings → Variables and Secrets, add server-side:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   These are used only by the Pages middleware for optional blocklist/logging. Do not add them to `assets/js/config.js`, HTML, or any `VITE_`/public variable.
9. Set up a tested backup schedule and a retention cleanup schedule for `order_request_attempts` and visitor logs. Review privacy notice and applicable local requirements.
10. Before accepting live customer orders, connect the front-end form to Supabase Auth and the `create-order` function, and complete RLS tests. The present frontend is not yet wired to that endpoint.

## Safe launch checklist
- [ ] Private source repository; no credentials committed
- [ ] MFA enabled on GitHub, Cloudflare and Supabase owner accounts
- [ ] Custom domain and HTTPS verified
- [ ] Database migrations reviewed and applied to staging first
- [ ] `ALLOWED_ORIGINS` contains only exact production origins
- [ ] Service-role key stored only as a server-side secret
- [ ] Supabase Auth phone verification configured and tested
- [ ] Admin role bootstrap completed securely by project owner
- [ ] RLS tests cover anonymous, customer A, customer B, staff, admin and owner
- [ ] Frontend connected to Auth and Edge Function
- [ ] Backup restore test completed
- [ ] Privacy notice and contact details published
- [ ] No PAN/Aadhaar/OTP/finance KYC documents collected through this website or WhatsApp

## Local preview
From this folder run:
`python -m http.server 8080`
Then open `http://127.0.0.1:8080`.

## Notes
- Recharge and SIM forms are enquiries; this project does not execute telecom operator transactions.
- WhatsApp links open a prefilled draft; the customer must review and press Send.
- EMI is an enquiry only; approval belongs to the lender.
- The V10 admin route intentionally shows a protected setup notice until real backend authorization is integrated.
