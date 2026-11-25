# TAJ COMMUNICATION — V31 V18 admin layout restoration and render repair

Date: 2026-11-26

## User-visible issue fixed

The V30 admin render path contained calls to `$(selector).forEach(...)`. In this project `$` returns one DOM element via `querySelector`; it is not a collection. The render therefore threw `$(...).forEach is not a function` after the initial cloud queries and the admin panel showed an error. Collection iteration now uses `$$`, which returns an array from `querySelectorAll`. All single-element-selector `.forEach` patterns in the cloud admin file were checked; none remain.

## Layout restored from V18

The V27 sidebar and separate bottom mobile shortcut bar have been removed from the admin view. The familiar V18 owner workspace is restored:
- Shop control panel header with Export orders, Refresh and Sign out
- Familiar metric cards
- Horizontal, scrollable tab bar
- Main content panel below the tabs
- Responsive mobile layout without the duplicate bottom navigation

The original V18 tabs are restored: Orders, Customer inbox, Customers, Accounts, Data PDF, Live broadcast, Customer updates, Design studio, Popup designer, Offers & consent, Visitors, Products, Recycle Bin, Shop details, Reports, Users & privacy, Site security and Backup & reset.

Additional cloud workflow tabs are retained: Legacy orders, EMI applications, SIM & recharge, Payments and Support tickets.

## Original data and feature handlers preserved

- Legacy orders still reads browser-local `Store.all()` records without pretending they are cloud orders.
- Cloud orders, customer profiles, inbox messages, product editor, popup publisher, design publisher, broadcast publisher, customer notices, recycle-bin actions, customer block/transfer/delete actions, exports and cloud backup handlers are retained.
- Orders default to the familiar first tab.
- Customer account profiles remain cloud-backed where the Accounts tab loads them.
- The five extra tabs are routed to existing implementations rather than decorative labels.

Older local orders are visible only on the browser/device where the old localStorage records exist. They are not automatically present in Supabase and are not silently copied into the shared order table.

## Styling

The layout uses the familiar V18 tab structure with a refreshed TAJ red/white palette, warm neutral background, softer cards, clearer active-tab state and horizontal scrolling on phones. The customer-facing storefront design is not intentionally redesigned in this patch.

## Verification performed

- All 14 first-party browser JavaScript files and the Cloudflare Pages middleware passed syntax parsing (the middleware export was parsed as an ES module after normalising its export declaration for the parser).
- All six HTML files were checked for balanced script tags; inline scripts parsed.
- All three CSS files had balanced braces.
- The manifest JSON parsed successfully.
- All 16 SQL/setup files were read for table/function/policy structure. No SQL migration was applied in V31.
- Project docs, V17/V18 notes, V23/V25/V27 audits and plans were read to recover the original structure and feature scope.
- Static checks passed for the selector fix, V18 tab structure, old local order visibility, restored cloud action/form handlers and V31 cache-busted asset references.

The bundled Supabase vendor SDK and ZIP archive were not re-audited line-by-line; they are third-party/binary package assets. The Supabase Edge Function TypeScript was reviewed as source but not independently compiled in this session.

## Data safety and deployment

- No customer data, order records, user accounts, SQL schema or Supabase migrations were changed in V31.
- No production branch merge was made.
- Cloudflare preview deployment and an authenticated browser test are still required to confirm the admin loads successfully with the real owner session and that each tab action works in the hosted runtime.
- Test with a separate customer account; do not create test orders using real customer data.
