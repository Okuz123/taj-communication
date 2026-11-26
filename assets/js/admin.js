/* =====================================================================
   ADMIN — the owner's side of the app
   Local demo PIN gate only — not secure production authentication.
   ===================================================================== */

window.Admin = {};

Admin.DEFAULT_PIN = "";
Admin.OWNER_LOGIN_ID = "";

Admin.unlocked = function () {
  return sessionStorage.getItem("smw.admin") === "1";
};

Admin.lock = function () {
  sessionStorage.removeItem("smw.admin");
};

Admin.pin = function () {
  return Admin.DEFAULT_PIN; // fixed local-demo PIN requested by the shop owner
};

Admin.view = function () {
  const s = Shop.info();
  if (!Admin.unlocked()) return Admin.lockScreen();

  const orders = Store.all();
  const rev = orders.reduce((a, o) => a + (o.type === "emi" || o.type === "phone" ? 0 : Number(o.amount || 0)), 0);
  const emiValue = orders.filter((o) => o.type === "emi").reduce((a, o) => a + Number(o.amount || 0), 0);
  const pending = orders.filter((o) => ["pending", "processing"].includes(o.status)).length;
  const sims = orders.filter((o) => o.type === "sim").length;
  const recharges = orders.filter((o) => o.type === "recharge").length;
  const phones = orders.filter((o) => o.type === "phone" || o.type === "emi").length;
  const visits = window.TajAnalytics ? window.TajAnalytics.summary() : { totalVisits: 0, todayVisits: 0, totalPageViews: 0, scope: "Local demo" };

  const html = `
  <section class="section wrap">
    <div class="admin-bar">
      <div>
        <h3>${icon("settings")} Shop control panel</h3>
        <div class="small" style="color:#9fb0bd">Manage orders, shop details and back-ups for ${esc(s.name)}</div>
      </div>
      <div class="row" style="gap:8px">
        <button class="btn btn-sm btn-ghost" id="ad-export">${icon("fileText")} Export PDF + WhatsApp</button>
        <button class="btn btn-sm btn-ghost" id="ad-lock">${icon("logOut")} Sign out</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat"><div class="k">Total orders</div><div class="v">${orders.length}</div><div class="n">${pending} awaiting action</div></div>
      <div class="stat"><div class="k">Counter revenue</div><div class="v">${window.money(rev)}</div><div class="n">Recharge &amp; SIM value</div></div>
      <div class="stat"><div class="k">Phone / EMI</div><div class="v">${phones}</div><div class="n">${window.money(emiValue)} EMI value</div></div>
      <div class="stat"><div class="k">SIM + recharge</div><div class="v">${sims + recharges}</div><div class="n">${sims} SIM · ${recharges} recharge</div></div>
      <div class="stat"><div class="k">Website visitors</div><div class="v">${visits.totalVisits}</div><div class="n">${visits.todayVisits} today · ${visits.totalPageViews} page views · this device only</div></div>
    </div>

    <div class="tabbar" id="ad-tabs">
      <button class="active" data-tab="orders">Orders</button>
      <button data-tab="inbox">Customer inbox</button>
      <button data-tab="customers">Customers</button>
      <button data-tab="accounts">Accounts</button>
      <button data-tab="data-export">Data PDF</button>
      <button data-tab="broadcast">Live broadcast</button>
      <button data-tab="notifications">Customer updates</button>
      <button data-tab="design">Design studio</button>
      <button data-tab="promotion">Popup designer</button>
      <button data-tab="marketing">Offers &amp; consent</button>
      <button data-tab="visitors">Visitors</button>
      <button data-tab="catalogue">Products</button>
      <button data-tab="recycle">Recycle Bin</button>
      <button data-tab="shop">Shop details</button>
      <button data-tab="reports">Reports</button>
      <button data-tab="privacy">Users &amp; privacy</button>
      <button data-tab="site-security">Site security</button>
      <button data-tab="backup">Backup &amp; reset</button>
    </div>

    <div id="ad-panel"></div>
  </section>`;

  return {
    title: "Shop control panel — " + s.name,
    html,
    mount(root) {
      const panel = $("#ad-panel", root);
      const renderTab = (tab) => {
        $$("#ad-tabs button", root).forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
        if (tab === "orders") panel.innerHTML = Admin.ordersTab();
        if (tab === "inbox") panel.innerHTML = Admin.inboxTab();
        if (tab === "customers") panel.innerHTML = Admin.customersTab();
        if (tab === "accounts") { panel.innerHTML = Admin.accountsTab(); Admin.loadCloudCustomerProfiles(panel); }
        if (tab === "data-export") panel.innerHTML = Admin.dataExportTab();
        if (tab === "broadcast") panel.innerHTML = Admin.broadcastTab();
        if (tab === "notifications") panel.innerHTML = Admin.notificationsTab();
        if (tab === "design") panel.innerHTML = Admin.designTab();
        if (tab === "visitors") panel.innerHTML = Admin.visitorsTab();
        if (tab === "catalogue") panel.innerHTML = Admin.catalogueTab();
        if (tab === "promotion") panel.innerHTML = Admin.promotionTab();
        if (tab === "marketing") panel.innerHTML = Admin.marketingTab();
        if (tab === "recycle") panel.innerHTML = Admin.recycleTab();
        if (tab === "privacy") panel.innerHTML = Admin.privacyTab();
        if (tab === "site-security") panel.innerHTML = Admin.siteSecurityTab();
        if (tab === "shop") panel.innerHTML = Admin.shopTab();
        if (tab === "reports") panel.innerHTML = Admin.reportsTab();
        if (tab === "backup") panel.innerHTML = Admin.backupTab();
        Admin.bind(panel, renderTab);
      };
      $$("#ad-tabs button", root).forEach((b) => b.addEventListener("click", () => renderTab(b.dataset.tab)));
      $("#ad-lock", root).addEventListener("click", async () => { await Admin.lock(); location.hash = "#/admin"; location.reload(); });
      $("#ad-export", root).addEventListener("click", Admin.exportPDFAndWhatsApp);
      renderTab("orders");
    }
  };
};

/* ---------------------------- customer directory ---------------------------- */
Admin.customersTab = function () {
  const orders=Store.all(); const map=new Map();
  orders.forEach(o=>{const c=o.customer||{};const key=String(c.phone||c.email||c.name||o.id);if(!map.has(key))map.set(key,{name:c.name||"Customer",phone:c.phone||"",email:c.email||"",orders:0,last:o.createdAt||"",types:new Set()});const x=map.get(key);x.orders++;x.types.add(o.type||"request");if(new Date(o.createdAt||0)>new Date(x.last||0))x.last=o.createdAt;});
  const rows=[...map.values()].sort((a,b)=>new Date(b.last)-new Date(a.last));
  return `<div class="card"><div class="row-between"><div><h3 class="h3">Customer directory</h3><p class="small mt-8">Customer contacts are grouped from orders stored on this browser only.</p></div><button class="btn btn-sm" id="customer-export">Export customer CSV</button></div><div class="field mt-16"><label for="customer-q">Search customers</label><input class="input" id="customer-q" type="search" placeholder="Name, phone or email"></div><div class="tbl-wrap mt-16"><div class="tbl-scroll"><table><thead><tr><th>Customer</th><th>Contact</th><th>Orders</th><th>Services</th><th>Last order</th></tr></thead><tbody id="customer-rows">${rows.map(x=>`<tr data-search="${esc((x.name+" "+x.phone+" "+x.email).toLowerCase())}"><td><strong>${esc(x.name)}</strong></td><td>${esc(x.phone)}<div class="small">${esc(x.email)}</div></td><td>${x.orders}</td><td>${esc([...x.types].join(", "))}</td><td>${x.last?fmtDate(x.last):"—"}</td></tr>`).join("")||`<tr><td colspan="5">No customer records yet.</td></tr>`}</tbody></table></div></div><p class="small mt-12">Protect customer information. Do not share exported contact lists without a proper business purpose and permission.</p></div>`;
};

/* ---------------------------- design studio ---------------------------- */
Admin.designTab = function () {
  let d={primary:"#c8102e",dark:"#8f0d24",border:"#e7a6b1",surface:"#ffffff",radius:"16",logoUrl:""};
  try{d=Object.assign(d,JSON.parse(localStorage.getItem("taj.design.v1")||"{}"));}catch(e){}
  const valid=(v,f)=>/^#[0-9a-f]{6}$/i.test(v||"")?v:f;
  return `<div class="card"><div class="row-between"><div><h3 class="h3">Website design studio</h3><p class="small mt-8">Keep the brand red and white while adjusting card shape and the TAJ logo. Changes apply to this browser preview.</p></div><span class="badge completed">LIVE PREVIEW</span></div>
  <form id="design-form" class="grid-2 mt-16">
    <label class="field"><span>Primary colour</span><input class="input" type="color" name="primary" value="${valid(d.primary,"#c8102e")}"></label>
    <label class="field"><span>Heading / dark colour</span><input class="input" type="color" name="dark" value="${valid(d.dark,"#8f0d24")}"></label>
    <label class="field"><span>Border colour</span><input class="input" type="color" name="border" value="${valid(d.border,"#e7a6b1")}"></label>
    <label class="field"><span>Card background</span><input class="input" type="color" name="surface" value="${valid(d.surface,"#ffffff")}"></label>
    <label class="field"><span>Card corner style</span><select class="input" name="radius"><option value="10" ${String(d.radius)==="10"?"selected":""}>Compact</option><option value="16" ${String(d.radius)==="16"?"selected":""}>Rounded</option><option value="22" ${String(d.radius)==="22"?"selected":""}>Soft / extra rounded</option></select></label>
    <label class="field span-2"><span>Logo image URL (optional)</span><input class="input" type="url" name="logoUrl" value="${esc(d.logoUrl||"")}" placeholder="https://.../your-logo.png"></label>
    <label class="field span-2"><span>Or upload your logo</span><input class="input" id="design-logo-file" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"><small class="small">A small transparent PNG, WebP or SVG works best. Uploads are stored only in this browser.</small></label>
    <div class="span-2 design-preview"><img src="${esc(d.logoUrl||"assets/icon.svg")}" alt="Current logo" onerror="this.src='assets/icon.svg'"><div><strong>TAJ COMMUNICATION</strong><small>Preview of the brand mark</small></div><span class="design-swatch" style="background:${valid(d.primary,"#c8102e")}"></span></div>
    <div class="row span-2"><button class="btn" type="submit">Save website design</button><button class="btn btn-ghost" type="button" id="design-reset">Reset red &amp; white design</button></div>
  </form><p class="small mt-16">Publishing these settings to every visitor requires a hosted database or redeploying the updated site files. Browser-only settings do not sync across devices.</p></div>
  <div class="card mt-16"><h3 class="h3">Brand identity</h3><p class="small mt-8">Your custom TAJ mark and six catalogue brand wordmarks are stored as local SVG files in <span class="mono">assets/</span>. They scale cleanly on mobile and desktop.</p><div class="brand-admin-grid">${["Samsung","Redmi","OPPO","vivo","iPhone","Infinix"].map((b)=>`<div><img src="assets/brands/${({Samsung:"samsung",Redmi:"redmi",OPPO:"oppo",vivo:"vivo",iPhone:"iphone",Infinix:"infinix"})[b]}.svg" alt="${b} logo"><b>${b}</b></div>`).join("")}</div></div>`;
};

/* ---------------------------- local demo visitor analytics ---------------------------- */
Admin.visitorsTab = function () {
  const a = window.TajAnalytics ? window.TajAnalytics.summary() : { totalVisits: 0, todayVisits: 0, totalPageViews: 0, todayPageViews: 0, scope: "Local browser" };
  return `<div class="card"><div class="row" style="justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h3 class="h3">Website visitor overview</h3><p class="small mt-8">${esc(a.scope)}. These figures are a local testing counter, not combined visitor totals from the public internet.</p></div><span class="badge pending">DEMO ANALYTICS</span></div><div class="stat-grid mt-16"><div class="stat"><div class="k">Total visits</div><div class="v">${a.totalVisits}</div><div class="n">Browser sessions</div></div><div class="stat"><div class="k">Visits today</div><div class="v">${a.todayVisits}</div><div class="n">This device</div></div><div class="stat"><div class="k">Page views</div><div class="v">${a.totalPageViews}</div><div class="n">Public pages only</div></div><div class="stat"><div class="k">Views today</div><div class="v">${a.todayPageViews}</div><div class="n">This device</div></div></div><div class="trust-box mt-16"><strong>Before launch:</strong> connect a hosted analytics service or server-side event counter with a privacy notice. The hosted dashboard will combine visitors from all customer devices. This demo deliberately does not collect IP addresses, precise location or device fingerprints.</div></div>`;
};

/* ---------------------------- lock screen ---------------------------- */
Admin.lockScreen = function () {
  const s = Shop.info();
  return {
    title: "Shop control panel — " + s.name,
    html: `<section class="section wrap"><div class="card" style="max-width:420px;margin:20px auto;text-align:center">
      <div class="info-ico" style="margin:0 auto 14px;width:52px;height:52px">${icon("lock")}</div>
      <h3 class="h3">Admin access</h3>
      <p class="small mt-8">Set a local demo PIN on this device, then use it to open the local admin panel.</p>
      <form id="pin-form" class="mt-16">
        <label class="field" style="text-align:left"><span>Owner login ID</span><input class="input" id="owner-login-id" inputmode="numeric" value="" placeholder="Enter owner ID" autocomplete="username" required></label>
        <label class="field mt-8" style="text-align:left"><span>Local demo PIN</span><input class="input" id="pin" type="password" inputmode="numeric" minlength="6" maxlength="8" placeholder="Enter 6–8 digit PIN" style="text-align:center;letter-spacing:.3em" required></label>
        <div class="err" id="pin-err"></div>
        <button class="btn btn-block mt-16" type="submit">${icon("lock")} Continue</button>
      </form>
      <div class="small mt-16">Important: this PIN is stored only in this browser and is not secure server authentication. Never use this static demo for real customer records or public admin access.</div>
    </div></section>`,
    mount(root) {
      $("#pin-form", root).addEventListener("submit", (e) => {
        e.preventDefault();
        const v = $("#pin", root).value.trim();
        const ownerId = $("#owner-login-id", root).value.trim();
        const err = $("#pin-err", root);
        if (ownerId !== Admin.OWNER_LOGIN_ID) { err.textContent = "Owner login ID is not recognised."; err.classList.add("show"); return; }
        if (!/^\d{6,8}$/.test(v)) { err.textContent = "Use a 6–8 digit PIN."; err.classList.add("show"); return; }
        if (!Admin.pin()) {
          Shop.save({ adminPin: v });
          sessionStorage.setItem("smw.admin", "1");
          App.render();
          toast("Local demo PIN created. This is not production security.");
        } else if (v === Admin.pin()) {
          sessionStorage.setItem("smw.admin", "1"); App.render(); toast("Admin demo panel opened");
        } else {
          err.textContent = "Incorrect PIN. Try again."; err.classList.add("show"); $("#pin", root).value = "";
        }
      });
    }
  };
};

/* ---------------------------- orders tab ---------------------------- */
Admin.ordersTab = function () {
  const orders = Store.all();
  if (!orders.length) {
    return `<div class="empty">${icon("package")}<div class="h3">No orders yet</div>
      <p class="small mt-8">Orders placed by customers through this app will appear here instantly.</p></div>`;
  }
  const typeName = { sim: "SIM", recharge: "Recharge", phone: "Phone", emi: "EMI" };
  return `
  <div class="filters" style="grid-template-columns:1fr">
    <div class="grid-2" style="gap:14px;align-items:end">
      <div class="field"><label for="ad-q">Search</label>
        <input class="input" id="ad-q" type="search" placeholder="Order ID, name or mobile number…"></div>
      <div class="field"><label for="ad-type">Type</label>
        <select class="input select" id="ad-type">
          <option value="">All types</option>
          ${Object.keys(typeName).map((k) => `<option value="${k}">${typeName[k]}</option>`).join("")}
        </select></div>
      <div class="field"><label for="ad-status">Status</label>
        <select class="input select" id="ad-status">
          <option value="">All status</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="approved">Approved</option>
          <option value="ready">Ready</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select></div>
    </div>
  </div>

  <div class="tbl-wrap">
    <div class="tbl-scroll">
      <table>
        <thead><tr>
          <th><input type="checkbox" id="orders-select-all" aria-label="Select all orders"></th><th>Order ID</th><th>Date</th><th>Type</th><th>Customer</th><th>Item</th>
          <th>Amount</th><th>Status</th><th>Actions</th>
        </tr></thead>
        <tbody id="ad-rows">
          ${orders.map((o) => `<tr data-id="${o.id}" data-row='${window.esc(JSON.stringify({
            id: o.id, type: o.type, name: o.customer.name, phone: o.customer.phone,
            label: (o.items[0] || {}).label || "", amount: o.amount
          }))}'>
            <td><input type="checkbox" class="order-pdf-select" value="${window.esc(o.id)}" aria-label="Select order ${window.esc(o.id)}"></td><td class="mono" style="font-weight:600">${window.esc(o.id)}</td>
            <td class="small">${window.fmtDate(o.createdAt)}</td>
            <td><span class="badge approved">${typeName[o.type] || o.type}</span></td>
            <td><strong style="font-size:13.5px">${window.esc(o.customer.name)}</strong><div class="small">${window.esc(o.customer.phone)}</div></td>
            <td class="small" style="max-width:220px">${window.esc((o.items[0] || {}).label || "—")}</td>
            <td style="font-weight:600">${window.money(o.amount)}${o.emi ? `<div class="small">${window.money(o.emi.monthly)}/mo</div>` : ""}</td>
            <td>
              <select class="input select status-select status-${window.esc(o.type === "sim" && o.status === "processing" ? "ekyc" : o.status)}" data-status-for="${o.id}" style="height:36px;font-size:13px;padding:0 8px">
                ${(window.STAGES[o.type] || []).concat([{ key: "cancelled", label: "Cancelled" }])
                  .map((x) => `<option value="${x.key}"${o.status === x.key ? " selected" : ""}>${window.esc(x.label)}</option>`).join("")}
              </select>
            </td>
            <td><div class="row-actions">
              <a class="icon-btn" href="#/order/${o.id}" title="View receipt">${icon("eye")}</a>
              <button class="icon-btn" data-print="${o.id}" title="Print">${icon("printer")}</button>
              <button class="icon-btn" data-wa="${o.id}" title="Send on WhatsApp">${icon("whatsapp")}</button>
              <button class="icon-btn danger" data-del="${o.id}" title="Delete">${icon("trash")}</button>
            </div></td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>
  </div>
  <div class="row-between mt-16"><div class="small">${orders.length} orders · update a status to notify the customer on their tracking page.</div><button class="btn btn-sm" id="orders-export-selected">Export selected orders PDF</button></div>`;
};

/* ---------------------------- customer message centre ---------------------------- */
Admin.inboxPage = 0;
Admin.inboxQuery = "";
Admin.inboxTab = function () {
  const all = Store.all().filter(o => o.accountId || o.customer?.phone || o.customer?.email);
  const q = String(Admin.inboxQuery || "").trim().toLowerCase();
  const filtered = all.filter(o => !q || [o.id,o.trackingNumber,o.customer?.name,o.customer?.phone,o.customer?.email].join(" ").toLowerCase().includes(q));
  const perPage = 25, pages = Math.max(1, Math.ceil(filtered.length / perPage));
  Admin.inboxPage = Math.min(Math.max(0, Admin.inboxPage || 0), pages - 1);
  const shown = filtered.slice(Admin.inboxPage * perPage, (Admin.inboxPage + 1) * perPage);
  const unread = all.reduce((n,o)=>n+(o.messages||[]).filter(m=>m.sender==='customer'&&!m.readByAdmin).length,0);
  return `<div class="card"><div class="row-between"><div><h3 class="h3">Customer message centre</h3><p class="small mt-8">Reply to each customer's order thread individually. Replies and tracking updates appear in that customer's My Account page.</p></div><span class="badge ${unread?'pending':'approved'}">${unread} unread customer message(s)</span></div>
  <form class="row mt-16" id="taj-inbox-search-form" style="align-items:end;flex-wrap:wrap"><label class="field" style="flex:1;min-width:220px"><span>Search inbox</span><input class="input" id="taj-inbox-search" type="search" value="${esc(Admin.inboxQuery||'')}" placeholder="Customer, phone, email, order ID or tracking number"></label><button class="btn btn-sm" type="submit">Search</button><button class="btn btn-sm btn-ghost" type="button" id="taj-inbox-clear">Clear</button></form>
  <div class="row-between mt-12"><span class="small">Showing ${filtered.length?Admin.inboxPage*perPage+1:0}–${Math.min((Admin.inboxPage+1)*perPage,filtered.length)} of ${filtered.length} matching order thread(s)</span><div class="row"><button class="btn btn-sm btn-ghost" data-inbox-page="prev" ${Admin.inboxPage===0?'disabled':''}>Previous</button><span class="small">Page ${Admin.inboxPage+1} / ${pages}</span><button class="btn btn-sm btn-ghost" data-inbox-page="next" ${Admin.inboxPage>=pages-1?'disabled':''}>Next</button></div></div>
  <div class="taj-inbox-list mt-16" id="taj-inbox-list">${shown.map(o=>{const msgs=Array.isArray(o.messages)?o.messages:[];return `<article class="taj-inbox-thread" data-inbox-search="${esc([o.id,o.trackingNumber,o.customer?.name,o.customer?.phone,o.customer?.email].join(' ').toLowerCase())}">
    <div class="row-between" style="gap:12px;align-items:flex-start"><div><strong>${esc(o.customer?.name||o.accountName||'Customer')}</strong><div class="small">${esc(o.customer?.phone||'')} · ${esc(o.customer?.email||'')}</div><div class="small mono">Order ${esc(o.id)} · ${esc(o.trackingNumber||'Not assigned')}</div></div><span class="badge ${esc(o.status||'pending')}">${esc(o.status||'pending')}</span></div>
    <div class="taj-thread-history">${msgs.length?msgs.map(m=>`<div class="taj-thread-message ${m.sender==='admin'?'from-admin':'from-customer'}"><div class="small"><strong>${m.sender==='admin'?'TAJ COMMUNICATION':'Customer'}</strong> · ${fmtDate(m.createdAt)}</div><div>${esc(m.body)}</div></div>`).join(''):'<p class="small">No messages yet. You can send the first update to this customer.</p>'}</div>
    <form class="taj-admin-reply-form" data-admin-order="${esc(o.id)}"><label class="field"><span>Tracking / reference number</span><input class="input" name="tracking" maxlength="40" value="${esc(o.trackingNumber||'')}" placeholder="TAJ-TRK-12345678"></label><label class="field"><span>Reply to this customer</span><textarea class="input" name="reply" rows="3" maxlength="2000" placeholder="Write an individual reply or order update..."></textarea></label><div class="row" style="flex-wrap:wrap"><button class="btn btn-sm" type="submit">Save tracking &amp; send reply</button><span class="small">Leave reply empty to update only the tracking number.</span></div></form>
  </article>`}).join('')||'<div class="empty">No matching customer orders or message threads.</div>'}</div>
  <div class="row-between mt-12"><span class="small">Process a manageable page of 25 threads at a time.</span><div class="row"><button class="btn btn-sm btn-ghost" data-inbox-page="prev" ${Admin.inboxPage===0?'disabled':''}>Previous</button><button class="btn btn-sm btn-ghost" data-inbox-page="next" ${Admin.inboxPage>=pages-1?'disabled':''}>Next</button></div></div>
  <p class="small mt-16">This local build stores messages on this browser only. For real replies to customers on different devices, the production database and authenticated message API must be connected.</p></div>`;
};

/* ---------------------------- catalogue management ---------------------------- */
Admin.catalogueTab = function () {
  const products = Catalogue.all().filter(p => ["Samsung","Redmi","OPPO","vivo","iPhone","Infinix"].includes(p.brand));
  const brands = ["Samsung","Redmi","OPPO","vivo","iPhone","Infinix"];
  return `<div class="card">
    <h3 class="h3">Phone model & availability</h3>
    <p class="small mt-8">Choose a manufacturer and model from the built-in dropdown. Add only the phone name, photo (optional) and availability. Prices and enquiries are handled on WhatsApp.</p>
    <form id="product-form" class="grid-2 mt-16">
      <input type="hidden" data-p="id">
      <div class="field"><label>Manufacturer</label><select class="input" data-p="brand" id="product-brand" required><option value="">Select manufacturer</option>${brands.map(b=>`<option value="${b}">${b}</option>`).join("")}</select></div>
      <div class="field"><label>Series / phone model</label><select class="input" data-p="model" id="product-model" required disabled><option value="">Select manufacturer first</option></select></div>
      <div class="field span-2" id="custom-model-wrap" style="display:none"><label>New / upcoming model name</label><input class="input" id="custom-model" placeholder="Enter the announced phone name"></div>
      <div class="field"><label>Availability</label><select class="input" data-p="availability"><option value="available">Available</option><option value="out-of-stock">Out of stock</option><option value="pre-order">Pre-order / upcoming launch</option><option value="hidden">Hidden from website</option></select></div>
      <div class="field"><label>Optional product photo URL</label><input class="input" data-p="imageUrl" type="url" placeholder="Paste an authorised product image URL"></div>
      <div class="field span-2"><label>Or upload a product photo</label><input class="input" id="product-image-file" type="file" accept="image/*"><small class="small">Use official images you are allowed to publish. Uploaded photos are stored locally in this Termux demo browser.</small></div>
      <div class="row span-2"><button class="btn" type="submit">Save phone to website</button><button class="btn btn-ghost" type="button" id="product-clear">Clear</button></div>
    </form>
  </div>
  <div class="card mt-16"><h3 class="h3">Website phone list (${products.length})</h3>
    <div class="tbl-wrap mt-16"><div class="tbl-scroll"><table><thead><tr><th>Phone</th><th>Availability</th><th>Actions</th></tr></thead><tbody>
    ${products.map(p=>`<tr><td><div class="row" style="gap:9px;align-items:center">${p.imageUrl?`<img src="${esc(p.imageUrl)}" alt="" style="width:42px;height:52px;object-fit:contain;border-radius:8px;background:#f2f4f6">`:`<span style="display:inline-grid;place-items:center;width:42px;height:52px;border-radius:8px;background:#f2eee5;color:#806a42;font-size:10px">PHONE</span>`}<div><strong>${esc(p.brand)} ${esc(p.model)}</strong></div></div></td><td>${p.availability==="pre-order"?"Pre-order":p.availability==="out-of-stock"?"Out of stock":p.availability==="hidden"?"Hidden":"Available"}</td><td><div class="row-actions"><button class="icon-btn" data-product-edit="${esc(p.id)}" title="Edit">${icon("edit")}</button><button class="icon-btn danger" data-product-delete="${esc(p.id)}" title="Delete">${icon("trash")}</button></div></td></tr>`).join("")}
    </tbody></table></div></div>
  </div>`;
};

Admin.recycleTab = function () {
  const items=Store.bin();
  if(!items.length)return `<div class="card"><h3 class="h3">Recycle Bin</h3><p class="small mt-8">No deleted records. Items you delete from Orders or Products appear here and can be restored.</p></div>`;
  return `<div class="card"><div class="row-between"><div><h3 class="h3">Recycle Bin</h3><p class="small mt-8">Deleted records remain on this device until restored or permanently removed.</p></div><div class="row-actions"><span class="badge">${items.length} records</span><button class="btn btn-sm btn-danger" id="taj-clear-recycle">Delete all deleted data</button></div></div><div class="banner mt-12">Before permanent removal, the system creates a PDF backup of every item in this recycle bin. Confirm the file has downloaded before continuing.</div><div class="tbl-wrap mt-16"><div class="tbl-scroll"><table><thead><tr><th>Type</th><th>Record</th><th>Deleted</th><th>Actions</th></tr></thead><tbody>${items.map((x,i)=>`<tr><td>${esc(x.kind)}</td><td><strong>${esc(x.record.id||x.record.model||x.record.name||"Record")}</strong><div class="small">${esc(x.record.customer?.name||((x.record.brand||"")+" "+(x.record.model||"")))}</div></td><td>${fmtDate(x.deletedAt)}</td><td><div class="row-actions"><button class="btn btn-sm" data-bin-restore="${i}">Restore</button><button class="icon-btn danger" data-bin-purge="${i}" title="Permanently remove">${icon("trash")}</button></div></td></tr>`).join("")}</tbody></table></div></div></div>`;
};


Admin.siteSecurityTab=function(){return `<div class="card"><h3 class="h3">Website HTTPS, Google verification &amp; trust setup</h3><p class="small mt-8">These are legitimate website-owner setup tools. They are not customer login certificates, and no fake certificate or verification token is installed here.</p><div class="trust-box mt-16"><div><strong>1. HTTPS / TLS certificate</strong><br>After a real domain is connected to the hosting provider, enable its managed HTTPS certificate and force HTTPS. Hosting providers commonly issue and renew the certificate automatically. A certificate is issued for a verified domain; it cannot be pre-created for a domain you do not yet control.</div><div><strong>2. Google Search Console ownership verification</strong><br>Free Google service to verify that the business controls its domain and monitor how the website appears in Google Search. Add the real verification method supplied inside the owner's Google account after the domain is live.</div><div><strong>3. Google Trust Services</strong><br>Google operates a public TLS certificate authority. Certificate deployment depends on the chosen hosting / infrastructure; do not paste random certificate strings into the website.</div><div><strong>4. Admin identity</strong><br>There is no universal government or Google “admin certificate” required for an ordinary shop website. Protect admin access with individual named accounts, strong authentication, server-side role checks and audit logs. Never share one admin password.</div></div><div class="row" style="flex-wrap:wrap;margin-top:16px"><a class="btn btn-sm" target="_blank" rel="noopener noreferrer" href="https://search.google.com/search-console">Open Google Search Console</a><a class="btn btn-sm btn-ghost" target="_blank" rel="noopener noreferrer" href="https://developers.google.com/public-key-infrastructure/services">Google Trust Services</a><a class="btn btn-sm btn-ghost" target="_blank" rel="noopener noreferrer" href="https://developers.cloudflare.com/pages/platform/custom-domains/">Hosting domain &amp; HTTPS guide</a></div><p class="small mt-16">Current project status: local static preview. No domain has been connected and no live TLS certificate can be issued yet. The owner must complete domain verification and deployment.</p></div>`;};

Admin.privacyTab = function () {
  return `<div class="card"><h3 class="h3">Customer data, visits and privacy</h3>
    <div class="banner mt-16">${icon("shield")}<span>TAJ now uses Supabase for registered customer profiles, shared orders, private order messages and in-account notifications. Row-level security restricts customers to their own records; privileged admin database actions check the signed-in admin role.</span></div>
    <div class="trust-box mt-16">
      <div>${icon("database")}<span><strong>Shared customer records</strong><br>Profiles, cloud orders and private order conversations are stored in Supabase. Older requests that remain only in a browser must be explicitly synced by the signed-in customer before they become shared records.</span></div>
      <div>${icon("eyeOff")}<span><strong>Visitor analytics</strong><br>The site records page-view events with page path, timestamp, IP address and browser user-agent data. The admin visitor screen masks IP addresses in its display. Expired events are purged when the analytics screen loads. Publish the exact retention period in the customer privacy notice.</span></div>
      <div>${icon("checkCircle")}<span><strong>Marketing consent</strong><br>Marketing consent is optional and must not be preselected. The legacy WhatsApp offers list is limited to consent records saved on this browser; each WhatsApp draft is reviewed and sent manually by staff.</span></div>
      <div>${icon("info")}<span><strong>Service provider limits</strong><br>Recharge, SIM, phone and EMI requests are shop enquiries. No telecom operator activation API, lender approval service, online payment gateway or automated SMS delivery is connected.</span></div>
    </div>
    <p class="small mt-16">Do not use covert device fingerprinting or present an estimated network provider as a verified SIM operator. Limit admin access, keep backups secure, and honour customer data requests under applicable privacy requirements.</p>
  </div>`;
};

/* ---------------------------- shop details tab ---------------------------- */
Admin.shopTab = function () {
  const s = Shop.info();
  const t = s.timings || [];
  const row = (i, key) => (t[i] || {})[key] || "";
  return `
  <form class="card" id="shop-form">
    <div class="card-head">
      <h3>Shop details</h3>
      <p>These legacy shop details are saved in this browser only. They are not a shared cloud publishing control and will not automatically update other devices.</p>
    </div>

    <fieldset>
      <legend>Business</legend>
      <div class="grid-2">
        ${F("Shop name", "name", { required: true, val: s.name })}
        ${F("Short tagline", "tagline", { val: s.tagline })}
        ${F("Logo initials", "logoText", { val: s.logoText || "", hint: "Two or three letters shown in the green square" })}
        ${F("Year since", "since", { val: s.since })}
        ${TA("Home page intro", "subline", { val: s.subline })}
        ${F("Status line", "openStatusNote", { val: s.openStatusNote })}
      </div>
    </fieldset>

    <fieldset>
      <legend>Contact</legend>
      <div class="banner mb-16">Official contacts are fixed: Admin <strong>+91 77808 12646</strong> · Shop owner <strong>+91 97978 16686</strong>. No email address is published.</div>
      <div class="grid-2">
        ${F("Website (optional)", "website", { val: s.website || "" })}
      </div>
    </fieldset>

    <fieldset>
      <legend>Address</legend>
      <div class="grid-2">
        ${F("Address line 1", "addr1", { val: s.address.line1 })}
        ${F("Address line 2", "addr2", { val: s.address.line2 })}
        ${F("City", "city", { val: s.address.city })}
        ${F("State", "state", { val: s.address.state })}
        ${F("PIN code", "pincode", { val: s.address.pincode })}
        ${F("Country", "country", { val: s.address.country })}
        ${F("Landmark", "landmark", { span: true, val: s.address.landmark || "" })}
        ${F("Map search text", "mapQuery", { span: true, val: s.mapQuery })}
        ${F("Directions link", "mapDirectionsUrl", { span: true, val: s.mapDirectionsUrl })}
      </div>
    </fieldset>

    <fieldset>
      <legend>Working hours</legend>
      <div class="grid-2">
        ${[0, 1, 2].map((i) => `<div class="field span-2">
          <label>Row ${i + 1}</label>
          <div class="row" style="gap:10px;flex-wrap:nowrap">
            <input class="input" data-t="${i}.day" value="${window.esc(row(i, "day"))}" placeholder="Days">
            <input class="input" data-t="${i}.open" value="${window.esc(row(i, "open"))}" placeholder="Opens">
            <input class="input" data-t="${i}.close" value="${window.esc(row(i, "close"))}" placeholder="Closes">
          </div></div>`).join("")}
      </div>
    </fieldset>

    <fieldset>
      <legend>Bill &amp; compliance</legend>
      <div class="grid-2">
        ${F("GSTIN", "gstin", { val: s.gstin })}
        ${F("Shop licence number", "licence", { val: s.licence })}
        ${F("UPI ID", "upiId", { val: s.upiId || "" })}
        ${F("Admin name", "ownerName", { val: s.owner.name })}
        ${F("Admin role", "ownerRole", { val: s.owner.role })}
        ${F("Admin phone", "ownerPhone", { val: s.owner.phone })}
      </div>
    </fieldset>

    <fieldset>
      <legend>Social links</legend>
      <div class="grid-2">
        ${F("Facebook", "fb", { val: (s.social || {}).facebook || "", span: true })}
        ${F("Instagram", "ig", { val: (s.social || {}).instagram || "", span: true })}
        ${F("YouTube", "yt", { val: (s.social || {}).youtube || "", span: true })}
      </div>
    </fieldset>

    <fieldset>
      <legend>Security</legend>
      <div class="grid-2">
        ${F("Shop panel PIN", "adminPin", { val: Admin.pin(), hint: "4–6 digits. Customers never see this screen." })}
      </div>
    </fieldset>

    <div class="row">
      <button class="btn" type="submit">${icon("checkCircle")} Save shop details</button>
      <button class="btn btn-ghost" type="button" id="shop-reset">Reset to config.js values</button>
    </div>
  </form>`;
};

/* ---------------------------- reports tab ---------------------------- */
Admin.reportsTab = function () {
  const orders = Store.all();
  const byType = {};
  orders.forEach((o) => { byType[o.type] = (byType[o.type] || 0) + 1; });
  const names = { sim: "SIM applications", recharge: "Recharges", phone: "Phone orders", emi: "EMI applications" };
  const max = Math.max(1, ...Object.values(byType));
  const days = {};
  orders.forEach((o) => {
    const k = new Date(o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
    days[k] = (days[k] || 0) + 1;
  });
  const dayRows = Object.entries(days).slice(-7);

  return `
  <div class="grid-2" style="gap:16px;align-items:start">
    <div class="card">
      <h3 class="h3">Orders by service</h3>
      <div class="mt-16">
        ${Object.keys(names).map((k) => `
          <div class="bench-row" style="display:grid;grid-template-columns:120px 1fr 40px;gap:12px;align-items:center;padding:7px 0">
            <span style="font-size:13.5px">${names[k]}</span>
            <span style="height:16px;background:var(--line-soft);border-radius:6px;overflow:hidden;display:block">
              <span style="display:block;height:100%;width:${(byType[k] || 0) / max * 100}%;background:linear-gradient(90deg,var(--primary),#3aa79c);border-radius:6px"></span>
            </span>
            <b style="font-size:13.5px;text-align:right">${byType[k] || 0}</b>
          </div>`).join("")}
      </div>
    </div>
    <div class="card">
      <h3 class="h3">Recent activity</h3>
      <div class="mt-16">
        ${dayRows.length ? dayRows.map((d) => `
          <div class="bench-row" style="display:grid;grid-template-columns:90px 1fr 30px;gap:12px;align-items:center;padding:6px 0">
            <span style="font-size:13px;color:var(--muted)">${window.esc(d[0])}</span>
            <span style="height:12px;background:var(--line-soft);border-radius:6px;overflow:hidden;display:block">
              <span style="display:block;height:100%;width:${d[1] / max * 100}%;background:var(--primary);border-radius:6px"></span>
            </span>
            <b style="font-size:13px;text-align:right">${d[1]}</b>
          </div>`).join("") : `<p class="small">No activity yet.</p>`}
      </div>
    </div>
  </div>

  <div class="card mt-16">
    <h3 class="h3">Shop catalogue in the app</h3>
    <p class="small mt-8">Edit these in <span class="mono">assets/js/data.js</span> — plans, packs, phone prices and EMI figures.</p>
    <div class="mt-16 stack" style="gap:10px">
      ${window.OPERATORS.map((o) => `<div class="row-between" style="border-bottom:1px solid var(--line-soft);padding-bottom:8px">
        <strong style="font-size:14px">${window.esc(o.name)}</strong>
        <span class="small">${o.plans.length} plans · ${(window.RECHARGE_PACKS[o.id] || []).length} recharge packs</span>
      </div>`).join("")}
      <div class="row-between" style="border-bottom:1px solid var(--line-soft);padding-bottom:8px">
        <strong style="font-size:14px">Phones</strong><span class="small">${window.PHONES.length} models</span></div>
      <div class="row-between">
        <strong style="font-size:14px">Accessories</strong><span class="small">${window.ACCESSORIES.length} items</span></div>
    </div>
  </div>`;
};

/* ---------------------------- backup tab ---------------------------- */
Admin.backupTab = function () {
  return `
  <div class="card">
    <h3 class="h3">Back-up &amp; data</h3>
    <p class="small mt-8">All orders live in this browser's storage. Export a back-up regularly, and import it on another device to move the shop counter there.</p>
    <div class="row mt-16">
      <button class="btn" id="bk-json">${icon("download")} Export full back-up (JSON)</button>
      <button class="btn btn-ghost" id="bk-csv">${icon("fileText")} Export orders (CSV)</button>
      <label class="btn btn-ghost" style="cursor:pointer">${icon("upload")} Import back-up
        <input type="file" id="bk-import" accept=".json,application/json" hidden>
      </label>
    </div>
  </div>

  <div class="card mt-16">
    <h3 class="h3">Storage used</h3>
    <div class="kv mt-16">
      <div><span>Orders stored</span><span>${Store.all().length}</span></div>
      <div><span>Storage key</span><span class="mono">${window.Store.KEY}</span></div>
      <div><span>Shop settings key</span><span class="mono">${window.Shop.KEY}</span></div>
    </div>
  </div>`;
};

/* ---------------------------- website promotion popup ---------------------------- */
Admin.promotionTab = function(){
  let cfg={enabled:false,title:"Today's special offer",body:"Add your latest offer or shop announcement here. Use **double asterisks** around words you want bold.",buttonText:"Contact us",buttonUrl:"",titleColor:"#173b56",bodyColor:"#35465a",accentColor:"#c8102e",backgroundColor:"#fffdf8",design:"classic"};
  try{cfg=Object.assign(cfg,JSON.parse(localStorage.getItem("taj.promo.popup")||"{}"));}catch(e){}
  return `<div class="card"><div class="row-between"><div><h3 class="h3">Website announcement designer</h3><p class="small mt-8">Create a red-and-white announcement. When ON, it appears on every page refresh in this browser. Preview is available below.</p></div><span class="badge ${cfg.enabled?'completed':'pending'}">${cfg.enabled?'ON':'OFF'}</span></div>
  <form id="promo-form" class="grid-2 mt-16"><label class="field span-2"><span>Enable popup</span><select class="input" name="enabled"><option value="false" ${!cfg.enabled?'selected':''}>OFF</option><option value="true" ${cfg.enabled?'selected':''}>ON</option></select></label>
  <label class="field span-2"><span>Popup heading</span><input class="input" name="title" maxlength="100" value="${esc(cfg.title)}" required></label>
  <label class="field span-2"><span>Announcement text</span><textarea class="input" name="body" rows="6" maxlength="1500" required>${esc(cfg.body)}</textarea><small class="small">Make words bold by surrounding them with **two asterisks**. Example: **BIG OFFER**</small></label>
  <label class="field"><span>Heading colour</span><input class="input promo-color" type="color" name="titleColor" value="${/^#[0-9a-f]{6}$/i.test(cfg.titleColor)?cfg.titleColor:'#173b56'}"></label>
  <label class="field"><span>Message colour</span><input class="input promo-color" type="color" name="bodyColor" value="${/^#[0-9a-f]{6}$/i.test(cfg.bodyColor)?cfg.bodyColor:'#35465a'}"></label>
  <label class="field"><span>Highlight / button colour</span><input class="input promo-color" type="color" name="accentColor" value="${/^#[0-9a-f]{6}$/i.test(cfg.accentColor)?cfg.accentColor:'#c8102e'}"></label>
  <label class="field"><span>Card background colour</span><input class="input promo-color" type="color" name="backgroundColor" value="${/^#[0-9a-f]{6}$/i.test(cfg.backgroundColor)?cfg.backgroundColor:'#fffdf8'}"></label>
  <label class="field"><span>Popup design</span><select class="input" name="design"><option value="classic" ${cfg.design==='classic'?'selected':''}>Elegant gradient</option><option value="bold" ${cfg.design==='bold'?'selected':''}>Bold spotlight</option><option value="glass" ${cfg.design==='glass'?'selected':''}>Soft glass</option></select></label>
  <label class="field"><span>Button text</span><input class="input" name="buttonText" maxlength="40" value="${esc(cfg.buttonText)}"></label>
  <label class="field span-2"><span>Optional button link (HTTPS or WhatsApp link)</span><input class="input" name="buttonUrl" value="${esc(cfg.buttonUrl)}" placeholder="https://..." inputmode="url"></label>
  <div class="row span-2"><button class="btn" type="submit">Save popup settings</button><button class="btn btn-ghost" type="button" id="promo-preview">Preview design</button></div></form><div class="taj-promo-admin-preview mt-16"><strong>Preview workspace</strong><p class="small">Use Preview design to open the popup exactly as visitors see it. Save then preview to test your latest changes.</p></div><p class="small mt-16">Important: popup settings are saved only in this browser at present. To publish changes to all visitors and devices, connect a hosted database and load the popup settings from it.</p></div>`;
};


/* ---------------------------- consent-based customer offers ---------------------------- */
Admin.marketingTab = function () {
  const opted = Store.all().filter(o => o.meta && o.meta.marketingOptIn && o.customer && o.customer.phone);
  const rows = opted.map(o => {
    const phone = String(o.customer.phone).replace(/\D/g, "");
    const waPhone = phone.length === 10 ? "91" + phone : phone;
    const msg = "Hello from TAJ COMMUNICATION! We have a new offer for you. Reply STOP if you no longer want offer updates.";
    return { name:o.customer.name || "Customer", phone:o.customer.phone, url:"https://wa.me/"+waPhone+"?text="+encodeURIComponent(msg), date:o.createdAt };
  });
  return `<div class="card"><h3 class="h3">WhatsApp offers — permission-based</h3><p class="small mt-8">Only contacts who explicitly ticked the optional offers checkbox are listed. Choose each customer link to open WhatsApp with a draft. Review it and press Send yourself; no automatic or bulk messages are sent.</p><div class="stat-grid mt-16"><div class="stat"><div class="k">Consented contacts</div><div class="v">${rows.length}</div><div class="n">From orders saved on this device</div></div></div><div class="tbl-wrap mt-16"><div class="tbl-scroll"><table><thead><tr><th>Customer</th><th>Phone</th><th>Permission recorded</th><th>Action</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.phone)}</td><td>${fmtDate(r.date)}</td><td><a class="btn btn-sm btn-wa" target="_blank" rel="noopener noreferrer" href="${esc(r.url)}">Open WhatsApp draft</a></td></tr>`).join("") || `<tr><td colspan="4">No opted-in contacts recorded yet.</td></tr>`}</tbody></table></div></div><p class="small mt-12">Respect opt-outs and applicable messaging rules. This list is local-only until a shared customer database is connected.</p></div>`;
};

/* ---------------------------- Supabase customer accounts ---------------------------- */
Admin.loadCloudCustomerProfiles = async function(panel) {
  const host = panel && panel.querySelector("#taj-cloud-accounts");
  if (!host) return;
  const refresh = panel.querySelector("#taj-cloud-accounts-refresh");
  const load = async () => {
    host.innerHTML = '<p class="small">Loading registered customer accounts…</p>';
    if (!window.TAJ_DB || !window.TAJ_AUTH) { host.innerHTML = '<p class="small" role="alert">Supabase is not initialized.</p>'; return; }
    try {
      const session = await window.TAJ_AUTH.session();
      if (!session) throw new Error("Admin session expired. Sign in again.");
      const result = await window.TAJ_DB.from("customer_profiles")
        .select("user_id,display_name,email,phone,city,state,device_label,browser_label,created_at,is_blocked,blocked_at,blocked_reason")
        .order("created_at", { ascending: false }).limit(500);
      if (result.error) throw result.error;
      const rows = Array.isArray(result.data) ? result.data : [];
      if (!rows.length) { host.innerHTML = '<p class="small">No Supabase customer profiles found.</p>'; return; }
      const opts = rows.map(u=>`<option value="${esc(u.user_id)}">${esc(u.display_name||u.email||u.user_id)}</option>`).join("");
      host.innerHTML = `<p class="small mb-12">${rows.length} cloud customer account(s). Select View details to inspect orders and account controls.</p>
        <div class="tbl-wrap"><div class="tbl-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City / State</th><th>Device</th><th>Registered</th><th>Status</th><th>Details</th></tr></thead><tbody>
        ${rows.map(u=>`<tr><td><strong>${esc(u.display_name||"Customer")}</strong></td><td>${esc(u.email||"—")}</td><td>${esc(u.phone||"—")}</td><td>${esc([u.city,u.state].filter(Boolean).join(", ")||"Not provided")}</td><td>${esc([u.device_label,u.browser_label].filter(Boolean).join(" · ")||"Not recorded")}</td><td>${u.created_at?fmtDate(u.created_at):"—"}</td><td>${u.is_blocked?'<strong style="color:#b42318">Blocked</strong>':'Active'}</td><td><button type="button" class="btn btn-sm" data-cloud-customer-details="${esc(u.user_id)}">View details</button></td></tr>`).join("")}
        </tbody></table></div></div><div id="taj-cloud-customer-detail" class="mt-16" aria-live="polite"></div>`;
      host._tajCloudRows = rows;
      if (!host.dataset.actionsBound) {
        host.dataset.actionsBound = "1";
        host.addEventListener("click", async event => {
          const detailBtn=event.target.closest("[data-cloud-customer-details]");
          const actionBtn=event.target.closest("[data-cloud-customer-action]");
          if (detailBtn) {
            const u=(host._tajCloudRows||[]).find(x=>x.user_id===detailBtn.dataset.cloudCustomerDetails); if(!u)return;
            const detail=host.querySelector("#taj-cloud-customer-detail");
            detail.innerHTML='<p class="small">Loading customer orders…</p>';
            try {
              const orders=await window.TAJ_DB.from("shop_orders").select("id,public_reference,tracking_code,order_type,status,item_summary,amount,created_at,admin_notes,archived_at").eq("customer_user_id",u.user_id).order("created_at",{ascending:false}).limit(200);
              if(orders.error)throw orders.error;
              const list=orders.data||[];
              detail.innerHTML=`<div class="card"><div class="row-between"><div><h3 class="h3">${esc(u.display_name||"Customer")}</h3><p class="small mt-8">${esc(u.email||"—")} · ${esc(u.phone||"—")}</p></div><strong>${u.is_blocked?"Blocked":"Active"}</strong></div>
                <div class="tbl-wrap mt-12"><table><tbody>
                <tr><th>Customer ID</th><td>${esc(u.user_id)}</td></tr><tr><th>Registered</th><td>${u.created_at?fmtDate(u.created_at):"—"}</td></tr>
                <tr><th>City</th><td>${esc(u.city||"Not provided")}</td></tr><tr><th>State</th><td>${esc(u.state||"Not provided")}</td></tr>
                <tr><th>Device</th><td>${esc(u.device_label||"Not recorded")}</td></tr><tr><th>Browser</th><td>${esc(u.browser_label||"Not recorded")}</td></tr>
                <tr><th>Blocked</th><td>${u.is_blocked?"Yes · "+esc(u.blocked_reason||"No reason supplied"):"No"}</td></tr></tbody></table></div>
                <h4 class="h3 mt-16">Cloud order history (${list.length})</h4>
                <div class="tbl-wrap mt-12"><div class="tbl-scroll"><table><thead><tr><th>Reference</th><th>Type</th><th>Details</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead><tbody>${list.map(o=>`<tr><td>${esc(o.public_reference||o.tracking_code||o.id)}</td><td>${esc(o.order_type||"—")}</td><td>${esc(o.item_summary||"—")}</td><td>${o.amount==null?"—":"₹"+Number(o.amount).toLocaleString("en-IN")}</td><td>${esc(o.status||"—")}</td><td>${o.created_at?fmtDate(o.created_at):"—"}</td></tr>`).join("")||'<tr><td colspan="6">No cloud orders are linked to this account.</td></tr>'}</tbody></table></div></div>
                <div class="row mt-16" style="flex-wrap:wrap;gap:8px"><button class="btn btn-sm ${u.is_blocked?'':'btn-danger'}" type="button" data-cloud-customer-action="${u.is_blocked?'unblock':'block'}" data-user-id="${esc(u.user_id)}">${u.is_blocked?'Unblock account':'Block account'}</button>
                <select class="input" id="taj-cloud-transfer-target"><option value="">Transfer orders to customer…</option>${(host._tajCloudRows||[]).filter(x=>x.user_id!==u.user_id&&!x.is_blocked).map(x=>`<option value="${esc(x.user_id)}">${esc(x.display_name||x.email||x.user_id)}</option>`).join("")}</select>
                <button class="btn btn-sm" type="button" data-cloud-customer-action="transfer" data-user-id="${esc(u.user_id)}" ${list.length?'':'disabled'}>Transfer orders</button>
                <button class="btn btn-sm btn-danger" type="button" data-cloud-customer-action="delete" data-user-id="${esc(u.user_id)}">Delete account</button></div>
                <p class="small mt-12">Device and city/state details are collected only from future registrations. Older accounts may show “Not recorded”. Orders created outside the shared cloud order system will not appear here.</p></div>`;
            } catch(error) { detail.innerHTML=`<p class="small" role="alert">Could not load customer details: ${esc(error.message||"Unknown error")}</p>`; }
            return;
          }
          if (!actionBtn) return;
          const userId=actionBtn.dataset.userId,action=actionBtn.dataset.cloudCustomerAction;
          try {
            if(action==="block"||action==="unblock"){
              const reason=action==="block"?(prompt("Reason for blocking this account (optional):")||""):"";
              if(action==="block"&&!confirm("Block this customer from using their account?"))return;
              if(action==="unblock"&&!confirm("Unblock this customer account?"))return;
              const r=await window.TAJ_DB.rpc("taj_admin_set_customer_blocked",{p_user_id:userId,p_blocked:action==="block",p_reason:reason});if(r.error)throw r.error;
              toast(action==="block"?"Customer account blocked.":"Customer account unblocked.");
            } else if(action==="transfer"){
              const target=host.querySelector("#taj-cloud-transfer-target")?.value||"";if(!target){toast("Choose a destination customer first.","err");return;}
              if(!confirm("Transfer all cloud orders from this customer to the selected customer? This cannot be automatically undone."))return;
              const r=await window.TAJ_DB.rpc("taj_admin_transfer_customer_orders",{p_from_user_id:userId,p_to_user_id:target});if(r.error)throw r.error;
              toast(`${Number(r.data)||0} cloud order(s) transferred.`);
            } else if(action==="delete"){
              if(!confirm("Permanently delete this customer login? Their cloud orders will be retained as unassigned archived records. This cannot be undone."))return;
              const r=await window.TAJ_DB.rpc("taj_admin_delete_customer",{p_user_id:userId});if(r.error)throw r.error;
              toast("Customer account deleted. Orders retained in the archive.");
            }
            await load();
          } catch(error) { toast(error.message||"Customer action failed.","err"); }
        });
      }
    } catch (error) {
      console.error("TAJ admin cloud customer list failed:", error);
      host.innerHTML = `<p class="small" role="alert">Could not load cloud customer accounts: ${esc(error && error.message || "Unknown error")}. Check admin role and V21 migration.</p>`;
    }
  };
  if (refresh && !refresh.dataset.bound) { refresh.dataset.bound = "1"; refresh.addEventListener("click", load); }
  await load();
};

/* ---------------------------- local customer accounts ---------------------------- */
Admin.accountsTab=function(){
  const rows=window.TajAccounts?TajAccounts.all():[],orders=Store.all();let archived=[];try{archived=JSON.parse(localStorage.getItem('taj.deleted.accounts.v1')||'[]')}catch(e){}
  const orphaned=orders.filter(o=>!o.accountId&&o.previousAccountId);
  return `<div class="card"><div class="row-between"><div><h3 class="h3">Supabase registered customers</h3><p class="small mt-8">Live customer accounts from the shared Supabase database. Passwords and authentication tokens are never displayed.</p></div><button class="btn btn-sm" id="taj-cloud-accounts-refresh" type="button">Refresh cloud accounts</button></div><div id="taj-cloud-accounts" class="mt-16" aria-live="polite"><p class="small">Loading registered customer accounts…</p></div></div>
  <div class="card mt-16"><div class="row-between"><div><h3 class="h3">This-device legacy accounts (${rows.length})</h3><p class="small mt-8">These are browser-local legacy records only. They are separate from Supabase customer registrations.</p></div><button class="btn btn-sm" id="accounts-export-selected">Export selected PDF</button></div>
  <div class="banner mt-12"><strong>TAJ Account Transfer Archive</strong><br>This is an admin-only holding area, not a customer login. It has no login ID, phone number, email address or password. Deleted account details and unassigned orders are held here until the admin selects a destination account.</div>
  <div class="tbl-wrap mt-16"><div class="tbl-scroll"><table><thead><tr><th><input type="checkbox" id="accounts-select-all" aria-label="Select all accounts"></th><th>Name / login ID</th><th>Phone</th><th>Email</th><th>Created</th><th>Orders</th><th>Actions</th></tr></thead><tbody>${rows.map(u=>{const linked=orders.filter(o=>o.accountId===u.id);return `<tr><td><input type="checkbox" class="account-pdf-select" value="${esc(u.id)}"></td><td><strong>${esc(u.name)}</strong><div class="small">${esc(u.id)}</div></td><td>+91 ${esc(u.phone)}</td><td>${esc(u.email||'—')}</td><td>${fmtDate(u.createdAt)}</td><td>${linked.length}</td><td><div class="row-actions"><button class="btn btn-sm" data-account-toggle="${esc(u.id)}">${u.active===false?'Unblock':'Block'}</button><select class="input" aria-label="Choose deleted account to transfer in" data-account-transfer-source="${esc(u.id)}"><option value="">Transfer in…</option>${archived.map(a=>{const n=orders.filter(o=>!o.accountId&&o.previousAccountId===a.id).length;return n?`<option value="${esc(a.id)}">${esc(a.name)} (${n} orders)</option>`:''}).join('')}</select><button class="btn btn-sm" data-account-transfer-in="${esc(u.id)}" ${archived.length?'':'disabled'}>Transfer in</button><button class="btn btn-sm btn-ghost" data-account-delete="${esc(u.id)}">Delete account</button></div></td></tr>`}).join('')||'<tr><td colspan="7">No legacy accounts stored on this browser.</td></tr>'}</tbody></table></div></div>
  <p class="small mt-12">Transfer in assigns retained orders to exactly the account selected by admin. The destination customer does not need to log in for the admin operation. The destination account must already exist. Orders are never copied to all accounts.</p></div>
  <div class="card mt-16"><div class="row-between"><div><h3 class="h3">Deleted account archive (${archived.length})</h3><p class="small mt-8">Deleted account identities remain here so the customer can register again. Re-registration is allowed because uniqueness is checked against active accounts only.</p></div><button class="btn btn-sm btn-danger" id="taj-clear-account-archive" ${archived.length?'':'disabled'}>Clear deleted archive</button></div>${archived.length?archived.map(a=>{const pending=orders.filter(o=>!o.accountId&&o.previousAccountId===a.id);return `<div class="taj-archive-row"><div><strong>${esc(a.name)}</strong><div class="small">+91 ${esc(a.phone)} · ${esc(a.email||'No email')} · ${pending.length} retained order(s)</div><div class="small">Deleted: ${fmtDate(a.deletedAt)}</div></div><div class="taj-archive-actions"><select class="input" data-archive-target="${esc(a.id)}"><option value="">Select destination account</option>${rows.map(t=>`<option value="${esc(t.id)}">${esc(t.name)} · +91 ${esc(t.phone)}</option>`).join('')}</select><button class="btn btn-sm" data-archive-transfer="${esc(a.id)}" ${pending.length?'':'disabled'}>Transfer retained orders</button></div></div>`}).join(''):'<p class="small mt-12">No deleted accounts awaiting order reassignment.</p>'}<div class="small mt-12">Clear deleted archive permanently removes the archive identities and any still-unassigned orders only after a PDF backup and a second confirmation. It does not delete orders already transferred to an active account.</div></div>
  <div class="card mt-16"><h3 class="h3">Unassigned retained orders (${orphaned.length})</h3><p class="small mt-8">These orders remain held in the admin-only transfer archive until an admin chooses a destination account.</p></div>`;
};
Admin.audit=function(action,details){try{const key='taj.admin.audit.v1',items=JSON.parse(localStorage.getItem(key)||'[]');items.unshift({action:String(action||'admin_action'),details:details||{},at:Date.now()});localStorage.setItem(key,JSON.stringify(items.slice(0,500)));}catch(e){}};
Admin.dataExportTab=function(){return `<div class=\"card\"><h3 class=\"h3\">Select data for a branded PDF</h3><p class=\"small mt-8\">Choose the categories you need. The report includes totals and generated date. Passwords, password hashes and session tokens are excluded.</p><form id=\"taj-data-pdf-form\" class=\"stack mt-16\"><div class=\"grid-2\"><label class=\"row\"><input type=\"checkbox\" name=\"orders\" checked> All orders</label><label class=\"row\"><input type=\"checkbox\" name=\"accounts\"> Registered accounts</label><label class=\"row\"><input type=\"checkbox\" name=\"customers\"> Customer summary</label><label class=\"row\"><input type=\"checkbox\" name=\"products\"> Product catalogue</label><label class=\"row\"><input type=\"checkbox\" name=\"visitors\"> Visitor summary</label><label class=\"row\"><input type=\"checkbox\" name=\"activity\"> Admin activity log</label></div><label class=\"field\"><span>PDF report heading</span><input class=\"input\" name=\"heading\" maxlength=\"80\" value=\"TAJ COMMUNICATION — Selected Data Report\"></label><button class=\"btn\" type=\"submit\">Generate selected PDF</button></form><p class=\"small mt-12\">This version can export only records stored in this browser. It is not a shared database export until a secure backend is connected.</p></div>`;};
Admin.broadcastTab=function(){let b={};try{b=JSON.parse(localStorage.getItem('taj.broadcast.v1')||'{}')}catch(e){}return `<div class="card"><h3 class="h3">Website live announcement</h3><p class="small mt-8">Publish a moving announcement strip at the top of the website. It appears on this browser until connected to a shared backend.</p><form id="taj-broadcast-form" class="stack mt-16"><label>Message<input class="input" name="message" maxlength="180" required value="${esc(b.message||'')}" placeholder="New offers and shop updates"></label><label class="row" style="align-items:center;gap:8px"><input type="checkbox" name="enabled" ${b.enabled?'checked':''}> Show announcement on website</label><label>Icon / prefix<select class="input" name="icon"><option value="📢" ${b.icon==='📢'?'selected':''}>📢 Announcement</option><option value="🎉" ${b.icon==='🎉'?'selected':''}>🎉 Offer</option><option value="🔔" ${b.icon==='🔔'?'selected':''}>🔔 Notice</option></select></label><div class="row"><button class="btn" type="submit">Publish broadcast</button><button class="btn btn-ghost" type="button" id="taj-broadcast-delete">Remove broadcast</button></div></form></div>`;};
/* ---------------------------- binding ---------------------------- */
Admin.notificationsTab = function () {
  const rows = window.TajNotifications ? TajNotifications.all() : [];
  const accounts = window.TajAccounts ? TajAccounts.all() : [];
  return `<div class="card"><div class="row-between"><div><h3 class="h3">Customer updates inbox</h3><p class="small mt-8">Publish an in-app notice for all registered accounts on this browser. Customers see it in My Account → Shop updates. This is not an SMS text message and does not send carrier SMS.</p></div><span class="badge approved">${accounts.length} local account(s)</span></div>
  <form id="taj-customer-notice-form" class="stack mt-16"><label class="field"><span>Update title</span><input class="input" name="title" maxlength="90" required placeholder="Order desk update"></label><label class="field"><span>Message for customers</span><textarea class="input" name="message" rows="4" maxlength="1200" required placeholder="Write the update clearly..."></textarea></label><button class="btn" type="submit">Publish to registered accounts</button></form>
  <h4 class="h3 mt-24">Published updates (${rows.length})</h4><div class="taj-notice-list mt-12">${rows.map(n=>`<article class="taj-notice-card"><strong>${esc(n.title)}</strong><p class="mt-8">${esc(n.message)}</p><div class="small mt-8">${fmtDate(n.createdAt)} · ${esc(n.audience||'all accounts')}</div></article>`).join('')||'<p class="small">No customer updates have been published.</p>'}</div>
  <p class="trust-box mt-16"><strong>Delivery note:</strong> This local build stores notices in this browser only. For real delivery to every customer's phone and across devices, connect the production database and notification service. This is not SMS. Use consent for promotional messages.</p></div>`;
};

Admin.bind = function (panel, renderTab) {
  const noticeForm = $('#taj-customer-notice-form', panel);
  if (noticeForm) noticeForm.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(noticeForm); const ok = window.TajNotifications?.publish(String(f.get('title')||''), String(f.get('message')||'')); if (!ok) { toast('Enter a title and message.', 'err'); return; } toast('Customer update saved in this browser.'); renderTab('notifications'); });
  const inboxSearch=$('#taj-inbox-search',panel),inboxSearchForm=$('#taj-inbox-search-form',panel),inboxClear=$('#taj-inbox-clear',panel);
  if(inboxSearchForm)inboxSearchForm.addEventListener('submit',e=>{e.preventDefault();Admin.inboxQuery=inboxSearch?.value.trim()||'';Admin.inboxPage=0;renderTab('inbox');});
  if(inboxClear)inboxClear.addEventListener('click',()=>{Admin.inboxQuery='';Admin.inboxPage=0;renderTab('inbox');});
  $$('[data-inbox-page]',panel).forEach(btn=>btn.addEventListener('click',()=>{Admin.inboxPage=Math.max(0,Admin.inboxPage+(btn.dataset.inboxPage==='next'?1:-1));renderTab('inbox');}));
  $$('[data-admin-order]',panel).forEach(form=>form.addEventListener('submit',e=>{e.preventDefault();const id=form.dataset.adminOrder,fd=new FormData(form),tracking=String(fd.get('tracking')||'').trim(),reply=String(fd.get('reply')||'').trim();const order=Store.get(id);if(!order)return;if(!tracking&&!reply){toast('Enter a tracking number or reply.','err');return;}if(tracking){if(!Store.setTrackingNumber(id,tracking)){toast('Invalid tracking number.','err');return;}}if(reply)Store.addMessage(id,'admin',reply);Admin.audit?.('customer_order_reply',{orderId:id,trackingUpdated:!!tracking,replySent:!!reply});toast(reply?'Reply saved to customer account.':'Tracking number updated.');renderTab('inbox');}));
  const broadcastForm=$('#taj-broadcast-form',panel);if(broadcastForm)broadcastForm.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(broadcastForm);localStorage.setItem('taj.broadcast.v1',JSON.stringify({message:String(f.get('message')||''),enabled:f.get('enabled')==='on',icon:String(f.get('icon')||'📢'),updatedAt:Date.now()}));toast('Announcement published on this browser');App.render();renderTab('broadcast');});
  const broadcastDelete=$('#taj-broadcast-delete',panel);if(broadcastDelete)broadcastDelete.addEventListener('click',()=>{localStorage.removeItem('taj.broadcast.v1');toast('Announcement removed');App.render();renderTab('broadcast');});
  const dataPdfForm=$('#taj-data-pdf-form',panel);if(dataPdfForm)dataPdfForm.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(dataPdfForm),orders=Store.all(),accounts=TajAccounts.all(),rows=[];let totalAmount=0;
    if(f.get('orders'))orders.forEach(o=>{totalAmount+=Number(o.amount||0);rows.push(['ORDER',o.id,o.type||'',o.customer?.name||'',o.customer?.phone||'',new Date(o.createdAt||0).toLocaleString('en-IN'),o.status||'','INR '+Number(o.amount||0).toLocaleString('en-IN')]);});
    if(f.get('accounts'))accounts.forEach(u=>rows.push(['ACCOUNT',u.id,u.name,'+91 '+u.phone,u.email||'',new Date(u.createdAt||0).toLocaleString('en-IN'),u.active===false?'Blocked':'Active','']));
    if(f.get('customers')){const map=new Map();orders.forEach(o=>{const c=o.customer||{},k=c.phone||c.email||c.name||o.id,x=map.get(k)||{name:c.name||'',phone:c.phone||'',email:c.email||'',count:0,amount:0};x.count++;x.amount+=Number(o.amount||0);map.set(k,x);});[...map.values()].forEach(x=>rows.push(['CUSTOMER',x.name,x.phone,x.email,x.count+' orders','', '', 'INR '+x.amount.toLocaleString('en-IN')]));}
    if(f.get('products'))Catalogue.all().forEach(p=>rows.push(['PRODUCT',p.id,(p.brand||'')+' '+(p.model||''),p.availability||'','', '', '', '']));
    if(f.get('visitors')){const v=window.TajAnalytics?.summary()||{};rows.push(['VISITORS','Total visits',v.totalVisits||0,'Today',v.todayVisits||0,'Page views',v.totalPageViews||0,'']);}
    if(f.get('activity')){let logs=[];try{logs=JSON.parse(localStorage.getItem('taj.admin.audit.v1')||'[]')}catch(e){}logs.forEach(x=>rows.push(['ADMIN ACTIVITY',x.action||'',JSON.stringify(x.details||{}),'', '',new Date(x.at||Date.now()).toLocaleString('en-IN'),'Recorded','']));}
    if(f.get('messages'))orders.forEach(o=>(o.messages||[]).forEach(m=>rows.push(['MESSAGE',o.id,o.trackingNumber||'',o.customer?.name||'',(m.sender==='admin'?'ADMIN: ':'CUSTOMER: ')+m.body,new Date(m.createdAt||0).toLocaleString('en-IN'),m.sender||'', ''])));
    if(!rows.length){toast('Select at least one data category.','err');return;}const ok=await Admin.downloadDataPDF(String(f.get('heading')||'TAJ COMMUNICATION Report'),['Record type','ID / Name','Type / Phone','Customer / Email','Contact / Details','Date / Metric','Status / Value','Amount / Total'],rows,'taj-selected-data');if(ok)toast('Selected data PDF downloaded.');
  });
  $$('[data-account-toggle]',panel).forEach(btn=>btn.addEventListener('click',()=>{const rows=TajAccounts.all(),u=rows.find(x=>x.id===btn.dataset.accountToggle);if(!u)return;u.active=u.active===false;localStorage.setItem(TajAccounts.KEY,JSON.stringify(rows));Admin.audit?.('account_access_changed',{accountId:u.id,active:u.active});toast(u.active?'Account unblocked':'Account blocked');renderTab('accounts');}));
  $$('[data-account-transfer-in]',panel).forEach(btn=>btn.addEventListener('click',()=>{
    const targetId=btn.dataset.accountTransferIn,sel=panel.querySelector(`[data-account-transfer-source="${CSS.escape(targetId)}"]`),sourceId=sel?.value||'',target=TajAccounts.all().find(x=>x.id===targetId),source=JSON.parse(localStorage.getItem('taj.deleted.accounts.v1')||'[]').find(x=>x.id===sourceId);
    if(!target||!source){toast('Choose a deleted account archive first.','err');return;}
    const list=Store.read(),now=Date.now();let count=0;list.forEach(o=>{if(!o.accountId&&o.previousAccountId===sourceId){o.accountId=target.id;o.accountName=target.name;o.accountTransferHistory=Array.isArray(o.accountTransferHistory)?o.accountTransferHistory:[];o.accountTransferHistory.push({fromAccountId:sourceId,toAccountId:target.id,transferredAt:now,action:'admin-account-row-transfer-in'});delete o.previousAccountId;if(o.customer)o.customer.accountId=target.id;count++;}});
    Store.mem=list;Store.write();Admin.audit?.('account_row_transfer_in',{fromAccountId:sourceId,toAccountId:target.id,orderCount:count,at:now});toast(`${count} retained order(s) transferred to ${target.name}.`);renderTab('accounts');
  }));
  const clearArchive=$('#taj-clear-account-archive',panel);if(clearArchive)clearArchive.addEventListener('click',async()=>{
    const archived=JSON.parse(localStorage.getItem('taj.deleted.accounts.v1')||'[]'),list=Store.all(),held=list.filter(o=>!o.accountId&&o.previousAccountId);if(!archived.length){toast('Archive is already empty.');return;}
    if(!confirm('Download a PDF backup of all deleted account archive entries and their still-unassigned orders before permanently clearing them?'))return;
    const backup=archived.map(a=>['DELETED ACCOUNT',a.name,'+91 '+a.phone,a.email||'',new Date(a.deletedAt||0).toLocaleString('en-IN'),'']);held.forEach(o=>backup.push(['UNASSIGNED ORDER',o.id,o.type||'',o.customer?.name||'',o.customer?.phone||'',new Date(o.createdAt||0).toLocaleString('en-IN'),o.status||'',`INR ${Number(o.amount||0).toLocaleString('en-IN')}`]));
    const ok=await Admin.downloadDataPDF('Deleted account archive backup',['Record','Name / Order ID','Phone / Type','Email / Customer','Details','Date','Status','Amount'],backup,'taj-deleted-account-archive-backup');if(!ok){toast('Backup failed. Archive was not cleared.','err');return;}
    if(!confirm('Verify that the PDF downloaded. Permanently remove all deleted account archive entries and their still-unassigned orders? Transferred orders will remain with their destination accounts.'))return;
    const keep=list.filter(o=>o.accountId||!o.previousAccountId);Store.mem=keep;Store.write();localStorage.removeItem('taj.deleted.accounts.v1');Admin.audit?.('deleted_account_archive_cleared',{archiveCount:archived.length,unassignedOrderCount:held.length,at:Date.now()});toast('Deleted account archive cleared.');renderTab('accounts');
  });
  const selectAllAccounts=$('#accounts-select-all',panel);if(selectAllAccounts)selectAllAccounts.addEventListener('change',()=>{$$('.account-pdf-select',panel).forEach(x=>x.checked=selectAllAccounts.checked);});
  const selectedExport=$('#accounts-export-selected',panel);if(selectedExport)selectedExport.addEventListener('click',async()=>{const ids=$$('.account-pdf-select:checked',panel).map(x=>x.value);if(!ids.length){toast('Select at least one account first','err');return;}const chosen=TajAccounts.all().filter(u=>ids.includes(u.id));const reportRows=[];chosen.forEach(u=>{reportRows.push(['ACCOUNT',u.name,'+91 '+u.phone,u.email||'',new Date(u.createdAt).toLocaleString('en-IN'),'']);Store.all().filter(o=>o.accountId===u.id).forEach(o=>reportRows.push(['ORDER',o.id,o.type||'',o.status||'',new Date(o.createdAt||0).toLocaleString('en-IN'),'INR '+Number(o.amount||0).toLocaleString('en-IN')]));});await Admin.downloadDataPDF('Selected customer accounts', ['Record','Name / Order ID','Phone / Type','Email / Status','Created','Amount'], reportRows,'taj-selected-accounts');});
  $$('[data-account-delete]',panel).forEach(btn=>btn.addEventListener('click',async()=>{
    const id=btn.dataset.accountDelete,rows=TajAccounts.all(),u=rows.find(x=>x.id===id);if(!u)return;
    const linked=Store.all().filter(o=>o.accountId===id);
    if(!confirm(`Before deleting ${u.name}, download a PDF backup containing this account and its ${linked.length} order(s)?`))return;
    const backupRows=[['ACCOUNT',u.name,'+91 '+u.phone,u.email||'',new Date(u.createdAt||Date.now()).toLocaleString('en-IN'),''],...linked.map(o=>['ORDER',o.id,o.type||'',o.customer?.name||'',o.customer?.phone||'',new Date(o.createdAt||0).toLocaleString('en-IN'),o.status||'','INR '+Number(o.amount||0).toLocaleString('en-IN')])];
    const ok=await Admin.downloadDataPDF('Account deletion backup — '+u.name,['Record','Name / Order ID','Type','Customer','Mobile','Created','Status','Amount'],backupRows,'taj-account-deletion-backup');if(!ok){toast('Backup PDF failed. Account was not deleted.','err');return;}
    if(!confirm(`Check that the PDF is downloaded. Delete ${u.name}? ${linked.length} order(s) will remain in the deleted-account archive for a later admin-selected transfer.`))return;
    const now=Date.now(),archive=JSON.parse(localStorage.getItem('taj.deleted.accounts.v1')||'[]');archive.unshift({id:u.id,name:u.name,phone:u.phone,email:u.email||'',createdAt:u.createdAt,deletedAt:now,orderCount:linked.length});localStorage.setItem('taj.deleted.accounts.v1',JSON.stringify(archive.slice(0,1000)));
    const list=Store.read();list.forEach(o=>{if(o.accountId===id){o.accountTransferHistory=Array.isArray(o.accountTransferHistory)?o.accountTransferHistory:[];o.accountTransferHistory.push({fromAccountId:id,toAccountId:null,transferredAt:now,action:'account-deleted-archived'});delete o.accountId;delete o.accountName;o.previousAccountId=id;}});Store.mem=list;Store.write();localStorage.setItem(TajAccounts.KEY,JSON.stringify(rows.filter(x=>x.id!==id)));Admin.audit?.('account_deleted_archived',{accountId:id,orders:linked.length,at:now});if(sessionStorage.getItem(TajAccounts.SESSION)===id)TajAccounts.logout();toast('Account deleted. Orders retained in archive.');renderTab('accounts');
  }));
  $$('[data-archive-transfer]',panel).forEach(btn=>btn.addEventListener('click',()=>{
    const archiveId=btn.dataset.archiveTransfer,sel=panel.querySelector(`[data-archive-target="${CSS.escape(archiveId)}"]`),targetId=sel?.value||'',target=TajAccounts.all().find(x=>x.id===targetId);if(!target){toast('Select one destination account first.','err');return;}
    const archived=JSON.parse(localStorage.getItem('taj.deleted.accounts.v1')||'[]').find(x=>x.id===archiveId);if(!archived)return;
    const list=Store.read(),now=Date.now();let count=0;list.forEach(o=>{if(!o.accountId&&o.previousAccountId===archiveId){o.accountId=target.id;o.accountName=target.name;o.accountTransferHistory=Array.isArray(o.accountTransferHistory)?o.accountTransferHistory:[];o.accountTransferHistory.push({fromAccountId:archiveId,toAccountId:target.id,transferredAt:now,action:'admin-archive-transfer'});delete o.previousAccountId;if(o.customer)o.customer.accountId=target.id;count++;}});Store.mem=list;Store.write();Admin.audit?.('archived_orders_transferred',{fromAccountId:archiveId,toAccountId:target.id,orderCount:count,at:now});toast(`${count} retained order(s) transferred to ${target.name}. They are visible only in that account.`);renderTab('accounts');
  }));
  const customerQ=$("#customer-q",panel);
  if(customerQ)customerQ.addEventListener("input",()=>{$$("#customer-rows tr",panel).forEach(tr=>tr.style.display=tr.dataset.search?.includes(customerQ.value.trim().toLowerCase())?"":"none");});
  const customerExport=$("#customer-export",panel);
  if(customerExport)customerExport.addEventListener("click",()=>{const lines=[["Name","Phone","Email","Orders","Last order"],...(()=>{const map=new Map();Store.all().forEach(o=>{const c=o.customer||{},k=c.phone||c.email||c.name||o.id;const x=map.get(k)||{name:c.name||"",phone:c.phone||"",email:c.email||"",orders:0,last:o.createdAt||""};x.orders++;if(new Date(o.createdAt||0)>new Date(x.last||0))x.last=o.createdAt;map.set(k,x);});return [...map.values()].map(x=>[x.name,x.phone,x.email,x.orders,x.last]);})()];const csv=lines.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n");const blob=new Blob(["\\ufeff"+csv],{type:"text/csv;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="taj-customers.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);});
  const designForm=$("#design-form",panel);
  if(designForm)designForm.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(designForm);const save=logo=>{const d={primary:String(f.get("primary")),dark:String(f.get("dark")),border:String(f.get("border")),surface:String(f.get("surface")),radius:String(f.get("radius")),logoUrl:logo||String(f.get("logoUrl")||"")};localStorage.setItem("taj.design.v1",JSON.stringify(d));window.TajDesign?.apply();toast("Design saved on this browser");App.render();};const file=$("#design-logo-file",panel)?.files?.[0];if(file){if(!file.type.startsWith("image/")){toast("Choose a valid image file","err");return;}if(file.size>500000){toast("Please use a logo smaller than 500 KB","err");return;}const reader=new FileReader();reader.onload=()=>save(String(reader.result));reader.readAsDataURL(file);}else save("");});
  const designReset=$("#design-reset",panel);if(designReset)designReset.addEventListener("click",()=>{if(!confirm("Reset the website to the standard red and white design?"))return;localStorage.removeItem("taj.design.v1");window.TajDesign?.apply();toast("Red and white design restored");renderTab("design");});
  const promoForm=$("#promo-form",panel); if(promoForm){promoForm.addEventListener("submit",e=>{e.preventDefault();const f=new FormData(promoForm);const cfg={enabled:f.get("enabled")==="true",title:String(f.get("title")||""),body:String(f.get("body")||""),buttonText:String(f.get("buttonText")||"Contact us"),buttonUrl:String(f.get("buttonUrl")||""),titleColor:"#8f0d24",bodyColor:"#4b3035",accentColor:"#c8102e",backgroundColor:"#ffffff",design:String(f.get("design")||"classic")};localStorage.setItem("taj.promo.popup",JSON.stringify(cfg));toast("Website popup settings saved on this browser");renderTab("promotion");if(cfg.enabled){setTimeout(()=>window.TajPopup?.show(true),80);}});const preview=$("#promo-preview",panel);if(preview)preview.addEventListener("click",()=>window.TajPopup?.show(true));}
  const orderSelectAll=$('#orders-select-all',panel);if(orderSelectAll)orderSelectAll.addEventListener('change',()=>{$$('.order-pdf-select',panel).forEach(x=>x.checked=orderSelectAll.checked);});
  const orderExport=$('#orders-export-selected',panel);if(orderExport)orderExport.addEventListener('click',async()=>{const ids=$$('.order-pdf-select:checked',panel).map(x=>x.value);if(!ids.length){toast('Select at least one order first','err');return;}const selected=Store.all().filter(o=>ids.includes(o.id));const rows=selected.map(o=>['ORDER',o.id,o.type||'',o.customer?.name||'',o.customer?.phone||'',new Date(o.createdAt||0).toLocaleString('en-IN'),o.status||'', 'INR '+Number(o.amount||0).toLocaleString('en-IN')]);await Admin.downloadDataPDF('Selected orders',['Record','Order ID','Type','Customer','Mobile','Created','Status','Amount'],rows,'taj-selected-orders');});
  // ---- orders tab
  const q = $("#ad-q", panel);
  const typeSel = $("#ad-type", panel);
  const statusSel = $("#ad-status", panel);
  const applyFilter = () => {
    const term = (q ? q.value : "").trim().toLowerCase();
    const t = typeSel ? typeSel.value : "";
    const st = statusSel ? statusSel.value : "";
    $$("#ad-rows tr", panel).forEach((tr) => {
      const d = JSON.parse(tr.dataset.row);
      const match =
        (!term || (d.id + " " + d.name + " " + d.phone + " " + d.label).toLowerCase().includes(term)) &&
        (!t || d.type === t) &&
        (!st || (tr.querySelector("[data-status-for]") || {}).value === st);
      tr.style.display = match ? "" : "none";
    });
  };
  if (q) { q.addEventListener("input", applyFilter); typeSel.addEventListener("change", applyFilter); statusSel.addEventListener("change", applyFilter); }

  $$("[data-status-for]", panel).forEach((sel) => {
    sel.addEventListener("change", () => {
      Store.setStatus(sel.dataset.statusFor, sel.value);
      Admin.audit?.("order_status_changed",{orderId:sel.dataset.statusFor,status:sel.value});
      const currentOrder = Store.get(sel.dataset.statusFor);
      sel.className = "input select status-select status-" + (currentOrder && currentOrder.type === "sim" && sel.value === "processing" ? "ekyc" : sel.value);
      toast("Order " + sel.dataset.statusFor + " → " + sel.value);
      renderTab("orders");
    });
  });
  $$("[data-del]", panel).forEach((b) => {
    b.addEventListener("click", async () => {
      const order=Store.get(b.dataset.del);if(!order)return;
      if(!confirm("Before deleting this order, download a PDF copy for your records?"))return;
      const rows=[[order.id,order.type||"",order.customer?.name||"",order.customer?.phone||"",new Date(order.createdAt||0).toLocaleString("en-IN"),order.status||"","₹"+Number(order.amount||0).toLocaleString("en-IN")]];
      const ok=await Admin.downloadDataPDF("Order deletion backup",["Order ID","Type","Customer","Mobile","Created","Status","Amount"],rows,"taj-order-deletion-backup");if(!ok)return;
      if(!confirm("Please verify the PDF is in your Downloads. Move this order to the Recycle Bin?"))return;
      Store.remove(b.dataset.del);Admin.audit?.("order_deleted_to_recycle_bin",{orderId:b.dataset.del});toast("Order moved to Recycle Bin");renderTab("orders");
    });
  });
  $$("[data-print]", panel).forEach((b) => {
    b.addEventListener("click", () => {
      location.hash = "#/order/" + b.dataset.print;
    });
  });
  $$("[data-wa]", panel).forEach((b) => {
    b.addEventListener("click", () => {
      const o = Store.get(b.dataset.wa);
      if (!o) return;
      const rawPhone = String(o.customer?.phone || "").replace(/\D/g, "");
      const customerPhone = rawPhone.length === 10 ? "91" + rawPhone : (rawPhone.length === 12 && rawPhone.startsWith("91") ? rawPhone : "");
      if (!customerPhone) { toast("This order has no valid customer mobile number.", "err"); return; }
      const s = Shop.info();
      const item = (o.items || []).map(x => x.label || x.name || "").filter(Boolean).join(", ") || o.type || "Request";
      const text = `Hello ${o.customer?.name || "Customer"}, this is ${s.name}.\n\nRegarding your request:\nOrder ID: ${o.id}\nRequest: ${item}\nAmount: ${window.money(o.amount || 0)}\nCurrent status: ${o.status || "Received"}\nTracking number: ${o.trackingNumber || "Not assigned yet"}\n\nPlease reply here if you need assistance.`;
      window.open("https://wa.me/" + customerPhone + "?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
    });
  });

  // ---- simple phone model catalogue management
  const productForm = $("#product-form", panel);
  if (productForm) {
    const brandSelect = $("#product-brand", productForm);
    const modelSelect = $("#product-model", productForm);
    const customWrap = $("#custom-model-wrap", productForm);
    const customInput = $("#custom-model", productForm);
    const directory = window.PHONE_MODEL_DIRECTORY || {};
    const refreshModels = () => {
      const brand = brandSelect.value;
      const names = directory[brand] || [];
      const groups = {};
      names.forEach(name=>{
        let series = "Other";
        if(brand==="Samsung") series=(name.match(/Galaxy ([A-Z])/i)||[])[1] ? "Galaxy "+(name.match(/Galaxy ([A-Z])/i)||[])[1]+" Series" : "Galaxy Series";
        else if(brand==="Redmi") series=(name.match(/Redmi (Note|K|A|数字)/i)||[])[1] ? (name.match(/Redmi (Note|K|A)/i)||[])[1]+" Series" : "Redmi Number Series";
        else if(brand==="OPPO") series=(name.match(/^(Reno|Find|A|F|K)/i)||[])[1] || "Other";
        else if(brand==="vivo") series=(name.match(/^(V|X|T|Y)/i)||[])[1] || "Other";
        else if(brand==="Infinix") series=(name.match(/^(Smart|Hot|Note|Zero|GT)/i)||[])[1] || "Other";
        else series="iPhone Series";
        (groups[series]=groups[series]||[]).push(name);
      });
      modelSelect.innerHTML = '<option value="">Choose a model</option>' + Object.keys(groups).sort().map(series=>`<optgroup label="${esc(series)}">${groups[series].map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join("")}</optgroup>`).join("") + '<option value="__upcoming__">New / upcoming model (enter name)</option>';
      modelSelect.disabled = !brand;
      customWrap.style.display = "none"; customInput.value = "";
    };
    brandSelect.addEventListener("change", refreshModels);
    modelSelect.addEventListener("change",()=>{customWrap.style.display=modelSelect.value==="__upcoming__"?"block":"none";});
    $("#product-clear",productForm)?.addEventListener("click",()=>{productForm.reset();modelSelect.innerHTML='<option value="">Select manufacturer first</option>';modelSelect.disabled=true;customWrap.style.display="none";});
    productForm.addEventListener("submit", e=>{
      e.preventDefault();
      const brand=brandSelect.value;
      const model=modelSelect.value==="__upcoming__"?customInput.value.trim():modelSelect.value;
      const availability=productForm.querySelector('[data-p="availability"]').value;
      if(!brand||!model){toast("Choose a manufacturer and phone model.","err");return;}
      const id=productForm.querySelector('[data-p="id"]').value || (brand+"-"+model).toLowerCase().replace(/[^a-z0-9]+/g,"-");
      const existing=Catalogue.all().find(x=>x.id===id)||{};
      const imageInput=$("#product-image-file",productForm);
      const save=(uploaded)=>{
        const imageUrl=productForm.querySelector('[data-p="imageUrl"]').value.trim()||uploaded||existing.imageUrl||"";
        try { Catalogue.save(Object.assign({},existing,{id,brand,model,availability,price:0,mrp:0,stock:availability==="available"?1:0,imageUrl,variant:"",color:"",screen:"",camera:"",battery:"",processor:"",ram:"",storage:"",frontCamera:"",rearCamera:"",charging:"",network:"",os:"",highlights:[]})); }
        catch(err){toast("Could not save. Try a smaller image or remove the image and save again.","err");return;}
        toast("Phone saved to the local catalogue");renderTab("catalogue");
      };
      const file=imageInput.files?.[0];
      if(file){if(!file.type.startsWith("image/")){toast("Choose an image file","err");return;}const reader=new FileReader();reader.onload=()=>{const im=new Image();im.onload=()=>{const scale=Math.min(1,720/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*scale);c.height=Math.round(im.height*scale);c.getContext("2d").drawImage(im,0,0,c.width,c.height);const img=c.toDataURL("image/jpeg",.62);if(img.length>420000){toast("Image too large; use a smaller image or hosted URL.","err");return;}save(img);};im.src=reader.result;};reader.readAsDataURL(file);}else save("");
    });
    $$('[data-product-edit]',panel).forEach(btn=>btn.addEventListener("click",()=>{
      const p=Catalogue.all().find(x=>x.id===btn.dataset.productEdit);if(!p)return;
      brandSelect.value=p.brand;refreshModels();
      if(Array.from(modelSelect.options).some(o=>o.value===p.model))modelSelect.value=p.model;else{modelSelect.value="__upcoming__";customWrap.style.display="block";customInput.value=p.model;}
      productForm.querySelector('[data-p="id"]').value=p.id;
      productForm.querySelector('[data-p="availability"]').value=p.availability||"available";
      productForm.querySelector('[data-p="imageUrl"]').value=p.imageUrl||"";
      productForm.scrollIntoView({behavior:"smooth",block:"center"});
    }));
    $$('[data-product-delete]',panel).forEach(btn=>btn.addEventListener("click",async()=>{const product=Catalogue.all().find(x=>x.id===btn.dataset.productDelete);if(!product)return;if(!confirm("Download a PDF backup of this product before removing it?"))return;const ok=await Admin.downloadDataPDF("Product deletion backup",["Product ID","Brand","Model","Availability"],[[product.id,product.brand,product.model,product.availability||"Available"]],"taj-product-deletion-backup");if(!ok)return;if(!confirm("Please verify the PDF is in your Downloads. Remove this product from the catalogue?"))return;Catalogue.remove(btn.dataset.productDelete);Admin.audit?.("product_deleted_to_recycle_bin",{productId:btn.dataset.productDelete});toast("Phone moved to Recycle Bin");renderTab("catalogue");}));
  }

  $$('[data-bin-restore]',panel).forEach(btn=>btn.addEventListener('click',()=>{if(Store.restoreBin(Number(btn.dataset.binRestore))){toast('Record restored');renderTab('recycle');}}));
  const clearRecycle=$('#taj-clear-recycle',panel);if(clearRecycle)clearRecycle.addEventListener('click',async()=>{
    const items=Store.bin();if(!items.length){toast('Recycle Bin is already empty.');return;}
    if(!confirm(`Download one PDF backup containing all ${items.length} deleted recycle-bin record(s) before permanently clearing the bin?`))return;
    const rows=items.map(x=>{const r=x.record||{};return [x.kind||'record',r.id||r.name||r.model||'',r.customer?.name||r.brand||'',r.customer?.phone||'',new Date(x.deletedAt||Date.now()).toLocaleString('en-IN'),r.status||r.availability||''];});
    const ok=await Admin.downloadDataPDF('Complete recycle bin backup',['Record type','ID / Name','Customer / Brand','Phone','Deleted at','Status'],rows,'taj-recycle-bin-complete-backup');if(!ok){toast('PDF backup failed. Nothing was deleted.','err');return;}
    if(!confirm('Check that the PDF is in Downloads. Permanently delete every item currently in the Recycle Bin? This cannot be undone.'))return;
    localStorage.setItem(Store.BIN_KEY,JSON.stringify([]));Admin.audit?.('recycle_bin_cleared',{count:items.length,at:Date.now()});toast('All recycle-bin records permanently removed.');renderTab('recycle');
  });
  $$('[data-bin-purge]',panel).forEach(btn=>btn.addEventListener('click',async()=>{const item=Store.bin()[Number(btn.dataset.binPurge)];if(!item)return;if(!confirm('Before permanently removing this recycle-bin record, download its PDF backup?'))return;const rec=item.record||{},rows=[[item.kind||'record',rec.id||rec.name||rec.model||'',rec.customer?.name||rec.brand||'',rec.customer?.phone||'',new Date(item.deletedAt||Date.now()).toLocaleString('en-IN'),rec.status||rec.availability||'']];const ok=await Admin.downloadDataPDF('Permanent deletion backup',['Record type','ID / Name','Customer / Brand','Phone','Deleted at','Status'],rows,'taj-permanent-deletion-backup');if(!ok)return;if(!confirm('Please verify the PDF is in your Downloads. Permanently delete this saved record?'))return;Store.permanentlyRemoveBin(Number(btn.dataset.binPurge));Admin.audit?.('recycle_record_permanently_deleted',{kind:item.kind,recordId:rec.id||null});toast('Record permanently removed');renderTab('recycle');}));

  // ---- shop details tab
  const form = $("#shop-form", panel);
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = formValues(form);
      const timings = [0, 1, 2].map((i) => ({
        day: (form.querySelector(`[data-t="${i}.day"]`) || {}).value || "",
        open: (form.querySelector(`[data-t="${i}.open"]`) || {}).value || "",
        close: (form.querySelector(`[data-t="${i}.close"]`) || {}).value || ""
      })).filter((t) => t.day);

      Shop.save({
        name: v.name, tagline: v.tagline, logoText: v.logoText, since: v.since, subline: v.subline,
        openStatusNote: v.openStatusNote,
        website: v.website,
        address: { line1: v.addr1, line2: v.addr2, city: v.city, state: v.state, pincode: v.pincode, country: v.country, landmark: v.landmark },
        mapQuery: v.mapQuery, mapDirectionsUrl: v.mapDirectionsUrl,
        timings,
        gstin: v.gstin, licence: v.licence, upiId: v.upiId,
        owner: { name: v.ownerName, role: v.ownerRole, phone: v.ownerPhone },
        social: { facebook: v.fb, instagram: v.ig, youtube: v.yt },
        adminPin: v.adminPin || Admin.DEFAULT_PIN
      });
      toast("Shop details saved");
      App.render();
    });
    const reset = $("#shop-reset", panel);
    if (reset) {
      reset.addEventListener("click", () => {
        if (!confirm("Reset all shop details back to config.js?")) return;
        Shop.reset();
        toast("Reset to config.js values");
        App.render();
      });
    }
  }

  // ---- backup tab
  const bj = $("#bk-json", panel);
  if (bj) bj.addEventListener("click", Admin.downloadJSON);
  const bc = $("#bk-csv", panel);
  if (bc) bc.addEventListener("click", Admin.downloadCSV);
  const bi = $("#bk-import", panel);
  if (bi) {
    bi.addEventListener("change", () => {
      const file = bi.files && bi.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Store.importJSON(reader.result);
          toast("Back-up imported");
          renderTab("orders");
        } catch (err) {
          toast("Could not read that file", "err");
        }
      };
      reader.readAsText(file);
    });
  }
  const clear = $("#bk-clear", panel);
  if (clear) {
    clear.addEventListener("click", async () => {
      const all=Store.all();if(!all.length)return;
      if (!confirm("Before clearing all orders, download a PDF backup of every order?")) return;
      const rows=all.map(o=>[o.id,o.type||"",o.customer?.name||"",o.customer?.phone||"",new Date(o.createdAt||0).toLocaleString("en-IN"),o.status||"","₹"+Number(o.amount||0).toLocaleString("en-IN")]);
      const ok=await Admin.downloadDataPDF("All orders — deletion backup",["Order ID","Type","Customer","Mobile","Created","Status","Amount"],rows,"taj-all-orders-deletion-backup");if(!ok)return;
      if(!confirm("Please verify the PDF is in your Downloads. Permanently clear all orders from this browser?"))return;
      Store.clear();Admin.audit?.("all_orders_cleared",{count:all.length});toast("All orders deleted after backup");renderTab("orders");
    });
  }
};

/* ---------------------------- actions ---------------------------- */
Admin.downloadJSON = function () {
  const blob = new Blob([Store.exportJSON()], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "shop-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast("Back-up downloaded");
};

Admin.downloadCSV = function () {
  const blob = new Blob([Store.exportCSV()], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "orders-" + new Date().toISOString().slice(0, 10) + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast("CSV downloaded");
};



/* Selective branded PDF export. Totals are printed at the end of every report. */
Admin.downloadDataPDF=async function(title,headers,rows,fileBase){
  const load=()=>new Promise((resolve,reject)=>{if(window.jspdf?.jsPDF)return resolve(window.jspdf.jsPDF);const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';sc.onload=()=>window.jspdf?.jsPDF?resolve(window.jspdf.jsPDF):reject(new Error('PDF library unavailable'));sc.onerror=reject;document.head.appendChild(sc);});
  try{const JsPDF=await load(),doc=new JsPDF({unit:'pt',format:'a4',compress:true}),w=doc.internal.pageSize.getWidth(),h=doc.internal.pageSize.getHeight(),m=36;let y=82;const generated=new Date();const totalAmount=rows.reduce((sum,r)=>{const v=String(r[r.length-1]||'').replace(/[₹,\s]/g,'');return sum+(Number(v)||0);},0);const drawTop=()=>{doc.setFillColor(190,16,48);doc.rect(0,0,w,12,'F');doc.setTextColor(190,16,48);doc.setFont('helvetica','bold');doc.setFontSize(17);doc.text('TAJ COMMUNICATION',m,39);doc.setTextColor(55,55,55);doc.setFontSize(12);doc.text(title,m,59);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.text('Generated: '+generated.toLocaleString('en-IN'),w-m,39,{align:'right'});};drawTop();const usable=(w-2*m)/headers.length;const drawHead=()=>{doc.setFillColor(190,16,48);doc.rect(m,y,w-2*m,25,'F');doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(7);headers.forEach((v,i)=>doc.text(doc.splitTextToSize(String(v),usable-8),m+i*usable+4,y+15));y+=25;};drawHead();rows.forEach((r,idx)=>{doc.setFont('helvetica','normal');doc.setFontSize(7);const cells=r.map(v=>doc.splitTextToSize(String(v??'—'),usable-8));const rh=Math.max(25,...cells.map(c=>c.length*9+10));if(y+rh>h-65){doc.addPage();y=42;drawTop();drawHead();}doc.setFillColor(idx%2?255:255,idx%2?247:255,idx%2?249:255);doc.setDrawColor(225,210,214);doc.rect(m,y,w-2*m,rh,'FD');cells.forEach((c,i)=>{doc.setTextColor(45,45,45);doc.text(c,m+i*usable+4,y+13);});y+=rh;});if(y>h-80){doc.addPage();y=55;}doc.setDrawColor(190,16,48);doc.line(m,y+10,w-m,y+10);doc.setFont('helvetica','bold');doc.setTextColor(190,16,48);doc.setFontSize(10);doc.text('TOTAL RECORDS: '+rows.length,m,y+28);doc.text('TOTAL AMOUNT: INR '+totalAmount.toLocaleString('en-IN'),w-m,y+28,{align:'right'});doc.setFont('helvetica','normal');doc.setTextColor(100,100,100);doc.setFontSize(7);doc.text('Confidential business record · Keep this PDF secure.',m,h-24);doc.save((fileBase||'taj-report')+'-'+generated.toISOString().slice(0,10)+'.pdf');return true;}catch(e){toast('Could not generate PDF. Check internet connection and try again.','err');return false;}
};

/* Boxed, branded PDF report. Native share sheet lets the admin choose WhatsApp. */
Admin.exportPDFAndWhatsApp = async function () {
  const orders = Store.all();
  const shop = Shop.info();
  const generated = new Date();
  const fileName = "TAJ-COMMUNICATION-orders-" + generated.toISOString().slice(0,10) + ".pdf";
  const summary = `TAJ COMMUNICATION orders report · ${orders.length} orders · ${generated.toLocaleString("en-IN")}`;
  const loadJsPDF = () => new Promise((resolve, reject) => {
    if (window.jspdf?.jsPDF) return resolve(window.jspdf.jsPDF);
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    script.onload = () => window.jspdf?.jsPDF ? resolve(window.jspdf.jsPDF) : reject(new Error("PDF library unavailable"));
    script.onerror = reject;
    document.head.appendChild(script);
  });
  const rows = orders.map(o => ({
    id:o.id, date:new Date(o.createdAt).toLocaleString("en-IN"), type:String(o.type||"").toUpperCase(),
    customer:(o.customer?.name||"") + "\n" + (o.customer?.phone||""),
    details:(o.items||[]).map(x=>x.label).join(", ") + "\n" + [o.customer?.address,o.customer?.city,o.customer?.state,o.customer?.pincode].filter(Boolean).join(", "),
    amount:"INR "+Number(o.amount||0).toLocaleString("en-IN"), status:String(o.status||"").toUpperCase()
  }));
  try {
    const JsPDF = await loadJsPDF();
    const doc = new JsPDF({unit:"pt", format:"a4", compress:true});
    const pageW=doc.internal.pageSize.getWidth(), pageH=doc.internal.pageSize.getHeight();
    const margin=34, tableW=pageW-margin*2;
    const cols=[72,65,42,88,tableW-72-65-42-88-58-62,58,62];
    const headers=["Order ID","Date","Type","Customer","Order details / address","Amount","Status"];
    let y=42;
    const drawHeader=()=>{
      doc.setFillColor(190,16,48); doc.roundedRect(margin,y,tableW,34,5,5,"F");
      doc.setFont("helvetica","bold"); doc.setFontSize(8); doc.setTextColor(255,255,255);
      let x=margin; headers.forEach((h,i)=>{doc.text(h,x+6,y+21);x+=cols[i];});
      y+=34;
    };
    const drawTitle=()=>{
      doc.setTextColor(190,16,48);doc.setFont("helvetica","bold");doc.setFontSize(18);doc.text(shop.name||"TAJ COMMUNICATION",margin,28);
      doc.setTextColor(75,85,99);doc.setFont("helvetica","normal");doc.setFontSize(9);
      doc.text("All orders report · Generated "+generated.toLocaleString("en-IN"),margin,43);
      doc.setFont("helvetica","bold");doc.text("Total orders: "+orders.length+"     Pending / processing: "+orders.filter(o=>["pending","processing"].includes(o.status)).length,margin,59);
      y=72; drawHeader();
    };
    drawTitle();
    rows.forEach((r,idx)=>{
      doc.setFont("helvetica","normal");doc.setFontSize(7.4);
      const values=[r.id,r.date,r.type,r.customer,r.details,r.amount,r.status];
      const wrapped=values.map((v,i)=>doc.splitTextToSize(String(v||"—"),cols[i]-10));
      const lines=Math.max(...wrapped.map(a=>a.length));
      const rowH=Math.max(34,lines*9+14);
      if(y+rowH>pageH-48){doc.addPage();y=34;drawHeader();}
      doc.setFillColor(idx%2?255:255,idx%2?247:255,idx%2?249:255);doc.setDrawColor(218,197,202);doc.setLineWidth(.6);
      doc.rect(margin,y,tableW,rowH,"FD");
      let x=margin;
      values.forEach((v,i)=>{
        doc.rect(x,y,cols[i],rowH);
        doc.setTextColor(i===0?177:48,i===0?15:55,i===0?43:65);
        doc.text(wrapped[i],x+5,y+13); x+=cols[i];
      });
      y+=rowH;
    });
    if(y+52>pageH-42){doc.addPage();y=40;}
    const orderTotal=orders.reduce((sum,o)=>sum+Number(o.amount||0),0);
    doc.setDrawColor(190,16,48);doc.line(margin,y+8,pageW-margin,y+8);
    doc.setFont("helvetica","bold");doc.setFontSize(9);doc.setTextColor(190,16,48);
    doc.text("TOTAL ORDERS: "+orders.length,margin,y+24);
    doc.text("TOTAL ORDER VALUE: INR "+orderTotal.toLocaleString("en-IN"),pageW-margin,y+24,{align:"right"});
    doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(95,95,95);
    doc.text("Local-browser report only. Handle customer information privately.",margin,y+40);
    const blob=doc.output("blob");
    const file=new File([blob],fileName,{type:"application/pdf"});
    if(navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
      await navigator.share({title:shop.name+" orders report",text:summary+" · Choose the admin WhatsApp contact.",files:[file]});
      toast("PDF ready. Choose WhatsApp and the admin contact in the share sheet."); return;
    }
    const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=fileName;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
    window.open(Shop.adminWhatsAppLink(summary+" Please attach the downloaded PDF."),"_blank","noopener");
    toast("Boxed PDF downloaded. Attach it in WhatsApp to the admin contact.");
  } catch(err) {
    const safe=v=>window.esc(v||"");
    const htmlRows=rows.map(r=>`<tr><td>${safe(r.id)}</td><td>${safe(r.date)}</td><td>${safe(r.type)}</td><td>${safe(r.customer).replace(/\n/g,"<br>")}</td><td>${safe(r.details).replace(/\n/g,"<br>")}</td><td>${safe(r.amount)}</td><td><b>${safe(r.status)}</b></td></tr>`).join("");
    const report=window.open("","_blank");
    if(report){report.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>TAJ COMMUNICATION orders</title><style>@page{size:A4 landscape;margin:14mm}body{font:12px Arial;color:#263244;padding:18px}h1{color:#be1030;margin:0 0 6px}.meta{color:#596579;margin-bottom:18px}table{border-collapse:collapse;width:100%;table-layout:fixed}th{background:#be1030;color:#fff;text-align:left}th,td{border:1px solid #d8bfc5;padding:8px;vertical-align:top;overflow-wrap:anywhere}tbody tr:nth-child(even){background:#fff4f6}td:first-child{color:#be1030;font-weight:bold}.note{margin-top:16px;color:#687386}@media print{button{display:none}}</style></head><body><h1>${safe(shop.name)}</h1><div class="meta">${safe(summary)} · Total orders: ${orders.length}</div><table><thead><tr><th>Order ID</th><th>Date</th><th>Type</th><th>Customer</th><th>Order details / address</th><th>Amount</th><th>Status</th></tr></thead><tbody>${htmlRows}</tbody></table><p class="note">Demo report generated from this browser only. Handle customer information privately.</p><script>window.onload=()=>window.print()<\/script></body></html>`);report.document.close();}
    toast("Print-ready boxed report opened. Choose Save as PDF.");
  }
};


/* V10: never expose the browser-only demo admin panel on a public deployment.
   Replace this gate only after server-verified Supabase Auth + role checks are wired in. */
if (window.TAJ_PRODUCTION_MODE) {
  Admin.unlocked = function () { return false; };
  Admin.lock = function () { try { sessionStorage.removeItem("smw.admin"); } catch (_) {} };
  Admin.lockScreen = function () {
    const s = Shop.info();
    return {
      title: "Admin portal setup required — " + s.name,
      html: `<section class="section wrap"><div class="card" style="max-width:620px;margin:28px auto;text-align:center">
        <div class="info-ico" style="margin:0 auto 16px;width:58px;height:58px">${icon("shield")}</div>
        <h2 class="h2">Admin portal is protected</h2>
        <p class="lead mt-8">The local demo PIN has been disabled for this public deployment.</p>
        <p class="small mt-12">The secure admin portal will be enabled after Supabase authentication, server-side admin roles and database permissions are configured and tested. This prevents the public demo PIN from exposing local customer data.</p>
        <a class="btn mt-20" href="#/home">Return to storefront</a>
      </div></section>`
    };
  };
}
