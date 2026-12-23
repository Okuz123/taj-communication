# TAJ COMMUNICATION V7 update

## Changes
- Registration now requires a valid email as well as a 10-digit Indian mobile number.
- Existing active account email and mobile duplicates are checked in the browser while typing and again at registration.
- Deleted accounts are removed from the active account list, so their old phone/email can be used for a new registration; archived records remain admin-side until assigned or explicitly purged.
- Admin accounts table now has a per-account “Transfer in…” selector and button to assign retained orders from a deleted account archive to that selected destination account. Destination user login is not required for the admin action. Orders are assigned to exactly one selected account.
- Added an admin-only “TAJ Account Transfer Archive” holding-area explanation. This is not a login account and has no credentials or contact fields.
- Added a “Clear deleted archive” action. It exports the deleted account archive and still-unassigned orders to PDF, asks for a second confirmation, then clears only the deleted archive and unassigned orders. Already-transferred orders remain on their destination account.
- Added “Delete all deleted data” to the Recycle Bin. It creates a PDF backup and asks for a second confirmation before emptying the bin.
- Added a short How to Use page with an explicit Skip guide and browse action.
- Added Site Security admin information for HTTPS/TLS, Google Search Console verification and admin protection.

## Important limitations
This package is still a local browser preview. Duplicate checks and account transfer are only as authoritative as the browser's local storage and do not protect across devices. The admin UI is not production authentication. A real deployment requires a shared database, server-side uniqueness constraints on normalized phone and email, verified account recovery, admin-only server endpoints, transaction-safe order transfer and server-side backups.

The account transfer operation changes order ownership to one destination account only. It does not duplicate orders to all customer accounts. The archive holding-area is a UI concept, not an actual account that can log in.

No TLS certificate or Google verification token is embedded. These require a live domain and the owner's hosting / Google account. See DOMAIN-SSL-GOOGLE-VERIFICATION-AND-ADMIN-SECURITY.md.
