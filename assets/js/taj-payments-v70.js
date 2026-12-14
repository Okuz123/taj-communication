/* V70 — order-linked manual UPI payment submissions and admin review.
   This is NOT an automated payment gateway. Admins must verify bank/merchant records. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),esc=v=>window.esc(String(v??""));
const db=()=>window.TAJ_DB;
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
const fmt=d=>d?new Date(d).toLocaleString("en-IN"):"—";
const toast=(m,t)=>window.toast?window.toast(m,t||""):alert(m);
const statusLabel={submitted:"Submitted",under_review:"Under review",paid:"Paid · verified",rejected:"Not paid / rejected",cancelled:"Cancelled"};
const statusClass={submitted:"submitted",under_review:"review",paid:"paid",rejected:"rejected",cancelled:"cancelled"};
async function paymentConfig(){const r=await db().from("site_settings").select("setting_value").eq("setting_key","payment_config").limit(2);if(r.error)throw r.error;const rows=Array.isArray(r.data)?r.data:[];if(rows.length>1)throw Error("Duplicate payment settings found. Please contact support.");return rows[0]?.setting_value||{}}
function paymentCard(o,sub,cfg){
 const paid=String(sub?.status||"").toLowerCase()==="paid"||o.payment_status==="paid_upi"||o.payment_status==="paid_at_counter";
 const amount=Number(o.amount||0),method=String(o.payment_method||""),blocked=!!sub&&!["rejected","cancelled"].includes(sub.status);
 const canChoose=amount>0&&!paid&&o.status!=="cancelled"&&!blocked;
 const onlineEnabled=!!(cfg.enabled&&cfg.upi_id);
 const methodText=method==="upi"?"Online UPI selected":method==="cash"?"Pay at counter selected":"Payment method not selected";
 const choice=canChoose?'<div class="v70-payment-choice"><p><b>Choose how to pay</b><small>'+esc(methodText)+'</small></p>'+(onlineEnabled?'<button class="v70-btn" type="button" data-v70-pay="'+esc(o.id)+'">Pay online by UPI / QR</button>':'<p class="v70-pay-note">Online UPI is not enabled by the shop yet.</p>')+'<button class="v70-counter-btn" type="button" data-v70-counter="'+esc(o.id)+'">Pay at shop counter</button></div>':"";
 return '<article class="v70-pay-order"><div class="v70-pay-order-top"><div><small>ORDER REFERENCE</small><b>'+esc(o.public_reference||o.id)+'</b></div><span class="v70-pay-pill '+(paid?"paid":statusClass[sub?.status]||"unpaid")+'">'+(paid?"Paid · verified":sub?esc(statusLabel[sub.status]||sub.status):"Payment due")+'</span></div><h3>'+esc(o.item_summary||o.order_type||"Order")+'</h3><div class="v70-pay-meta"><span>Order amount</span><strong>'+money(amount)+'</strong></div><p class="v70-pay-method">'+esc(methodText)+'</p>'+(sub?'<div class="v70-pay-submission"><b>UPI proof: '+esc(statusLabel[sub.status]||sub.status)+'</b><span>UTR: '+esc(sub.utr_number)+'</span><small>Submitted '+fmt(sub.submitted_at)+'</small>'+(sub.admin_note?'<p>'+esc(sub.admin_note)+'</p>':"")+'<button type="button" class="v70-slip-btn" data-v70-slip="'+esc(o.id)+'">Print submission acknowledgement</button></div>':"")+choice+(paid?'<p class="v70-pay-note">Payment marked verified by the shop.</p>':amount<=0?'<p class="v70-pay-note">The shop has not confirmed an amount for this order yet.</p>':o.status==="cancelled"?'<p class="v70-pay-note">Payment is unavailable for a cancelled order.</p>':blocked?'<p class="v70-pay-note">Your submitted proof is awaiting shop review. You can choose another payment method after the shop updates it.</p>':"")+'</article>';
}
function payDialog(order,cfg){
 const old=$("#v70-pay-overlay");old?.remove();
 const node=document.createElement("div");node.id="v70-pay-overlay";node.className="v70-overlay";
 node.innerHTML='<section class="v70-dialog" role="dialog" aria-modal="true" aria-labelledby="v70-pay-title"><button class="v70-close" type="button" data-v70-close aria-label="Close">×</button><span class="v70-kicker">SECURE ORDER PAYMENT</span><h2 id="v70-pay-title">Pay by UPI</h2><p>Pay to <b>'+esc(cfg.payee_name||"TAJ COMMUNICATION")+'</b></p><p>Order <b>'+esc(order.public_reference||order.id)+'</b></p><div class="v70-amount">'+money(order.amount)+'</div>'+(cfg.qr_url?'<img class="v70-qr" src="'+esc(cfg.qr_url)+'" alt="TAJ COMMUNICATION UPI QR code">':'<div class="v70-no-qr">QR code has not been added by the shop yet.</div>')+'<div class="v70-upi-line"><span><small>UPI ID</small><b>'+esc(cfg.upi_id||"Not configured")+'</b></span><button type="button" data-v70-copy="'+esc(cfg.upi_id||"")+'">Copy</button></div><p class="v70-pay-note">'+esc(cfg.instructions||"Pay the exact order amount, then submit your UTR and screenshot.")+'</p><p class="v70-pay-note">After paying, enter the UTR from your UPI app and attach the payment screenshot. Uploading proof does not itself confirm payment.</p><form id="v70-pay-form" data-order="'+esc(order.id)+'" data-amount="'+Number(order.amount||0)+'"><label>Amount paid (₹)<input name="amount" type="number" min="0.01" step="0.01" value="'+Number(order.amount||0).toFixed(2)+'" required></label><label>UTR / UPI transaction reference<input name="utr" maxlength="40" minlength="6" autocomplete="off" placeholder="Enter transaction reference" required></label><label>Payment screenshot<input name="proof" type="file" accept="image/png,image/jpeg,image/webp" required></label><small>Image only · Maximum 5 MB. Do not upload unrelated documents.</small><button class="v70-btn" type="submit">Submit payment for verification</button></form></section>';
 document.body.append(node);
 node.addEventListener("click",e=>{if(e.target===node||e.target.closest("[data-v70-close]"))node.remove();const c=e.target.closest("[data-v70-copy]");if(c&&c.dataset.v70Copy){navigator.clipboard?.writeText(c.dataset.v70Copy).then(()=>toast("UPI ID copied."),()=>toast("Copy the UPI ID manually."));}});
 node.querySelector("#v70-pay-form").addEventListener("submit",submitProof);
}
async function submitProof(e){
 e.preventDefault();const f=e.currentTarget,btn=f.querySelector("button[type=submit]"),v=new FormData(f),file=v.get("proof"),orderId=f.dataset.order,expected=Number(f.dataset.amount),amount=Number(v.get("amount")),utr=String(v.get("utr")||"").trim().replace(/\s+/g,"");
 if(!file||!file.size||file.size>5*1024*1024||!["image/jpeg","image/png","image/webp"].includes(file.type)){toast("Choose a JPG, PNG or WebP screenshot under 5 MB.","err");return}
 if(!/^[A-Za-z0-9-]{6,40}$/.test(utr)){toast("Enter a valid UTR / transaction reference.","err");return}
 if(!Number.isFinite(amount)||Math.abs(amount-expected)>=0.01){toast("The amount must exactly match the order amount.","err");return}
 btn.disabled=true;btn.textContent="Uploading proof…";
 let path="";
 try{
  const session=await window.TAJ_AUTH.session();if(!session?.user)throw Error("Sign in again before submitting payment proof.");
  const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
  path=session.user.id+"/"+orderId+"/"+crypto.randomUUID()+"."+ext;
  const up=await db().storage.from("payment-proofs").upload(path,file,{contentType:file.type,upsert:false});if(up.error)throw up.error;
  const ins=await db().from("payment_submissions").insert({order_id:orderId,customer_user_id:session.user.id,amount_paid:amount,utr_number:utr,proof_path:path,status:"submitted"});
  if(ins.error)throw ins.error;
  $("#v70-pay-overlay")?.remove();toast("Payment proof submitted. The shop must verify it before the order is marked paid.");window.dispatchEvent(new Event("taj:v70-payment-updated"));
 }catch(err){if(path)await db().storage.from("payment-proofs").remove([path]).catch(()=>{});toast(err.message||"Payment proof could not be submitted.","err");btn.disabled=false;btn.textContent="Submit payment for verification";}
}
async function choosePaymentMethod(orderId,method){
 const r=await db().rpc("taj_customer_choose_order_payment_method",{p_order_id:orderId,p_method:method});
 if(r.error)throw r.error;
 return r.data;
}
async function renderCustomerPayments(host,orders){
 try{
  const cfg=await paymentConfig(),ids=orders.map(o=>o.id);
  const res=ids.length?await db().from("payment_submissions").select("id,order_id,amount_paid,utr_number,status,admin_note,submitted_at").in("order_id",ids).order("submitted_at",{ascending:false}):{data:[],error:null};
  if(res.error)throw res.error;
  const latest={};(res.data||[]).forEach(x=>{if(!latest[x.order_id])latest[x.order_id]=x});
  host.innerHTML='<div class="v70-pay-section"><div class="v70-pay-heading"><span>TAJ CUSTOMER CENTRE</span><h2>Order payments</h2><p>Choose online UPI / QR or pay at the shop counter. UPI screenshot and UTR submissions remain unverified until the shop checks them.</p></div>'+(cfg.enabled&&cfg.upi_id?"":'<div class="v70-empty">Online UPI is currently unavailable. You can still select payment at the shop counter.</div>')+(orders.length?orders.map(o=>paymentCard(o,latest[o.id],cfg)).join(""):'<div class="v70-empty">No account-linked orders are available for payment yet.</div>')+'</div>';
  host.querySelectorAll("[data-v70-pay]").forEach(btn=>btn.addEventListener("click",async()=>{const o=orders.find(x=>x.id===btn.dataset.v70Pay);if(!o)return;btn.disabled=true;try{await choosePaymentMethod(o.id,"upi");payDialog(o,cfg)}catch(e){toast(e.message||"Could not select UPI payment.","err");btn.disabled=false}}));
  host.querySelectorAll("[data-v70-counter]").forEach(btn=>btn.addEventListener("click",async()=>{const o=orders.find(x=>x.id===btn.dataset.v70Counter);if(!o)return;btn.disabled=true;try{await choosePaymentMethod(o.id,"cash");toast("Pay at the TAJ shop counter. The order will remain unpaid until the shop confirms receipt.");window.dispatchEvent(new Event("taj:v70-payment-updated"))}catch(e){toast(e.message||"Could not select counter payment.","err");btn.disabled=false}}));
  host.querySelectorAll("[data-v70-slip]").forEach(btn=>btn.addEventListener("click",()=>{const sub=latest[btn.dataset.v70Slip],o=orders.find(x=>x.id===btn.dataset.v70Slip);if(!sub||!o)return;const w=window.open("","_blank");if(!w){toast("Allow pop-ups to print the acknowledgement.");return;}w.document.write("<title>TAJ UPI submission acknowledgement</title><h1>TAJ COMMUNICATION</h1><h2>UPI proof submission acknowledgement</h2><p>This confirms proof submission only. It is NOT a payment receipt or bank settlement confirmation.</p><p>Order reference: "+esc(o.public_reference||o.id)+"</p><p>Amount claimed: "+money(sub.amount_paid||o.amount)+"</p><p>UTR: "+esc(sub.utr_number)+"</p><p>Status: "+esc(statusLabel[sub.status]||sub.status)+"</p><p>Submitted: "+fmt(sub.submitted_at)+"</p>");w.document.close();w.print();}));
 }catch(e){host.innerHTML='<div class="v70-empty">Payment details are temporarily unavailable. '+esc(e.message)+'</div>'}
}
function wrapCustomerView(name){
 const original=window.Views?.[name];if(typeof original!=="function")return;
 window.Views[name]=function(...args){
  const result=original.apply(this,args);if(!result||typeof result!=="object")return result;
  result.html=(result.html||"")+'<section id="v70-customer-payment-host"></section>';
  const oldMount=result.mount;
  result.mount=function(root){if(typeof oldMount==="function")oldMount.call(this,root);const host=root.querySelector("#v70-customer-payment-host");if(!host)return;
   const load=async()=>{try{const orders=await window.TAJ_ORDERS.mine();await renderCustomerPayments(host,orders)}catch(e){host.innerHTML='<div class="v70-empty">Sign in to view your payment options.</div>'}};
   load();if(window.__tajV70Reload)window.removeEventListener("taj:v70-payment-updated",window.__tajV70Reload);window.__tajV70Reload=()=>load();window.addEventListener("taj:v70-payment-updated",window.__tajV70Reload);
  };
  return result;
 };
}
function adminHtml(cfg,rows,orders){
 const card=x=>'<article class="v70-review-card"><div class="v70-review-top"><div><small>ORDER REFERENCE</small><b>'+esc(x.shop_orders?.public_reference||x.order_id)+'</b><p>'+esc(x.shop_orders?.customer_name||"Customer")+' · '+esc(x.shop_orders?.customer_phone||"")+'</p></div><span class="v70-pay-pill '+(statusClass[x.status]||"")+'">'+esc(statusLabel[x.status]||x.status)+'</span></div><div class="v70-review-info"><b>'+money(x.amount_paid)+'</b><span>UTR: '+esc(x.utr_number)+'</span><small>'+fmt(x.submitted_at)+'</small></div>'+(x.proof_url?'<a href="'+esc(x.proof_url)+'" target="_blank" rel="noopener"><img class="v70-proof-thumb" src="'+esc(x.proof_url)+'" alt="Customer payment screenshot"></a>':'<p>Proof image unavailable</p>')+'<form class="v70-review-form" data-id="'+esc(x.id)+'"><label>Verification status<select name="status"><option value="submitted" '+(x.status==="submitted"?"selected":"")+'>Submitted</option><option value="under_review" '+(x.status==="under_review"?"selected":"")+'>Under review</option><option value="paid" '+(x.status==="paid"?"selected":"")+'>Paid · verified</option><option value="rejected" '+(x.status==="rejected"?"selected":"")+'>Not paid / rejected</option><option value="cancelled" '+(x.status==="cancelled"?"selected":"")+'>Cancelled</option></select></label><label>Admin note<input name="note" maxlength="500" value="'+esc(x.admin_note||"")+'" placeholder="Optional note for customer"></label><button class="v70-btn" type="submit">Update payment status</button></form></article>';
 const orderRows=orders.map(o=>{const ps=o.payment_status==="not_applicable"&&o.payment_method?"unpaid":o.payment_status||"unpaid";const cls=["paid_upi","paid_at_counter"].includes(ps)?"paid":ps==="pending"?"submitted":ps==="failed"?"rejected":"unpaid";return '<tr><td>'+esc(o.public_reference||o.id)+'</td><td>'+esc(o.customer_name||"Customer")+'</td><td>'+money(o.amount)+'</td><td><span class="v70-pay-pill '+cls+'">'+esc(ps)+'</span></td><td>'+esc(o.payment_method||"—")+'</td></tr>'}).join("");
 return '<div class="v70-admin"><div class="v70-admin-head"><span>PAYMENT OPERATIONS</span><h2>Online payment centre</h2><p>Manage shop UPI details, customer payment proofs, transaction history and linked order payment status.</p></div><nav class="v70-admin-tabs" aria-label="Payment management sections"><button type="button" class="active" data-v70-tab="settings">UPI & QR setup</button><button type="button" data-v70-tab="pending">Payment submissions <b>'+rows.filter(x=>["submitted","under_review"].includes(x.status)).length+'</b></button><button type="button" data-v70-tab="history">Transaction history</button><button type="button" data-v70-tab="orders">Order payment status</button></nav><section class="v70-admin-panel active" data-v70-panel="settings"><form id="v70-config-form" class="v70-config" data-current-qr="'+esc(cfg.qr_url||"")+'"><h3>Customer payment instructions</h3><label>Shop / payee name<input name="payee_name" maxlength="100" value="'+esc(cfg.payee_name||"TAJ COMMUNICATION")+'"></label><label>UPI ID<input name="upi_id" maxlength="120" value="'+esc(cfg.upi_id||"")+'" placeholder="shopname@bank"></label><label>QR code image<input type="file" name="qr" accept="image/png,image/jpeg,image/webp"></label>'+(cfg.qr_url?'<img class="v70-admin-qr" src="'+esc(cfg.qr_url)+'" alt="Current shop UPI QR"><small>Current QR code</small>':"")+'<label>Payment instructions<textarea name="instructions" rows="3" maxlength="500">'+esc(cfg.instructions||"Pay the exact order amount, then submit your UTR and screenshot.")+'</textarea></label><label class="v70-check"><input type="checkbox" name="enabled" '+(cfg.enabled?"checked":"")+'> Enable UPI payment on customer accounts</label><button class="v70-btn" type="submit">Save UPI settings</button></form></section><section class="v70-admin-panel" data-v70-panel="pending"><h3>Awaiting verification</h3>'+(rows.filter(x=>["submitted","under_review"].includes(x.status)).map(card).join("")||'<div class="v70-empty">No payments are awaiting review.</div>')+'</section><section class="v70-admin-panel" data-v70-panel="history"><h3>All payment transactions ('+rows.length+')</h3>'+(rows.map(card).join("")||'<div class="v70-empty">No payment transactions recorded yet.</div>')+'</section><section class="v70-admin-panel" data-v70-panel="orders"><h3>Order payment ledger ('+orders.length+')</h3><div class="v70-ledger-wrap"><table class="v70-ledger"><thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Payment status</th><th>Method</th></tr></thead><tbody>'+orderRows+'</tbody></table></div></section></div>';
}
async function loadAdmin(host){
 host.innerHTML='<div class="v70-empty">Loading UPI settings and customer submissions…</div>';
 try{
  const [cfg,sub,ord]=await Promise.all([paymentConfig(),db().from("payment_submissions").select("*,shop_orders(public_reference,customer_name,customer_phone,item_summary,amount)").order("submitted_at",{ascending:false}).limit(200),db().from("shop_orders").select("id,public_reference,customer_name,amount,payment_status,payment_method,created_at").order("created_at",{ascending:false}).limit(300)]);
  if(sub.error)throw sub.error;if(ord.error)throw ord.error;
  const rows=await Promise.all((sub.data||[]).map(async x=>{const r=await db().storage.from("payment-proofs").createSignedUrl(x.proof_path,300);return {...x,proof_url:r.data?.signedUrl||""}}));
  host.innerHTML=adminHtml(cfg,rows,ord.data||[]);
  host.querySelectorAll("[data-v70-tab]").forEach(b=>b.addEventListener("click",()=>{host.querySelectorAll("[data-v70-tab]").forEach(x=>x.classList.toggle("active",x===b));host.querySelectorAll("[data-v70-panel]").forEach(x=>x.classList.toggle("active",x.dataset.v70Panel===b.dataset.v70Tab));}));
  $("#v70-config-form",host)?.addEventListener("submit",saveConfig);
  host.querySelectorAll(".v70-review-form").forEach(f=>f.addEventListener("submit",reviewPayment));
 }catch(e){host.innerHTML='<div class="v70-empty">Could not load payment management. '+esc(e.message)+'</div>'}
}
async function saveConfig(e){
 e.preventDefault();const f=e.currentTarget,v=new FormData(f),btn=f.querySelector("button[type=submit]");btn.disabled=true;
 try{
  let qrUrl=String(f.dataset.currentQr||"");
  const file=v.get("qr");
  if(file&&file.size){if(file.size>2*1024*1024||!["image/jpeg","image/png","image/webp"].includes(file.type))throw Error("QR image must be JPG, PNG or WebP under 2 MB.");const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";const path="qr/"+crypto.randomUUID()+"."+ext;const up=await db().storage.from("payment-qr").upload(path,file,{contentType:file.type,upsert:false});if(up.error)throw up.error;qrUrl=db().storage.from("payment-qr").getPublicUrl(path).data.publicUrl;}
  const cfg={enabled:v.get("enabled")==="on",payee_name:String(v.get("payee_name")||"").trim(),upi_id:String(v.get("upi_id")||"").trim(),qr_url:qrUrl||String(f.dataset.currentQr||""),instructions:String(v.get("instructions")||"").trim()};
  if(cfg.enabled&&!cfg.upi_id)throw Error("Add the shop UPI ID before enabling payments.");
  const session=await window.TAJ_AUTH.session();if(!session?.user)throw Error("Admin session expired.");
  const r=await db().from("site_settings").upsert({setting_key:"payment_config",setting_value:cfg,updated_by:session.user.id,updated_at:new Date().toISOString()},{onConflict:"setting_key"});if(r.error)throw r.error;
  toast("UPI payment settings saved.");await loadAdmin($("#v70-admin-host"));
 }catch(err){toast(err.message||"Could not save UPI settings.","err");btn.disabled=false}
}
async function reviewPayment(e){
 e.preventDefault();const f=e.currentTarget,v=new FormData(f),btn=f.querySelector("button[type=submit]");btn.disabled=true;
 try{const session=await window.TAJ_AUTH.session();const r=await db().from("payment_submissions").update({status:String(v.get("status")),admin_note:String(v.get("note")||"").trim(),reviewed_by:session.user.id,reviewed_at:new Date().toISOString()}).eq("id",f.dataset.id);if(r.error)throw r.error;toast("Payment status updated. Customer account notification sent.");await loadAdmin($("#v70-admin-host"));}
 catch(err){toast(err.message||"Could not update payment.","err");btn.disabled=false}
}
function installAdmin(){
 const original=window.Admin?.view;if(typeof original!=="function")return;
 window.Admin.view=function(...args){
  const result=original.apply(this,args);if(!result||!result.html)return result;
  const oldMount=result.mount,oldUnmount=result.unmount;
  let paymentController=null;
  result.mount=function(root){
   if(paymentController)paymentController.abort();
   paymentController=new AbortController();
   if(typeof oldMount==="function")oldMount.call(this,root);
   const payBtn=root.querySelector('[data-tab-v27="payments"]');
   if(payBtn){payBtn.innerHTML='<span class="taj-admin-tab-icon">₹</span>Online UPI';payBtn.classList.add("v70-nav-payment");}
   root.addEventListener("click",e=>{
    const target=e.target instanceof Element?e.target:null;
    const b=target?.closest('[data-tab-v27="payments"]');if(!b)return;
    e.preventDefault();
    root.querySelectorAll("[data-tab-v27]").forEach(x=>x.classList.toggle("active",x===b));
    const host=root.querySelector("#ad-panel-v27");
    if(host){host.innerHTML='<div id="v70-admin-host"></div>';loadAdmin($("#v70-admin-host"));}
   },{signal:paymentController.signal});
  };
  result.unmount=function(){
   if(paymentController){paymentController.abort();paymentController=null;}
   if(typeof oldUnmount==="function")oldUnmount.call(this);
  };
  return result;
 };
}
wrapCustomerView("orders");wrapCustomerView("account");installAdmin();
console.info("TAJ V70 manual UPI payment review module loaded.");
})();