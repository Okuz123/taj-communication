/* TAJ COMMUNICATION V30 — persist every authenticated request before WhatsApp handoff. */
(function(){
"use strict";
const originalAdd=window.Store&&window.Store.add;
if(!window.Store||typeof originalAdd!=="function"){console.error("TAJ cloud order bridge: Store not found.");return;}
window.Store.add=function(order){
 const saved=originalAdd.call(window.Store,order);
 const originalId=saved.id;
 window.TAJ_LAST_ORDER_PROMISE=(async()=>{
   if(!window.TAJ_ORDERS||!window.TAJ_AUTH)throw new Error("Online order service is not available.");
   const session=await window.TAJ_AUTH.session();
   if(!session?.user)throw new Error("Please sign in before submitting an order.");
   const profile=await window.TAJ_AUTH.profile().catch(()=>null);
   const account=window.TajAccounts?.current?.()||{};
   const profileName=String(profile?.display_name||session.user.user_metadata?.display_name||session.user.user_metadata?.name||account.name||"").trim();
   const profilePhone=String(profile?.phone||session.user.user_metadata?.phone||account.phone||"").replace(/\D/g,"").slice(-10);
   const applicantPhone=String(saved.customer?.phone||"").replace(/\D/g,"").slice(-10);
   // For recharge, the entered number is the destination to recharge; the profile number is the shop callback contact.
   const contactPhone=saved.type==="recharge"?profilePhone:(applicantPhone||profilePhone);
   const customerName=(saved.customer?.name&&saved.customer.name!=="Recharge customer")?saved.customer.name:profileName;
   if(!/^[6-9]\d{9}$/.test(contactPhone))throw new Error("A valid account contact number is required before the request can be sent.");
   if(!customerName)throw new Error("Your customer profile needs a name before the request can be sent.");
   const items=Array.isArray(saved.items)?saved.items:[];
   const summary=items.map(x=>String(x.label||"Item")+(x.sub?" — "+String(x.sub):"")+" x"+Number(x.qty||1)).join(", ").slice(0,1500);
   const payload={
     order_type:saved.type||"support",
     item_summary:summary||"Shop request",
     customer_name:customerName,
     customer_phone:contactPhone,
     amount:Number(saved.amount||0),
     details:{
       local_reference:String(originalId),
       items,
       customer:{...(saved.customer||{}),name:customerName,phone:contactPhone,email:session.user.email||""},
       account:{user_id:session.user.id,email:session.user.email||"",name:profileName,phone:profilePhone},
       meta:saved.meta||{},
       emi:saved.emi||null,
       source:"website"
     }
   };
   // Recover an already-created cloud record before retrying; this prevents duplicates
   // if the network failed after the database insert but before local storage was updated.
   const existing=(await window.TAJ_ORDERS.mine()).find(x=>x.order_details?.local_reference===originalId);
   const cloud=existing||await window.TAJ_ORDERS.create(payload);
   const patch={localReference:originalId,cloudOrderId:cloud.id,cloudReference:cloud.public_reference||"",trackingNumber:cloud.tracking_code||saved.trackingNumber,cloudCreatedAt:cloud.created_at||new Date().toISOString()};
   const updated=window.Store.update(originalId,patch);
   if(!updated)throw new Error("The online request was saved, but this device could not update its local receipt. Open My Account and sync the saved request again.");
   Object.assign(saved,patch);
   window.dispatchEvent(new CustomEvent("taj:order-created",{detail:cloud}));
   return cloud;
 })().catch(error=>{console.error("TAJ cloud order save failed:",error);throw error;});
 return saved;
};
const originalOpen=window.Shop?.openOrderWhatsApp;
if(typeof originalOpen==="function")window.Shop.openOrderWhatsApp=async function(order,afterSend){
 const oldId=order?.id;
 try{
   if(!window.TAJ_LAST_ORDER_PROMISE)throw new Error("No cloud save was started for this request.");
   await window.TAJ_LAST_ORDER_PROMISE;
   window.TAJ_LAST_ORDER_PROMISE=null;
   if(oldId&&order?.id!==oldId&&location.hash==="#/order/"+oldId)location.hash="#/order/"+order.id;
 }catch(error){
   if(window.toast)window.toast("Your request was not sent because it could not be saved to the shared order system. Please retry. "+(error.message||""),"err");
   return false;
 }
 return originalOpen.call(this,order,afterSend);
};
console.info("TAJ V30: authenticated cloud order bridge installed.");
})();