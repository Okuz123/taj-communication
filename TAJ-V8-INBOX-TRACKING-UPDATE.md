# TAJ COMMUNICATION V8 — Order inbox and customer replies

## Added
- Admin panel includes a Customer Inbox with search across customer name, phone, email, order ID and tracking reference.
- Every order gets a TAJ tracking reference if one is not already present. Admin can edit it.
- Admin can reply individually to each order/customer thread.
- Customer My Account shows tracking reference, order status and the complete message thread, and allows the customer to reply about that order.
- Messages are limited to 2,000 characters and are escaped before display.
- Admin actions are written to the existing local audit log.
- Responsive message cards work on narrow phones and desktop.

## Local preview limitation
This UI stores order messages and tracking values in the same browser localStorage as the existing V7 demo. It does not deliver notifications to other devices and is not a production shared inbox. Do not collect real customer messages until the backend integration is deployed.

## Production backend migration
`supabase/migrations/20261124_order_inbox_tracking_messages.sql` adds a tracking code and RLS-protected `order_messages` table. Apply only after creating a production Supabase project and confirming the existing security migration has been applied. Then wire customer/admin screens to authenticated Supabase queries or trusted Edge Functions. Do not expose service_role keys in browser code.

## Run locally in Termux
```bash
cd ~/storage/downloads/TAJ-V8/shop-app
python -m http.server 8080
```
Open `http://127.0.0.1:8080`.

## Handling large inboxes
The local admin inbox displays 25 order threads per page and supports search by customer name, phone, email, order ID or tracking reference. Use the search form to locate a specific customer's thread, then reply to that thread only. This avoids loading a thousand full conversation cards at once.

## Existing admin design tools
The existing Design Studio and Popup Designer remain available. Their settings still persist only in the current browser until the hosted settings table/API is connected.
