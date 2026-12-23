// TAJ COMMUNICATION — private admin security diagnostics endpoint (V43)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
function keyFromEnv(): string {
  const raw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  if (raw) {
    try {
      const bag = JSON.parse(raw);
      if (bag && typeof bag === "object" && !Array.isArray(bag) && bag.default) return String(bag.default);
    } catch { /* use compatibility environment variables below */ }
  }
  return Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
}
const publishableKey = keyFromEnv();
const configuredOrigins = (Deno.env.get("ALLOWED_ORIGINS") || "").split(",").map(v => v.trim()).filter(Boolean);
function allowedOrigin(origin: string): boolean {
  if (!origin) return false;
  if (configuredOrigins.includes(origin)) return true;
  try {
    const u = new URL(origin);
    return u.protocol === "https:" &&
      (u.hostname === "taj-communication.pages.dev" || u.hostname.endsWith(".taj-communication.pages.dev")) &&
      !u.username && !u.password;
  } catch { return false; }
}
function corsHeaders(origin: string): HeadersInit {
  return {
    "Content-Type": "application/json", "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "600", "Vary": "Origin",
  };
}
function reply(origin: string, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(origin) });
}
function cleanCheck(v: unknown) {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const allowed = new Set(["pass", "warning", "fail", "info"]);
  const value = String(x.status || "warning");
  return {
    name: String(x.name || "Unnamed check").slice(0, 80),
    status: allowed.has(value) ? value : "warning",
    detail: String(x.detail || "").replace(/[\r\n\t]+/g, " ").slice(0, 240),
  };
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  if (!allowedOrigin(origin)) return new Response("Origin not allowed.", {
    status: 403, headers: { "Cache-Control": "no-store", "Vary": "Origin" },
  });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (req.method !== "POST") return reply(origin, 405, { error: "Method not allowed." });
  if (!supabaseUrl || !publishableKey) return reply(origin, 503, { error: "Security report service is not configured." });
  const auth = req.headers.get("Authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return reply(origin, 401, { error: "Sign in with an authorised admin account." });

  let input: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 16000) return reply(origin, 413, { error: "Report is too large." });
    input = JSON.parse(raw);
  } catch { return reply(origin, 400, { error: "Invalid report payload." }); }

  try {
    // Use the caller's JWT for role verification and the RLS-protected insert.
    // No service-role or secret key is used by this endpoint.
    const client = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: "Bearer " + match[1] } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await client.auth.getUser();
    if (userError || !userData.user) return reply(origin, 401, { error: "Session is invalid or expired. Sign in again." });
    const { data: isAdmin, error: roleError } = await client.rpc("taj_is_admin");
    if (roleError || isAdmin !== true) return reply(origin, 403, { error: "This account is not authorised to submit security reports." });

    // Lightweight authenticated probe used by the admin page to verify the
    // function CORS/JWT path without creating a database row.
    if (input.mode === "diagnostic") return reply(origin, 200, { ok: true, admin: true });

    const checks = Array.isArray(input.checks) ? input.checks.slice(0, 20).map(cleanCheck) : [];
    if (!checks.length) return reply(origin, 400, { error: "At least one diagnostic check is required." });
    const summary = String(input.summary || "Security diagnostics completed")
      .replace(/[\r\n\t]+/g, " ").slice(0, 240);
    const severity = checks.some(x => x.status === "fail") ? "critical" :
      checks.some(x => x.status === "warning") ? "warning" : "info";
    const { data, error } = await client.from("security_reports").insert({
      actor_user_id: userData.user.id, severity, status: "open", summary, checks,
    }).select("id,severity,status,summary,created_at").single();
    if (error || !data) {
      console.error("Security report insert failed:", error?.code || "unknown");
      return reply(origin, 503, { error: "Could not save the report. Check the security_reports migration and admin permissions." });
    }
    return reply(origin, 201, { ok: true, report: data, adminAlertCreated: true });
  } catch (error) {
    console.error("Security report request failed:", error instanceof Error ? error.name : "unknown");
    return reply(origin, 500, { error: "Security report service failed. Please try again." });
  }
});
