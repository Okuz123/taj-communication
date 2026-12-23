# TAJ COMMUNICATION — New storefront and owner studio

A fresh responsive storefront and Supabase-connected admin workspace for TAJ COMMUNICATION, Mirbazar, Jammu and Kashmir.

## Pages
- `index.html`: storefront, services, catalogue, location and WhatsApp enquiry links.
- `admin.html`: private owner/staff studio with Supabase Auth, database role verification, product CRUD and order status management.

## Supabase setup and requirements
The public Supabase project URL and publishable key are read from `assets/js/supabase-config.js`. This file must contain only public client configuration. Never commit a service-role/secret key.

The storefront reads published rows from `public.products`. The admin requires:
- Supabase Auth email/password sign-in enabled.
- `public.taj_is_admin()` RPC returning true only for an authorised admin account.
- RLS policies on `products` and `shop_orders` that permit authorised admins to manage/read the data.
- The existing `products` and `shop_orders` tables and columns from the TAJ schema.

The admin intentionally does not create admin users or bypass database access controls. An owner must provision admin membership securely in Supabase. If the RPC or schema is not present, the admin reports the error rather than silently using a local PIN.

## Important operating notes
- Product prices and stock are not invented or preloaded. Add verified India variants and shop-confirmed prices in the admin.
- WhatsApp links open a prefilled enquiry. The customer must review and send the message.
- Recharge, SIM activation, finance approval and payment processing are not performed by this website. They require authorised operator/provider systems.
- SIM KYC and finance documents must only be handled through the provider's authorised secure process; do not collect them in this site or via ordinary WhatsApp.
- The catalogue shows only records marked `published=true` and availability other than `hidden`.

## Run locally
Serve the repository with any static web server, for example:

```bash
python -m http.server 8080
```

Open `http://localhost:8080`.

## Deployment
Deploy the repository root as a static Cloudflare Pages site. Set the production domain in Supabase Auth allowed redirect URLs if auth email flows are used. Confirm the deployed origin and CORS settings for any Edge Functions separately.
