# TAJ COMMUNICATION — Announcement popup update

## What changed
- ON announcements appear on each fresh public website load and are not auto-dismissed.
- Visitors can close using the close button, Escape key, or by clicking the dimmed backdrop.
- Keyboard focus is moved into the dialog and restored when it closes.
- Popup text supports bold emphasis using `**words**`.
- Admin can choose heading, message, accent/button, and background colours.
- Three visual designs are available: Elegant gradient, Bold spotlight, and Soft glass.
- Mobile layout and reduced-motion preferences are supported.

## Important publishing limitation
The current website is a static local/browser-storage build. Popup settings are saved in the admin browser's localStorage. They do not automatically sync to another phone, browser, or visitor. Therefore, this update fixes local display behaviour and styling, but cannot truthfully guarantee a global announcement until a hosted database/API and its secure access policies are configured. The existing Supabase SQL file is only a starter schema, not a live connection. Do not place a Supabase service-role key in front-end files.

## Test
1. Open `#/admin` and sign in using the local demo access configured for this test build.
2. Open Website popup, switch ON, edit text/colours/design, and Save.
3. Preview the popup. Close it, then reload the public page: the enabled popup should display again.
4. Test on a narrow phone screen and with keyboard Tab / Shift+Tab / Escape.
