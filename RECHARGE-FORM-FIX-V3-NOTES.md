# Recharge form fix — V3

## Root cause fixed
The shared form builder prefixes generated field IDs with `f-` (for example `f-rcOperator` and `f-rcAmount`). The recharge page's mount code was querying the non-existent IDs `rcOperator`, `rcAmount`, `rcOther`, and `rcNumber`. This caused the initial plan-render function to throw before the recharge submit listener could be attached. The form therefore stayed on the page and never opened the confirmation dialog.

## Changes
- Updated recharge field selectors to use the actual generated IDs.
- Recharge form initialization can now finish and attach its submit listener.
- The confirmation dialog still shows the submitted request summary and additional shop contact details.
- The WhatsApp action now navigates directly from the visitor's tap to the prepared `wa.me` message, allowing Android/Chrome to hand it to WhatsApp.
- The Edit button returns focus to the mobile number field.

## WhatsApp behavior
The website can open WhatsApp with a pre-filled message, but WhatsApp requires the customer to press Send. A web page cannot silently send messages from a customer's WhatsApp account.

## Local test
Open `http://127.0.0.1:8080/?#/recharge`, enter a valid 10-digit Indian mobile number and a positive amount, and submit. The confirmation dialog should appear. Tap **Send to admin on WhatsApp** to open the prepared message for +91 77808 12646.
