# Recharge submit reliability fix — 23 November 2026

## What changed
- The `#/recharge` form now creates its own confirmation dialog directly after validation and saving, instead of depending on the shared order-dialog helper.
- The dialog displays the recharge reference, operator, recharge type, mobile number, circle/state, amount, payment preference, plan choice and instructions.
- The dialog has a working Edit details button and a direct WhatsApp anchor addressed to the TAJ admin number (+91 77808 12646).
- The WhatsApp draft is generated from the same structured order record and includes the request details. The customer still has to press Send inside WhatsApp.
- The request is marked pending. The website does not perform a recharge or verify payment.

## Install
Extract the ZIP, open the `shop-app` folder, and run:

```bash
python -m http.server 8080
```

Then open `http://127.0.0.1:8080/?#/recharge`.

If the previous version is already running, stop the server with Ctrl+C, replace the old `shop-app` folder with this ZIP's `shop-app` folder, start the server again, and hard-refresh Chrome. Do not merge the new files into an older folder.

## Limitations
Orders remain in this browser's local storage. Cross-device admin visibility requires a shared backend. WhatsApp cannot be sent silently by a static website; the customer must review and send the prefilled message.
