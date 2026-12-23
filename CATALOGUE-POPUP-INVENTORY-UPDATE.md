# Catalogue, inventory and promotion popup update

## Added in this update
- Admin > Website popup: ON/OFF, editable heading, multiline offer text, optional button label and HTTPS link, preview.
- Enabled announcement appears on first visit in a browser session, can be dismissed immediately, and auto-closes after 10 seconds.
- Admin product availability options: Available, Out of stock — order with delay, and Hide from shop.
- Out-of-stock items remain orderable and show a waiting-time notice. Hidden items are excluded from the public catalogue.
- Product photo upload compression improved for local browser storage; oversized files show a clear error.
- Admin photo discovery shortcut opens an image search for the exact brand/model; select only official/licensed images.

## Important limitations
- The app is a static/local demo. Product data, popup settings and uploaded images are stored in the current browser only. They do not sync across devices.
- There is no safe universal method to scrape and republish every handset model/photo from Amazon, Flipkart or manufacturer sites. Product images and specs may be copyrighted and change by region/variant. This update therefore does not falsely claim a complete all-model catalogue or auto-import images. Admins can add products and upload images or add public HTTPS image URLs. Use manufacturer-approved images and verify every spec against its source.
- The pre-existing catalogue is a starter sample, not a complete list of every 1G/2G/3G/4G/5G handset ever sold.
- Local image uploads are browser-local. For customer WhatsApp order links, use a publicly hosted HTTPS image URL. A local photo can only be shared through Android's share sheet when supported; WhatsApp send still requires user confirmation.
- A production site needs a secured backend and object storage (for example, authenticated admin API + image bucket) to sync catalogue, popup, stock and product photos across visitors/devices.


## Order photo sharing enhancement
- Phone order receipts now include a Share phone photo action when the selected catalogue item has an image URL or locally stored image data.
- On supported Android browsers this uses the native share sheet with the image file; choose WhatsApp and confirm sending.
- If the image host blocks browser fetching, the product image opens separately so the customer can save and attach it manually.
- The WhatsApp order text already includes the product photo URL when it is publicly accessible.

## Visitor analytics and privacy
- This remains a static, browser-local demo. It cannot see activity on other visitors' devices or reliably determine visitor IP addresses. No IP address or covert fingerprinting is collected.
- For production, add consent-aware aggregate analytics and security logs on a secured backend, with limited retention and admin-only access.
