TAJ COMMUNICATION — Supabase boot fix
======================================

This update replaces the previous UMD-only loader with a browser-native ESM loader.
It tries esm.sh, jsDelivr ESM, then UMD fallbacks. It loads the TAJ scripts in order
only after the SDK has loaded, and reports whether the SDK, URL/key, or client init failed.

Deploy the contents of this ZIP from the repository root as before. Do not add any
service-role key or database password to frontend files.

After deploying, test:
  https://taj-communication.pages.dev/#/admin

If the page says "Supabase SDK could not load", the browser/network is blocking the
CDN endpoints. If it says the URL or key is missing, check assets/js/supabase-config.js.
If login then says invalid credentials, only then investigate the Supabase password.
