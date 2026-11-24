// TAJ COMMUNICATION V10 — authenticated, server-validated order creation.
// Required Supabase Edge Function secrets:
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ALLOWED_ORIGINS
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const url = Deno.env.get("SUPABASE_URL")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const allowedOrigins = (Deno.env.get("ALLOWED_ORIGINS") || "")
  .split(",").map((x) => x.trim()).filter(Boolean);

function json(data: unknown, status: number, origin: string) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin"
    }
  });
}
Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") || "";
  if (!origin || !allowedOrigins.includes(origin)) {
    return new Response("Origin not allowed.", { status: 403, headers: { "Vary": "Origin" } });
  }
  if (req.method === "OPTIONS") return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Max-Age": "600",
      "Vary": "Origin"
    }
  });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405, origin);
  if (!url || !anonKey || !serviceKey || !allowedOrigins.length) {
    return json({ error: "Order service is not configured." }, 503, origin);
  }
  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > 8192) return json({ error: "Request is too large." }, 413, origin);

  const authHeader = req.headers.get("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return json({ error: "Please sign in before submitting an order." }, 401, origin);
  }
  const authClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data: { user }, error: authError } = await authClient.auth.getUser();
  if (authError || !user) return json({ error: "Your session is invalid. Please sign in again." }, 401, origin);
  if (!user.phone || !user.phone_confirmed_at) {
    return json({ error: "A verified phone number is required." }, 403, origin);
  }

  let input: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 8192) return json({ error: "Request is too large." }, 413, origin);
    input = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid request." }, 400, origin);
  }

  const allowedTypes = new Set(["recharge", "sim", "phone", "emi", "support"]);
  const orderType = String(input.order_type || "support");
  const summary = String(input.item_summary || "").trim();
  const customerName = String(input.customer_name || "").trim();
  const amount = input.amount === undefined || input.amount === null || input.amount === ""
    ? 0 : Number(input.amount);

  if (!allowedTypes.has(orderType) || !summary || summary.length > 1500 ||
      customerName.length > 100 || !Number.isFinite(amount) ||
      amount < 0 || amount > 10000000) {
    return json({ error: "Please check the order details and try again." }, 400, origin);
  }

  const adminClient = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const cutoff = new Date(Date.now() - 10 * 60 * 1000).toISOString();

  // Insert first, then count. The table is inaccessible to browser roles.
  const { error: attemptError } = await adminClient
    .from("order_request_attempts").insert({ user_id: user.id });
  if (attemptError) return json({ error: "Order service is temporarily unavailable." }, 503, origin);

  const { count, error: countError } = await adminClient
    .from("order_request_attempts")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("created_at", cutoff);
  if (countError) return json({ error: "Order service is temporarily unavailable." }, 503, origin);
  if ((count || 0) > 5) return json({ error: "Too many requests. Please wait a few minutes and try again." }, 429, origin);

  const reference = `TAJ-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
  const { data, error } = await adminClient.from("shop_orders").insert({
    public_reference: reference,
    order_type: orderType,
    status: "pending",
    customer_user_id: user.id,
    customer_name: customerName || null,
    customer_phone: user.phone,
    item_summary: summary,
    amount
  }).select("id, public_reference, order_type, status, created_at").single();

  if (error || !data) return json({ error: "Could not save your request. Please try again." }, 400, origin);
  return json({ order: data }, 201, origin);
});
