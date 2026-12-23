# TAJ COMMUNICATION V9 — WhatsApp order contact, customer updates and responsive layout

## Changes
- The WhatsApp action on each admin order now opens a draft addressed to that order's customer mobile number, not the shop support number. It includes customer name, order ID, item/request, amount, status and tracking number. The admin must review and press Send in WhatsApp.
- Added Admin → Customer updates. Admin can publish a title and message to the in-app Shop updates section of customer My Account pages.
- Added responsive viewport hardening for narrow phones, tablets and desktop widths.

## Important limitation
This is still a browser-local feature set. Customer updates are stored in localStorage and only visible in the same browser profile. WhatsApp drafts open on the admin device and require manual sending. It is not SMS delivery, not push notification delivery, and not a shared live database. For all-device live delivery, connect authenticated backend tables and notification delivery services before launch.
