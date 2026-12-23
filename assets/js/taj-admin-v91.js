/* TAJ COMMUNICATION V91 — full admin workspace shell.
   Keeps the existing feature modules and their data/action contracts, but gives
   the owner a new navigation surface and owns the shell-only interactions. */
(function(){
"use strict";
const groups=[
 ["Command", [["overview","Overview","⌂"]]],
 ["Orders & customers", [["orders","All orders","▤"],["workflow","Order workflow","◷"],["inbox","Customer inbox","✉"],["customers","Customers","♙"],["accounts","Accounts","♧"]]],
 ["Storefront studio", [["catalogue","Products","▣"],["shop","Shop details","⚙"],["design","Design studio","✧"],["promotion","Popup designer","▧"],["marketing","Offers & consent","✓"]]],
 ["Communication", [["broadcast","Live broadcast","◉"],["notifications","Customer updates","♢"]]],
 ["Insights & security", [["reports","Reports","▥"],["visitors","Visitors","◌"],["privacy","Users & privacy","⛨"],["site-security","Site security","⌑"],["network-analysis","Network diagnostics","⌁"]]],
 ["Business operations", [["payments","Payments","₹"],["emi","EMI applications","◷"],["sim","SIM & recharge","◉"],["support","Support tickets","?"],["recycle","Recycle bin","↺"],["legacy","Legacy orders","◫"],["data-export","Data & PDF","⇩"],["backup","Backup & reset","⌑"],["versions","Version library","▤"]]]
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function shell(){
 const nav=groups.map(([name,items],i)=>'<section class="v91-nav-group"><button class="v91-group-toggle" type="button" data-v91-group aria-expanded="'+(i===0?'true':'false')+'"><span>'+esc(name)+'</span><span class="v91-chevron">⌄</span></button><div class="v91-group-items" '+(i===0?'':'hidden')+'>'+items.map(([id,label,icon])=>'<button class="v91-nav-item" type="button" data-tab-v27="'+id+'" data-v91-tab="'+id+'"><span class="v91-nav-glyph" aria-hidden="true">'+icon+'</span><span>'+esc(label)+'</span><span class="v91-nav-arrow">›</span></button>').join('')+'</div></section>').join('');
 return '<section class="section wrap taj-admin-v18 v91-admin">'+
 '<header class="v91-header"><div class="v91-brand"><button type="button" class="v91-menu-toggle" data-v91-menu aria-label="Open menu" aria-expanded="false">☰</button><div class="v91-logo">T</div><div><div class="v91-brand-name">TAJ COMMUNICATION</div><div class="v91-brand-meta"><span class="v91-live-dot"></span> OWNER CONSOLE <span class="v91-meta-sep">/</span> MIRBAZAR</div></div></div><div class="v91-header-actions"><button type="button" class="v91-header-btn" data-tab-v27="versions">Version library</button><button type="button" class="v91-header-btn" data-maintenance-open="1">Maintenance</button><button type="button" class="v91-header-btn" id="v27-export">Export</button><button type="button" class="v91-header-btn" id="v27-refresh">↻ Refresh</button><button type="button" class="v91-header-btn v91-logout" id="v27-logout">Log out</button></div></header>'+
 '<div class="v91-overview-strip"><div class="v91-strip-title"><span>LIVE BUSINESS SNAPSHOT</span><b>Cloud data</b></div><div class="v91-strip-stats"><article><small>Orders</small><strong id="v31-stat-orders">—</strong></article><article><small>Awaiting action</small><strong id="v31-stat-pending">—</strong></article><article><small>Customers</small><strong id="v31-stat-customers">—</strong></article><article><small>Phone / EMI</small><strong id="v31-stat-phones">—</strong></article><article><small>SIM / recharge</small><strong id="v31-stat-services">—</strong></article></div></div>'+
 '<div class="v91-clock-slot" data-v91-clock-slot></div>'+
 '<button type="button" class="v91-backdrop" data-v91-close aria-label="Close menu"></button>'+
 '<aside class="v91-sidebar" id="v91-sidebar"><div class="v91-sidebar-top"><div><small>WORKSPACE</small><strong>Control menu</strong></div><span class="v91-build-tag">V91</span></div><nav id="v31-admin-tabs" class="tabbar taj-admin-tabs v91-nav" aria-label="Admin sections">'+nav+'</nav><div class="v91-sidebar-bottom"><span class="v91-shield">✓</span><div><b>Admin access</b><small>Session protected by existing sign-in</small></div></div></aside>'+
 '<main class="v91-main"><div class="v91-page-heading"><div><span class="v91-kicker">TAJ / MANAGEMENT</span><h1>Business command centre</h1><p>One workspace for every order, customer, payment and store setting.</p></div><div class="v91-status-pill"><i></i> Admin workspace</div></div><div id="v27-alert-strip" class="taj-admin-alert-strip v91-alert-strip" role="status" aria-live="polite"></div><div id="v27-load-status" class="v27-loading v91-load-status" role="status" aria-live="polite">Connecting to your shop data…</div><section id="ad-panel-v27" class="taj-admin-panel v91-panel"><div class="v91-loading-card"><span class="v91-spinner"></span><div><b>Preparing your workspace</b><small>Loading live shop records. This message will be replaced with a clear error if a request fails.</small></div></div></section></main>'+
 '</section>';
}
function install(){
 const admin=window.Admin;
 if(!admin||typeof admin.view!=="function"||admin.view.__tajV91)return;
 const original=admin.view;
 const wrapped=function(...args){
  const view=original.apply(this,args);
  if(!view||typeof view.html!=="string"||!view.html.includes("taj-admin-v18"))return view;
  view.title="TAJ COMMUNICATION · Business command centre";
  view.html=shell();
  const oldMount=view.mount,oldUnmount=view.unmount;
  let controller=null;
  view.mount=function(root){
   if(controller)controller.abort();
   controller=new AbortController();
   const signal=controller.signal;
   const result=typeof oldMount==="function"?oldMount.call(this,root):undefined;
   root.addEventListener("click",function(event){
    const target=event.target instanceof Element?event.target:null;
    if(!target)return;
    const group=target.closest("[data-v91-group]");
    if(group){event.preventDefault();const box=group.nextElementSibling;const open=group.getAttribute("aria-expanded")==="true";group.setAttribute("aria-expanded",String(!open));if(box)box.hidden=open;return;}
    if(target.closest("[data-v91-menu]")){event.preventDefault();root.classList.add("v91-menu-open");root.querySelector("[data-v91-menu]")?.setAttribute("aria-expanded","true");return;}
    if(target.closest("[data-v91-close]")||target.closest("[data-v91-tab]")){root.classList.remove("v91-menu-open");root.querySelector("[data-v91-menu]")?.setAttribute("aria-expanded","false");}
   },{signal});
   const markActive=()=>{const active=root.querySelector(".v91-nav-item.active");root.querySelectorAll(".v91-nav-item").forEach(b=>b.classList.toggle("active",b.dataset.tabV27===window.TAJ_CLOUD_V27?.activeTab));if(!active){const first=root.querySelector(".v91-nav-item[data-tab-v27='overview']");first?.classList.add("active");}};
   root.addEventListener("click",e=>{const b=e.target instanceof Element?e.target.closest("[data-v91-tab]"):null;if(b){root.querySelectorAll(".v91-nav-item").forEach(x=>x.classList.toggle("active",x===b));const group=b.closest(".v91-group-items");if(group?.hidden){group.hidden=false;group.previousElementSibling?.setAttribute("aria-expanded","true");}}},{signal});
   root.querySelectorAll("[data-v91-group]").forEach((b,i)=>{const panel=b.nextElementSibling;if(i!==0){b.setAttribute("aria-expanded","false");if(panel)panel.hidden=true;}});
   markActive();
   return result;
  };
  view.unmount=function(){if(controller){controller.abort();controller=null;}if(typeof oldUnmount==="function")return oldUnmount.call(this);};
  return view;
 };
 wrapped.__tajV91=true;
 admin.view=wrapped;
}
install();
console.info("TAJ V91 admin workspace installed.");
})();