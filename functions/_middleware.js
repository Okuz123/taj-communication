/*
 * TAJ COMMUNICATION V10 Cloudflare Pages middleware.
 * SUPABASE_SERVICE_ROLE_KEY is a server-only Cloudflare secret.
 * IP blocklist/logging is defense-in-depth; account security is enforced by Supabase Auth + RLS.
 */
const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self' https://wa.me; script-src 'self' 'unsafe-inline' https://translate.google.com https://translate.googleapis.com https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' https://translate.googleapis.com https://translate.google.com https://*.supabase.co; frame-src https://translate.google.com; upgrade-insecure-requests"
};
async function boundedFetch(url, options = {}, timeoutMs = 2200) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try { return await fetch(url, { ...options, signal: controller.signal }); }
  finally { clearTimeout(timer); }
}
function maskedIpForAnalytics(value) {
  const ip = String(value || "");
  if (ip.includes(".")) {
    const parts = ip.split(".");
    return parts.length === 4 ? `${parts[0]}.${parts[1]}.0.0` : null;
  }
  if (ip.includes(":")) {
    const parts = ip.split(":").filter(Boolean);
    return parts.length ? parts.slice(0, 3).join(":") + "::" : null;
  }
  return null;
}
function browserCategory(value) {
  const ua = String(value || "");
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad/i.test(ua) ? "iOS" : /Windows/i.test(ua) ? "Windows" : /Mac OS/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "Unknown OS";
  const browser = /Edg\//i.test(ua) ? "Edge" : /Firefox/i.test(ua) ? "Firefox" : /Chrome/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : "Other browser";
  return `${os} · ${browser}`;
}
function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) headers.set(key, value);
  headers.set("X-Permitted-Cross-Domain-Policies", "none");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
export async function onRequest(context) {
  const { request, env, next } = context;
  const accept = request.headers.get("accept") || "";
  const isHtml = accept.includes("text/html");
  const ip = request.headers.get("cf-connecting-ip");
  const hasBackend = !!(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);

  // Do not make the storefront unavailable just because optional logging is not configured.
  if (hasBackend && ip && isHtml) {
    const base = String(env.SUPABASE_URL).replace(/\/$/, "");
    const key = env.SUPABASE_SERVICE_ROLE_KEY;
    const headers = {
      apikey: key, Authorization: `Bearer ${key}`,
      "Content-Type": "application/json"
    };
    try {
      const blockUrl = new URL(`${base}/rest/v1/ip_blocklist`);
      blockUrl.searchParams.set("select", "id");
      blockUrl.searchParams.set("ip_address", `eq.${ip}`);
      blockUrl.searchParams.set("active", "eq.true");
      blockUrl.searchParams.set("or", `(expires_at.is.null,expires_at.gt.${new Date().toISOString()})`);
      const check = await boundedFetch(blockUrl, { headers });
      if (check.ok) {
        const rows = await check.json();
        if (Array.isArray(rows) && rows.length) {
          return withSecurityHeaders(new Response(
            "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\"><title>Access restricted</title><main><h1>Access restricted</h1><p>If you believe this is a mistake, contact the shop.</p></main></html>",
            { status: 403, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }
          ));
        }
      }
    } catch (_) { /* fail open for availability; backend auth/RLS remain the security boundary */ }

    // Best-effort short-lived page-view log. Never block page delivery on analytics.
    try {
      await boundedFetch(`${base}/rest/v1/visitor_events`, {
        method: "POST",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({
          event_type: "page_view",
          page_path: new URL(request.url).pathname.slice(0, 300),
          ip_address: maskedIpForAnalytics(ip),
          user_agent: browserCategory(request.headers.get("user-agent") || ""),
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        })
      });
    } catch (_) { /* analytics is non-critical */ }
  }
  return withSecurityHeaders(await next());
}
