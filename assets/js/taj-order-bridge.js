/* TAJ COMMUNICATION V27 — save authenticated requests to Supabase before WhatsApp handoff. */
(function(){
"use strict";
const originalAdd=window.Store&&window.Store.add;
if(!window.Store||typeof originalAdd!=="function"){console.error("TAJ cloud order bridge: Store not found.");return;}
window.Store.add=function(order){
 const saved=originalAdd.call(window.Store,order);
 const originalId=saved.id;
 const account=window.TajAccounts?.current?.();
 if(!window.TAJ_ORDERS||!window.TAJ_AUTH){window.TAJ_LAST_ORDER_PROMISE=Promise.reject(new Error("Online order service is not available."));return saved;}
 const items=Array.isArray(saved.items)?saved.items:[];
 const summary=items.map(x=>String(x.label||"Item")+(x.sub?" — "+String(x.sub):"")+" x"+Number(x.qty||1)).join(", ").slice(0,1500);
 const payload={order_type:saved.type||"support",item_summary:summary||"Shop request",customer_name:(saved.customer?.name&&saved.customer.name!=="Recharge customer"?saved.customer.name:account?.name)||"Customer",customer_phone:saved.customer?.phone||account?.phone||"",amount:Number(saved.amount||0),details:{local_reference:String(originalId),items,customer:saved.customer||{},meta:saved.meta||{},emi:saved.emi||null,source:"website"}};
 window.TAJ_LAST_ORDER_PROMISE=window.TAJ_ORDERS.create(payload).then(cloud=>{
   const row=window.Store.get(originalId);
   if(row){row.localReference=originalId;row.id=cloud.public_reference||originalId;row.cloudOrderId=cloud.id;row.trackingNumber=cloud.tracking_code||row.trackingNumber;row.cloudCreatedAt=cloud.created_at;window.Store.mem=window.Store.read();window.Store.write();saved.id=row.id;saved.cloudOrderId=row.cloudOrderId;saved.trackingNumber=row.trackingNumber;}
   window.dispatchEvent(new CustomEvent("taj:order-created",{detail:cloud}));
   return cloud;
 }).catch(error=>{console.error("TAJ cloud order save failed:",error);throw error;});
 return saved;
};
const originalOpen=window.Shop?.openOrderWhatsApp;
if(typeof originalOpen==="function")window.Shop.openOrderWhatsApp=async function(order,afterSend){
 const oldId=order?.id;
 try{if(window.TAJ_LAST_ORDER_PROMISE){await window.TAJ_LAST_ORDER_PROMISE;window.TAJ_LAST_ORDER_PROMISE=null;}if(oldId&&order?.id!==oldId&&location.hash==="#/order/"+oldId)location.hash="#/order/"+order.id;}
 catch(error){if(window.toast)window.toast("Cloud save failed. Opening WhatsApp anyway; this request may not appear in the shared admin list. "+(error.message||""),"err");return originalOpen.call(this,order,afterSend);}
 return originalOpen.call(this,order,afterSend);
};
console.info("TAJ V27: authenticated cloud order bridge installed.");
})();