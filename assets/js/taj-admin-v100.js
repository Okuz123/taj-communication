/* TAJ COMMUNICATION V100 — clean admin workspace shell.
   The legacy visual shell is replaced. Existing authenticated feature modules,
   Supabase operations, tab IDs and action contracts remain the source of truth. */
(function(){
"use strict";
const sections=[
 {title:"Workspace",items:[["overview","Overview","⌂"]]},
 {title:"Orders & people",items:[["orders","Orders","▤"],["workflow","Order workflow","◷"],["inbox","Customer inbox","✉"],["customers","Customers","♙"],["accounts","Accounts","♧"]]},
 {title:"Storefront",items:[["catalogue","Products","▣"],["shop","Shop details","⚙"],["design","Design studio","✧"],["promotion","Popup designer","▧"],["marketing","Offers & consent","✓"]]},
 {title:"Communication",items:[["broadcast","Live broadcast","◉"],["notifications","Customer updates","♢"]]},
 {title:"Insights & protection",items:[["visitors","Visitors","◌"],["reports","Reports","▥"],["privacy","Users & privacy","⛨"],["site-security","Site security","⌑"],["network-analysis","Network analysis","⌁"]]},
 {title:"Operations",items:[["payments","Payments","₹"],["emi","EMI applications","◷"],["sim","SIM & recharge","◉"],["support","Support tickets","?"],["recycle","Recycle bin","↺"],["legacy","Legacy orders","◫"],["data-export","Data & PDF","⇩"],["backup","Backup & reset","⌑"],["versions","Version library","▤"]]}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function navHtml(){return sections.map((group,i)=>'<section class="th-nav-group-block v100-nav-group"><button type="button" class="v100-group-toggle" data-nav-group aria-expanded="'+(i===0?'true':'false')+'"><span>'+esc(group.title)+'</span><span class="v100-group-chevron">⌄</span></button><div class="th-nav-group-items v100-group-items" '+(i===0?'':'hidden')+'>'+group.items.map(([id,label,glyph])=>'<button type="button" class="v100-nav-item" data-tab-v27="'+id+'" '+(id==="overview"?'aria-current="page"':'')+'><span class="v100-nav-icon" aria-hidden="true">'+glyph+'</span><span>'+esc(label)+'</span><span class="v100-nav-arrow">›</span></button>').join("")+'</div></section>').join("")}
function makeShell(){
return '<section class="section wrap taj-admin-v18 v100-admin">'+
'<header class="admin-bar v100-header"><div class="v100-brand"><button type="button" class="th-menu-toggle v100-menu" id="th-admin-menu" aria-label="Open navigation" aria-expanded="false">☰</button><div class="v100-mark">T</div><div class="v100-brand-copy"><b>TAJ COMMUNICATION</b><span><i></i> OWNER CONTROL CENTRE</span></div></div><div class="v100-header-actions"><button type="button" class="v100-action" data-maintenance-open="1">Maintenance</button><button type="button" class="v100-action" id="v27-export">Export</button><button type="button" class="v100-action" id="v27-refresh">↻ Refresh</button><button type="button" class="v100-action v100-signout" id="v27-logout">Log out</button></div></header>'+
'<div class="v100-summary"><div class="v100-summary-heading"><span>LIVE SHOP SNAPSHOT</span><b>Connected records</b></div><div class="stat-grid taj-admin-stats v100-stat-grid"><article class="stat"><div class="k">Cloud orders</div><div class="v" id="v31-stat-orders">—</div><div class="n">Shared customer requests</div></article><article class="stat"><div class="k">Pending requests</div><div class="v" id="v31-stat-pending">—</div><div class="n">Awaiting shop action</div></article><article class="stat"><div class="k">Customers</div><div class="v" id="v31-stat-customers">—</div><div class="n">Registered accounts</div></article><article class="stat"><div class="k">Phone / EMI</div><div class="v" id="v31-stat-phones">—</div><div class="n">Phone enquiries and finance</div></article><article class="stat"><div class="k">SIM / recharge</div><div class="v" id="v31-stat-services">—</div><div class="n">Service requests</div></article></div></div>'+
'<button type="button" class="th-admin-backdrop v100-backdrop" id="th-admin-backdrop" aria-label="Close navigation"></button>'+
'<aside class="v100-sidebar"><div class="v100-sidebar-heading"><div><small>ADMIN NAVIGATION</small><b>Control menu</b></div><span>V100</span></div><nav class="tabbar taj-admin-tabs v100-nav" id="v31-admin-tabs" aria-label="Admin sections">'+navHtml()+'</nav><div class="v100-security-note"><span>✓</span><div><b>Secure admin session</b><small>Role verified by Supabase</small></div></div></aside>'+
'<main class="v100-main"><div class="v100-page-intro"><div><span class="v100-eyebrow">TAJ COMMUNICATION · MIRBAZAR</span><h1>Shop command centre</h1><p>Orders, customers, payments and storefront operations in one place.</p></div><span class="v100-session-pill"><i></i> OWNER ACCESS</span></div><div id="v27-alert-strip" class="taj-admin-alert-strip v100-alerts" role="status" aria-live="polite"></div><div id="v27-load-status" class="v27-loading v100-load-status" role="status" aria-live="polite">Connecting to your shop data…</div><div class="v100-clock-anchor"></div><section id="ad-panel-v27" class="taj-admin-panel v100-panel"><div class="v100-loading-card"><span class="v100-spinner"></span><div><b>Preparing your workspace</b><small>Loading live records from your connected shop.</small></div></div></section></main></section>';
}
function install(){
const admin=window.Admin;
if(!admin||typeof admin.view!=="function"||admin.view.__tajV100)return;
const previous=admin.view;
const wrapped=function(...args){
const view=previous.apply(this,args);
if(!view||typeof view.html!=="string"||!view.html.includes("taj-admin-v18"))return view;
view.title="TAJ COMMUNICATION · Owner control centre";
view.html=makeShell();
return view;
};
wrapped.__tajV100=true;
admin.view=wrapped;
}
install();
console.info("TAJ V100 clean admin shell installed.");
})();