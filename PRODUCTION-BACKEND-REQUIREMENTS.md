# TAJ COMMUNICATION — production backend requirements

## What this build does now

- The **New SIM** page is a dedicated enquiry form. It does not ask the customer to choose a recharge plan, does not collect a recharge payment, and records the request with a zero amount.
- Mobile recharge remains a separate page and order type.
- Phone EMI enquiries now include DMI Finance, Chola Finance, TVS Credit, Bajaj Finance, Axio Finance and Other Finance Provider as selectable choices. These are customer preferences only; this build does not assert that the shop is an authorised partner of any lender or that finance will be approved.
- The admin panel includes local smartphone catalogue add/edit/delete controls. Those changes are stored in the current browser only.
- Mobile form and admin tab layouts have additional responsive refinements.

## Important limits of the static build

This is still a static HTML/CSS/JavaScript application. Browser localStorage and sessionStorage are per-browser/per-device. Therefore:

- Orders submitted on one customer's phone do **not** automatically appear on another device's admin panel.
- The local demo PIN is not secure production authentication.
- Local product edits do not sync to other customers' devices.
- It cannot show a complete central list of registered customers, block/unblock accounts, or securely manage user profiles across devices.
- It cannot reliably identify a visitor's mobile SIM operator. A website normally cannot read the SIM/operator from a browser. Server-side IP intelligence may estimate an ISP/network, but it can be inaccurate and is not proof of the SIM operator.
- This build does not collect visitor IP addresses or secretly fingerprint visitors.

## Required production services

Before enabling central customer management, remote admin access, cross-device analytics, or real transactions, connect:

1. **Supabase Auth** for customer accounts and admin sign-in with server-enforced roles and MFA for administrators.
2. **Supabase PostgreSQL** for customers, products, orders, order status history, finance enquiries, service requests, audit logs and notifications.
3. **Row Level Security (RLS)** so customers can only read their own records and only authorised admin roles can access management records.
4. **Supabase Storage** for product images, with file type/size validation and private access where appropriate.
5. Server-side API routes for order creation, product changes, account blocking/unblocking, payment verification and audit logging. Never put service-role keys or gateway secrets in browser JavaScript.
6. A consent-aware analytics/logging service. If IP address or approximate network/ISP data is retained, publish a clear privacy notice, state the purpose, restrict admin access, use a documented retention period, and provide an appropriate deletion/request process. Do not use covert fingerprinting.

## Admin visibility recommended

A secure production admin dashboard may show:

- Customer account/profile details that the customer supplied and consented to share.
- Orders, finance enquiries, recharge/SIM requests and their status history.
- Product catalogue and stock management.
- Admin audit history (who changed what and when).
- Privacy-conscious site analytics: page views, device/browser category, referral source, PWA install event where the browser reports it, and approximate network/ISP only if lawfully configured.

Do not expose passwords, OTPs, payment credentials, UPI PINs, full card data or identity-document images in the admin dashboard or WhatsApp. Do not treat an IP-derived ISP estimate as a verified SIM operator.

## Finance provider wording

The selectable options are **DMI Finance**, **Chola Finance**, **TVS Credit**, **Bajaj Finance**, **Axio Finance**, and **Other Finance Provider**. Display them as customer-requested finance preferences only. Before publishing lender logos, rates, offers, approval claims or partner badges, obtain current written permission and verify the exact terms with each lender. Eligibility, credit checks, interest, fees and final approval are determined by the lender.


## Recycle Bin and customer confirmation
Production deletion must soft-delete records into a role-protected Recycle Bin with restore and owner-only permanent purge. Every operation must be server-side and audit logged. Customer forms should show a review/confirmation screen, then open WhatsApp with an encoded prefilled request message. The customer must press Send in WhatsApp; a website cannot silently send it. Recharge requires only the destination number to recharge, plus plan/operator details as needed; do not ask for a second callback number. Finance KYC data such as PAN must never be included in ordinary WhatsApp messages. Collect it only through an authorised lender secure KYC flow.

## Current build security status (important)
This delivered frontend package is a local-only prototype, not a hardened production system. The local PIN is not secure authentication; browser storage can be edited or cleared by the device user; the recycle bin is local to that browser; there is no server-side authorisation, shared database, immutable audit trail, server email delivery, or cross-device order synchronisation. Do not enter real customer identity or financial KYC data in this prototype. A production release must implement server-side authentication and authorisation, PostgreSQL persistence, encrypted transport, secure file storage, server-verified audit events, rate limiting, CSRF protection, backups and tested restore procedures.
