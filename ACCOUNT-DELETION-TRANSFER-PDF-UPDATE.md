# Account deletion, order transfer and PDF update — 23 November 2026

## Included in this update
- Admin account list supports selecting a destination account before deleting an account that owns orders.
- Before account deletion, the app asks the admin to download a branded PDF backup containing the account summary and linked orders. If PDF creation fails, deletion is stopped.
- A second confirmation is required after the PDF download is started.
- Linked orders are retained and reassigned to the selected account. Original customer/order details remain as historical order details; account ownership transfer is recorded in `accountTransferHistory`.
- Account deletion and order transfer are recorded in the local admin activity log.
- Orders without a destination are not silently discarded; existing unassigned-order transfer tools remain available.
- Individual order deletion, product removal, recycle-bin permanent deletion and clearing all orders now request a PDF backup and a second confirmation before proceeding.
- Admin has a Data PDF tab to choose orders, accounts, customer summaries, products, visitor summary and admin activity log for a branded report.
- PDF reports include generated date, record count and a total amount summary where monetary values are included. Passwords, password hashes and session tokens are excluded.
- Existing per-order and per-account PDF selection remains available.

## Security and production limitations
This package is still a static, browser-local prototype. Its admin gate, localStorage accounts, order records, transfers, audit log, and PDF exports are not a secure multi-user production service. A user with access to the same browser profile can inspect or alter local data. Admin actions do not sync to other devices.

For production, implement account deletion and transfer as server-side transactions. Require a server-authenticated admin role, verify the destination account holder (reauthentication or an approved ownership-verification workflow), write immutable audit events, and preserve the original order snapshot. The database must enforce row-level access so customers can only read their own orders. Passwords and password hashes must never be exposed to admin APIs or exports.

PDF download prompts are a safeguard, not a guaranteed archival system: the browser may block downloads, the user may cancel, and a local PDF is not a server backup. For production, create a server-side backup/retention record and verify its completion before destructive changes.
