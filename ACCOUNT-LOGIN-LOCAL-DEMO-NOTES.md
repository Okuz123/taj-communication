# TAJ COMMUNICATION — account and login update

## Implemented in this package
- Registration with name, mobile number, optional email, password and confirmation; no OTP flow.
- Duplicate mobile-number check and password confirmation.
- Passwords are not stored in plaintext. The local demo derives a salted PBKDF2-HMAC-SHA-256 hash in the browser.
- Login by registered mobile number and password; logout.
- Login required before submitting SIM, recharge, phone checkout and EMI forms.
- If a guest tries to submit an order form, the site stores the form values for the current browser session, sends the visitor to Login, and returns them to the form after successful login.
- Orders created while logged in are tagged with the local account ID and customer details.
- My Account lists only orders tagged to the currently logged-in local account.
- Admin Accounts tab lists locally registered accounts, order counts and a block/unblock control. Password hashes are not displayed.
- Admin Live Broadcast tab publishes or removes a moving red announcement strip.

## Critical deployment limitation
This is a local browser demonstration, not a secure multi-customer production account system. Account records, login state, orders, broadcasts and admin changes are stored in browser storage on one device/browser. They do not synchronize to other phones, and a visitor with access to that browser profile can inspect or alter browser data. The existing admin PIN gate is also a local demo gate, not production authentication.

Do not collect real customer passwords or launch public account registration on this local-only version. Before public launch, move account creation/login to a server-side authentication provider and store profiles/orders in a shared database. Enforce access rules server-side (for example, database row-level security); never trust a client-side account ID to authorize access. Use HTTPS, rate limits, recovery flow, admin MFA, audit logs and backups. Never put a database service-role secret in frontend JavaScript.

The local password derivation is a prototype safety measure, not a substitute for hosted authentication. OWASP recommends password-specific hashing such as Argon2id, scrypt or suitably configured PBKDF2; see https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html.
