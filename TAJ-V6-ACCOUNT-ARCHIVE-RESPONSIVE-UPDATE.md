# TAJ COMMUNICATION V6 — account archive and responsive update

## Changes
- Registration and login display a fixed +91 prefix and accept exactly 10 Indian mobile digits (starting 6–9).
- Registration checks active accounts for duplicate phone numbers and case-insensitive duplicate email addresses. Deleted accounts release those identifiers for a new registration.
- New passwords require at least 10 characters, uppercase, lowercase, a number and a symbol. Passwords and hashes are never shown to admin.
- Account deletion first offers a PDF backup, then archives non-secret account identity metadata and detaches orders without deleting them.
- Admin can choose exactly one destination account for archived orders. Only that destination account receives those orders in its account page; unrelated customers cannot see them. Transfers are recorded in the local audit log.
- Responsive customer account order cards are added for narrow screens; the page avoids requiring pinch zoom and respects device safe-area padding.
- Admin design studio now exposes editable primary, heading, border and card-background colours. Popup accent/title/background use the saved design theme.

## Important limitations
This remains a browser-local prototype. Uniqueness checks, account archive, transfers, admin permissions, audit logs, design settings and customer data exist only in the current browser profile and can be altered by someone with access to that browser. They are not shared across devices and are not production security controls. Before public launch, implement uniqueness constraints in a shared database, server-side admin authorization, verified account ownership/transfer policy, secure authentication, server-side PDF generation and backups. Never expose password hashes or secret keys to browser code.
