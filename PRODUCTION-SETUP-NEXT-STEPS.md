# Production launch checklist — TAJ COMMUNICATION

This release is a complete updated front-end code package. It is still a static/local-first app. To become a real public multi-device business website, complete these items:

1. Register/choose a domain and a static hosting provider; publish the `shop-app` folder contents.
2. Provision a hosted database/auth provider (the project includes a starting Supabase schema at `supabase/schema.sql`).
3. Create secure owner authentication and role-based access. Remove the local demo PIN gate before public use; client-side PIN checks are not security.
4. Connect order/product/settings reads and writes to the hosted database and enable row-level security. Never put a service-role key in browser JavaScript.
5. Upload each exact phone model's authorised manufacturer product photo in Admin → Products. The current catalogue includes many models; a single generic image cannot accurately represent all variants. Existing admin supports image upload or an authorised HTTPS image URL.
6. Verify product model, price, stock, warranty and EMI details with the shop before publishing.
7. Add privacy policy, terms, refund/returns policy and business contact details; use HTTPS.
8. Test customer checkout/enquiries and admin roles on a second device before launch.

## Brand and product images

The included local SVG files are scalable brand wordmark treatments for the six catalogue brands (Samsung, Redmi, OPPO, vivo, iPhone and Infinix) plus a custom TAJ symbol. They are not proof of manufacturer partnership. Product images must be exact, current and authorised. Do not use random model images as if they show a different phone.

## Current local features

- Red/white theme and border styling
- Admin design studio for theme colours, card radius and logo upload
- Customer directory generated from locally stored orders, with CSV export
- Orders, product catalogue, visitors (local only), recycle bin, reports, shop settings and backups
- Product image URL and image upload controls

## Local storage limitation

Orders, customers, catalogue edits, uploaded logo and design settings are stored in the current browser only. They do not sync to customers' devices or a second admin device until a backend is connected.
