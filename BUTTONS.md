# TAJ COMMUNICATION — Button names and functions inventory

This file records the visible button/link labels and the actions wired to them in the source snapshot immediately before the repository reset (main, commit a3a1dff06e7df1ffead1753d480f70477bfa194d).

It is an implementation handover, not runnable application code. Some labels are generated dynamically from product, order, customer, operator, plan, or configuration data. Links and navigation controls are included because they act as buttons for visitors.

## 1. Main website — navigation and global actions

| Button / control name | Function |
|---|---|
| Home / TAJ logo | Navigate to the home route. |
| Recharge | Open the mobile recharge page. |
| New SIM | Open the new SIM / porting enquiry page. |
| Phones | Open the phone catalogue. |
| Track order / Track an order | Open order tracking; search using order reference or mobile number. |
| Order history / Orders | Open the signed-in customer's order history. |
| How to use | Open the customer guide. |
| Contact / Contact shop | Open the contact page. |
| My Account / My account | Open the customer's account and messages. |
| Login / Customer login / Sign in | Open customer sign-in. |
| Register / Create account | Open customer registration. |
| Alerts | Open customer alerts / notification inbox. |
| Language selector (EN / हिन्दी) | Change the displayed language using the translation integration. |
| Open menu / menu button | Open the mobile navigation drawer. |
| Close (×) | Close the active drawer, modal, or popup. |
| Call shop / Call the shop | Start a phone call to the shop. |
| WhatsApp / WhatsApp us / WhatsApp the shop | Open a WhatsApp conversation with the shop using a prepared message. |
| Facebook / Instagram / YouTube | Open the configured social profile. |
| Privacy & data use | Open the privacy page. |
| Visit store / Visit Mirbazar / Get directions | Open the shop location or map directions. |
| Return to homepage / Return to storefront / Browse shop | Navigate back to the storefront. |
| Logout | Sign out the customer and clear the local account cache. |

## 2. Main website — catalogue and service actions

| Button / control name | Function |
|---|---|
| Search / Search phones | Search/filter the phone catalogue. |
| Explore smartphones / Explore phones / Browse and order phones | Navigate to the phone catalogue. |
| Brand buttons (SAMSUNG, Redmi, OPPO, vivo, iPhone, INFINIX) | Filter the phone catalogue by brand. |
| Details | Open the selected phone/product details. |
| Order now / Order this phone / Place order | Start the phone order flow and submit the order form. |
| Select plan / Selected / Use this plan | Select a recharge plan and populate the recharge request. |
| View official plans | Open the operator's official plan information. |
| Ask about this plan / Ask on WhatsApp / Enquire | Open WhatsApp with a product/plan enquiry message. |
| Submit recharge request | Validate and submit a recharge request/enquiry. |
| Submit new SIM request | Validate and submit a new SIM / porting enquiry. |
| Submit enquiry & continue to WhatsApp | Submit/prepare the enquiry and open WhatsApp with its details. |
| Change phone | Return to phone selection. |
| Browse more phones / All phones | Return to the phone catalogue. |
| All operators | Show available mobile operators. |
| Start application / Phone on EMI | Open the EMI enquiry/application flow; it is an enquiry, not a lending approval. |
| Find my order / Track status | Search for an order and display its current status. |
| View receipt / Receipt | Open the order receipt. |
| Print / save as PDF | Open the browser print dialog for a receipt or details. |
| Download receipt | Download the receipt file. |
| Send details on WhatsApp / Check on WhatsApp | Prepare and open a WhatsApp message containing the relevant order or enquiry details. |
| Share phone photo | Open the device's share action for the phone image when supported. |
| Open account and messages | Navigate to customer account/order messages. |
| Sync this request with TAJ | Attempt to sync a locally saved request with the cloud service. |
| Save note on this device | Save a customer note locally on the current device. |
| Send private message | Submit a private message in the order/customer conversation. |
| Mark as read | Mark the selected customer notification/message as read. |
| Forgot password? | Open the password recovery flow. |
| Save new password | Submit a new password after recovery. |
| Skip guide and browse | Exit the guide and open the storefront. |
| Try again | Retry the failed action or load. |
| Back to all phones / Back to [phone] | Navigate back to the relevant catalogue/detail page. |
| FAQ expand (+) | Expand or collapse the selected FAQ answer. |
| Password visibility toggle | Show/hide the password field contents. |
| Pull to switch on | Trigger the interactive switch-on guide animation/action. |

## 3. Admin panel — access and workspace navigation

| Button / control name | Function |
|---|---|
| Sign in securely | Submit Supabase admin authentication. |
| Forgot admin password? | Start admin password recovery. |
| Customer sign in | Switch to the customer sign-in route. |
| Return to storefront | Leave the admin route and return to the public shop. |
| Sign out / Log out | Sign out the administrator. |
| ☰ menu | Open or close the admin navigation drawer on narrow layouts. |
| Navigation group title / chevron | Expand or collapse a group of admin workspace tabs. |
| Admin tab buttons | Switch the admin workspace to the selected module. |
| Maintenance | Open maintenance controls. |
| Export | Open or run the relevant export action. |
| Refresh | Refresh the current admin data/view. |
| Version library / Versions | Open saved release/version records. |
| Preview selected release | Preview the selected saved release. |
| Open order desk | Navigate to the order management workspace. |
| Network analysis / Run network analysis | Run the admin network diagnostic view. |

## 4. Admin panel — orders, inbox, and customers

| Button / control name | Function |
|---|---|
| Orders | Open order management. |
| Customer inbox | Open customer messages/inbox. |
| Customers | Open customer records. |
| Accounts | Open customer account administration. |
| View / View order / View full order | Open the selected order details. |
| Open customer profile / View profile | Open the selected customer's profile. |
| Save order status | Save the selected order's status update. |
| Save tracking & send reply | Save tracking information and send the reply/message through the app workflow. |
| Contact on WhatsApp | Open WhatsApp with a prepared customer/order message. |
| Send to this customer | Send the prepared customer notification/message through the configured app workflow. |
| Assign order | Assign the selected order to an admin/owner workflow. |
| Transfer orders / Transfer in / Transfer retained orders | Transfer selected orders between customer/account records. |
| Move to recycle bin | Soft-delete/archive the selected record into the recycle bin. |
| Restore order | Restore the selected archived order. |
| Restore | Restore the selected recycle-bin record. |
| Delete account | Delete the selected customer account through the configured admin workflow. |
| Block account / Unblock account / Block / Unblock | Change the selected customer's blocked/active state. |
| Refresh cloud accounts / Refresh accounts | Reload cloud customer account data. |
| Mark read / Mark as read | Mark the selected inbox item/alert as read. |
| Refresh queue | Reload the order workflow queue. |
| View details | Open the selected record's details. |
| Contact | Open the relevant contact action. |
| Search | Filter the current orders, customers, or records. |
| Clear | Clear the current search/filter/form fields. |
| Previous / Next | Move between pages of paginated results. |

## 5. Admin panel — catalogue, site content, and design controls

| Button / control name | Function |
|---|---|
| Products | Open the product/phone catalogue manager. |
| Save phone to website | Save a phone/product to the catalogue. |
| Save product to Supabase | Save the selected product record to Supabase. |
| Edit | Load the selected product/record into its edit form. |
| Hide | Hide the selected item from public display. |
| Save website design / Publish website design | Save or publish site design settings through the configured cloud settings workflow. |
| Reset red & white design / Reset brand colours | Reset the saved brand colour settings. |
| Design studio | Open website design controls. |
| Popup designer | Open popup configuration. |
| Save popup settings / Save and publish popup | Save and publish popup configuration. |
| Preview design / Preview | Preview the current design or popup configuration. |
| Offers & consent | Open offer and consent settings. |
| Live broadcast | Open broadcast controls. |
| Publish broadcast to all devices / Publish broadcast | Publish the configured broadcast message. |
| Remove broadcast | Remove/disable the active broadcast. |
| Customer updates | Open customer notification tools. |
| Publish to registered accounts / Send to all registered customers | Publish/send the prepared customer update to the registered audience. |
| Open WhatsApp draft | Open a prepared WhatsApp draft. |
| Save shop details | Save shop profile, address, contact, timing, and related details. |
| Reset to config.js values | Restore shop details from the static configuration file. |
| Shop details | Open shop profile/settings. |

## 6. Admin panel — payments, reports, privacy, and data

| Button / control name | Function |
|---|---|
| Pay online by UPI / QR | Show the configured UPI/QR payment instructions. |
| Pay at shop counter | Select the in-person counter payment option. |
| Copy | Copy the displayed payment/reference value. |
| Submit payment for verification | Submit a customer's payment proof for manual admin review. |
| Print submission acknowledgement | Print the payment submission acknowledgement. |
| Update payment status | Save the admin's payment review/status decision. |
| Save UPI settings | Save the shop's UPI/QR configuration. |
| Record / view payment | Open or record payment details for an order. |
| Payment submissions | Open the payment proof review queue. |
| Transaction history | Open payment transaction records. |
| Order payment status | View the payment state for the selected order. |
| Export PDF + WhatsApp | Generate an order report PDF and open the share/WhatsApp hand-off. |
| Data PDF / Orders PDF / Customer PDF | Generate the selected order/customer PDF report. |
| Export selected orders PDF / Export selected PDF / Generate selected PDF | Generate a PDF for the selected records. |
| Export customer CSV | Export customer records as CSV. |
| Export full back-up (JSON) / Full cloud backup JSON | Export the available application data as JSON. |
| Export orders (CSV) | Export order records as CSV. |
| Backup & reset | Open backup and reset controls. |
| Recycle Bin | Open archived/deleted records. |
| Delete all deleted data / Clear deleted archive | Permanently clear recycle-bin/archive records after the configured confirmation/backup steps. |
| Delete (trash icon) | Remove/archive the selected record; some flows request a PDF backup and confirmation first. |
| Reports / Visitors | Open business reports and visitor analytics. |
| Users & privacy | Open account/privacy administration. |
| Site security | Open security and access controls. |
| Open Google Search Console | Open Google Search Console. |
| Google Trust Services | Open the related certificate/trust information. |
| Hosting domain & HTTPS guide | Open hosting/domain/HTTPS guidance. |
| Continue | Submit/continue the admin access flow. |
| Print icon | Print the selected report or record. |
| Eye icon | Toggle visibility of a protected field. |

## 7. Important implementation notes

- Several labels are generated dynamically, such as product names, customer names, status actions, configured popup button text, navigation labels, and order action labels. Their concrete wording depends on data/settings.
- Many admin controls are delegated through data attributes and action handlers rather than inline click attributes.
- The inventory is based on the source code present on main before the reset. It records discovered labels and their associated workflow at a functional level; it is not a guarantee that every historical or conditionally rendered label has been exhaustively enumerated.
- Payment proof is a manual review flow; WhatsApp controls hand off a prepared message and do not themselves prove automatic WhatsApp Business API delivery.


---

## 7. First-design redesign — current button map (2026-12-23)

### Public storefront
| Button / control | Function |
|---|---|
| TAJ logo / Home | Return to the storefront homepage. |
| Mobiles / Recharge / SIM / EMI / Offers / Support | Navigate to the corresponding storefront section or enquiry flow. |
| Search icon / product search | Focus or filter the live published product catalogue. |
| Cart icon | Opens the support/enquiry flow; no checkout/cart payment is implied. |
| Login | Open customer sign-in. |
| Mobile menu | Expand or collapse compact navigation. |
| Shop Now | Jump to the phone catalogue. |
| Explore Offers / Explore offers | Jump to the promotional banner or open a support enquiry. |
| Mobile Phones service card | Start a phone enquiry. |
| Recharge service card | Start a recharge enquiry. |
| SIM Cards service card | Start a new SIM / porting enquiry. |
| EMI Options service card | Start an EMI information enquiry; not a loan approval. |
| Accessories & Support service card | Start a support enquiry. |
| Featured product Enquire / Details | Prepare a product-specific enquiry. |
| Track your request / Find my order | Search the signed-in customer's own orders by TAJ reference or tracking code. |
| Contact phone | Start a phone call to the shop. |
| WhatsApp TAJ | Open a WhatsApp conversation with the shop. |
| Visit Mirbazar | Open map directions to Mirbazar. |
| Admin | Open the admin login page. |
| Customer sign in / Create account / Forgot password | Supabase customer authentication and password recovery. |
| Continue to secure sign-in | Require a signed-in customer before submitting a service enquiry. |

### Admin workspace
| Button / control | Function |
|---|---|
| Sign in | Supabase email/password sign-in, followed by server-side admin-role verification via `taj_is_admin`. |
| Forgot password | Request a Supabase password-reset email. |
| Sidebar menu / module links | Navigate between dashboard, orders, customers, products, design, offers, notifications, payments, EMI, SIM/recharge, support, reports, security, recycle bin, exports and settings. |
| Refresh | Reload the current module's Supabase records. |
| Add product / Save product | Insert a product record into `products`. |
| Edit product | Update a product record in `products`. |
| Manage order / Save order | Update status, tracking, item summary, amount and admin note through `taj_admin_update_customer_order`. |
| Move to recycle bin | Soft-delete an order through `taj_admin_soft_delete_order`. |
| Restore | Restore a soft-deleted order through `taj_admin_restore_order`. |
| Send private reply | Send an order message through `taj_admin_send_order_message`, which also creates an in-account customer notification where supported. |
| Block / Unblock | Change customer block status through `taj_admin_set_customer_blocked`. |
| Save design settings | Store hero and announcement content in `site_settings` under `design`. |
| Save offer | Store promotional popup/banner content in `site_settings` under `popup`. |
| Send customer notice | Broadcast an in-account customer notice through `taj_admin_broadcast_customer_notice`. |
| Mark read | Set an admin alert's `read_at` timestamp. |
| Review payment | Update a customer-submitted payment proof's review status. |
| Record payment | Manually record order payment state through `taj_admin_record_order_payment`; does not call a payment gateway. |
| Run security diagnostic | Verify the authenticated admin path to the existing `security-report` Edge Function. |
| Export orders / products / customers CSV | Download the selected accessible records in CSV format in the browser. |
| Save maintenance setting | Store the public maintenance notice in `site_settings`. |
| Sign out | End the Supabase session and return to admin login. |

### Current implementation notes
- The current public storefront reads published products from Supabase and reads public design, popup and maintenance settings.
- Admin access is denied unless the signed-in identity passes the existing `taj_is_admin` database function.
- The admin dashboard uses live order, product, customer and alert records. The revenue tile is based only on records explicitly marked paid / paid-at-counter; request amounts are not treated as revenue.
- Coupon validation, payment gateway checkout/refunds, platform backup/restore controls, and external recharge/SIM/EMI execution are not implemented by the retained schema or this static frontend. Those actions remain enquiries or manual admin records.


---

## 8. Current-source button audit (2026-12-23)

This section supersedes the historical inventory above when deciding what is present in the current redesign. The historical sections describe an older source snapshot and must not be read as proof that those controls still exist.

### Verified in current source

**Storefront (index.html and assets/js/storefront.js)**
- Header navigation: Home, Mobiles, Recharge, SIM, EMI, Offers and Support anchors.
- Search icon focuses the product search field; cart icon opens the support enquiry.
- Customer account opens sign-in; customer form supports account creation, sign-in and password-reset email; Sign out calls the customer logout function and updates the header controls.
- Mobile menu toggles the compact navigation links.
- Shop Now and Explore Offers navigate to their page sections.
- Service cards open the corresponding phone, recharge, SIM, EMI or support enquiry form.
- Product Enquire and Details both open a product-specific enquiry (Details is not a separate product-detail page).
- Request tracking searches only the signed-in customer's orders.
- Enquiry submission requires customer sign-in and creates an order/enquiry record; it is not a completed recharge, SIM activation, EMI approval or payment.
- Design, announcement, popup text and maintenance message are loaded from existing site settings where configured.

**Admin (admin.html and assets/js/admin.js)**
- Admin sign-in is protected by Supabase authentication and the admin-role check; Forgot password requests password recovery.
- Sidebar modules: Dashboard, Orders, Customers, Products, Design & Layout, Offers & Coupons, Notifications, Payments, WhatsApp enquiries, SIM / Recharge, Support inbox, Reports, Security, Recycle bin, Exports & backups, owner-only Super Admin and Team & access, and Settings.
- Sidebar toggle, module navigation and sign out are present.
- Current modules expose their implemented actions: refresh, order edit/status save, private reply, order soft-delete/restore, customer block/unblock, product add/edit/save, design/offer/maintenance save, customer notice, mark alert read, payment review/manual payment record, security diagnostic and CSV exports.

### Not present in the retained current implementation

The following items remain outside the current implementation: a full cart/checkout, live operator recharge execution, new-SIM activation, EMI application or finance approval, receipt-specific PDFs, automatic WhatsApp Business inbound/outbound synchronization, customer-facing saved notes, language selector, social profile controls, FAQ accordion, admin version library, UPI payment gateway/refunds, full-platform backup and restore, Google Search Console/trust/hosting tools. The current PDF feature is a printable business-data report, not a restorable database backup. The finance section is enquiry-only and does not claim EMI/finance availability. Do not display these as working features until their screens, backend permissions and handlers are implemented and tested.

### Button colour and responsive styling

The current stylesheet uses a coordinated purple/blue/cyan primary gradient, lavender secondary actions, blue-tinted outline actions, cyan icon controls, distinct active admin navigation, and optional red/green danger/success variants. Focus outlines and touch-friendly button heights are included. CSS styling does not itself add missing features or prove that an action's backend succeeds.

### Verification limits

This is a source-code audit, not a live browser/device test. Every action still needs end-to-end verification with valid customer/admin test accounts and representative records at desktop, tablet and phone widths. Payment, recharge, SIM, EMI and backup limitations above remain in force.

## 9. Brand directory and footer styling update (2026-12-23)

- Added a clickable **All brands** filter plus Apple, Samsung, vivo, OPPO, Xiaomi, realme and OnePlus brand filters to the storefront.
- Each brand filter displays its corresponding Simple Icons SVG brand mark; selecting a brand filters the live published phone catalogue to matching products. Selecting **All brands** clears the brand filter.
- Footer quick links and copyright links now render as colourful, high-contrast chip-style controls, including on narrow screens.
- The brand directory is not a phone inventory. The catalogue still displays only products actually entered and published by an administrator. The live `products` table was checked on 2026-12-23 and contained **0 products / 0 published products**, so no phone models, prices, stock levels or availability have been fabricated.
- The existing admin Products module remains the place to add each phone with its brand, model, variant, image, price, stock and publication status.
- Brand logo artwork is loaded from the Simple Icons CDN. If a logo host is unavailable, the brand name remains visible as text.


## 9. Manufacturer support directory and footer styling (2026-12-23)

The storefront now includes an Official brand support section for the seven brands listed in Top Brands. Each card shows a logo, an India contact number published by the manufacturer, and a link to the official manufacturer support/contact page. These numbers belong to the manufacturers and are not TAJ COMMUNICATION contact numbers. Apple’s displayed number is for Apple Store/product enquiries; Apple technical support is routed through Apple Support.

- Apple — 000800 040 1966 (Apple Store/product enquiries): https://www.apple.com/in/contact/
- Samsung — 1-800-5-7267864: https://www.samsung.com/in/support/contact/
- vivo — 1800-208-3388; also 1800-102-3388: https://www.vivo.com/in/support
- OPPO — 1800-103-2777: https://www.oppo.com/in/contact/
- Xiaomi / Redmi — 1800-103-6286: https://www.mi.com/in/service/index.html
- realme — 1800-102-2777: https://www.realme.com/in/support
- OnePlus — 1800-102-8411: https://service.oneplus.com/in/contact

Footer quick links and the bottom privacy/admin links now use individual colourful button-like treatments. Manufacturer phone numbers and hours can change; the official links on the cards are the source of truth. Logos are loaded from the Simple Icons CDN, while text names remain visible if the CDN is unavailable.

This change does not implement the other historical items marked missing in Section 8 (such as checkout, live recharge, SIM activation, EMI approval, payment gateway/refunds, or full backup/restore). Those remain separate feature work and must not be described as working until implemented and tested.


## 10. Customer account dashboard — current implementation (2026-12-23)

The signed-in **My account** button now opens the customer account dashboard instead of reopening the login form.

| Button / control | Current function |
|---|---|
| Login / Account | Opens customer sign-in when signed out. |
| My account | Opens the account dashboard when a valid customer session exists. |
| Create account | Switches the customer form to Supabase registration. |
| Forgot password? | Requests a Supabase password-reset email. |
| Sign in | Authenticates the customer and, when successful, opens the account dashboard. |
| Sign out | Ends the customer session, closes the account modal and returns the header to the signed-out state. |
| Refresh | Reloads the signed-in customer's profile and order list from Supabase. |
| My profile | Shows the account profile summary. Profile edits are not currently enabled in this interface. |
| My orders | Lists the signed-in customer's non-archived, non-deleted orders/requests. |
| View details | Displays the selected order's reference, tracking code, type, status, payment state, amount, item/request summary, contact number, creation date and available additional details. |
| Back to my orders | Returns from an order detail view to the account's order list. |
| Close (×) | Closes the customer/account modal. |

### Account data and privacy notes
- Profile and order reads are scoped to the authenticated customer. The order query filters by the current Supabase user ID and excludes archived/deleted records.
- Order detail fields are read from the customer's own order record; this dashboard does not create or change order status, payment status, tracking information, or fulfilment.
- The profile is currently read-only. A profile-edit button is intentionally not shown until an authenticated update flow and its database permissions are implemented and tested.
- Customer order messages/inbox, receipt/PDF downloads, refunds, checkout and live service fulfilment are not included in this dashboard.
- Signing in now opens the dashboard; signing out closes it and restores the signed-out header label. A browser with no valid session is sent to the sign-in form when My account is selected.



11. Restored customer and admin controls — current implementation (2026-12-23)

Customer account panel
Button / control | Function
My orders | Loads the signed-in customer's own non-archived, non-deleted order/request records.
View details / Back to my orders | Opens the selected order's details and returns to the customer's order list.
My profile | Opens the profile editor for display name, mobile number, city and state. Email remains managed by secure authentication.
Save profile | Updates only the authenticated customer's own customer_profiles row. The existing customer-own-row update policy is relied on; no admin credentials are exposed.
Messages | Loads order_messages only for orders belonging to the signed-in customer and groups them by order.
Send message | Inserts a customer-role message for an order owned by the current authenticated user. Database row-level security enforces ownership.
Alerts | Loads the signed-in customer's customer_notifications.
Mark as read | Updates read_at only on the selected customer's own notification.
Refresh | Reloads profile and order records.
Sign out | Ends the customer session.
Password visibility eye | Toggles the password field between hidden and visible locally; it does not send or store the password anywhere extra.

Admin workspace
Customer inbox | Loads messages and relevant support orders from the existing order_messages and shop_orders tables.
View conversation | Opens the selected order's message history.
Send reply | Uses taj_admin_send_order_message; the database function enforces admin access and creates the customer-facing reply/notification workflow.
Manage customer | Opens account management actions for the selected customer.
Archive account | Calls taj_admin_archive_customer; reversible, blocks customer sign-in, and records an audit log.
Restore account | Calls taj_admin_restore_customer for an account archived with the ACCOUNT_ARCHIVED marker; restores sign-in and records an audit log.
Transfer orders | Calls taj_admin_transfer_customer_orders after selecting another active customer and confirming. Database function rejects admin accounts and blocked/nonexistent destinations and writes an audit log.
Delete account | Requires typing DELETE and confirming the exact email before calling taj_admin_delete_customer. The database function removes the customer's Auth account and moves all linked orders to the Recycle Bin. Orders remain recoverable for 30 days, then are automatically purged; admins can also permanently delete a recycled order immediately. This is a destructive action.
Block / Unblock | Continues to call taj_admin_set_customer_blocked.
Password visibility eye | Toggles the admin login password field locally.

Shared button presentation
A shared taj-button-icons.js helper adds compact icon marks to buttons, admin navigation links, quick-action controls and button-style links in both panels, including dynamically rendered controls. The helper also adds accessible password visibility toggles to password inputs. Icon marks are decorative; the visible text labels remain the action names and controls retain their original click handlers.

Implementation and verification notes
These additions reuse existing Supabase tables, row-level security policies and RPC functions. No database schema changes were made in this feature tranche. The customer profile editor uses the existing customer-updates-own-profile policy. Customer message insert/read and notification read operations are restricted by existing RLS policies. Admin archive, restore, transfer and delete operations use existing SECURITY DEFINER functions with admin checks and audit logging.
This is a source implementation, not a completed live-browser test. Test customer and admin sessions, actual message delivery, profile updates, notifications and the destructive/transfer workflows before public launch. The full list of historical functions in sections 1–6 is not yet fully restored: checkout/payment gateway/refunds, live recharge, SIM activation, EMI approvals, WhatsApp Business delivery, PDF/JSON backup/restore, language translation, saved local notes, receipt generation and version library still require separate implementations or external provider integrations.


## Online UPI payment collection (December 2026)

Admin Payments & UPI
- UPI payment setup | Saves the shop UPI ID/VPA, payee display name, optional customer instructions and enable/disable state in the existing site_settings.payment_config record.
- Save UPI payment settings | Admin-only upsert protected by the existing admins-manage-site-settings RLS policy.
- Refresh transactions | Reloads the latest payment submissions and order details.
- View proof / review | Loads the selected submission, order/customer details and a short-lived signed URL to its private screenshot in payment-proofs.
- Save review decision | Stores status, admin note, review timestamp and reviewer ID. Selecting verified/paid also calls taj_admin_record_order_payment to mark the order paid_upi and write its existing audit log.
- Counter payment update | Retains the existing admin-only payment-record RPC.
- Gateway status / setup requirements | Explicitly reports that hosted gateway checkout, settlement callbacks and automatic reconciliation are not connected, and explains the secure merchant-account/server-secret/webhook prerequisites. No gateway secret is stored in the browser.

Customer online payment
- Pay online with UPI | Appears only when the order has a confirmed positive amount, is not cancelled/paid, and the shop has enabled UPI with a configured VPA.
- UPI QR code | Generates the QR locally in the customer's browser containing the shop VPA, payee, INR amount and order reference; it does not send the dynamic payment URI to a QR-generation API.
- Pay by any UPI app | The first, prominent checkout action uses the generic UPI intent URI and includes the merchant transaction reference; the device/browser can hand off to a compatible installed UPI app or chooser.
- Copy shop UPI ID | Copies the merchant VPA locally.
- Submit UTR & screenshot | Validates a 6–30 character alphanumeric reference and JPG/PNG/WEBP screenshot up to 5 MB; uploads to the private payment-proofs bucket under the signed-in customer's own UID/order folder and inserts the matching payment_submissions row.
- Pending review state | Prevents another proof submission while a prior submission is submitted/under review. The order amount is the confirmed order total; customers cannot change it at payment time.
- Payment is not auto-confirmed | An admin must verify the transaction in the merchant's bank/UPI history and explicitly mark it paid.

Promotion popup designer
- Save & publish popup | Saves title, message, CTA label and enabled state in site_settings.popup.
- Preview popup | Shows an admin-only preview without publishing the unsaved form.
- Storefront promotion popup | When enabled, appears once per browser session after a short delay; customer can close it or open the support enquiry.

Security and integration notes
- No database schema or RLS changes were made in this tranche. Existing payment_submissions policies enforce customer ownership and exact order-amount matching; the private proof bucket enforces UID/order folder ownership; site_settings admin writes remain admin-only.
- UPI QR/intent is a direct UPI payment instruction, not a hosted payment gateway. PhonePe, Paytm, Google Pay, BHIM and other compatible apps are reached through the standard UPI intent/app chooser; app availability and handoff vary by device/browser.
- Hosted payment gateway redirect, server-side signature verification, webhook/callback reconciliation, refunds and automatic payment confirmation require a verified merchant account and provider integration. A responsible adult/shop owner should configure the merchant VPA and any gateway account.
- Screenshot and UTR are customer-submitted claims, not independent proof of settlement. Admin must verify the actual credit before marking paid.


## Editable UPI QR and payment presentation update (2026-12-23)

- Admin Payments & UPI now supports uploading/replacing the shop's own QR image, previewing it before save, and removing the saved QR image.
- Accepted QR uploads: PNG, JPG or WEBP up to 4 MB. The browser resizes and compresses the image before saving it in the existing admin-managed `site_settings.payment_config` setting; no new table, bucket, schema or RLS policy is required.
- Customer checkout displays both the uploaded shop QR and the order-specific dynamic QR. The dynamic QR contains the confirmed order amount; a static merchant QR may require the customer to enter/check the amount in their UPI app.
- Existing generic UPI-app handoff, UPI ID, payee name, customer instructions, UTR and proof screenshot submission, and admin review remain available.
- The storefront and admin visual system received a responsive design pass: clearer surfaces, consistent action styles, stronger focus states, refined tables/cards, improved payment panels and QR image presentation.
- Hosted gateway checkout, provider callbacks, automatic settlement verification and refunds remain unconnected; the payment page explains this distinction. Customer-submitted UTR/screenshots are not automatically trusted or marked paid.
- Source JavaScript syntax was checked before commit. No real payment was initiated and no browser/device end-to-end test or Pages deployment was confirmed.


## Customer order payment preference (2026-12-23)

- New order/enquiry form includes a preferred payment dropdown: Online payment (UPI QR / UPI app), Payment at shop counter, and Cash on delivery (when eligible).
- Customer can enter a preferred/estimated amount. The order stores this preference and amount in its existing details JSON; the shop/admin still confirms the final payable amount.
- After an online-UPI request with a positive amount is submitted, the customer's order detail opens the UPI checkout automatically, showing the configured payee name, UPI ID, dynamic order QR, uploaded shop QR where configured, exact order amount, and proof/UTR submission.
- If an online payment is selected before a final amount is confirmed, the order is still submitted but checkout waits until a payable amount is available.
- Shop-counter and cash-on-delivery selections are recorded and shown in the admin Orders list. COD eligibility for digital services such as recharge/SIM is subject to shop confirmation; it is not automatically promised.
- Order details show preferred payment, preferred amount and confirmed payable amount separately to avoid confusing an estimate with the final amount.
- Existing payment review remains manual; a customer preference or proof submission does not mark an order paid.


## Operator recharge catalogue and payment handoff (2026-12-23)

- Storefront recharge form collects customer name/contact, operator (Jio, Airtel, Vi or BSNL), prepaid/postpaid type, recharge mobile number, a shop-published plan and payment preference.
- Selecting a published plan fills the order amount and plan details. Choosing Online UPI and continuing through the signed-in customer flow opens the existing order-specific UPI checkout when the shop has enabled UPI. The checkout shows the dynamic QR, payee/VPA, generic UPI-app handoff and proof submission controls.
- SIM / Recharge in admin now includes a shop-managed plan catalogue. Admins can publish operator, type, plan name, price, validity and benefit notes, and remove plans. The storefront reads active plans from the existing site_settings table; no new database tables or RLS policies are created.
- The recharge form includes a WhatsApp request action that composes the customer/operator/number/plan/payment details for the shop's existing WhatsApp contact. This opens WhatsApp; it does not send a message automatically or execute a recharge.
- Jio, Airtel, Vi and BSNL are available as operator choices, but live operator plan APIs and recharge execution are not connected. The catalogue is empty until the shop publishes verified current offers. Do not represent unverified plans, prices, benefits or availability as live. A recharge remains a shop-handled request, not an automatic operator transaction.
- Verification performed: JavaScript syntax and source-level control checks. No live customer/admin browser test, actual UPI payment, WhatsApp send, operator recharge or Cloudflare deployment is claimed.


## 2026-12-25 — Account deletion, retention, owner controls and WhatsApp finance enquiries

- **Customer account deletion:** the Super Admin/customer management delete action requires typing DELETE and confirming the exact email. Supabase logs identified the former failure: foreign-key references from audit/payment records blocked Auth user deletion. The database relationships now preserve audit/payment records without requiring the deleted Auth user to remain. Linked orders are detached from the old account and moved into the Recycle Bin.
- **Re-registration:** deleting the Auth user releases the email for a new registration. Supabase creates a new Auth user ID and customer profile for the new registration; the old account's orders are not automatically assigned to the new account.
- **Recycle Bin:** restore clears both deleted and archived flags. A separate permanent-delete action is available for each recycled order. A daily Supabase Cron job runs at 02:15 UTC and purges orders whose deleted_at is at least 30 days old. Permanent order deletion cascades to linked payment submissions, messages and order history. Existing expired-order count was zero when this update was checked.
- **Owner-only Super Admin:** owner dashboard includes active order, recycle-bin, customer and product totals, recent audit events, and links to Team & access, Recycle bin and exports.
- **WhatsApp-only finance information:** EMI Management has been removed from the admin navigation. The storefront no longer advertises EMI availability or online finance applications. Customers can ask about Samsung Finance+, Bajaj Finserv, HDFC Bank or another provider via WhatsApp. The request is first saved as a `finance_enquiry` order and appears in the admin WhatsApp enquiries page; WhatsApp then opens with a prepared message for the customer to review and send. Actual lender availability and approval are not promised.
- **PDF business-data report:** the admin Exports page offers a styled, selectable report for orders, customers, products, payments, conversations, order histories, audit events, alerts and notifications. It uses the browser print dialog; choose Save as PDF. This is not a database backup or restore.
- **Verification limits:** JS syntax checks passed and Supabase constraints, RPC permissions, RLS read policies and Cron registration were queried. No real customer was deleted for testing, no email was re-registered, no PDF print dialog was run, no WhatsApp message was sent, and no full live browser/Cloudflare end-to-end test was performed.


## 2026-12-25 — order-detail, recycle-bin and WhatsApp tracking audit follow-up

- **Active order management:** clicking Manage opens the current order from Supabase and exposes editable customer name, phone, email, status, tracking code, item summary, amount, full JSON request details and private admin note. The view also loads the customer profile/account link, related orders, order activity, status history, customer edit requests, payment submissions and private customer/admin messages. Payment proof links are short-lived signed links from the private `payment-proofs` bucket.
- **Recycle Bin order details:** each recycled order now has a View details action. It shows the same customer/order history and payment context, provides a WhatsApp follow-up, and offers Restore. Editing is intentionally done after restoring the order to the active Orders workspace.
- **Permanent deletion fix:** production logs showed permanent deletion was failing because `admin_alerts.order_id` has a restrictive foreign key to `shop_orders`. The `recycle-bin-admin` Edge Function now removes linked admin-alert rows before removing payment-proof files and deleting the recycled order. `service_role` has the minimum required DELETE privilege on `admin_alerts`; the existing order deletion privilege and storage object deletion privileges were verified. The other linked order history, edit-request, message and payment-submission tables use cascading foreign keys.
- **WhatsApp click tracking:** customer-account WhatsApp links call the authenticated `log_whatsapp_contact` action. The Edge Function now permits authenticated customers to log their own contact clicks (and admins to log admin-initiated clicks) while keeping permanent deletion restricted to admins. The admin WhatsApp enquiries module reads `customer_whatsapp_clicked` events and displays the saved customer name, email, phone, related order reference and click time. This records a link click only; it cannot confirm that WhatsApp opened, a message was sent, delivered or read.
- **Customer panel shortcut:** a compact WhatsApp mark and direct-contact action is shown below the customer account content.
- **Verification:** admin/storefront JavaScript syntax checks passed; required order detail/status/edit/payment/message RLS read policies and table grants were checked; the deployed recycle-bin Edge Function is active at version 5; service-role alert deletion and private storage object deletion privileges were checked. A temporary diagnostic order with a linked admin alert was inserted and removed through the same alert-then-order cleanup sequence, leaving no test row. The live Edge Function has not yet been exercised against a real recycled customer order, and no real order was deleted in this audit. The current database has 14 orders, including 3 in the Recycle Bin.


## 2026-12-25 — admin recycle-bin, active views and downloadable PDF follow-up

- Permanent recycle-bin deletion now removes the order and cascading database records before attempting payment-proof file cleanup. Storage cleanup and alert cleanup errors are returned as warnings and cannot leave the recycled order stuck. The deployed `recycle-bin-admin` function is version 6.
- Active Orders, payment submissions, support conversations, brand/provider enquiries, recharge requests, WhatsApp enquiries and related-order context now exclude deleted or archived orders. Stale alert links are checked and recycled orders open from the Recycle Bin rather than the active Orders section.
- Order request details are shown as readable field/value rows by default. The raw JSON editor remains available only inside a collapsed advanced disclosure for admins who need it.
- Exports now use jsPDF to create and download an actual PDF file, with selectable tables, portrait/landscape layout, readable field labels, nested-value formatting, page numbers and masked IP addresses. The PDF engine is loaded from a pinned CDN with a jsDelivr fallback. CSV exports remain available.
- Verification: admin JavaScript syntax check passed; source files committed; Supabase Edge Function version 6 is active. Database foreign keys to `shop_orders` were checked: linked histories and payment submissions cascade, and admin alert order references are set null. Live browser PDF download and authenticated permanent deletion were not run from this maintenance session, so a final browser check is still required. No customer order was deleted as a test.


## 2026-12-25 — pagination, bulk recycle deletion and Super Admin dashboard

- Fixed the PDF export `range is not a function` error by implementing PostgREST range pagination in the site's custom REST client. It now sends the documented `Range-Unit: items` and inclusive `Range` headers for `.range(from,to)` calls.
- Recycle Bin now supports row selection, select all, delete selected and a separate permanently delete all control. The UI submits batches of up to 50; the Edge Function validates admin access and processes up to 100 IDs per request, one order at a time.
- Permanent deletion writes one audit entry per order, including the public reference and customer name. The Recycle Bin shows a 🗑️ Recently permanently deleted history list; these entries are audit records only and cannot be restored.
- Super Admin has a refreshed owner overview with live operational metrics, data-integrity checks, quick navigation, refresh and a readable administrator activity timeline. Metric scopes and query limits are disclosed.
- Validation: browser client and admin JavaScript syntax checks passed; Supabase `recycle-bin-admin` is active at version 8. The live authenticated bulk-delete workflow and actual PDF download have not been exercised in a browser; no real customer orders were deleted during this update.


## Admin workspace and Recycle Bin update — 25 December 2026

- Recycle Bin supports selecting individual orders, selecting all orders, clearing the selection, and permanently deleting selected or all recycled orders.
- Permanent deletion is handled by the authenticated `recycle-bin-admin` Edge Function. The function no longer attempts to delete linked `admin_alerts` rows first; the verified `ON DELETE SET NULL` foreign key preserves alert history while clearing the deleted order reference.
- The admin workspace Settings page includes Midnight, Slate, and Light themes plus Comfortable and Compact spacing. These appearance preferences are stored in the current browser only and do not alter the public storefront.
- Admin JS/CSS asset versions were bumped to force clients to request the refreshed workspace assets.



## Super Admin command centre expansion — 25 December 2026

- Replaced hard-coded email checks for Super Admin/team access with the database-backed `taj_is_owner()` role check.
- Added a 20-control owner command centre linking to operational areas, plus four advanced owner tools: customer consent records, IP blocklist review, security reports, and database health.
- Added dedicated owner-only views for audit trail, visitor analytics (without IP/user-agent display), guest enquiries (status update), registration activity, customer consent records (masked contact), IP blocklist activation review, and security report resolution.
- Added `taj_super_admin_metrics()`, a `SECURITY INVOKER` JSONB RPC guarded by `taj_is_owner()`. Execution is granted to authenticated users only; anonymous execution is revoked. It returns operational counts without exposing raw customer records.
- Granted authenticated UPDATE on `guest_enquiries` and `ip_blocklist`; existing RLS policies still restrict guest enquiry changes to admins and IP blocklist changes to owners.
- Updated CSV export ordering for consent and registration tables.
- Validation: admin JavaScript syntax passes; all 20 primary routes and 8 additional owner routes exist; the metrics RPC was tested under an authenticated simulated owner JWT and returned live counts. No customer records were modified during this work.
- Supabase security advisors also report pre-existing SECURITY DEFINER function warnings and disabled leaked-password protection; these were not broadly changed as part of the dashboard work.
