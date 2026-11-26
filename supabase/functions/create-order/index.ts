// TAJ COMMUNICATION — authenticated order creation
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const url = Deno.env.get("SUPABASE_URL") || "";
function readKeyBag(name: string): Record<string, string> {
  const raw = Deno.env.get(name);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    console.error(`Invalid ${name} JSON configuration.`, error);
    return {};
  }
}

const publishableKeys = readKeyBag("SUPABASE_PUBLISHABLE_KEYS");
const secretKeys = readKeyBag("SUPABASE_SECRET_KEYS");
const publishableKey = publishableKeys.default ||
  Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ||
  Deno.env.get("SUPABASE_ANON_KEY") || "";
const secretKey = secretKeys.default ||
  Deno.env.get("SUPABASE_SECRET_KEY") ||
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const allowedOrigins = (Deno.env.get("ALLOWED_ORIGINS") || "")
  .split(",").map((x) => x.trim()).filter(Boolean);

// Permit only configured origins plus HTTPS Cloudflare Pages deployments for this
// exact site. This lets immutable commit previews and branch previews call the
// same authenticated order endpoint without opening CORS to arbitrary sites.
function isAllowedOrigin(origin: string): boolean {
  if (!origin) return false;
  if (allowedOrigins.includes(origin)) return true;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === "https:" &&
      (parsed.hostname === "taj-communication.pages.dev" ||
       parsed.hostname.endsWith(".taj-communication.pages.dev")) &&
      !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

function reply(data: unknown, status: number, origin: string) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin",
    },
  });
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") || "";
  try {

  if (!isAllowedOrigin(origin)) {
    return new Response("Origin not allowed.", {
      status: 403,
      headers: { "Vary": "Origin" },
    });
  }

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Max-Age": "600",
        "Vary": "Origin",
      },
    });
  }

  if (req.method !== "POST") {
    return reply({ error: "Method not allowed." }, 405, origin);
  }

  if (!url || !publishableKey || !secretKey) {
    return reply({ error: "Order service is not configured." }, 503, origin);
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > 8192) {
    return reply({ error: "Request is too large." }, 413, origin);
  }

  const authHeader = req.headers.get("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return reply({ error: "Please sign in before submitting an order." }, 401, origin);
  }

  let input: Record<string, unknown>;

  try {
    const raw = await req.text();
    if (raw.length > 8192) {
      return reply({ error: "Request is too large." }, 413, origin);
    }
    input = JSON.parse(raw);
  } catch {
    return reply({ error: "Invalid request." }, 400, origin);
  }

  const authClient = createClient(url, publishableKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const {
    data: { user },
    error: authError,
  } = await authClient.auth.getUser();

  if (authError || !user) {
    return reply({ error: "Your session is invalid. Please sign in again." }, 401, origin);
  }

  // Email/password authentication; phone OTP is not required.
  if (!user.email) {
    return reply({ error: "A valid signed-in customer account is required." }, 403, origin);
  }

  const allowedTypes = new Set([
    "recharge",
    "sim",
    "phone",
    "emi",
    "support",
  ]);

  const orderType = String(input.order_type || "support");
  const summary = String(input.item_summary || "").trim();
  const customerName = String(input.customer_name || "").trim();
  const customerPhone = String(input.customer_phone || "")
    .replace(/\D/g, "")
    .slice(-10);

  const amount =
    input.amount === undefined || input.amount === null || input.amount === ""
      ? 0
      : Number(input.amount);
  const details = input.details && typeof input.details === "object" && !Array.isArray(input.details) ? input.details : {};
  if (JSON.stringify(details).length > 5000) return reply({ error: "Order details are too large." }, 413, origin);

  if (
    !allowedTypes.has(orderType) ||
    !summary ||
    summary.length > 1500 ||
    !customerName || customerName.length > 100 ||
    !/^[6-9]\d{9}$/.test(customerPhone) ||
    !Number.isFinite(amount) ||
    amount < 0 ||
    amount > 10000000
  ) {
    return reply({ error: "Please check the order details and try again." }, 400, origin);
  }

  const adminClient = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: customerProfile, error: profileError } = await adminClient
    .from("customer_profiles")
    .select("is_blocked")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError) {
    return reply({ error: "Could not verify customer account status." }, 503, origin);
  }
  if (customerProfile?.is_blocked) {
    return reply({ error: "This customer account is blocked. Please contact TAJ COMMUNICATION." }, 403, origin);
  }

  const cutoff = new Date(Date.now() - 10 * 60 * 1000).toISOString();

  const { error: attemptError } = await adminClient
    .from("order_request_attempts")
    .insert({ user_id: user.id });

  if (attemptError) {
    return reply({ error: "Order service is temporarily unavailable." }, 503, origin);
  }

  const { count, error: countError } = await adminClient
    .from("order_request_attempts")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("created_at", cutoff);

  if (countError) {
    return reply({ error: "Order service is temporarily unavailable." }, 503, origin);
  }

  if ((count || 0) > 5) {
    return reply({
      error: "Too many requests. Please wait a few minutes and try again.",
    }, 429, origin);
  }

  const reference = `TAJ-${crypto.randomUUID()
    .replaceAll("-", "")
    .slice(0, 12)
    .toUpperCase()}`;

  const trackingCode = "TAJ-" + reference.replace(/-/g, "").slice(0, 16).toUpperCase();

  const { data, error } = await adminClient
    .from("shop_orders")
    .insert({
      public_reference: reference,
      tracking_code: trackingCode,
      order_type: orderType,
      status: "pending",
      customer_user_id: user.id,
      customer_email: user.email,
      customer_name: customerName || null,
      customer_phone: customerPhone,
      item_summary: summary,
      amount,
      order_details: details,
    })
    .select("id, public_reference, tracking_code, order_type, status, created_at")
    .single();

  if (error || !data) {
    return reply({ error: "Could not save your request. Please try again." }, 400, origin);
  }

  return reply({ order: data }, 201, origin);
  } catch (error) {
    console.error("TAJ create-order request failed:", error);
    if (!isAllowedOrigin(origin)) {
      return new Response("Order service failed.", { status: 500, headers: { "Cache-Control": "no-store" } });
    }
    return reply({ error: "Order service is temporarily unavailable. Please try again shortly." }, 500, origin);
  }
});
