# V39 customer storefront and admin audit

## Changes in this branch
- Fixed cloud order linkage persistence: preserve the original browser receipt ID, write cloud IDs through Store.update, and recover an existing cloud record by local_reference before retrying.
- Customer account: redesigned responsive dashboard; online and device-only requests use expandable details panels; device-only requests can be synced without sending a second WhatsApp message.
- Customer tracking: exact public reference/tracking code can resolve to an authenticated customer's shared order; deleted/archived orders are excluded from normal account history.
- Recharge failure state: clearly says the request is device-only and directs the customer to retry sync; it no longer implies the shop received a cloud order.
- Receipt: distinguishes a shared online order from a device-only request.
- Added header notifications panel, unread badge, per-notification mark-as-read, shop broadcast display, and bottom-right WhatsApp contact shortcut.
- Fixed broadcast duplication: announcement text is rendered once in one header ticker, with no second injected ticker and no repeated text; identical broadcast/customer-notice content is deduplicated in the alert panel.
- Public shared settings now load through the exported TAJ_CLOUD_V27 interface. Published cloud products feed the customer phone catalogue; cloud popup settings are shown on customer pages; public shop tagline, intro, opening hours, website and social links can be managed from the cloud-backed Shop details tab.
- Added a public accessories page for published accessory products.
- Admin Data PDF and Offers & consent tabs now read shared cloud records; marketing links are generated only for records with explicit marketingOptIn=true and are manual WhatsApp drafts, not bulk sends.
- Updated privacy/security descriptions to reflect the hosted Cloudflare/Supabase architecture.
- Improved admin button contrast, focus outlines, disabled states, and touch targets.

## Static checks performed
- All first-party JavaScript assets referenced by index.html parsed successfully with JavaScript syntax checks.
- All three CSS files passed brace-balance checks.
- All 15 script tags in index.html have matching closing tags.
- Every rendered V27 data-act action has a corresponding handler.
- Every V27 form ID has a matching submit handler.
- All 23 visible V27 admin tabs route to a cloud or explicitly identified legacy/local implementation.
- Customer routes include home, SIM, recharge, phones, accessories, contact, tracking, login, registration, guide, privacy and account; checkout, EMI application and receipt/order routes are parameterized.

## Not yet verified in a real browser
- Authenticated customer registration/login, email verification/reset, recharge, SIM, phone/EMI request, sync, online tracking and notification read-state.
- Owner/admin login and live RPC permissions for every admin action.
- Cloudflare preview build and visual testing at mobile/tablet/desktop widths.
- Real customer test accounts and product data are required for end-to-end validation.

## Important boundaries
- No production customer rows or orders were modified by this branch.
- No customer broadcasts were sent.
- No payment gateway, operator recharge API, SIM activation API or lender approval API was invented.
- WhatsApp remains a manual customer handoff; the user must press Send.
- This branch has not been merged to production.
