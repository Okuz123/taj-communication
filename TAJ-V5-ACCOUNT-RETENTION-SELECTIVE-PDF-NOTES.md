# TAJ COMMUNICATION V5 — Account retention and selective PDF exports

## Included in this update
- Admin Accounts tab supports selecting multiple accounts and exporting the selected accounts plus their linked orders as a branded PDF.
- Admin Orders tab supports selecting multiple orders and exporting only those selected orders as a branded PDF.
- PDF reports include generation date, record count and a total amount footer.
- Before deleting an account, the admin is asked whether to transfer its orders to another existing account (identified by login ID) or leave them unassigned.
- The account and its linked orders are exported to a PDF backup before deletion is confirmed.
- If deletion is confirmed, the account record is removed while its orders remain. If a destination account was selected, the orders are reassigned to it. Otherwise they appear in the Unassigned orders section and can later be transferred to an existing account.
- A local audit entry records the account deletion and order-transfer destination.

## Important limitations
This is still the browser-local demonstration build. Accounts, orders, audit entries and admin state are stored in the current browser's local storage/session storage. They do not synchronize across devices and can be altered by someone with access to browser storage or developer tools. The existing admin PIN is not production-grade authentication. Do not use this version to collect real customer data or passwords on a public website.

The PDF generator loads jsPDF from a CDN, so PDF export needs an internet connection. If the PDF library cannot load, the deletion workflow stops before deleting the account. The downloaded PDF is a backup, but it is not an encrypted archive; store it securely.

## Required before public launch
- Replace local account and order storage with a hosted database and server-side authentication.
- Use server-enforced admin roles and row-level access rules.
- Make account deletion and order reassignment a server-side transaction with audit logging and backups.
- Use a secure password-reset flow; admins must never see plaintext passwords or password hashes.
- Protect exports with admin authorization, least-privilege access, secure delivery and retention controls.
- Test restore procedures, concurrent updates, access isolation and failure recovery before deployment.
