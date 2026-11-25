/* V22 cloud customer administration: edit orders, transfer and delete via guarded RPCs. */
(function(){
"use strict";
if(!window.Admin)return;
Admin.loadCloudCustomerProfiles=async function(panel){
 const host=panel&&panel.querySelector("#taj-cloud-accounts");if(!host)return;
 const refresh=panel.querySelector("#taj-cloud-accounts-refresh");
 async function load(){
  host.innerHTML='<p class="small">Loading cloud customers…</p>';
  try{
   const session=await window.TAJ_AUTH.session();if(!session)throw new Error("Admin session expired. Sign in again.");
   const result=await window.TAJ_DB.from("customer_profiles").select("user_id,display_name,email,phone,city,state,device_label,browser_label,created_at,is_blocked,blocked_reason").order("created_at",{ascending:false}).limit(500);
   if(result.error)throw result.error;
   host._v22Rows=Array.isArray(result.data)?result.data:[];
   const archived=await window.TAJ_DB.from("shop_orders").select("id,previous_customer_user_id,public_reference,created_at").is("archived_at","not.null").limit(500);
   if(archived.error)throw archived.error;
   const groups={};(archived.data||[]).forEach(o=>{if(!o.previous_customer_user_id)return;groups[o.previous_customer_user_id]=(groups[o.previous_customer_user_id]||0)+1;});
   const archiveHost=host.querySelector("#v22-archive-rows");
   if(archiveHost){const keys=Object.keys(groups);archiveHost.innerHTML=keys.length?keys.map(id=>'<div class="row mt-12" style="gap:8px;flex-wrap:wrap"><span class="small">'+esc(id)+' · '+groups[id]+' archived order(s)</span><select class="input" data-v22-archive-target="'+esc(id)+'"><option value="">Choose destination customer…</option>'+host._v22Rows.filter(x=>!x.is_blocked).map(x=>'<option value="'+esc(x.user_id)+'">'+esc(x.display_name||x.email||x.user_id)+'</option>').join("")+'</select><button class="btn btn-sm" type="button" data-v22-archive-transfer="'+esc(id)+'">Transfer archived orders</button></div>').join(""):'<p class="small mt-8">No archived customer orders.</p>';}

   if(!host._v22Rows.length){host.innerHTML='<p class="small">No cloud customers found.</p>';return;}
   host.innerHTML='<p class="small mb-12">'+host._v22Rows.length+' cloud customer accounts.</p><div class="tbl-wrap"><div class="tbl-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City / State</th><th>Status</th><th>Action</th></tr></thead><tbody>'+
    host._v22Rows.map(u=>'<tr><td><strong>'+esc(u.display_name||"Customer")+'</strong></td><td>'+esc(u.email||"—")+'</td><td>'+esc(u.phone||"—")+'</td><td>'+esc([u.city,u.state].filter(Boolean).join(", ")||"Not provided")+'</td><td>'+(u.is_blocked?"Blocked":"Active")+'</td><td><button type="button" class="btn btn-sm" data-v22-view="'+esc(u.user_id)+'">View profile &amp; orders</button></td></tr>').join("")+
    '</tbody></table></div></div><div id="v22-archive" class="card mt-16"><h3 class="h3">Deleted customer order archive</h3><p class="small mt-8">Orders retained after account deletion can be assigned to an active customer.</p><div id="v22-archive-rows">Loading archived orders…</div></div><div id="v22-customer-detail" class="mt-16"></div>';
   if(!host.dataset.v22Bound){
    host.dataset.v22Bound="1";
    host.addEventListener("click",async function(ev){
     const view=ev.target.closest("[data-v22-view]"), edit=ev.target.closest("[data-v22-edit]"), act=ev.target.closest("[data-v22-action]");
     const archiveTransfer=ev.target.closest("[data-v22-archive-transfer]");
     if(archiveTransfer){const from=archiveTransfer.dataset.v22ArchiveTransfer,target=host.querySelector('[data-v22-archive-target="'+from+'"]')?.value||"";if(!target){toast("Choose a destination customer.","err");return;}if(!confirm("Transfer all archived orders to the selected customer?"))return;const moved=await window.TAJ_DB.rpc("taj_admin_transfer_customer_orders",{p_from_user_id:from,p_to_user_id:target});if(moved.error)throw moved.error;toast(String(moved.data)+" archived order(s) transferred.");await load();return;}

     try{
      if(view){await showCustomer(view.dataset.v22View);return;}
      if(edit){showEditor(edit.dataset.v22Edit);return;}
      if(ev.target.closest("[data-v22-cancel]")){host.querySelector("#v22-editor")?.remove();return;}
      if(!act)return;
      const uid=act.dataset.uid, action=act.dataset.v22Action;
      if(action==="block"||action==="unblock"){
       const reason=action==="block"?(prompt("Reason for blocking (optional):")||""):"";
       if(!confirm(action==="block"?"Block this customer?":"Unblock this customer?"))return;
       const r=await window.TAJ_DB.rpc("taj_admin_set_customer_blocked",{p_user_id:uid,p_blocked:action==="block",p_reason:reason});if(r.error)throw r.error;
       toast("Customer account "+(action==="block"?"blocked.":"unblocked."));
      }else if(action==="transfer"){
       const target=host.querySelector("#v22-transfer-target")?.value||"";if(!target){toast("Choose a destination customer.","err");return;}
       if(!confirm("Transfer this customer's active and archived cloud orders to the selected customer?"))return;
       const r=await window.TAJ_DB.rpc("taj_admin_transfer_customer_orders",{p_from_user_id:uid,p_to_user_id:target});if(r.error)throw r.error;
       toast(String(r.data)+" order(s) transferred.");
      }else if(action==="delete"){
       if(!confirm("Permanently delete this customer login? Their orders will remain in the transfer archive."))return;
       const r=await window.TAJ_DB.rpc("taj_admin_delete_customer",{p_user_id:uid});if(r.error)throw r.error;
       toast("Customer deleted; orders retained in archive.");
      }
      await load();
     }catch(e){toast(e.message||"Customer action failed.","err");}
    });
    host.addEventListener("submit",async function(ev){
     const form=ev.target.closest("#v22-order-form");if(!form)return;ev.preventDefault();
     const fd=new FormData(form),amount=Number(fd.get("amount"));
     if(!Number.isFinite(amount)||amount<0){toast("Enter a valid amount.","err");return;}
     const r=await window.TAJ_DB.rpc("taj_admin_update_customer_order",{
      p_order_id:form.dataset.orderId,p_item_summary:String(fd.get("item_summary")||"").trim(),
      p_amount:amount,p_status:String(fd.get("status")||"pending"),
      p_tracking_code:String(fd.get("tracking_code")||"").trim(),p_admin_notes:String(fd.get("admin_notes")||"").trim()
     });
     if(r.error){toast(r.error.message||"Order update failed.","err");return;}
     toast("Order changes saved to Supabase.");await showCustomer(host.dataset.v22Selected);
    });
   }
  }catch(e){console.error(e);host.innerHTML='<p class="small" role="alert">Could not load cloud customers: '+esc(e.message||"Unknown error")+'</p>';}
 }
 async function showCustomer(uid){
  const u=(host._v22Rows||[]).find(x=>x.user_id===uid);if(!u)return;
  const box=host.querySelector("#v22-customer-detail");if(!box)return;
  box.innerHTML='<p class="small">Loading orders…</p>';
  const r=await window.TAJ_DB.from("shop_orders").select("id,customer_user_id,public_reference,tracking_code,order_type,status,item_summary,amount,created_at,admin_notes,archived_at").eq("customer_user_id",uid).order("created_at",{ascending:false}).limit(300);
  if(r.error)throw r.error;
  host._v22Orders=r.data||[];host.dataset.v22Selected=uid;
  const opts=(host._v22Rows||[]).filter(x=>x.user_id!==uid&&!x.is_blocked).map(x=>'<option value="'+esc(x.user_id)+'">'+esc(x.display_name||x.email||x.user_id)+'</option>').join("");
  box.innerHTML='<div class="card"><h3 class="h3">'+esc(u.display_name||"Customer")+'</h3><p class="small mt-8">'+esc(u.email||"—")+' · '+esc(u.phone||"—")+'</p>'+
   '<p class="small mt-8">City/State: '+esc([u.city,u.state].filter(Boolean).join(", ")||"Not provided")+' · Device: '+esc(u.device_label||"Not recorded")+' · Browser: '+esc(u.browser_label||"Not recorded")+'</p>'+
   '<h4 class="h3 mt-16">Orders — '+host._v22Orders.length+'</h4><div class="tbl-wrap"><div class="tbl-scroll"><table><thead><tr><th>Reference</th><th>Details</th><th>Amount</th><th>Status</th><th>Edit</th></tr></thead><tbody>'+
   host._v22Orders.map(o=>'<tr><td>'+esc(o.public_reference||o.tracking_code||o.id)+'</td><td>'+esc(o.item_summary||"—")+'</td><td>'+(o.amount==null?"—":"₹"+Number(o.amount).toLocaleString("en-IN"))+'</td><td>'+esc(o.status||"—")+'</td><td><button type="button" class="btn btn-sm" data-v22-edit="'+esc(o.id)+'">Edit order</button></td></tr>').join("")+
   (host._v22Orders.length?"":'<tr><td colspan="5">No orders linked to this customer.</td></tr>')+
   '</tbody></table></div></div><div class="row mt-16" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-sm" data-v22-action="'+(u.is_blocked?"unblock":"block")+'" data-uid="'+esc(uid)+'">'+(u.is_blocked?"Unblock":"Block")+' account</button>'+
   '<select class="input" id="v22-transfer-target"><option value="">Transfer orders to…</option>'+opts+'</select><button type="button" class="btn btn-sm" data-v22-action="transfer" data-uid="'+esc(uid)+'">Transfer orders</button><button type="button" class="btn btn-sm btn-danger" data-v22-action="delete" data-uid="'+esc(uid)+'">Delete account</button></div>'+
   '<p class="small mt-12">Deleted-account orders remain archived and can later be transferred from the deleted account ID by selecting that archived account as the source.</p></div>';
 }
 function showEditor(id){
  const o=(host._v22Orders||[]).find(x=>x.id===id);if(!o)return;
  host.querySelector("#v22-editor")?.remove();
  const box=host.querySelector("#v22-customer-detail"),editor=document.createElement("div");editor.id="v22-editor";editor.className="card mt-16";
  editor.innerHTML='<h4 class="h3">Edit order '+esc(o.public_reference||o.id)+'</h4><form id="v22-order-form" data-order-id="'+esc(o.id)+'" class="grid-2 mt-12">'+
   '<label class="field span-2"><span>Order details</span><textarea class="input" name="item_summary" rows="3" maxlength="2000" required>'+esc(o.item_summary||"")+'</textarea></label>'+
   '<label class="field"><span>Amount (₹)</span><input class="input" name="amount" type="number" min="0" step="0.01" value="'+(o.amount==null?"":Number(o.amount))+'" required></label>'+
   '<label class="field"><span>Status</span><select class="input" name="status">'+["pending","processing","approved","ready","completed","cancelled"].map(x=>'<option value="'+x+'" '+(o.status===x?"selected":"")+'>'+x+'</option>').join("")+'</select></label>'+
   '<label class="field span-2"><span>Tracking code</span><input class="input" name="tracking_code" maxlength="100" value="'+esc(o.tracking_code||"")+'"></label>'+
   '<label class="field span-2"><span>Private admin notes</span><textarea class="input" name="admin_notes" rows="2" maxlength="2000">'+esc(o.admin_notes||"")+'</textarea></label>'+
   '<div class="row span-2"><button class="btn" type="submit">Save changes</button><button class="btn btn-ghost" type="button" data-v22-cancel>Cancel</button></div></form>';
  box.appendChild(editor);editor.scrollIntoView({behavior:"smooth",block:"center"});
 }
 if(refresh&&!refresh.dataset.v22Bound){refresh.dataset.v22Bound="1";refresh.addEventListener("click",load);}
 await load();
};
})();