# TAJ COMMUNICATION — admin integration status

## Included in this update
- Loads the Supabase JavaScript v2 SDK before the TAJ Supabase configuration.
- Loads `supabase-config.js` and `taj-supabase.js` on the main website.
- Replaces the production demo-PIN lock screen with Supabase email/password authentication.
- Calls the existing PostgreSQL `taj_is_admin()` function after login and on session restore.
- Only opens the existing original admin interface after the server confirms an authorised admin role.
- Sign-out revokes the Supabase browser session.

## Important limitation — do not mistake login for full cloud migration
The original `admin.js` still contains legacy features that read/write browser `localStorage` through `Store`, `Catalogue`, `Shop`, and other modules. This update secures entry to the existing admin interface, but it does NOT make every legacy tab database-backed. In particular, order management, product catalogue, design settings, broadcast, recycle bin, reports, visitor analytics, backups, and customer account management need their own database adapters and migrations before they can be called cross-device cloud features.

The current database has a hosted `products` table and `shop_orders` table, but the browser admin functions still use legacy record shapes. Do not claim these tabs are fully cloud-synchronised until each operation is migrated and tested.

## Deployment
1. Keep the existing Supabase URL and publishable key in `assets/js/supabase-config.js`. Never add a service-role key here.
2. Ensure the logged-in owner has `admin_users.role = 'owner'`.
3. Ensure the migration defining `public.taj_is_admin()` is applied and executable by `authenticated`.
4. Deploy the repository root containing `index.html` to Cloudflare Pages.
5. Open `https://taj-communication.pages.dev/#/admin`, sign in with the existing Supabase owner email/password, and verify that the panel opens.
6. If login says the account lacks an admin role, verify `public.taj_is_admin()` for that authenticated session and inspect the browser console. Do not disable RLS or remove the production gate.

## Security
- Never commit a Supabase service-role key or database password.
- Use HTTPS.
- Keep MFA enabled for the project owner.
- Test customer accounts cannot access admin data.

## SDK loading reliability fix
The homepage now loads the explicit Supabase UMD bundle from jsDelivr and falls back to unpkg if the first CDN fails. TAJ application scripts are then loaded sequentially, so `taj-supabase.js` cannot run before the SDK/configuration. If both CDNs are blocked by the browser/network, the page displays a startup connection error; this is not a password failure.
