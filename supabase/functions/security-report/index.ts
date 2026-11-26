// TAJ COMMUNICATION V42 — private admin security report intake.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const url = Deno.env.get("SUPABASE_URL") || "";
const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SECRET_KEY") || "";
const allowedOrigins = new Set([
  "https://taj-communication.pages.dev",
  ...(Deno.env.get("ALLOWED_ORIGINS") || "").split(",").map(x => x.trim()).filter(Boolean),
]);

function isAllowedOrigin(origin: string) {
  if (allowedOrigins.has(origin)) return true;
  try {
    const host = new URL(origin).hostname;
    return new URL(origin).protocol === "https:" &&
      (host === "taj-communication.pages.dev" || host.endsWith(".taj-communication.pages.dev"));
  } catch { return false; }
}
function reply(data: unknown, status: number, origin: string) {
  return new Response(JSON.stringify(data), { status, headers: {
    "Content-Type":"application/json",
    "Cache-Control":"no-store",
    "Access-Control-Allow-Origin":origin,
    "Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods":"POST, OPTIONS",
    "Vary":"Origin",
  }});
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") || "";
  if (!isAllowedOrigin(origin)) return new Response("Origin not allowed.", {status:403,headers:{"Vary":"Origin"}});
  if (req.method === "OPTIONS") return new Response(null,{status:204,headers:{
    "Access-Control-Allow-Origin":origin,
    "Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods":"POST, OPTIONS",
    "Access-Control-Max-Age":"600",
    "Vary":"Origin",
  }});
  if (req.method !== "POST") return reply({error:"Method not allowed."},405,origin);
  if (!url || !anonKey || !serviceKey) return reply({error:"Security report service is not configured."},503,origin);
  const length = Number(req.headers.get("content-length") || "0");
  if (length > 8192) return reply({error:"Report is too large."},413,origin);
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return reply({error:"Admin sign-in is required."},401,origin);
  let input: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 8192) return reply({error:"Report is too large."},413,origin);
    input = JSON.parse(raw);
  } catch { return reply({error:"Invalid report payload."},400,origin); }

  const authClient = createClient(url, anonKey, {
    global:{headers:{Authorization:auth}},
    auth:{persistSession:false,autoRefreshToken:false},
  });
  const {data:{user},error:authError} = await authClient.auth.getUser();
  if (authError || !user) return reply({error:"Admin session is invalid or expired."},401,origin);

  const adminClient = createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:admin,error:adminError} = await adminClient.from("admin_users")
    .select("role").eq("user_id",user.id).maybeSingle();
  if (adminError || !admin || !["owner","admin","staff"].includes(admin.role)) {
    return reply({error:"This account is not authorised to submit admin security reports."},403,origin);
  }

  const {count, error:rateError} = await adminClient.from("security_reports")
    .select("id",{count:"exact",head:true})
    .eq("created_by",user.id)
    .gte("created_at",new Date(Date.now()-5*60*1000).toISOString());
  if (rateError) return reply({error:"Could not apply the report rate limit."},503,origin);
  if ((count || 0) >= 10) return reply({error:"Report limit reached. Wait a few minutes before running again."},429,origin);

  const rawChecks = Array.isArray(input.checks) ? input.checks.slice(0,20) : [];
  if (!rawChecks.length) return reply({error:"At least one diagnostic check is required."},400,origin);
  const allowedStatus = new Set(["pass","warning","fail","info"]);
  const checks = rawChecks.map((item: any) => ({
    name:String(item?.name || "Unnamed check").slice(0,80),
    status:allowedStatus.has(String(item?.status)) ? String(item.status) : "info",
    detail:String(item?.detail || "").replace(/[\r\n\t]+/g," ").slice(0,240),
  }));
  const summary = String(input.summary || "Security diagnostics completed").replace(/[\r\n\t]+/g," ").slice(0,200);
  const severity = checks.some(x=>x.status==="fail") ? "critical" :
    checks.some(x=>x.status==="warning") ? "warning" : "info";

  const {data:report,error:insertError} = await adminClient.from("security_reports").insert({
    created_by:user.id,severity,status:"open",summary,checks,
  }).select("id,created_at,severity,status").single();
  if (insertError) return reply({error:"Could not save the security report."},503,origin);

  // Intentionally do not persist request IP, local-network IP, user-agent, auth token, or full URL.
  return reply({ok:true,report},201,origin);
});
