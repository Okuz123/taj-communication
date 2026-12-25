import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const url = Deno.env.get("SUPABASE_URL") || "";
function bag(name: string): Record<string,string> {
  try { const x=JSON.parse(Deno.env.get(name)||"{}"); return x && typeof x==="object" && !Array.isArray(x) ? x : {}; }
  catch { return {}; }
}
const publishable = bag("SUPABASE_PUBLISHABLE_KEYS").default || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY") || "";
const secret = bag("SUPABASE_SECRET_KEYS").default || Deno.env.get("SUPABASE_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const origins = (Deno.env.get("ALLOWED_ORIGINS")||"").split(",").map(x=>x.trim()).filter(Boolean);
function allowed(origin:string):boolean {
  if(!origin) return true;
  if(origins.includes(origin)) return true;
  try { const u=new URL(origin); return u.protocol==="https:" && (u.hostname==="taj-communication.pages.dev" || u.hostname.endsWith(".taj-communication.pages.dev")) && !u.username && !u.password; }
  catch { return false; }
}
function reply(origin:string,status:number,data:unknown) {
  const headers:Record<string,string>={"Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin"};
  if(origin) {
    headers["Access-Control-Allow-Origin"]=origin;
    headers["Access-Control-Allow-Headers"]="authorization, apikey, x-client-info, content-type, x-taj-purge-token";
    headers["Access-Control-Allow-Methods"]="POST, OPTIONS";
  }
  return new Response(JSON.stringify(data),{status,headers});
}
async function removeProofFiles(service:any,paths:string[]) {
  const unique=[...new Set(paths.map(x=>String(x||"").trim()).filter(Boolean))];
  for(let i=0;i<unique.length;i+=100) {
    const {error}=await service.storage.from("payment-proofs").remove(unique.slice(i,i+100));
    if(error) throw new Error("Could not remove an order's stored payment proof: "+error.message);
  }
}
Deno.serve(async(req:Request)=>{
  const origin=req.headers.get("Origin")||"";
  if(!allowed(origin)) return reply(origin,403,{error:"Origin not allowed."});
  if(req.method==="OPTIONS") return new Response(null,{status:204,headers:{
    "Access-Control-Allow-Origin":origin,
    "Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type, x-taj-purge-token",
    "Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"
  }});
  if(req.method!=="POST") return reply(origin,405,{error:"Method not allowed."});
  if(!url||!publishable||!secret) return reply(origin,503,{error:"Recycle-bin service is not configured."});
  let input:Record<string,unknown>;
  try { const raw=await req.text(); if(raw.length>20000)return reply(origin,413,{error:"Request too large."}); input=JSON.parse(raw); }
  catch { return reply(origin,400,{error:"Invalid request."}); }

  const service=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const bearer=req.headers.get("Authorization")||"";
  try {
    if(/^Bearer\s+\S+/i.test(bearer)) {
      const caller=createClient(url,publishable,{global:{headers:{Authorization:bearer}},auth:{persistSession:false,autoRefreshToken:false}});
      const {data:userData,error:userError}=await caller.auth.getUser();
      const actor=userData.user;
      if(userError||!actor) return reply(origin,401,{error:"Your administrator session is invalid. Sign in again."});
      const {data:isAdmin,error:adminError}=await caller.rpc("taj_is_admin");
      const admin=!adminError && isAdmin===true;
      const action=String(input.action||"");
      if(action==="log_whatsapp_contact") {
        const requestedOrder=String(input.order_id||"").trim();
        let order:any=null;
        if(requestedOrder) {
          if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestedOrder)) return reply(origin,400,{error:"Invalid order reference."});
          const {data,error}=await service.from("shop_orders").select("id,public_reference,customer_user_id,customer_name,customer_phone,customer_email").eq("id",requestedOrder).maybeSingle();
          if(error) throw error;
          if(!data) return reply(origin,404,{error:"Order not found."});
          order=data;
          if(!admin && order.customer_user_id!==actor.id) return reply(origin,403,{error:"You can only share your own order."});
        }
        const {data:profile,error:profileError}=await service.from("customer_profiles").select("display_name,email,phone").eq("user_id",actor.id).maybeSingle();
        if(profileError) throw profileError;
        const {error:auditError}=await service.from("admin_audit_logs").insert({
          actor_user_id:actor.id,
          action:admin?"admin_whatsapp_clicked":"customer_whatsapp_clicked",
          target_type:order?"order":"whatsapp_contact",
          target_id:order?order.id:actor.id,
          details:{
            channel:"whatsapp",
            event:"click",
            customer_name:order?.customer_name||profile?.display_name||null,
            customer_email:order?.customer_email||profile?.email||null,
            customer_phone:order?.customer_phone||profile?.phone||null,
            order_reference:order?.public_reference||null
          }
        });
        if(auditError) throw auditError;
        return reply(origin,200,{ok:true,tracked:true,event:"whatsapp_click_recorded"});
      }
      if(!admin) return reply(origin,403,{error:"Only an authorised administrator can permanently delete recycled orders."});
      if(action!=="delete_order" && action!=="delete_orders") return reply(origin,400,{error:"Invalid administrator action."});
      const rawIds=action==="delete_order"?[input.order_id]:input.order_ids;
      if(!Array.isArray(rawIds)||rawIds.length<1||rawIds.length>100) return reply(origin,400,{error:"Provide between 1 and 100 order IDs per request."});
      const ids=[...new Set(rawIds.map(x=>String(x||"").trim()))];
      if(ids.some(id=>!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))) return reply(origin,400,{error:"One or more order IDs are invalid."});
      const deletedIds:string[]=[],failed:Array<{id:string,error:string}>=[],cleanupWarnings:Array<{id:string,warning:string}>=[];
      for(const id of ids) {
        try {
          const {data:order,error:orderError}=await service.from("shop_orders").select("id,deleted_at,public_reference,customer_name").eq("id",id).maybeSingle();
          if(orderError) throw orderError;
          if(!order||!order.deleted_at) throw new Error("Order is not in the Recycle Bin or was already deleted.");
          const {error:alertError}=await service.from("admin_alerts").delete().eq("order_id",id);
          if(alertError) throw new Error("Could not clear linked admin alerts: "+alertError.message);
          const {data:proofRows,error:proofError}=await service.from("payment_submissions").select("proof_path").eq("order_id",id);
          if(proofError) cleanupWarnings.push({id,warning:"Payment proof paths could not be listed: "+proofError.message});
          const proofs=proofRows||[];
          const {data:deleted,error:deleteError}=await service.from("shop_orders").delete().eq("id",id).not("deleted_at","is",null).select("id").maybeSingle();
          if(deleteError) throw deleteError;
          if(!deleted) throw new Error("Order was not deleted; refresh the Recycle Bin and retry.");
          deletedIds.push(id);
          try { await removeProofFiles(service,proofs.map((x:any)=>x.proof_path||"")); }
          catch(error) { cleanupWarnings.push({id,warning:error instanceof Error?error.message:"Payment proof file cleanup failed."}); }
          const warnings=cleanupWarnings.filter(x=>x.id===id).map(x=>x.warning);
          const {error:auditError}=await service.from("admin_audit_logs").insert({actor_user_id:actor.id,action:"order_permanently_deleted",target_type:"order",target_id:id,details:{source:"recycle_bin",manual:true,public_reference:order.public_reference,customer_name:order.customer_name,payment_proof_paths_found:proofs.length,cleanup_warnings:warnings}});
          if(auditError) { console.error("Order deletion audit log failed:",auditError.message); cleanupWarnings.push({id,warning:"Order deleted but audit history could not be saved: "+auditError.message}); }
        } catch(error) { failed.push({id,error:error instanceof Error?error.message:"Permanent deletion failed."}); }
      }
      return reply(origin,200,{ok:failed.length===0,deleted_count:deletedIds.length,deleted_ids:deletedIds,failed,cleanup_warnings:cleanupWarnings});
    }

    const purgeToken=req.headers.get("x-taj-purge-token")||"";
    if(!purgeToken) return reply(origin,401,{error:"A valid administrator session or scheduled purge token is required."});
    const {data:validToken,error:tokenError}=await service.rpc("taj_validate_recycle_purge_token",{p_token:purgeToken});
    if(tokenError||validToken!==true) return reply(origin,401,{error:"Scheduled purge authorization failed."});
    const cutoff=new Date(Date.now()-30*24*60*60*1000).toISOString();
    const expired:Array<{id:string}>=[];
    for(let offset=0;offset<100000;offset+=500) {
      const {data,error}=await service.from("shop_orders").select("id").not("deleted_at","is",null).lte("deleted_at",cutoff).order("deleted_at",{ascending:true}).range(offset,offset+499);
      if(error) throw error;
      expired.push(...(data||[]));
      if((data||[]).length<500) break;
    }
    let purged=0,proofCount=0;
    const ids=expired.map(x=>x.id);
    for(let i=0;i<ids.length;i+=100) {
      const batch=ids.slice(i,i+100);
      const {data:proofs,error:proofError}=await service.from("payment_submissions").select("proof_path").in("order_id",batch);
      if(proofError) throw proofError;
      const paths=(proofs||[]).map((x:any)=>x.proof_path).filter(Boolean);
      await removeProofFiles(service,paths);
      proofCount+=paths.length;
      const {data:deleted,error:deleteError}=await service.from("shop_orders").delete().in("id",batch).not("deleted_at","is",null).lte("deleted_at",cutoff).select("id");
      if(deleteError) throw deleteError;
      purged+=(deleted||[]).length;
    }
    if(purged) {
      const {error:auditError}=await service.from("admin_audit_logs").insert({
        actor_user_id:null,action:"order_auto_purged",target_type:"recycle_bin",target_id:"system",
        details:{orders_permanently_deleted:purged,payment_proofs_removed:proofCount,retention_days:30}
      });
      if(auditError) console.error("Recycle purge audit log failed:",auditError.message);
    }
    console.log("TAJ recycle purge completed",{purged,paymentProofsRemoved:proofCount});
    return reply(origin,200,{ok:true,purged,payment_proofs_removed:proofCount,retention_days:30});
  } catch(error) {
    console.error("TAJ recycle-bin operation failed:",error);
    return reply(origin,500,{error:error instanceof Error?error.message:"Recycle-bin operation failed."});
  }
});