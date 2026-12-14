/* TAJ COMMUNICATION V74 — order workflow dashboard.
   Automatic stages are database-driven. Completion remains an explicit admin action. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s);
const esc=v=>window.esc(String(v??""));
const db=()=>{if(!window.TAJ_DB)throw Error("Supabase is unavailable.");return window.TAJ_DB};
const terminal=["completed","success","delivered","cancelled","failed"];
const labels={pending:"Received",under_review:"Under review",reviewing:"Under review",processing:"In progress",ready:"Ready",completed:"Completed",success:"Completed",delivered:"Completed",cancelled:"Cancelled",failed:"Failed",approved:"Approved",shipped:"Shipped"};
const state={orders:[],alerts:[],filter:"all",busy:false,root:null,open:false,clock:null,poll:null,mountController:null};
const fmt=d=>d?new Date(d).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}):"—";
const age=d=>{const n=Math.max(0,Date.now()-new Date(d||Date.now()).getTime()),m=Math.floor(n/60000);return m<60?m+" min":Math.floor(m/60)+"h "+(m%60)+"m"};
const remaining=ms=>{const m=Math.max(0,Math.ceil(ms/60000));return m<60?m+" min":Math.floor(m/60)+"h "+(m%60)+"m"};
const status=o=>String(o.status||"pending").toLowerCase();
const active=o=>!terminal.includes(status(o));
const isOverdue=o=>!!o.workflow_overdue_notified_at;
const reviewed=o=>!!o.workflow_last_admin_update_at;
function nextAction(o){
 const s=status(o);
 if(s==="pending")return ["under_review","Start review"];
 if(s==="under_review")return ["processing","Start work"];
 if(s==="processing")return ["ready","Mark ready"];
 if(s==="ready")return ["completed","Confirm completed"];
 return null;
}
async function loadData(){
 const requests=[
  db().from("shop_orders").select("id,public_reference,order_type,status,customer_name,customer_phone,item_summary,amount,created_at,updated_at,tracking_code,admin_notes,workflow_received_at,workflow_review_started_at,workflow_processing_started_at,workflow_ready_at,workflow_completed_at,workflow_last_admin_update_at,workflow_overdue_notified_at").is("deleted_at",null).is("archived_at",null).order("created_at",{ascending:false}).limit(500),
  db().from("admin_alerts").select("id,alert_type,order_id,title,message,created_at,read_at").is("read_at","null").order("created_at",{ascending:false}).limit(30)
 ];
 const names=["orders","alerts"];
 const results=await Promise.all(requests.map((request,i)=>Promise.race([
  request,
  new Promise((_,reject)=>setTimeout(()=>reject(new Error(names[i]+" request timed out after 12 seconds")),12000))
 ]).catch(error=>({error}))));
 if(results[0]?.error)throw results[0].error;
 if(results[1]?.error)throw results[1].error;
 if(results[0].error)throw results[0].error;if(results[1].error)throw results[1].error;
 state.orders=results[0].data||[];state.alerts=results[1].data||[];
}
function dueText(o){
 const s=status(o),now=Date.now();
 if(s==="pending"){const due=new Date(o.workflow_received_at||o.created_at).getTime()+25*60000;return due>now?"Review stage in "+remaining(due-now):"Review timer passed · waiting for workflow tick";}
 if(s==="under_review"){const due=new Date(o.workflow_review_started_at||o.created_at).getTime()+25*60000;return due>now?"Review stage · "+remaining(due-now)+" remaining":"Ready to enter in progress";}
 if(s==="processing"){const due=new Date(o.workflow_processing_started_at||o.created_at).getTime()+4*60*60000;return due>now?"Work target · "+remaining(due-now)+" remaining":"Four-hour target reached · admin confirmation needed";}
 if(s==="ready")return "Awaiting admin completion confirmation";
 if(terminal.includes(s))return "No automatic changes";
 return "Staff update required";
}
function render(){
 const host=state.root?.querySelector("#ad-panel-v27");if(!host)return;
 const rows=state.orders.filter(o=>state.filter==="all"||(state.filter==="received"?status(o)==="pending":state.filter==="reviewed"?reviewed(o):state.filter==="overdue"?isOverdue(o):state.filter==="completed"?["completed","success","delivered"].includes(status(o)):status(o)===state.filter));
 const counts={
  all:state.orders.length,
  received:state.orders.filter(o=>status(o)==="pending").length,
  reviewed:state.orders.filter(reviewed).length,
  under_review:state.orders.filter(o=>status(o)==="under_review").length,
  processing:state.orders.filter(o=>status(o)==="processing").length,
  ready:state.orders.filter(o=>status(o)==="ready").length,
  completed:state.orders.filter(o=>["completed","success","delivered"].includes(status(o))).length,
  overdue:state.orders.filter(isOverdue).length
 };
 const cards=[
  ["all","Total orders",counts.all],["received","Received",counts.received],["reviewed","Reviewed",counts.reviewed],
  ["under_review","Under review",counts.under_review],["processing","In progress",counts.processing],
  ["ready","Ready",counts.ready],["completed","Completed",counts.completed],["overdue","Overdue reminders",counts.overdue]
 ];
 host.innerHTML='<section class="taj-v74-workflow" id="taj-v74-workflow">'+
 '<header class="taj-v74-head"><div><span class="taj-v74-kicker">TAJ COMMUNICATION · OPERATIONS</span><h2>Order workflow centre</h2><p>Automatic progress timers, staff reminders and clear completion controls. Only an admin can complete an order.</p></div><div class="taj-v74-clock"><small>SHOP LOCAL TIME</small><strong id="taj-v74-clock">--:--:--</strong><span>'+esc(new Date().toLocaleDateString("en-IN",{weekday:"long",day:"2-digit",month:"short",year:"numeric"}))+'</span></div></header>'+
 '<div class="taj-v74-metrics">'+cards.map(([id,label,n])=>'<button type="button" class="taj-v74-metric '+(state.filter===id?"is-selected":"")+'" data-v74-filter="'+id+'"><span>'+label+'</span><strong>'+n+'</strong></button>').join("")+'</div>'+
 '<section class="taj-v74-reminders"><div><span class="taj-v74-kicker">ADMIN NOTIFICATION PAD</span><h3>Shop alerts <b>'+state.alerts.length+'</b></h3></div><div class="taj-v74-alert-list">'+(state.alerts.slice(0,6).map(a=>'<article class="taj-v74-alert"><span class="taj-v74-alert-dot"></span><div><b>'+esc(a.title)+'</b><p>'+esc(a.message)+'</p><small>'+fmt(a.created_at)+'</small></div><button type="button" data-v74-read="'+esc(a.id)+'">Mark read</button></article>').join("")||'<p class="taj-v74-empty">No unread shop alerts.</p>')+'</div></section>'+
 '<div class="taj-v74-list-head"><div><span class="taj-v74-kicker">LIVE ORDER QUEUE</span><h3>'+(state.filter==="all"?"All orders":labels[state.filter]||state.filter)+'</h3><p>Refreshes automatically while this page is open.</p></div><button type="button" class="v27-btn secondary" data-v74-refresh>↻ Refresh queue</button></div>'+
 '<div class="taj-v74-orders">'+(rows.map(o=>{
  const s=status(o),action=nextAction(o),last=o.workflow_last_admin_update_at||"";
  return '<article class="taj-v74-order"><div class="taj-v74-order-top"><div><small>'+esc(o.order_type||"Service")+' · '+fmt(o.created_at)+'</small><h4>'+esc(o.public_reference||o.id)+'</h4><p>'+esc(o.customer_name||"Customer")+' · '+esc(o.customer_phone||"")+'</p></div><span class="taj-v74-status is-'+esc(s)+'">'+esc(labels[s]||s)+'</span></div><p class="taj-v74-item">'+esc(o.item_summary||"Service request")+'</p><div class="taj-v74-order-meta"><span><small>Amount</small><b>₹'+Number(o.amount||0).toLocaleString("en-IN")+'</b></span><span><small>Order age</small><b>'+age(o.workflow_received_at||o.created_at)+'</b></span><span><small>Last admin update</small><b>'+fmt(last)+'</b></span></div><p class="taj-v74-due">'+(isOverdue(o)?'<b>⚠ Admin reminder sent</b> · ':'')+esc(dueText(o))+'</p><div class="taj-v74-actions"><button type="button" class="v27-btn secondary" data-act="view-order" data-id="'+esc(o.id)+'">View full order</button>'+(action?'<button type="button" class="v27-btn '+(action[0]==="completed"?"primary":"secondary")+'" data-v74-set="'+action[0]+'" data-id="'+esc(o.id)+'">'+esc(action[1])+'</button>':(terminal.includes(s)?'<span class="taj-v74-locked">Final status</span>':'<span class="taj-v74-locked">Admin update required</span>'))+'</div></article>';
 }).join("")||'<div class="taj-v74-empty">No orders in this section.</div>')+'</div>'+
 '<p class="taj-v74-footnote">Timing guide: Received → Under review after 25 minutes → In progress after a further 25 minutes → Ready after up to 4 hours in progress. Completion is never automatic. Admin reminders are created after one hour without a staff update.</p><div id="v27-order-detail"></div></section>';
 updateClock();
}
function updateClock(){const now=new Date();const value=now.toLocaleTimeString("en-IN",{hour12:false});const el=state.root?.querySelector("#taj-v74-clock");if(el)el.textContent=value;const global=state.root?.querySelector("#taj-v74-global-clock");if(global)global.textContent=value;updateGlobalSummary();}
function updateGlobalSummary(){const el=state.root?.querySelector("#taj-v74-global-summary");if(!el)return;const open=state.orders.filter(active).length;el.textContent=open+" active · "+state.alerts.length+" unread alert"+(state.alerts.length===1?"":"s");}
async function setStatus(id,next){
 const order=state.orders.find(o=>o.id===id);if(!order)return;
 if(next==="completed"&&!confirm("Confirm that this order is actually finished? This will notify the customer."))return;
 const b=state.root?.querySelector('[data-v74-set][data-id="'+CSS.escape(id)+'"]');if(b){b.disabled=true;b.textContent="Saving…";}
 const r=await db().rpc("taj_admin_update_order",{p_order_id:id,p_status:next,p_tracking_code:order.tracking_code||null,p_admin_notes:order.admin_notes||null});
 if(r.error)throw r.error;
 await loadData();render();
 if(window.toast)window.toast("Order updated to "+(labels[next]||next)+".","success");
}
function openWorkflow(root){
 state.root=root;state.open=true;state.filter="all";
 root.querySelectorAll("[data-tab-v27]").forEach(x=>x.classList.toggle("active",x.dataset.tabV27==="workflow"));
 const shell=root.querySelector(".taj-admin-v18")||root;shell.classList.remove("th-sidebar-open");
 loadData().then(render).catch(e=>{const p=root.querySelector("#ad-panel-v27");if(p)p.innerHTML='<div class="v27-error">Could not load order workflow: '+esc(e.message)+'</div>';});
}
function install(){
 const original=window.Admin?.view;if(typeof original!=="function")return;
 window.Admin.view=function(...args){
  const result=original.apply(this,args);if(!result||!result.html)return result;
  result.html=result.html.replace(/(<button type="button" data-tab-v27="orders"[^>]*>[\s\S]*?<\/button>)/,'$1<button type="button" data-tab-v27="workflow"><span class="taj-admin-tab-icon">◷</span>Order workflow</button>');
  result.html=result.html.replace('</div><button type="button" class="th-admin-backdrop"','</div><div class="taj-v74-globalbar"><div><small>SHOP TIME · INDIA</small><strong id="taj-v74-global-clock">--:--:--</strong></div><span id="taj-v74-global-summary">Loading order reminders…</span><button type="button" data-tab-v27="workflow">Open order desk ↗</button></div><button type="button" class="th-admin-backdrop"');
  const oldMount=result.mount;
  const oldUnmount=result.unmount;
  result.mount=function(root){
   if(state.mountController)state.mountController.abort();
   state.mountController=new AbortController();
   const mountSignal=state.mountController.signal;
   if(typeof oldMount==="function")oldMount.call(this,root);
   state.root=root;loadData().then(()=>{updateGlobalSummary();updateClock()}).catch(e=>{const el=root.querySelector("#taj-v74-global-summary");if(el)el.textContent="Order reminders unavailable · "+e.message});
   root.addEventListener("click",async e=>{
    const nav=e.target.closest('[data-tab-v27="workflow"]');
    if(nav){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();openWorkflow(root);return;}
    const other=e.target.closest("[data-tab-v27]");
    if(other){state.open=false;return;}
    const filter=e.target.closest("[data-v74-filter]");
    if(filter){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();state.filter=filter.dataset.v74Filter;render();return;}
    const refresh=e.target.closest("[data-v74-refresh]");
    if(refresh){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();try{await loadData();render()}catch(err){if(window.toast)window.toast(err.message,"err")}return;}
    const read=e.target.closest("[data-v74-read]");
    if(read){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();try{const session=await window.TAJ_AUTH.session();const r=await db().from("admin_alerts").update({read_at:new Date().toISOString(),read_by:session.user.id}).eq("id",read.dataset.v74Read);if(r.error)throw r.error;await loadData();render()}catch(err){if(window.toast)window.toast(err.message,"err")}return;}
    const set=e.target.closest("[data-v74-set]");
    if(set){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();try{await setStatus(set.dataset.id,set.dataset.v74Set)}catch(err){if(window.toast)window.toast(err.message||"Could not update order.","err");set.disabled=false;}}
   },{capture:true,signal:mountSignal});
   if(state.clock)clearInterval(state.clock);if(state.poll)clearInterval(state.poll);
   state.clock=setInterval(()=>{if(root.isConnected)updateClock();else clearInterval(state.clock)},1000);
   state.poll=setInterval(async()=>{if(!root.isConnected){clearInterval(state.poll);clearInterval(state.clock);return;}if(!state.busy&&document.visibilityState==="visible"){state.busy=true;try{await loadData();if(state.open)render();else updateGlobalSummary()}catch(e){console.warn("TAJ workflow refresh:",e.message)}finally{state.busy=false}}},30000);
  };
  result.unmount=function(){
   if(state.mountController){state.mountController.abort();state.mountController=null;}
   if(state.clock){clearInterval(state.clock);state.clock=null;}
   if(state.poll){clearInterval(state.poll);state.poll=null;}
   state.open=false;state.root=null;
   if(typeof oldUnmount==="function")oldUnmount.call(this);
  };
  return result;
 };
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});else install();
console.info("TAJ V74 order workflow module loaded.");
})();
