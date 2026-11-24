# TAJ COMMUNICATION

Responsive static telecom shop website for Mirbazar, Jammu and Kashmir.

## Run locally

```bash
python -m http.server 8080
```

Open `http://127.0.0.1:8080`.

## Main pages

- Home
- New SIM application (separate from recharge; no plan selection/payment)
- Mobile recharge enquiry
- Smartphone catalogue
- Phone EMI enquiry with DMI Finance, Chola Finance, TVS Credit, Bajaj Finance, Axio Finance and Other Finance Provider
- Order tracking
- Local admin panel

## Admin panel

Open `#/admin`. The current PIN gate and product catalogue management are local browser demonstrations only. Products added/edited/deleted are saved to the current browser's local storage and do not sync between devices.

## Important

This is not yet a production full-stack application. Orders and settings use browser-local storage. Do not use the local PIN for real customer data. Central customer accounts, cross-device orders, customer blocking, secure admin roles, IP/network analytics and provider integrations require a secure backend and database. See `PRODUCTION-BACKEND-REQUIREMENTS.md`.

SIM issuance requires authorised operator KYC. Recharge transactions are not actually processed by this static build. Finance provider options are enquiry preferences only; lender eligibility and approval are external decisions.


## Updated request flow and Recycle Bin
Customer requests now show a review popup before opening WhatsApp with a prefilled message. Customers must press Send in WhatsApp themselves. Recharge asks for only the destination mobile number to recharge. Deleted local demo orders/products are moved to the Admin Recycle Bin and can be restored.

## Security and deployment limitation
This remains a static browser demo: the PIN gate, orders, products and Recycle Bin are stored locally in the current browser and are not secure shared production storage. Do not use it to collect PAN or identity documents. Finance KYC must be completed through the lender’s authorised secure process. For production, implement the backend requirements using a server-enforced auth system, PostgreSQL, audit logging and private storage.


## Latest design and workflow update
- Red-and-white telecom-app visual refresh inspired by modern carrier apps; this is not an official Airtel app.
- EMI submission saves the enquiry, shows a confirmation review, and opens WhatsApp with the application details (including phone, tenure, down payment and estimated monthly EMI). The customer must press Send in WhatsApp.
- Admin **Export PDF + WhatsApp** opens a print-ready all-orders report and a WhatsApp draft. In Android's print screen choose **Save as PDF**, then attach that saved PDF manually in WhatsApp. Websites cannot silently attach a local PDF to a WhatsApp chat.
- Admin status controls use colour-coded states; SIM processing/eKYC is shown with a distinct purple colour.
- Airtel and Jio are the only enabled operators. Vi, BSNL and others are marked as not supported yet.
- English/Hindi translation is provided by the Google Translate widget and requires an internet connection.

Important: this remains a local browser demo. Orders are not synchronised between devices. The admin PIN is not production-grade security. Do not store or send PAN, Aadhaar, OTPs, passwords or finance KYC documents through this demo or WhatsApp.


## Latest mobile and admin update
- Header now has a compact EN / हिन्दी selector and a separate mobile contact strip for both shop numbers. The Google translation engine needs an internet connection.
- Phone details include an explicit full-payment checkout path; EMI remains a separate application path.
- State/UT selector includes all 28 states and 8 Union Territories. J&K district suggestions include all 20 current districts; for other locations, enter the district/city in the district field.
- Local demo admin PIN: `123456`. This is deliberately only a local demo gate and must not be used for public production access.
- Admin PDF export attempts to create a PDF and open Android's share sheet. Choose WhatsApp and the admin contact yourself. If file sharing is unsupported, save/print the PDF and attach it manually. A website cannot silently send files or select a WhatsApp recipient.

### Latest form and report updates
The orders report uses a red branded header and boxed table layout. On supported Android browsers, the admin can share the generated PDF using the system share sheet. Hindi translation uses Google Translate and therefore requires an active internet connection. The district selector lists the 20 Jammu and Kashmir districts; for other States/UTs it automatically sets district to `Other`.

### EMI enquiry and WhatsApp behaviour
The EMI estimate is shown before the applicant form and recalculates when the phone, tenure, finance provider or down payment changes. The optional “Ask about this plan” action is located beside the phone/plan section. Submitting a valid EMI enquiry saves a local order record and opens WhatsApp with the customer, address, phone, finance provider and EMI estimate details prefilled for the admin. The customer must review and press Send in WhatsApp. The site cannot send a WhatsApp message automatically or guarantee that an admin follows up; admin follow-up is manual in this local demo. A receipt/reference page is available under the saved order ID.


## Smartphone catalogue update
- Starter catalogue is limited to Samsung, Redmi, OPPO, vivo, iPhone and Infinix.
- Product detail pages now include expanded specification fields and an explicit verification label.
- Admin → Products supports product photo URL or local image upload, plus RAM, storage, cameras, charging, network, OS, display, dimensions, water rating and warranty fields.
- Local image uploads stay in that browser's local storage; they are not hosted or automatically shareable to WhatsApp. Use a public HTTPS image URL for an image link in WhatsApp.
- This is a starter catalogue, not a complete live feed of every historical/current phone. Admin must verify India variant specs and set current price/stock before publishing.

- Seed prices and stock are intentionally blank/unconfirmed; enter current TAJ shop price and inventory in Admin → Products before taking orders.
- The catalogue is not a complete all-model archive or automatic launch feed. Verify each exact India SKU with the manufacturer and use product images you own or are authorised to publish.


## Latest update: Catalogue & promotion popup
See `CATALOGUE-POPUP-INVENTORY-UPDATE.md` for new admin popup controls, product availability states, photo upload notes and catalogue limitations.


### Product photo sharing
For phone orders, the receipt page offers **Share phone photo** when the selected catalogue product has an image. Android may show the system share sheet; choose WhatsApp and confirm. If an image host blocks direct sharing, open and save the photo, then attach it manually. WhatsApp requires the customer to confirm sending.

### Product catalogue and photos
The included catalogue is a starter catalogue, not an exhaustive global database. Admins can add/edit models and upload compressed product images from the device or provide public HTTPS image URLs. Use manufacturer-authorised/licensed product images and verify regional specifications. A full current catalogue requires a maintained data provider/API and secure hosted image storage; scraping retailer/manufacturer sites and rehosting their images is not a reliable or rights-safe automatic import method.

### Visitor activity and privacy
This local static demo cannot report visitors on other devices or reliably identify their IP addresses. Do not add covert IP tracking or fingerprinting. Production analytics should be consent-aware, aggregate where possible, disclose purposes, restrict access and apply retention limits.


## TAJ Signature Premium refresh and visitor demo
- Visual direction refreshed to midnight navy, champagne gold and warm ivory.
- Admin dashboard includes a Visitors tab with local browser session and page-view counts. It deliberately does not collect IP addresses or device fingerprints. These are test-device figures only, not combined public traffic.
- `supabase/schema.sql` provides a hosted PostgreSQL schema starter for the future online version. It is not yet wired to this static front end.
- Read `ONLINE-DEPLOYMENT-PLAN.md` for the backend connection, security and publishing steps.
- `TERMUX-START.txt` contains copyable Android Termux instructions.


## Phone catalogue lookup (local testing)
The admin catalogue form includes manufacturer/model dropdowns and an optional MobileAPI.dev integration. A provider API key is required to load the live manufacturer directory, model suggestions, technical fields and image payloads. The API has more than 31,500 listed devices according to its documentation, but coverage, freshness, API credits and image reuse permissions depend on the provider. Search results must be reviewed against the exact India variant before publishing. Do not store a provider API key in a public production browser app: move API requests to the secured backend before deployment. The local demo owner login ID is `009988`; its demo PIN gate is not production authentication.

## Announcement popup
When an admin saves the popup as ON, the local demo immediately previews it, clears the session display flag, and displays it on the next public page visit. The normal public popup appears once per browser session and auto-closes after its configured demo duration.


## Customer accounts and master plan update

See `TAJ-MASTER-PLAN-REGISTRATION-GUEST-ORDERS-ADMIN.md` for the release plan, current implementation status, database integration phases, guest enquiry handling, customer order access, admin roadmap and security gates. New preview routes: `#/register`, `#/login`, and `#/account`. These are UI foundations only; real phone OTP authentication is not active until Supabase Auth and an SMS provider are configured. Guest browsing remains open.
