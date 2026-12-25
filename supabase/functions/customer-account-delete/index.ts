import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const url = Deno.env.get("SUPABASE_URL") || "";
function keyBag(name: string): Record<string, string> {
  try {
    const value = Deno.env.get(name);
    const parsed = value ? JSON.parse(value) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}
const publishable = keyBag("SUPABASE_PUBLISHABLE_KEYS").default ||
  Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
const secret = keyBag("SUPABASE_SECRET_KEYS").default ||
  Deno.env.get("SUPABASE_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const allowedOrigins = (Deno.env.get("ALLOWED_ORIGINS") || "").split(",").map(x => x.trim()).filter(Boolean);

function allowed(origin: string): boolean {
  if (!origin) return false;
  if (allowedOrigins.includes(origin)) return true;
  try {
    const u = new URL(origin);
    return u.protocol === "https:" &&
      (u.hostname === "taj-communication.pages.dev" || u.hostname.endsWith(".taj-communication.pages.dev")) &&
      !u.username && !u.password;
  } catch { return false; }
}
function response(origin: string, status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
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
function fail(message: string): never { throw new Error(message); }

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin") || "";
  if (!allowed(origin)) return new Response("Origin not allowed.", {status:403,headers:{"Cache-Control":"no-store","Vary":"Origin"}});
  if (req.method === "OPTIONS") return new Response(null,{status:204,headers:{
    "Access-Control-Allow-Origin":origin,
    "Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type",
    "Access-Control-Allow-Methods":"POST, OPTIONS",
    "Access-Control-Max-Age":"600",
    "Vary":"Origin",
  }});
  if (req.method !== "POST") return response(origin,405,{error:"Method not allowed."});
  if (!url || !publishable || !secret) return response(origin,503,{error:"Customer deletion service is not configured."});

  const authHeader = req.headers.get("Authorization") || "";
  if (!/^Bearer\s+\S+/i.test(authHeader)) return response(origin,401,{error:"Sign in as an administrator."});
  let input: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 4000) return response(origin,413,{error:"Request too large."});
    input = JSON.parse(raw);
  } catch { return response(origin,400,{error:"Invalid request."}); }

  const targetId = String(input.user_id || "").trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(targetId)) {
    return response(origin,400,{error:"A valid customer account ID is required."});
  }

  const caller = createClient(url,publishable,{
    global:{headers:{Authorization:authHeader}},
    auth:{persistSession:false,autoRefreshToken:false},
  });
  const service = createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});

  try {
    const {data:userData,error:userError} = await caller.auth.getUser();
    const actor = userData.user;
    if (userError || !actor) return response(origin,401,{error:"Your admin session is invalid. Sign in again."});
    const {data:isAdmin,error:adminCheckError} = await caller.rpc("taj_is_admin");
    if (adminCheckError || isAdmin !== true) return response(origin,403,{error:"Only an authorised TAJ administrator can delete customer accounts."});
    if (targetId === actor.id) return response(origin,400,{error:"You cannot delete the administrator account currently signed in."});

    const {data:adminTarget,error:adminTargetError} = await service.from("admin_users").select("user_id").eq("user_id",targetId).maybeSingle();
    if (adminTargetError) throw adminTargetError;
    if (adminTarget) return response(origin,403,{error:"Administrator accounts cannot be deleted from customer management."});

    const {data:targetData,error:targetError} = await service.auth.admin.getUserById(targetId);
    if (targetError || !targetData?.user) return response(origin,404,{error:"Customer Auth account not found. Refresh the customer list and try again."});

    const orderSnapshots: Array<Record<string,unknown>> = [];
    for (let offset=0; offset<100000; offset+=1000) {
      const {data,error} = await service.from("shop_orders")
        .select("id,deleted_at,deleted_by,archived_at,previous_customer_user_id")
        .eq("customer_user_id",targetId).range(offset,offset+999);
      if (error) throw error;
      orderSnapshots.push(...(data || []));
      if ((data || []).length < 1000) break;
    }

    // Stage every owned upload before changing a reference or deleting an original.
    const {data:ownedObjects,error:ownedError} = await caller.rpc("taj_admin_customer_storage_objects",{p_user_id:targetId});
    if (ownedError) throw ownedError;
    const stagedObjects: Array<{bucket:string,source:string,destination:string}> = [];
    let proofReferencesUpdated = false;
    try {
      for (const object of (ownedObjects || []) as Array<{bucket_id:string,name:string}>) {
        const bucket = String(object.bucket_id || "");
        const source = String(object.name || "");
        if (!bucket || !source) continue;
        const leaf = source.split("/").pop() || "upload";
        const destination = "account-retention/" + targetId + "/" + crypto.randomUUID() + "-" + leaf;
        const {error:copyError} = await service.storage.from(bucket).copy(source,destination);
        if (copyError) throw new Error("A customer upload could not be safely retained (" + copyError.message + "). The account was not deleted.");
        stagedObjects.push({bucket,source,destination});
      }

      // Update references only after every copy has succeeded.
      for (const item of stagedObjects) {
        const {error:pathError} = await service.from("payment_submissions").update({proof_path:item.destination}).eq("proof_path",item.source);
        if (pathError) throw new Error("A payment-proof reference could not be updated. The account was not deleted.");
      }
      proofReferencesUpdated = true;

      // If storage removal partially fails, keep the new copies and their references.
      // Rolling them back could point a payment record at an original already removed.
      for (const item of stagedObjects) {
        const {error:removeError} = await service.storage.from(item.bucket).remove([item.source]);
        if (removeError) throw new Error("A customer-owned upload could not be fully re-homed. The copied files and payment references were preserved; retry account deletion after checking Storage.");
      }
    } catch (storageError) {
      if (!proofReferencesUpdated) {
        // Originals are still present; safe to restore any references and discard staged copies.
        for (const item of stagedObjects) {
          await service.from("payment_submissions").update({proof_path:item.source}).eq("proof_path",item.destination);
          await service.storage.from(item.bucket).remove([item.destination]);
        }
      }
      throw storageError;
    }

    const {error:ordersError} = await service.from("shop_orders").update({
      previous_customer_user_id:targetId,
      customer_user_id:null,
      deleted_at:new Date().toISOString(),
      deleted_by:actor.id,
      archived_at:new Date().toISOString(),
      updated_at:new Date().toISOString(),
    }).eq("customer_user_id",targetId);
    if (ordersError) throw ordersError;

    const {error:paymentsError} = await service.from("payment_submissions")
      .update({customer_user_id:null}).eq("customer_user_id",targetId);
    if (paymentsError) {
      for (const row of orderSnapshots) await service.from("shop_orders").update({
        customer_user_id:targetId,
        deleted_at:row.deleted_at,
        deleted_by:row.deleted_by,
        archived_at:row.archived_at,
        previous_customer_user_id:row.previous_customer_user_id,
      }).eq("id",row.id);
      throw paymentsError;
    }

    const {error:deleteError} = await service.auth.admin.deleteUser(targetId,false);
    if (deleteError) {
      for (const row of orderSnapshots) {
        await service.from("shop_orders").update({
          customer_user_id:targetId,
          deleted_at:row.deleted_at,
          deleted_by:row.deleted_by,
          archived_at:row.archived_at,
          previous_customer_user_id:row.previous_customer_user_id,
        }).eq("id",row.id);
      }
      const rollbackOrderIds=orderSnapshots.map(x=>String(x.id)).filter(Boolean); if(rollbackOrderIds.length) await service.from("payment_submissions").update({customer_user_id:targetId}).in("order_id",rollbackOrderIds);
      throw new Error("Supabase Auth could not complete account deletion: " + deleteError.message);
    }

    const {error:auditError} = await service.from("admin_audit_logs").insert({
      actor_user_id:actor.id,
      action:"customer_account_deleted",
      target_type:"customer",
      target_id:targetId,
      details:{orders_moved_to_recycle_bin:orderSnapshots.length,retention_days:30,storage_objects_rehomed:stagedObjects.length,email_can_register_again:true},
    });
    if (auditError) console.error("Customer deletion audit log insert failed:",auditError.message);

    return response(origin,200,{
      ok:true,
      message:"Customer account deleted. Linked orders are in the 30-day recycle bin; the email can be registered again.",
      orders_moved_to_recycle_bin:orderSnapshots.length,
      storage_objects_rehomed:stagedObjects.length,
    });
  } catch (error) {
    console.error("Customer account deletion failed:",error);
    return response(origin,500,{error:error instanceof Error ? error.message : "Customer account deletion failed."});
  }
});