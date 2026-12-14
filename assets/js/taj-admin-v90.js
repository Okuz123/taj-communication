/* TAJ COMMUNICATION V90 — redesigned admin workspace shell.
   Existing Supabase feature modules remain the source of truth for data and actions. */
(function(){
"use strict";
const groups=[
 ["Workspace",[["overview","Overview","⌂"]]],
 ["Orders & people",[["orders","Orders","▤"],["workflow","Order workflow","◷"],["inbox","Customer inbox","✉"],["customers","Customers","♙"],["accounts","Accounts","♧"]]],
 ["Storefront",[["catalogue","Products","▣"],["shop","Shop details","⚙"],["design","Design studio","✧"],["promotion","Popup designer","▧"],["marketing","Offers & consent","✓"]]],
 ["Communication",[["broadcast","Live broadcast","◉"],["notifications","Customer updates","♢"]]],
 ["Insights & protection",[["reports","Reports","▥"],["visitors","Visitors","◌"],["privacy","Users & privacy","◉"],["site-security","Site security","⛨"],["network-analysis","Network analysis","⌁"]]],
 ["Operations",[["payments","Payments","₹"],["emi","EMI applications","◷"],["sim","SIM & recharge","◉"],["support","Support tickets","?"],["recycle","Recycle bin","↺"],["legacy","Legacy orders","◫"],["data-export","Data & PDF","▤"],["backup","Backup & reset","⬇"],["versions","Version library","◷"]]]
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function shell(){
 const nav=groups.map(([name,items],i)=>'<section class="v90-nav-group"><button class="v90-group-title th-nav-group" type="button" data-nav-group aria-expanded="'+(i===0?'true':'false')+'">'+esc(name)+'<span aria-hidden="true">⌄</span></button><div class="v90-nav-items th-nav-group-items" '+(i===0?'':'hidden')+'>'+items.map(([id,label,icon])=>'<button class="v90-nav-link" type="button" data-tab-v27="'+id+'" aria-label="'+esc(label)+'"><span class="v90-nav-icon" aria-hidden="true">'+icon+'</span><span>'+esc(label)+'</span></button>').join("")+'</div></section>').join("");
 return '<section class="section wrap taj-admin-v18 v90-admin">'+
 '<header class="admin-bar v90-topbar"><div class="v90-brand"><button type="button" class="th-menu-toggle" id="th-admin-menu" aria-label="Open navigation" aria-expanded="false">☰</button><div class="v90-brand-mark">T</div><div><h3>TAJ COMMUNICATION</h3><div class="small taj-admin-subtitle">OWNER WORKSPACE <span class="v90-live-dot"></span> LIVE CONTROL</div></div></div><div class="v90-top-actions"><button type="button" class="v90-action v90-version-shortcut" data-tab-v27="versions">◷ <span>Versions</span></button><button type="button" class="v90-action" data-maintenance-open="1">Maintenance</button><button type="button" class="v90-action" id="v27-export">Export</button><button type="button" class="v90-action" id="v27-refresh">↻ Refresh</button><button type="button" class="v90-action v90-logout" id="v27-logout">Log out</button></div></header>'+
 '<button type="button" class="th-admin-backdrop" id="th-admin-backdrop" aria-label="Close navigation"></button>'+
 '<div class="stat-grid taj-admin-stats v90-stat-grid"><article class="stat v90-stat"><span class="v90-stat-icon">▤</span><div class="k">Cloud orders</div><div class="v" id="v31-stat-orders">—</div><div class="n">Shared customer requests</div></article><article class="stat v90-stat"><span class="v90-stat-icon">◷</span><div class="k">Pending requests</div><div class="v" id="v31-stat-pending">—</div><div class="n">Awaiting shop action</div></article><article class="stat v90-stat"><span class="v90-stat-icon">♙</span><div class="k">Customers</div><div class="v" id="v31-stat-customers">—</div><div class="n">Registered accounts</div></article><article class="stat v90-stat"><span class="v90-stat-icon">▣</span><div class="k">Phone / EMI</div><div class="v" id="v31-stat-phones">—</div><div class="n">Phone enquiries and finance</div></article><article class="stat v90-stat"><span class="v90-stat-icon">◉</span><div class="k">SIM / recharge</div><div class="v" id="v31-stat-services">—</div><div class="n">Service requests</div></article></div>'+
 '<aside class="v90-sidebar" id="v90-sidebar"><div class="v90-sidebar-heading"><span>CONTROL MENU</span><span>V90</span></div><nav class="tabbar taj-admin-tabs v90-navigation" id="v31-admin-tabs" aria-label="Admin sections">'+nav+'</nav><div class="v90-sidebar-foot"><span class="v90-secure-mark">✓</span><div><b>Secure admin session</b><small>Role verified by Supabase</small></div></div></aside>'+
 '<main class="v90-main"><div class="v90-welcome"><div><span class="v90-eyebrow">TAJ COMMUNICATION · MIRBAZAR</span><h1>Shop control centre</h1><p>Orders, customers, payments and storefront operations in one place.</p></div><span class="v90-version-chip">ADMIN · V90</span></div><div id="v27-alert-strip" class="taj-admin-alert-strip v90-alert-strip" role="status" aria-live="polite"></div><div id="v27-load-status" class="v27-loading v90-load-status" role="status" aria-live="polite">Preparing secure admin dashboard…</div><section id="ad-panel-v27" class="taj-admin-panel v90-panel"><div class="v27-loading">Loading shared shop records…</div></section></main>'+
 '</section>';
}
function install(){
 const admin=window.Admin;
 if(!admin||typeof admin.view!=="function"||admin.view.__tajV90)return;
 const original=admin.view;
 const wrapped=function(...args){
  const view=original.apply(this,args);
  if(!view||typeof view.html!=="string"||!view.html.includes("taj-admin-v18"))return view;
  view.title="TAJ COMMUNICATION · V90 Shop control centre";
  view.html=shell();
  return view;
 };
 wrapped.__tajV90=true;
 admin.view=wrapped;
}
install();
console.info("TAJ V90 admin workspace shell loaded.");
})();