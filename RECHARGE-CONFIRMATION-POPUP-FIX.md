# Recharge confirmation popup fix

## What changed
- Recharge form submission now saves the request and opens a dedicated red-and-white confirmation dialog on the same page.
- The dialog shows a request summary and a collapsible “More details and contact information” section.
- The customer can go back to edit the form, use “Contact admin”, or use “Send request to TAJ on WhatsApp”. Both contact actions open the admin WhatsApp conversation with the full request text prefilled.
- The popup includes the admin desk and shop-owner contact numbers and Mirbazar location.
- Improved mobile sizing, scrolling, focus visibility and detail-row styling.
- Added a guard and error message if the recharge dialog cannot be mounted.

## Important
- WhatsApp requires the customer to press Send. The website cannot silently send a WhatsApp message or confirm delivery.
- Orders are still stored in this browser's local storage in this demo. A shared server/database is needed for the admin to see submissions automatically across devices.
- After installing, hard-refresh the page or clear the site cache so the latest JavaScript and CSS are loaded.
