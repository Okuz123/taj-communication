/* TAJ COMMUNICATION V104 — new digital command-centre shell.
   This is presentation-only: existing authenticated modules retain all action
   handlers, tab IDs, Supabase operations, and workflow/payment ownership. */
(function(){
"use strict";
const sections=[
 {title:"Command centre",items:[["overview","Overview","⌂"]]},
 {title:"Orders & customers",items:[["orders","Orders","▤"],["workflow","Order workflow","◷"],["inbox","Customer inbox","✉"],["customers","Customers","♙"],["accounts","Accounts","♧"]]},
 {title:"Storefront studio",items:[["catalogue","Products","▣"],["shop","Shop details","⚙"],["design","Design studio","✧"],["promotion","Popup designer","▧"],["marketing","Offers & consent","✓"]]},
 {title:"Communication",items:[["broadcast","Live broadcast","◉"],["notifications","Customer updates","♢"]]},
 {title:"Analytics & security",items:[["visitors","Visitors","◌"],["reports","Reports","▥"],["privacy","Users & privacy","⛨"],["site-security","Site security","⌑"],["network-analysis","Network analysis","⌁"]]},
 {title:"Operations desk",items:[["payments","Payments","₹"],["emi","EMI applications","◷"],["sim","SIM & recharge","◉"],["support","Support tickets","?"],["recycle","Recycle bin","↺"],["legacy","Legacy orders","◫"],["data-export","Data & PDF","⇩"],["backup","Backup & reset","⌑"],["versions","Version library","▤"]]}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function navHtml(){
 return sections.map((group,i)=>'<section class="th-nav-group-block v104-nav-group"><button type="button" class="v104-group-toggle" data-nav-group aria-expanded="'+(i===0?'true':'false')+'"><span>'+esc(group.title)+'</span><span class="v104-chevron">⌄</span></button><div class="th-nav-group-items v104-group-items" '+(i===0?'':'hidden')+'>'+group.items.map(([id,label,glyph])=>'<button type="button" class="v104-nav-item" data-tab-v27="'+id+'" '+(id==="overview"?'aria-current="page"':'')+'><span class="v104-nav-icon" aria-hidden="true">'+glyph+'</span><span class="v104-nav-label">'+esc(label)+'</span><span class="v104-nav-arrow">›</span></button>').join("")+'</div></section>').join("");
}
function shell(){
 return '<section class="section wrap taj-admin-v18 v104-admin">'+
 '<header class="admin-bar v104-header"><div class="v104-brand"><button type="button" class="v104-menu" id="th-admin-menu" aria-label="Open navigation" aria-expanded="false">☰</button><div class="v104-logo">T<span>.</span></div><div class="v104-brand-copy"><b>TAJ COMMUNICATION</b><span>OWNER COMMAND CENTRE</span></div></div><div class="v104-header-right"><span class="v104-live"><i></i> SECURE SESSION</span><div class="v104-actions"><button type="button" class="v104-action" data-maintenance-open="1">Maintenance</button><button type="button" class="v104-action" id="v27-export">Export</button><button type="button" class="v104-action" id="v27-refresh">↻ Refresh</button><button type="button" class="v104-action v104-logout" id="v27-logout">Log out</button></div></div></header>'+
 '<div class="v104-summary"><div class="v104-summary-head"><span class="v104-kicker">LIVE STORE METRICS</span><b>Shop at a glance</b><small>Cloud records from your connected store</small></div><div class="stat-grid taj-admin-stats v104-stat-grid"><article class="stat v104-stat"><span class="v104-stat-icon">▤</span><div class="k">Cloud orders</div><div class="v" id="v31-stat-orders">—</div><div class="n">Shared customer requests</div></article><article class="stat v104-stat"><span class="v104-stat-icon">◷</span><div class="k">Pending requests</div><div class="v" id="v31-stat-pending">—</div><div class="n">Awaiting shop action</div></article><article class="stat v104-stat"><span class="v104-stat-icon">♙</span><div class="k">Customers</div><div class="v" id="v31-stat-customers">—</div><div class="n">Registered accounts</div></article><article class="stat v104-stat"><span class="v104-stat-icon">▣</span><div class="k">Phone / EMI</div><div class="v" id="v31-stat-phones">—</div><div class="n">Phone enquiries and finance</div></article><article class="stat v104-stat"><span class="v104-stat-icon">◉</span><div class="k">SIM / recharge</div><div class="v" id="v31-stat-services">—</div><div class="n">Service requests</div></article></div></div>'+
 '<button type="button" class="th-admin-backdrop v104-backdrop" id="th-admin-backdrop" aria-label="Close navigation"></button>'+
 '<aside class="v104-sidebar"><div class="v104-sidebar-top"><div><span class="v104-kicker">NAVIGATION</span><b>Workspace</b></div><span class="v104-version">V108</span></div><nav class="tabbar taj-admin-tabs v104-nav" id="v31-admin-tabs" aria-label="Admin sections">'+navHtml()+'</nav><div class="v104-sidebar-foot"><span class="v104-shield">✓</span><div><b>Owner access verified</b><small>Supabase role-protected session</small></div></div></aside>'+
 '<main class="v104-main"><div class="v104-page-head"><div><span class="v104-kicker">TAJ COMMUNICATION <i>/</i> MIRBAZAR</span><h1>Good to see you.</h1><p>Your store operations, orders and customer activity — all in one place.</p></div><div class="v104-page-chip"><span></span> DIGITAL STORE DESK</div></div><div id="v27-alert-strip" class="taj-admin-alert-strip v104-alerts" role="status" aria-live="polite"></div><div id="v27-load-status" class="v27-loading v104-load-status" role="status" aria-live="polite">Connecting to your shop data…</div><section id="ad-panel-v27" class="taj-admin-panel v104-panel"><div class="v104-loading-card"><span class="v104-loader"></span><div><b>Preparing your command centre</b><small>Loading your connected store records.</small></div></div></section></main></section>';
}
function install(){
 const admin=window.Admin;
 if(!admin||typeof admin.view!=="function"||admin.view.__tajV104)return;
 const previous=admin.view;
 const wrapped=function(...args){
  const view=previous.apply(this,args);
  if(!view||typeof view.html!=="string"||!view.html.includes("taj-admin-v18"))return view;
  view.title="TAJ COMMUNICATION · Digital command centre";
  view.html=shell();
  return view;
 };
 wrapped.__tajV104=true;admin.view=wrapped;
}
install();
console.info("TAJ V104 digital admin workspace installed.");
})();