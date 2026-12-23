# Update notes — 23 November 2026

- Enabled the announcement popup on every full page load/refresh when its ON setting exists in this browser.
- Added visible Admin tabs for Customers, Design Studio, Popup Designer, and Offers & Consent.
- Added an admin popup preview action and red/white popup styling.
- Kept the main site palette strictly red, deep red, pale red borders, and white; logo and card radius remain adjustable in the local design studio.
- Recharge and SIM submission now keep the visitor on the form while the confirmation dialog is shown; after the visitor chooses Continue to WhatsApp, the prepared request opens and the receipt route follows.
- Added an optional, unchecked marketing opt-in to SIM, recharge, phone checkout, and EMI forms.
- Added an Offers & Consent admin view that lists opted-in contacts and opens an individual WhatsApp draft for manual review/send.
- Added ADMIN-FEATURE-ROADMAP.md with 55 possible next-phase admin features. These are roadmap items, not implemented features.

## Current limitations

- Popup/design/orders/customer data remain in this browser's local storage. Other phones will not receive popup changes until the site is connected to a shared backend.
- WhatsApp opens a prefilled draft; a person must review and press Send. The website does not silently or automatically message all numbers.
- The admin login remains a local demo gate and must be replaced with secure hosted authentication before public launch.
