# TAJ COMMUNICATION — V23 audit and repair report

Audit branch: `fix/full-site-audit-v23`
Base: `main` after V22 merge
Repository inventory: 99 tracked files (including historical notes, backups, brand SVGs and the vendor SDK)

## Repairs staged in V23

1. **Cloud customer list:** corrected the PostgREST null filter by adding a supported `not()` query builder method and using `not.is.null` for archived orders. The archive container is now created before it is rendered. An archive-query failure no longer hides the registered-customer list.
2. **Older deleted-account orders:** added an admin-only RPC to assign one legacy archived order at a time when the pre-V22 deletion code had already removed the original customer ID. This requires the V23 SQL migration.
3. **Account switching:** the registration method refuses to create another account while a Supabase session is active. The create-account route explains that the current account must be logged out first.
4. **Logout visibility:** signed-in customers now get a Logout action in the mobile drawer, in addition to the Logout button on My Account.
5. **Customer order history:** My Account now loads current online orders from Supabase and separately preserves older browser-local requests and their local notes. The page labels local records as device-only rather than implying they are cloud orders.
6. **Mobile navigation:** the drawer is scrollable, safe-area aware, and given a wider mobile panel; header controls are constrained on narrow phones.
7. **Browser cache:** frontend CSS and JavaScript assets are versioned with `?v=23` so a deployment does not keep serving an older cached script.
8. **Static syntax check:** the four changed JavaScript runtime files passed V8 syntax compilation. This is not a substitute for live Supabase or physical-device testing.

## Important remaining findings — not represented as fixed

### Critical: order submission is not fully connected to the cloud
- `assets/js/taj-order-bridge.js` exists but is not loaded by `index.html`.
- The current order forms and receipt flow still use the browser-local `Store` in several paths. The Supabase Edge Function `create-order` exists, but the frontend does not yet have a verified end-to-end submission flow that waits for the cloud save and displays the cloud order reference.
- Do not enable the existing bridge as a one-line script addition: it replaces `Store.add` with an asynchronous cloud request while the current UI expects synchronous local order behavior. The form, confirmation, receipt, tracking and admin inbox need to be updated together.

### High: many admin tabs are still device-local
The existing `admin.js` explicitly reads and writes browser `localStorage` for important functions. These are not shared across the owner's phone and another device:
- order dashboard, order status changes and customer message inbox;
- product catalogue edits and deleted-product recycle bin;
- shop settings, logo/design customisation and popup designer;
- broadcast and customer updates;
- visitor overview, reports and PDF/CSV/JSON backups;
- legacy customer records and their local transfer archive;
- consent/WhatsApp contact list and local admin activity log.

Only the Supabase customer-profile management path and its guarded RPC actions are currently cloud-backed. The admin interface needs a separate cloud adapter and database policies for each data family before these tabs can be described as production-wide.

### High: order messaging is split
- A Supabase `order_messages` table and RLS policies exist in the migrations.
- The current customer/admin message UI still uses local `Store` messages for local orders; it does not yet read and write the cloud `order_messages` table.
- Cloud inbox and cloud customer message threads should be implemented together.

### Medium: duplicate/legacy admin surface
- `index.html` routes the main admin experience through `#/admin`.
- A separate `admin.html` remains in the repository and has its own code path. It should be tested, clearly marked as legacy, or removed after confirming that no external links depend on it.

### Deployment and verification still required
- The V23 SQL migration must be run in the same Supabase project used by the live website, after V22.
- The Supabase Edge Function and its environment secrets/allowed origin configuration must be checked in the Supabase dashboard.
- Cloudflare's newest Pages deployment must show success.
- The site needs real-device testing at narrow Android widths, including drawer open/close, scroll, login, registration guard, logout, account order list, and admin customer list/actions.
- A real Supabase account and test orders are required to validate the database actions. Repository access alone cannot prove that the live database, Auth settings, Edge Function secrets or Cloudflare deployment are correct.

## Safe rollout order

1. Run the V23 SQL migration.
2. Merge this branch's pull request into `main`.
3. Wait for the Cloudflare Pages deployment to succeed.
4. Test the customer list, old unassigned archive, login/register guard and logout.
5. Then address the remaining cloud order flow and admin-tab migrations in separate tested stages.

Never test account deletion or order transfer using a real customer's account or real customer order. Use test accounts and confirm the destination before each transfer.
