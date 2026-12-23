# TAJ COMMUNICATION — update notes

- Removed the retired vehicle-wallet service from navigation, routes, content, order labels, status definitions and project documentation.
- Added a customer review popup before opening WhatsApp. It displays the generated request details and offers an edit/back action or a continue-to-WhatsApp action.
- WhatsApp opens with the request prefilled. The customer must press Send in WhatsApp; browser websites cannot send WhatsApp messages automatically.
- Recharge form now asks for the destination mobile number to recharge and no longer asks for a separate callback/contact number or customer name.
- Added a local Admin Recycle Bin for deleted orders and products, with restore and permanent removal controls.
- Existing finance flow does not collect PAN, Aadhaar, OTPs or identity-document images. Complete KYC only through an authorised lender's secure process.
- Updated README and production requirements to describe the local-demo limitations accurately.

## Important limitations
This is still a static browser application. Orders, products and the Recycle Bin are stored in that browser only. The local PIN is not production security. There is no central server database, secure multi-user authentication, cross-device tracking, immutable server-side audit history or server email notification. Do not use this package to collect real PAN/KYC or sensitive customer data. Deploy a proper backend before public production use.


## Follow-up mobile/header update
- Replaced the oversized Google Translate dropdown with a compact EN / हिन्दी selector that controls the page translation widget. Translation requires an internet connection.
- Added both shop contact numbers in the desktop/tablet header and preserved a clean compact mobile header.
- Added all 28 Indian states and 8 Union Territories to the state selector; J&K district suggestions include the current 20 districts. Other state/UT district or city values can be typed into the same field.
- Added a clearer full-payment phone purchase button.
- Set the local demo admin PIN to 123456 as requested. This is not suitable for a public production admin panel.

## Boxed report, Hindi selector and district dropdown repair
- Orders PDF now uses a branded red header row, red Order IDs, boxed table cells, wrapped text, and page-break handling.
- The PDF fallback print view uses the same boxed table style.
- Added the missing Google Translate mount point and more reliable language-selector activation.
- Jammu and Kashmir district fields are now dropdowns with all 20 districts.
- For any state/UT other than Jammu and Kashmir, the district field automatically becomes `Other` and does not require manual entry.

## EMI application refinement — 22 Nov 2026
- Moved the live EMI summary above applicant submission so customers can review the calculation before applying.
- Added an optional WhatsApp question link beside the phone/plan selection; it includes the currently selected model, provider, down payment, tenure and estimated instalment.
- EMI submission now saves the local order and opens WhatsApp with the full enquiry message addressed to the admin number. The customer must still press Send in WhatsApp.
- The saved order is opened as a receipt/reference page in the website when the browser allows WhatsApp to open in a separate tab.
- Improved the EMI page hierarchy and responsive mobile layout.

## EMI enquiry flow refinement
- Removed customer-entered down payment and estimated monthly EMI fields. These terms are now explicitly confirmed by the shop/admin.
- EMI summary shows phone, listed price, requested tenure and preferred provider only, with a clear shop-confirmation notice.
- EMI submission now creates and stores a unique TAJ order reference, then uses the same review/confirmation modal as SIM and recharge requests.
- On the confirmation modal's WhatsApp action, a prefilled message is opened for the admin containing the order reference, applicant contact/address, phone model, listed price, requested tenure and finance-provider preference. Customer must press Send.
- After the WhatsApp handoff, the customer is taken to the order receipt/tracking page.

## Simplified six-brand phone catalogue
- Manufacturer list restricted to Samsung, Redmi, OPPO, vivo, iPhone and Infinix.
- Added a built-in curated model directory grouped by series in the admin dropdown, plus a new/upcoming model option.
- Removed technical specification, highlight, RAM/storage, price and comparison UI from the customer phone catalogue.
- Product admin now stores manufacturer, model, availability and optional image only.
- Added Available, Out of stock, Pre-order / upcoming launch and Hidden states.
- Customer price/detail enquiries now direct to WhatsApp.
- Added a note documenting model-list and image licensing limitations.

## Website announcement popup repair and visual designer (2026-11-23)
- Removed the session-level "already seen" suppression and automatic timeout. Enabled announcements now appear on every fresh public page load and remain visible until the visitor closes them.
- Added admin controls for heading, message, heading colour, message colour, highlight/button colour, card background, and three visual styles (Elegant gradient, Bold spotlight, Soft glass).
- Added safe `**bold text**` formatting in announcement messages.
- Improved responsive layout, contrast, focus visibility, Escape-to-close, focus return, keyboard tab handling, and reduced-motion support.
- Popup settings are still browser-local. A hosted backend must be configured before the same popup can be published to all visitors across different devices/browsers.


## V19 — Customer profile permissions fix
- Added explicit authenticated SELECT/INSERT/UPDATE grants for customer_profiles while retaining owner/admin RLS policies.
- Added repeatable Supabase migration and deployment/test instructions.
- Corrected phone digit sanitization in customer login profile upsert.

## V21 — Cloud customer management
- Added voluntary city/state and device/browser category capture at registration (no GPS, IP, or fingerprint).
- Added admin customer detail view with cloud order history.
- Added guarded admin RPC actions for customer block/unblock, order reassignment, and account deletion with order archival.
- Added blocked-account checks to customer login and server-side order creation.
