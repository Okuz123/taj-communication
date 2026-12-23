/* TAJ V23 cloud customer administration: resilient customer list, retained-order archive and order editing. */
(function(){
"use strict";
if(!window.Admin)return;
Admin.loadCloudCustomerProfiles=async function(panel){
 const host=panel&&panel.querySelector("#taj-cloud-accounts");if(!host)return;
 const refresh=panel.querySelector("#taj-cloud-accounts-refresh");
 const renderRows=()=>{
  const rows=host._v23Rows||[];
  const target=host.querySelector("#v23-customer-rows");
  if(!target)return;
  target.innerHTML=rows.length?'<p class="small mb-12">'+rows.length+' cloud customer account(s).</p><div class="tbl-wrap"><div class="tbl-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City / State</th><th>Status</th><th>Action</th></tr></thead><tbody>'+
   rows.map(u=>'<tr><td><strong>'+esc(u.display_name||"Customer")+'</strong></td><td>'+esc(u.email||"—")+'</td><td>'+esc(u.phone||"—")+'</td><td>'+esc([u.city,u.state].filter(Boolean).join(", ")||"Not provided")+'</td><td>'+(u.blocked_reason==="ACCOUNT_ARCHIVED"?"Archived · recoverable":(u.is_blocked?"Blocked":"Active"))+'</td><td><button type="button" class="btn btn-sm" data-v23-view="'+esc(u.user_id)+'">View profile &amp; orders</button></td></tr>').join("")+
   '</tbody></table></div></div>':'<p class="small">No cloud customer accounts found.</p>';
 };
 const renderArchive=(rows,error)=>{
  const target=host.querySelector("#v23-archive-rows");if(!target)return;
  if(error){target.innerHTML='<p class="small" role="alert">Could not load retained orders: '+esc(error)+'</p>';return;}
  const groups={};(rows||[]).forEach(o=>{if(o.previous_customer_user_id)groups[o.previous_customer_user_id]=(groups[o.previous_customer_user_id]||0)+1;});
  const ids=Object.keys(groups),active=(host._v23Rows||[]).filter(x=>!x.is_blocked),legacy=(rows||[]).filter(o=>!o.previous_customer_user_id);
  const grouped=ids.map(id=>'<div class="taj-archive-row"><div><strong>Deleted account reference</strong><div class="small">'+esc(id)+' · '+groups[id]+' retained order(s)</div></div><div class="taj-archive-actions"><select class="input" data-v23-archive-target="'+esc(id)+'"><option value="">Choose destination customer…</option>'+active.map(x=>'<option value="'+esc(x.user_id)+'">'+esc(x.display_name||x.email||x.user_id)+'</option>').join("")+'</select><button class="btn btn-sm" type="button" data-v23-archive-transfer="'+esc(id)+'">Transfer retained orders</button></div></div>').join("");
  const oldOrders=legacy.map(o=>'<div class="taj-archive-row"><div><strong>'+esc(o.public_reference||o.id)+'</strong><div class="small">'+esc(o.item_summary||"Older unassigned order")+' · '+(o.amount==null?"Amount not recorded":"₹"+Number(o.amount).toLocaleString("en-IN"))+'</div><div class="small">Original deleted account ID was not retained</div></div><div class="taj-archive-actions"><select class="input" data-v23-unassigned-target="'+esc(o.id)+'"><option value="">Choose destination customer…</option>'+active.map(x=>'<option value="'+esc(x.user_id)+'">'+esc(x.display_name||x.email||x.user_id)+'</option>').join("")+'</select><button class="btn btn-sm" type="button" data-v23-unassigned-transfer="'+esc(o.id)+'">Assign this order</button></div></div>').join("");
  target.innerHTML=(grouped||"")+(oldOrders?'<h4 class="h3 mt-16">Older unassigned orders ('+legacy.length+')</h4><p class="small mt-8">These orders were archived before the system preserved the deleted customer ID. Assign each one individually after checking its details.</p>'+oldOrders:"")||'<p class="small">No deleted-account orders are awaiting reassignment.</p>';
 };
 async function load(){
  host.innerHTML='<p class="small">Loading registered customer accounts…</p>';
  try{
   if(!window.TAJ_DB||!window.TAJ_AUTH)throw new Error("Supabase is not initialized.");
   const session=await window.TAJ_AUTH.session();if(!session)throw new Error("Admin session expired. Sign in again.");
   const result=await window.TAJ_DB.from("customer_profiles").select("user_id,display_name,email,phone,city,state,device_label,browser_label,created_at,is_blocked,blocked_reason").order("created_at",{ascending:false}).limit(500);
   if(result.error)throw result.error;
   host._v23Rows=Array.isArray(result.data)?result.data:[];
   host.innerHTML='<div id="v23-customer-rows"><p class="small">Preparing customer list…</p></div><div class="card mt-16"><h3 class="h3">Deleted customer order archive</h3><p class="small mt-8">Orders retained after an account is deleted can be assigned to one active customer chosen by the admin.</p><div id="v23-archive-rows"><p class="small">Loading retained orders…</p></div></div><div id="v23-customer-detail" class="mt-16"></div>';
   renderRows();
   try{
    const archived=await window.TAJ_DB.from("shop_orders").select("id,previous_customer_user_id,public_reference,item_summary,amount,created_at").not("archived_at","is","null").limit(500);
    if(archived.error)throw archived.error;
    renderArchive(archived.data||[],null);
   }catch(e){renderArchive([],e.message||"Archive query failed");}
   if(!host.dataset.v23Bound){
    host.dataset.v23Bound="1";
    host.addEventListener("click",async ev=>{
     const view=ev.target.closest("[data-v23-view]"),edit=ev.target.closest("[data-v23-edit]"),action=ev.target.closest("[data-v23-action]"),archive=ev.target.closest("[data-v23-archive-transfer]");
     try{
      if(archive){
       const from=archive.dataset.v23ArchiveTransfer,target=host.querySelector('[data-v23-archive-target="'+CSS.escape(from)+'"]')?.value||"";
       if(!target){toast("Choose a destination customer.","err");return;}
       if(!confirm("Transfer all retained orders to the selected customer?"))return;
       const r=await window.TAJ_DB.rpc("taj_admin_transfer_customer_orders",{p_from_user_id:from,p_to_user_id:target});if(r.error)throw r.error;
       toast(String(r.data)+" retained order(s) transferred.");await load();return;
      }
      const legacy=ev.target.closest("[data-v23-unassigned-transfer]");
      if(legacy){
       const orderId=legacy.dataset.v23UnassignedTransfer,target=host.querySelector('[data-v23-unassigned-target="'+CSS.escape(orderId)+'"]')?.value||"";
       if(!target){toast("Choose a destination customer.","err");return;}
       if(!confirm("Assign only this older unassigned order to the selected customer?"))return;
       const r=await window.TAJ_DB.rpc("taj_admin_transfer_unassigned_order",{p_order_id:orderId,p_to_user_id:target});if(r.error)throw r.error;
       toast("Legacy order assigned to the selected customer.");await load();return;
      }
      if(view){await showCustomer(view.dataset.v23View);return;}
      if(edit){showEditor(edit.dataset.v23Edit);return;}
      if(ev.target.closest("[data-v23-cancel]")){host.querySelector("#v23-editor")?.remove();return;}
      if(!action)return;
      const uid=action.dataset.uid,kind=action.dataset.v23Action;
      if(kind==="archive"||kind==="restore"){
       if(kind==="archive"&&!confirm("Archive this customer account? Their login and orders will be preserved, and you can restore the account later."))return;
       const r=await window.TAJ_DB.rpc(kind==="archive"?"taj_admin_archive_customer":"taj_admin_restore_customer",{p_user_id:uid});if(r.error)throw r.error;
       toast(kind==="archive"?"Customer account archived and can be restored.":"Customer account restored.");
      }else if(kind==="block"||kind==="unblock"){
       const reason=kind==="block"?(prompt("Reason for blocking (optional):")||""):"";
       if(!confirm(kind==="block"?"Block this customer account?":"Unblock this customer account?"))return;
       const r=await window.TAJ_DB.rpc("taj_admin_set_customer_blocked",{p_user_id:uid,p_blocked:kind==="block",p_reason:reason});if(r.error)throw r.error;
       toast(kind==="block"?"Customer blocked.":"Customer unblocked.");
      }else if(kind==="transfer"){
       const target=host.querySelector("#v23-transfer-target")?.value||"";
       if(!target){toast("Choose a destination customer.","err");return;}
       if(!confirm("Transfer this customer's active and retained orders to the selected customer?"))return;
       const r=await window.TAJ_DB.rpc("taj_admin_transfer_customer_orders",{p_from_user_id:uid,p_to_user_id:target});if(r.error)throw r.error;
       toast(String(r.data)+" order(s) transferred.");
      }else if(kind==="delete"){
       if(!confirm("Archive this customer account instead of permanently deleting it? The login will be preserved and can be restored."))return;
       const r=await window.TAJ_DB.rpc("taj_admin_archive_customer",{p_user_id:uid});if(r.error)throw r.error;
       toast("Customer account archived; login and orders preserved."); 
      }
      await load();
     }catch(e){toast(e.message||"Customer action failed.","err");}
    });
    host.addEventListener("submit",async ev=>{
     const form=ev.target.closest("#v23-order-form");if(!form)return;ev.preventDefault();
     const fd=new FormData(form),amount=Number(fd.get("amount"));
     if(!Number.isFinite(amount)||amount<0){toast("Enter a valid amount.","err");return;}
     try{
      const r=await window.TAJ_DB.rpc("taj_admin_update_customer_order",{p_order_id:form.dataset.orderId,p_item_summary:String(fd.get("item_summary")||"").trim(),p_amount:amount,p_status:String(fd.get("status")||"pending"),p_tracking_code:String(fd.get("tracking_code")||"").trim(),p_admin_notes:String(fd.get("admin_notes")||"").trim()});
      if(r.error)throw r.error;
      toast("Order changes saved.");await showCustomer(host.dataset.v23Selected);
     }catch(e){toast(e.message||"Order update failed.","err");}
    });
   }
  }catch(e){console.error(e);host.innerHTML='<p class="small" role="alert">Could not load cloud customers: '+esc(e.message||"Unknown error")+'</p>';}
 }
 async function showCustomer(uid){
  const u=(host._v23Rows||[]).find(x=>x.user_id===uid);if(!u)return;
  const box=host.querySelector("#v23-customer-detail");if(!box)return;
  box.innerHTML='<p class="small">Loading customer orders…</p>';
  const r=await window.TAJ_DB.from("shop_orders").select("id,customer_user_id,public_reference,tracking_code,order_type,status,item_summary,amount,created_at,admin_notes,archived_at").eq("customer_user_id",uid).is("archived_at","null").is("deleted_at","null").order("created_at",{ascending:false}).limit(300);
  if(r.error)throw r.error;
  host._v23Orders=r.data||[];host.dataset.v23Selected=uid;
  const opts=(host._v23Rows||[]).filter(x=>x.user_id!==uid&&!x.is_blocked).map(x=>'<option value="'+esc(x.user_id)+'">'+esc(x.display_name||x.email||x.user_id)+'</option>').join("");
  box.innerHTML='<div class="card"><h3 class="h3">'+esc(u.display_name||"Customer")+'</h3><p class="small mt-8">'+esc(u.email||"—")+' · '+esc(u.phone||"—")+'</p><p class="small mt-8">City/State: '+esc([u.city,u.state].filter(Boolean).join(", ")||"Not provided")+' · Device: '+esc(u.device_label||"Not recorded")+' · Browser: '+esc(u.browser_label||"Not recorded")+'</p><h4 class="h3 mt-16">Active orders — '+host._v23Orders.length+'</h4><div class="tbl-wrap"><div class="tbl-scroll"><table><thead><tr><th>Reference</th><th>Details</th><th>Amount</th><th>Status</th><th>Edit</th></tr></thead><tbody>'+
   host._v23Orders.map(o=>'<tr><td>'+esc(o.public_reference||o.tracking_code||o.id)+'</td><td>'+esc(o.item_summary||"—")+'</td><td>'+(o.amount==null?"—":"₹"+Number(o.amount).toLocaleString("en-IN"))+'</td><td>'+esc(o.status||"—")+'</td><td><button type="button" class="btn btn-sm" data-v23-edit="'+esc(o.id)+'">Edit order</button></td></tr>').join("")+
   (host._v23Orders.length?"":'<tr><td colspan="5">No active cloud orders linked to this customer.</td></tr>')+
   '</tbody></table></div></div><div class="row mt-16" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-sm" data-v23-action="(u.blocked_reason==="ACCOUNT_ARCHIVED"?"restore":(u.is_blocked?"unblock":"archive"))" data-uid="esc(uid)">(u.blocked_reason==="ACCOUNT_ARCHIVED"?"Restore old account":(u.is_blocked?"Unblock account":"Archive account"))</button><select class="input" id="v23-transfer-target"><option value="">Transfer orders to…</option>'+opts+'</select><button type="button" class="btn btn-sm" data-v23-action="transfer" data-uid="'+esc(uid)+'">Transfer orders</button><button type="button" class="btn btn-sm btn-danger" data-v23-action="delete" data-uid="'+esc(uid)+'">Delete account</button></div></div>';
 }
 function showEditor(id){
  const o=(host._v23Orders||[]).find(x=>x.id===id);if(!o)return;
  host.querySelector("#v23-editor")?.remove();
  const box=host.querySelector("#v23-customer-detail"),editor=document.createElement("div");editor.id="v23-editor";editor.className="card mt-16";
  editor.innerHTML='<h4 class="h3">Edit order '+esc(o.public_reference||o.id)+'</h4><form id="v23-order-form" data-order-id="'+esc(o.id)+'" class="grid-2 mt-12"><label class="field span-2"><span>Order details</span><textarea class="input" name="item_summary" rows="3" maxlength="2000" required>'+esc(o.item_summary||"")+'</textarea></label><label class="field"><span>Amount (₹)</span><input class="input" name="amount" type="number" min="0" step="0.01" value="'+(o.amount==null?"":Number(o.amount))+'" required></label><label class="field"><span>Status</span><select class="input" name="status">'+["pending","processing","approved","ready","completed","cancelled"].map(x=>'<option value="'+x+'" '+(o.status===x?"selected":"")+'>'+x+'</option>').join("")+'</select></label><label class="field span-2"><span>Tracking code</span><input class="input" name="tracking_code" maxlength="100" value="'+esc(o.tracking_code||"")+'"></label><label class="field span-2"><span>Private admin notes</span><textarea class="input" name="admin_notes" rows="2" maxlength="2000">'+esc(o.admin_notes||"")+'</textarea></label><div class="row span-2"><button class="btn" type="submit">Save changes</button><button class="btn btn-ghost" type="button" data-v23-cancel>Cancel</button></div></form>';
  box.appendChild(editor);editor.scrollIntoView({behavior:"smooth",block:"center"});
 }
 if(refresh&&!refresh.dataset.v23Bound){refresh.dataset.v23Bound="1";refresh.addEventListener("click",load);}
 await load();
};
})();