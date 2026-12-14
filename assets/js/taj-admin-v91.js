/* TAJ COMMUNICATION V91 — standalone admin workspace.
   Uses the existing verified Supabase admin session and existing public schema.
   No local demo data; no schema changes. */
(function(){
"use strict";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=v=>"₹"+Number(v||0).toLocaleString("en-IN",{maximumFractionDigits:2});
const date=v=>v?new Date(v).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}):"—";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const db=()=>{if(!window.TAJ_DB)throw Error("Database client is unavailable. Refresh and sign in again.");return window.TAJ_DB};
const state={tab:"overview",orders:[],customers:[],payments:[],products:[],alerts:[],settings:{},busy:false,controller:null,root:null};
const tabs=[["overview","Overview","⌂"],["orders","Orders","▤"],["payments","Payments","₹"],["customers","Customers","♙"],["products","Products","▣"],["settings","Store settings","⚙"],["alerts","Alerts","◉"]];
function shell(){
 return '<section class="v91-admin"><header class="v91-top"><a class="v91-brand" href="#/admin"><span class="v91-mark">T</span><span><b>TAJ COMMUNICATION</b><small>OWNER CONTROL CENTRE</small></span></a><div class="v91-top-actions"><span class="v91-session"><i></i> SECURE SESSION</span><button type="button" class="v91-btn v91-btn-light" data-v91="refresh">↻ Refresh</button><button type="button" class="v91-btn v91-btn-dark" data-v91="logout">Log out</button></div></header><div class="v91-layout"><aside class="v91-side"><div class="v91-side-label">WORKSPACE</div><nav>'+tabs.map(([id,label,ico])=>'<button type="button" class="v91-nav '+(id==="overview"?"active":"")+'" data-v91-tab="'+id+'"><span>'+ico+'</span>'+label+'</button>').join("")+'</nav><div class="v91-side-foot"><b>TAJ · MIRBAZAR</b><small>Admin tools · IST</small></div></aside><main class="v91-main"><div class="v91-heading"><div><span class="v91-kicker">TAJ COMMUNICATION / ADMIN</span><h1 id="v91-title">Overview</h1><p id="v91-subtitle">Your shop activity at a glance.</p></div><div class="v91-date" id="v91-clock">—</div></div><div class="v91-status" id="v91-status" role="status" aria-live="polite">Connecting to secure shop data…</div><div id="v91-content"><div class="v91-loading"><span class="v91-spinner"></span> Loading your workspace…</div></div></main></div></section>';
}
function toast(msg,bad=false){const el=$("#v91-status",state.root||document);if(el){el.textContent=msg;el.dataset.kind=bad?"error":"ok"}}
function setBusy(button,on,label){if(!button)return;button.disabled=on;button.setAttribute("aria-busy",String(on));if(on){button.dataset.oldLabel=button.textContent;button.textContent=label||"Working…"}else if(button.dataset.oldLabel){button.textContent=button.dataset.oldLabel;delete button.dataset.oldLabel}}
async function loadAll(){
 const client=db();
 const queries=[
  ["orders",()=>client.from("shop_orders").select("id,public_reference,order_type,status,customer_name,customer_phone,customer_email,item_summary,amount,payment_status,payment_method,admin_notes,created_at,updated_at,deleted_at,archived_at,tracking_code,workflow_received_at,workflow_review_started_at,workflow_processing_started_at,workflow_ready_at,workflow_completed_at").is("deleted_at",null).is("archived_at",null).order("created_at",{ascending:false}).limit(500)],
  ["customers",()=>client.from("customer_profiles").select("user_id,display_name,email,phone,city,state,is_blocked,created_at").order("created_at",{ascending:false}).limit(500)],
  ["payments",()=>client.from("payment_submissions").select("id,order_id,customer_user_id,amount_paid,utr_number,proof_path,status,admin_note,submitted_at,reviewed_at").order("submitted_at",{ascending:false}).limit(300)],
  ["products",()=>client.from("products").select("id,brand,model,variant,price,mrp,stock,availability,published,category,image_url,updated_at").order("updated_at",{ascending:false}).limit(300)],
  ["alerts",()=>client.from("admin_alerts").select("id,alert_type,order_id,title,message,created_at,read_at").order("created_at",{ascending:false}).limit(50)],
  ["settings",()=>client.from("site_settings").select("setting_key,setting_value")]
 ];
 const settled=await Promise.all(queries.map(async([name,fn])=>{
  try{const result=await Promise.race([fn(),new Promise((_,rej)=>setTimeout(()=>rej(Error(name+" request timed out")),12000))]);if(result.error)throw result.error;return [name,result.data||[]]}
  catch(error){return [name,{error}]}
 }));
 const failed=[];
 for(const [name,data] of settled){if(data&&data.error){failed.push(name+": "+data.error.message);continue;}if(name==="settings"){state.settings={};(data||[]).forEach(row=>state.settings[row.setting_key]=row.setting_value||{});}else state[name]=data;}
 if(Array.isArray(state.payments)){state.payments=await Promise.all(state.payments.map(async p=>{try{const signed=await db().storage.from("payment-proofs").createSignedUrl(p.proof_path,300);return {...p,proof_url:signed.data?.signedUrl||""}}catch(_){return {...p,proof_url:""}}}));}
 const status=$("#v91-status",state.root);
 if(status){status.textContent=failed.length?"Some sections need attention: "+failed.join(" · "):"Connected · shop records loaded successfully.";status.dataset.kind=failed.length?"error":"ok"}
 render();
}
function nav(tab){
 state.tab=tab;
 $$(".v91-nav",state.root).forEach(b=>b.classList.toggle("active",b.dataset.v91Tab===tab));
 const names={overview:["Overview","Your shop activity at a glance."],orders:["Orders","Review requests and update the order lifecycle."],payments:["Payments","Review customer UPI submissions. Verify only after checking the merchant record."],customers:["Customers","Registered customer profiles and account status."],products:["Products","Manage the products shown on your storefront."],settings:["Store settings","Control maintenance mode and online payment instructions."],alerts:["Alerts","Recent shop notifications and order events."]};
 $("#v91-title",state.root).textContent=names[tab][0];$("#v91-subtitle",state.root).textContent=names[tab][1];render();
}
function stat(label,value,note){return '<article class="v91-stat"><small>'+label+'</small><strong>'+value+'</strong><span>'+note+'</span></article>'}
function render(){
 const host=$("#v91-content",state.root);if(!host)return;
 const orders=state.orders||[],customers=state.customers||[],payments=state.payments||[],products=state.products||[],alerts=state.alerts||[];
 if(state.tab==="overview"){
  const pending=orders.filter(o=>["pending","under_review","processing","ready"].includes(o.status)).length;
  const due=payments.filter(p=>["submitted","under_review"].includes(p.status)).length;
  const revenue=orders.filter(o=>["completed","success","delivered"].includes(o.status)).reduce((n,o)=>n+Number(o.amount||0),0);
  host.innerHTML='<div class="v91-stats">'+stat("TOTAL ORDERS",orders.length,"Cloud order records")+stat("NEEDS ACTION",pending,"Active requests")+stat("CUSTOMERS",customers.length,"Registered profiles")+stat("PAYMENT REVIEWS",due,"Awaiting verification")+stat("COMPLETED VALUE",money(revenue),"Completed order value")+'</div><div class="v91-grid"><section class="v91-card v91-card-wide"><div class="v91-card-head"><div><h2>Recent orders</h2><p>Latest customer requests</p></div><button class="v91-link" data-v91-tab="orders">View all →</button></div>'+orderTable(orders.slice(0,6))+'</section><section class="v91-card"><div class="v91-card-head"><div><h2>Needs attention</h2><p>Payment submissions to review</p></div><button class="v91-link" data-v91-tab="payments">Open →</button></div>'+payments.filter(p=>["submitted","under_review"].includes(p.status)).slice(0,5).map(p=>'<div class="v91-alert-row"><b>'+money(p.amount_paid)+'</b><span>UTR '+esc(p.utr_number)+'</span><small>'+date(p.submitted_at)+'</small></div>').join("")||'<p class="v91-empty">No payment reviews waiting.</p>'+'</section></div>';
 }else if(state.tab==="orders"){
  host.innerHTML='<section class="v91-card"><div class="v91-card-head"><div><h2>Order desk</h2><p>Search, inspect and update requests.</p></div><input class="v91-search" id="v91-search" placeholder="Search reference, customer or phone"></div>'+orderTable(orders)+'</section>';
 }else if(state.tab==="payments"){
  host.innerHTML='<section class="v91-card"><div class="v91-card-head"><div><h2>Payment verification</h2><p>Check UTR and merchant records before marking paid.</p></div></div><div class="v91-table-wrap"><table><thead><tr><th>Submitted</th><th>Amount / UTR</th><th>Status</th><th>Order</th><th>Proof</th><th>Review</th></tr></thead><tbody>'+payments.map(p=>'<tr><td>'+date(p.submitted_at)+'</td><td><b>'+money(p.amount_paid)+'</b><small>'+esc(p.utr_number)+'</small></td><td><span class="v91-pill">'+esc(p.status)+'</span></td><td>'+esc(orders.find(o=>o.id===p.order_id)?.public_reference||p.order_id.slice(0,8))+'</td><td>'+(p.proof_url?'<a href="'+esc(p.proof_url)+'" target="_blank" rel="noopener">View proof ↗</a>':'Unavailable')+'</td><td>'+(["submitted","under_review"].includes(p.status)?'<button class="v91-btn v91-btn-light" data-v91="payment-review" data-id="'+p.id+'" data-status="paid">Verify paid</button> <button class="v91-btn v91-btn-danger" data-v91="payment-review" data-id="'+p.id+'" data-status="rejected">Reject</button>':'—')+'</td></tr>').join("")+'</tbody></table></div></section>';
 }else if(state.tab==="customers"){
  host.innerHTML='<section class="v91-card"><div class="v91-card-head"><div><h2>Customer directory</h2><p>'+customers.length+' registered profiles</p></div><input class="v91-search" id="v91-search" placeholder="Search name, email or phone"></div><div class="v91-table-wrap"><table><thead><tr><th>Customer</th><th>Contact</th><th>Location</th><th>Joined</th><th>Account</th></tr></thead><tbody>'+customers.map(c=>'<tr><td><b>'+esc(c.display_name||"Customer")+'</b><small>'+esc(c.user_id)+'</small></td><td>'+esc(c.phone||"—")+'<small>'+esc(c.email||"")+'</small></td><td>'+esc([c.city,c.state].filter(Boolean).join(", ")||"—")+'</td><td>'+date(c.created_at)+'</td><td><span class="v91-pill">'+(c.is_blocked?"Blocked":"Active")+'</span></td></tr>').join("")+'</tbody></table></div></section>';
 }else if(state.tab==="products"){
  host.innerHTML='<section class="v91-card"><div class="v91-card-head"><div><h2>Product catalogue</h2><p>Publish and maintain storefront inventory.</p></div><button class="v91-btn v91-btn-dark" data-v91="new-product">＋ Add product</button></div><div class="v91-table-wrap"><table><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Visibility</th><th>Action</th></tr></thead><tbody>'+products.map(p=>'<tr><td><b>'+esc([p.brand,p.model,p.variant].filter(Boolean).join(" "))+'</b><small>'+esc(p.category||"phone")+'</small></td><td>'+money(p.price)+'</td><td>'+Number(p.stock||0)+'</td><td><span class="v91-pill">'+(p.published?"Published":"Hidden")+'</span></td><td><button class="v91-btn v91-btn-light" data-v91="toggle-product" data-id="'+p.id+'" data-published="'+(!p.published)+'">'+(p.published?"Hide":"Publish")+'</button></td></tr>').join("")+'</tbody></table></div></section>';
 }else if(state.tab==="settings"){
  const cfg=state.settings||{};const maint=cfg.maintenance||{};const pay=cfg.payment_config||{};
  host.innerHTML='<div class="v91-grid"><section class="v91-card"><h2>Maintenance mode</h2><p>Admin access remains available while the public storefront shows the notice.</p><form id="v91-maintenance-form" class="v91-form"><label class="v91-check"><input type="checkbox" name="enabled" '+(maint.enabled?"checked":"")+'> Enable website maintenance</label><label>Notice title<input name="title" maxlength="100" value="'+esc(maint.title||"Website under maintenance")+'"></label><label>Visitor message<textarea name="message" maxlength="1200" rows="4">'+esc(maint.message||"We are making improvements. Please check back soon.")+'</textarea></label><label>Contact phone<input name="contactPhone" value="'+esc(maint.contactPhone||"")+'"></label><label>Contact email<input name="contactEmail" type="email" value="'+esc(maint.contactEmail||"")+'"></label><button class="v91-btn v91-btn-dark" type="submit">Save maintenance settings</button></form></section><section class="v91-card"><h2>UPI payment settings</h2><p>These details are displayed to customers who choose online payment.</p><form id="v91-payment-config-form" class="v91-form"><label class="v91-check"><input type="checkbox" name="enabled" '+(pay.enabled?"checked":"")+'> Enable online UPI</label><label>UPI ID<input name="upi_id" value="'+esc(pay.upi_id||"")+'" maxlength="120"></label><label>Payee name<input name="payee_name" value="'+esc(pay.payee_name||"TAJ COMMUNICATION")+'" maxlength="120"></label><label>QR image URL<input name="qr_url" type="url" value="'+esc(pay.qr_url||"")+'"></label><label>Payment instructions<textarea name="instructions" rows="3">'+esc(pay.instructions||"")+'</textarea></label><button class="v91-btn v91-btn-dark" type="submit">Save payment settings</button></form></section></div>';
 }else if(state.tab==="alerts"){
  host.innerHTML='<section class="v91-card"><div class="v91-card-head"><div><h2>Shop alerts</h2><p>Latest activity and reminders.</p></div></div>'+alerts.map(a=>'<div class="v91-alert-row"><b>'+esc(a.title||a.alert_type)+'</b><span>'+esc(a.message||"")+'</span><small>'+date(a.created_at)+'</small>'+(a.read_at?"":'<button class="v91-link" data-v91="read-alert" data-id="'+a.id+'">Mark read</button>')+'</div>').join("")||'<p class="v91-empty">No alerts yet.</p>'+'</section>';
 }
}
function orderTable(rows){
 return '<div class="v91-table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Request</th><th>Amount</th><th>Status</th><th>Update</th></tr></thead><tbody>'+rows.map(o=>'<tr><td><b>'+esc(o.public_reference||o.id.slice(0,8))+'</b><small>'+date(o.created_at)+'</small></td><td>'+esc(o.customer_name||"—")+'<small>'+esc(o.customer_phone||"")+'</small></td><td>'+esc(o.item_summary||o.order_type||"—")+'</td><td>'+money(o.amount)+'</td><td><span class="v91-pill">'+esc(o.status)+'</span></td><td><select class="v91-select" data-v91-order-status="'+o.id+'"><option value="">Choose…</option>'+["pending","under_review","processing","ready","completed","cancelled"].map(s=>'<option value="'+s+'" '+(o.status===s?"selected":"")+'>'+s.replace("_"," ")+'</option>').join("")+'</select><button class="v91-btn v91-btn-light" data-v91="save-order-status" data-id="'+o.id+'">Save</button></td></tr>').join("")+'</tbody></table></div>';
}
async function actor(){const r=await db().auth.getSession();if(r.error)throw r.error;if(!r.data?.session?.user?.id)throw Error("Admin session expired. Sign in again.");return r.data.session.user.id}
async function saveSetting(key,value){const uid=await actor();const r=await db().from("site_settings").upsert({setting_key:key,setting_value:value,updated_by:uid,updated_at:new Date().toISOString()},{onConflict:"setting_key"});if(r.error)throw r.error;state.settings[key]=value}
async function handleAction(button){
 const act=button.dataset.v91,id=button.dataset.id;
 if(act==="refresh"){await loadAll();return}
 if(act==="logout"){await Admin.lock();return}
 if(act==="save-order-status"){
  const next=$('[data-v91-order-status="'+CSS.escape(id)+'"]',state.root)?.value;if(!next)throw Error("Choose an order status first.");
  const old=state.orders.find(o=>o.id===id);if(!old)throw Error("Order not found.");
  const uid=await actor(),now=new Date().toISOString();
  const patch={status:next,updated_at:now,workflow_last_admin_update_at:now};
  if(next==="under_review")patch.workflow_review_started_at=now;
  if(next==="processing")patch.workflow_processing_started_at=now;
  if(next==="ready")patch.workflow_ready_at=now;
  if(next==="completed")patch.workflow_completed_at=now;
  const r=await db().from("shop_orders").update(patch).eq("id",id);if(r.error)throw r.error;
  const h=await db().from("order_status_history").insert({order_id:id,old_status:old.status,new_status:next,changed_by:uid,note:"Updated from V91 admin workspace"});if(h.error)console.warn("Order updated; history record failed:",h.error.message);
  await loadAll();toast("Order status updated.");return
 }
 if(act==="payment-review"){
  const uid=await actor(),status=button.dataset.status;
  const r=await db().from("payment_submissions").update({status,reviewed_at:new Date().toISOString(),reviewed_by:uid}).eq("id",id);if(r.error)throw r.error;
  const payment=state.payments.find(p=>p.id===id);
  if(payment){const orderStatus=status==="paid"?"paid_upi":"payment_review";const u=await db().from("shop_orders").update({payment_status:orderStatus,updated_at:new Date().toISOString()}).eq("id",payment.order_id);if(u.error)throw u.error}
  await loadAll();toast(status==="paid"?"Payment marked verified.":"Payment submission rejected.");return
 }
 if(act==="toggle-product"){
  const published=button.dataset.published==="true";
  const r=await db().from("products").update({published,availability:published?"available":"hidden",updated_at:new Date().toISOString()}).eq("id",id);if(r.error)throw r.error;await loadAll();toast(published?"Product published.":"Product hidden.");return
 }
 if(act==="read-alert"){
  const uid=await actor(),r=await db().from("admin_alerts").update({read_at:new Date().toISOString(),read_by:uid}).eq("id",id);if(r.error)throw r.error;await loadAll();toast("Alert marked as read.");return
 }
 if(act==="new-product"){openProductForm();return}
}
function openProductForm(){
 const host=$("#v91-content",state.root);host.insertAdjacentHTML("afterbegin",'<form id="v91-new-product" class="v91-card v91-form"><div class="v91-card-head"><div><h2>Add a product</h2><p>New item will be hidden until published.</p></div></div><label>Brand<input name="brand" required maxlength="80"></label><label>Model<input name="model" required maxlength="120"></label><label>Variant<input name="variant" maxlength="100"></label><label>Price (₹)<input name="price" type="number" min="0" step="0.01" required></label><label>MRP (₹)<input name="mrp" type="number" min="0" step="0.01"></label><label>Stock<input name="stock" type="number" min="0" step="1" value="0"></label><label>Image URL<input name="image_url" type="url"></label><button class="v91-btn v91-btn-dark" type="submit">Create hidden product</button></form>');
}
async function handleSubmit(form){
 const data=new FormData(form);
 if(form.id==="v91-maintenance-form"){
  const value={enabled:form.elements.enabled.checked,title:String(data.get("title")||"").trim(),message:String(data.get("message")||"").trim(),contactPhone:String(data.get("contactPhone")||"").trim(),contactEmail:String(data.get("contactEmail")||"").trim()};
  await saveSetting("maintenance",value);window.dispatchEvent(new CustomEvent("taj:maintenance-updated",{detail:value}));toast("Maintenance settings saved.");return
 }
 if(form.id==="v91-payment-config-form"){
  const value={enabled:form.elements.enabled.checked,upi_id:String(data.get("upi_id")||"").trim(),payee_name:String(data.get("payee_name")||"").trim(),qr_url:String(data.get("qr_url")||"").trim(),instructions:String(data.get("instructions")||"").trim()};
  if(value.enabled&&!value.upi_id)throw Error("Enter the UPI ID before enabling online payment.");
  await saveSetting("payment_config",value);toast("UPI payment settings saved.");return
 }
 if(form.id==="v91-new-product"){
  const row={brand:String(data.get("brand")||"").trim(),model:String(data.get("model")||"").trim(),variant:String(data.get("variant")||"").trim()||null,price:Number(data.get("price")),mrp:Number(data.get("mrp")||0)||null,stock:Math.max(0,Number(data.get("stock")||0)),availability:"hidden",published:false,image_url:String(data.get("image_url")||"").trim()||null,category:"phone"};
  const r=await db().from("products").insert(row);if(r.error)throw r.error;await loadAll();toast("Product created as hidden.");return
 }
}
function bind(root){
 state.root=root;
 if(state.controller)state.controller.abort();
 state.controller=new AbortController();const signal=state.controller.signal;
 root.addEventListener("click",async e=>{
  const tab=e.target.closest("[data-v91-tab]");if(tab){e.preventDefault();nav(tab.dataset.v91Tab);return}
  const button=e.target.closest("[data-v91]");if(!button)return;
  e.preventDefault();if(button.disabled)return;setBusy(button,true,"Working…");
  try{await handleAction(button)}catch(error){toast(error.message||"Action failed. No change was confirmed.",true)}finally{setBusy(button,false)}
 },{signal});
 root.addEventListener("submit",async e=>{
  const form=e.target.closest("#v91-maintenance-form,#v91-payment-config-form,#v91-new-product");if(!form)return;
  e.preventDefault();const button=form.querySelector('button[type="submit"]');setBusy(button,true,"Saving…");
  try{await handleSubmit(form)}catch(error){toast(error.message||"Could not save changes.",true)}finally{setBusy(button,false)}
 },{signal});
 root.addEventListener("input",e=>{
  if(e.target.id!=="v91-search")return;const q=e.target.value.toLowerCase();
  root.querySelectorAll(".v91-table-wrap tbody tr").forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q));
 },{signal});
 const tick=()=>{const el=$("#v91-clock",root);if(el)el.textContent=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",weekday:"short",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:true}).format(new Date())+" IST"};
 tick();const timer=setInterval(tick,1000);
 const oldUnmount=()=>{clearInterval(timer);if(state.controller){state.controller.abort();state.controller=null}};
 root.dataset.v91Mounted="true";root._v91Unmount=oldUnmount;
 loadAll().catch(error=>toast(error.message||"Could not load admin data.",true));
}
const oldView=window.Admin?.view;
if(!window.Admin||typeof oldView!=="function")return;
window.Admin.view=function(){
 if(!Admin.unlocked())return Admin.lockScreen();
 return {title:"TAJ COMMUNICATION · Admin",html:shell(),mount(root){bind(root)},unmount(){if(state.root?._v91Unmount)state.root._v91Unmount();state.root=null}};
};
console.info("TAJ V91 standalone admin workspace loaded.");
})();