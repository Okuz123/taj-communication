/* =====================================================================
   CORE — icons, formatting, shop settings, order store, UI helpers
   ===================================================================== */

/* ---------------------------- Icons ---------------------------- */
window.ICONS = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m22 4-10 10.01-3-3"/>',
  external: '<path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M21 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h6"/>',
  messageCircle: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>' ,
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  phoneCall: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  truck: '<path d="M14 18V6a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1v11a1 2 0 0 0 1 1h2"/><path d="M14 9h4l3 3v5a2 2 0 0 1-1 1h-1"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
  sim: '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M14 2v5h5"/><path d="M8 13h3v3H8z"/>',
  recharge: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  emi: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v9a2 2 0 0 1-1 1H5a2 2 0 0 1-2-2V5"/><circle cx="17" cy="14" r="1.2"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.14.36.43.63.79.79H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
  calculator: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
  store: '<path d="m2 7 2-4h16l2 4"/><path d="M2 7h20v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/><path d="M9 21v-6h6v6"/>',
  headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M21 14h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2z"/><path d="M3 14v-2a9 9 0 0 1 18 0v2"/>',
  battery: '<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2"/><path d="M6 11v2M10 11v2M14 11v2"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/>',
  package: '<path d="m7.5 4.3 9 5.2"/><path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.8 8.8a2 2 0 0 0 2.8 0l7.2-7.2a2 2 0 0 0 0-2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  whatsapp:
    '<path fill="currentColor" stroke="none" d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-1.7-.9-2.8-1.5-3.9-3.4-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5 0-.2-.6-1.5-.9-2-.2-.5-.4-.4-.7-.4h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6 2 .9 2.9.9 3.9.8.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3z"/><path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2z"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  youtube: '<path d="M22.5 7.2a2.7 2.7 0 0 0-1.9-1.9C18.9 5 12 5 12 5s-6.9 0-8.6.3A2.7 2.7 0 0 0 1.5 7.2 28 28 0 0 0 1.2 12a28 28 0 0 0 .3 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.3 8.6.3 8.6.3s6.9 0 8.6-.3a2.7 2.7 0 0 0 1.9-1.9 28 28 0 0 0 .3-4.8 28 28 0 0 0-.3-4.8z"/><path d="m10 15.5 5-3.5-5-3.5z" fill="#fff" stroke="none"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>'
};

window.icon = function (name, cls) {
  const p = window.ICONS[name] || window.ICONS.info;
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${cls ? `class="${cls}"` : ""} aria-hidden="true">${p}</svg>`;
};

/* ---------------------------- Helpers ---------------------------- */
window.$ = (sel, root) => (root || document).querySelector(sel);
window.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

window.money = function (n) {
  const v = Number(n || 0);
  return "₹" + v.toLocaleString("en-IN", { maximumFractionDigits: 0 });
};
window.esc = function (s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
};
window.fmtDate = function (ts) {
  return new Date(ts).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};
window.fmtDay = function (ts) {
  return new Date(ts).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};
window.uid = function () {
  const d = new Date();
  const year = d.getFullYear();
  const rand = Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7).padEnd(7, "X");
  return `TAJ-${year}-${rand}`;
};
window.toast = function (msg, kind) {
  let wrap = $(".toast-wrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.className = "toast-wrap";
    document.body.appendChild(wrap);
  }
  const t = document.createElement("div");
  t.className = "toast" + (kind === "err" ? " err" : "");
  t.innerHTML = `${icon(kind === "err" ? "alert" : "checkCircle")}<span>${esc(msg)}</span>`;
  wrap.appendChild(t);
  setTimeout(() => {
    t.style.transition = "opacity .25s ease, transform .25s ease";
    t.style.opacity = "0";
    t.style.transform = "translateY(8px)";
    setTimeout(() => t.remove(), 260);
  }, 3200);
};

/* ---------------------------- Shop settings ---------------------------- */
/* Admin panel values override the values written in config.js */
window.Shop = {
  KEY: "taj.settings.v3",
  overrides: {},
  load() {
    try { this.overrides = JSON.parse(localStorage.getItem(this.KEY) || "{}"); }
    catch (e) { this.overrides = {}; }
    return this.overrides;
  },
  save(patch) {
    this.overrides = Object.assign({}, this.overrides, patch);
    try { localStorage.setItem(this.KEY, JSON.stringify(this.overrides)); } catch (e) {}
  },
  reset() {
    this.overrides = {};
    try { localStorage.removeItem(this.KEY); } catch (e) {}
  },
  info() {
    const base = window.SHOP || {};
    // Shared owner-published public details override browser-local legacy values.
    const o = Object.assign({}, this.overrides || {}, window.TAJ_PUBLIC_SETTINGS || {});
    const merged = Object.assign({}, base, o);
    merged.address = Object.assign({}, base.address || {}, o.address || {});
    merged.name = "TAJ COMMUNICATION";
    merged.logoText = "TAJ";
    merged.phones = ["+91 77808 12646", "+91 97978 16686"];
    merged.whatsapp = "917780812646";
    merged.ownerWhatsApp = "919797816686";
    merged.supportWhatsApp = "917780812646";
    merged.email = "";
    merged.alternateEmail = "";
    merged.supportEmail = "";
    merged.address = { line1: "Mirbazar", line2: "", city: "Mirbazar", state: "Jammu and Kashmir", pincode: "", country: "India", landmark: "" };
    merged.mapQuery = "Mirbazar, Jammu and Kashmir, India";
    merged.mapDirectionsUrl = "https://www.google.com/maps/search/?api=1&query=Mirbazar%2C%20Jammu%20and%20Kashmir%2C%20India";
    merged.owner = { name: "TAJ COMMUNICATION", role: "Shop owner", phone: "+91 97978 16686" };
    merged.departments = [
      { name: "Admin / Order desk", phone: "+91 77808 12646", note: "Orders and website enquiries" },
      { name: "Shop owner", phone: "+91 97978 16686", note: "Shop owner and customer assistance" }
    ];
    merged.highlights = base.highlights || [];
    return merged;
  },
  adminWhatsAppLink(text) {
    return "https://wa.me/917780812646" + (text ? "?text=" + encodeURIComponent(text) : "");
  },
  ownerWhatsAppLink(text) {
    return "https://wa.me/919797816686" + (text ? "?text=" + encodeURIComponent(text) : "");
  },
  supportWhatsAppLink(text) { return this.adminWhatsAppLink(text); },
  whatsappLink(text) { return this.adminWhatsAppLink(text); },
  orderWhatsAppText(order) {
    const labels = { sim: "New SIM request", recharge: "Mobile recharge request", phone: "Smartphone order", emi: "EMI enquiry" };
    const lines = [
      "TAJ COMMUNICATION — NEW REQUEST",
      "Reference: " + order.id,
      "Customer: " + (order.customer?.name || ""),
      "Contact: " + (order.customer?.phone || ""),
      order.customer?.email ? "Email: " + order.customer.email : "",
      "Service: " + (labels[order.type] || "Shop enquiry"),
      order.meta?.operator ? "Preferred operator: " + order.meta.operator : "",
      order.meta?.requestType ? "SIM request type: " + order.meta.requestType : "",
      order.meta?.financeProvider ? "Preferred finance provider: " + order.meta.financeProvider : "",
      order.type === "emi" ? "Phone model / listed price: " + (order.items || []).map((item) => item.label + " — ₹" + Number(item.price || 0).toLocaleString("en-IN")).join(", ") : "",
      (order.type === "phone" || order.type === "emi") && order.meta?.phoneId ? (()=>{const p=(window.Catalogue?Catalogue.all():window.PHONES).find(x=>x.id===order.meta.phoneId); if(!p)return ""; return ["Selected phone specs:","Brand / model: "+p.brand+" "+p.model,"Variant: "+(p.variant||"Not specified"),"RAM / storage: "+(p.ram||"Not specified")+" / "+(p.storage||"Not specified"),"Processor: "+(p.processor||"Not specified"),"Display: "+(p.screen||"Not specified"),"Rear camera: "+(p.rearCamera||p.camera||"Not specified"),"Front camera: "+(p.frontCamera||"Not specified"),"Battery: "+(p.battery||"Not specified"),"Charging: "+(p.charging||"Not specified"),"Network: "+(p.network||"Not specified"),p.imageUrl&&/^https?:/i.test(p.imageUrl)?"Product photo URL: "+p.imageUrl:"Product photo: product page / local catalogue image; attach manually if required.",p.sourceUrl?"Manufacturer specs: "+p.sourceUrl:""].filter(Boolean).join("\n");})() : "",
      order.type === "emi" && order.meta?.financeTenure ? "Requested tenure: " + order.meta.financeTenure + " months" : "",
      order.type === "emi" ? "Down payment: To be discussed and confirmed by shop admin" : "",
      order.type === "emi" ? "Monthly EMI: To be quoted and confirmed by shop admin" : "",
      order.type === "emi" ? "Finance terms: " + (order.meta?.financeTerms || "Subject to provider eligibility and approval") : "",
      order.meta?.connectionType ? "Connection type: " + order.meta.connectionType : "",
      order.meta?.district ? "District: " + order.meta.district : "",
      order.meta?.whatsapp ? "WhatsApp contact: " + order.meta.whatsapp : "",
      order.meta?.currentOperator && order.meta.currentOperator !== "Not applicable" ? "Current operator: " + order.meta.currentOperator : "",
      order.meta?.simFormat ? "SIM format: " + order.meta.simFormat : "",
      order.meta?.replacementReason ? "Replacement reason: " + order.meta.replacementReason : "",
      order.meta?.number ? "Mobile number: " + order.meta.number : "",
      order.meta?.delivery ? "Delivery / collection: " + order.meta.delivery : "",
      "Item: " + (order.items || []).map((item) => item.label).join(", "),
      order.type === "emi" ? "Listed phone price: ₹" + Number(order.amount || 0).toLocaleString("en-IN") : "Amount / requested value: ₹" + Number(order.amount || 0).toLocaleString("en-IN"),
      order.meta?.payment ? "Payment preference: " + order.meta.payment : "",
      Number(order.amount||0)>0 ? "Listed amount: ₹" + Number(order.amount).toLocaleString("en-IN") : "Price: To be confirmed by shop admin",
      "Payment status: Not verified",
      order.customer?.address ? "Address: " + [order.customer.address, order.customer.city, order.customer.state].filter(Boolean).join(", ") : "",
      order.customer?.pincode ? "PIN code: " + order.customer.pincode : "",
      order.meta?.note ? "Instructions: " + order.meta.note : "",
      "Status: Pending shop confirmation",
      "Date: " + new Date(order.createdAt).toLocaleString("en-IN")
    ].filter(Boolean);
    return lines.join("\n");
  },
  openOrderWhatsApp(order, afterSend) {
    // Keep the customer on the form page until they explicitly choose an action.
    // This modal is built in the click/submit flow and does not depend on a popup window.
    const text = this.orderWhatsAppText(order);
    const url = this.adminWhatsAppLink(text);
    const existing = document.getElementById("taj-confirm-modal");
    if (existing) existing.remove();
    const esc = (value) => window.esc(value == null ? "" : value);
    const itemLines = (order.items || []).map(item => `${item.label || "Request"}${item.sub ? " — " + item.sub : ""}`).join("\n");
    const detailRows = [
      ["Reference", order.id],
      ["Request type", ({recharge:"Mobile recharge",sim:"New SIM request",phone:"Phone order",emi:"EMI enquiry"})[order.type] || "Shop request"],
      ["Customer contact", order.customer?.phone],
      ["Operator", order.meta?.operator],
      ["Mobile number", order.meta?.number || order.customer?.phone],
      ["Circle / state", order.customer?.state],
      ["Requested amount", "₹" + Number(order.amount || 0).toLocaleString("en-IN")],
      ["Payment preference", order.meta?.payment],
      ["Request details", itemLines],
      ["Instructions", order.meta?.note],
      ["Status", "Pending shop confirmation"],
      ["Date", new Date(order.createdAt || Date.now()).toLocaleString("en-IN")]
    ].filter(row => row[1] !== undefined && row[1] !== null && String(row[1]).trim() !== "");
    const detailsHtml = detailRows.map(([label, value]) => `<div class="taj-confirm-detail-row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("");
    const modal = document.createElement("div");
    modal.id = "taj-confirm-modal";
    modal.setAttribute("data-order-id", String(order.id || ""));
    modal.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(12,12,16,.78);display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto;box-sizing:border-box";
    modal.innerHTML = `
      <section role="dialog" aria-modal="true" aria-labelledby="taj-confirm-title" style="width:min(560px,100%);max-height:92dvh;overflow:auto;background:#fff;border:2px solid #c8102e;border-radius:22px;padding:20px;box-shadow:0 24px 80px #0007;color:#241b1d;box-sizing:border-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
          <div><div style="color:#c8102e;font-weight:850;font-size:12px;letter-spacing:.12em">TAJ COMMUNICATION</div><h2 id="taj-confirm-title" style="margin:6px 0;font-size:22px;color:#8b1026">Review your request</h2></div>
          <button type="button" id="taj-confirm-close" aria-label="Close" style="border:1px solid #efc7cf;background:#fff5f6;color:#8b1026;border-radius:50%;width:40px;height:40px;font-size:24px;flex:0 0 auto">×</button>
        </div>
        <p style="color:#57494c;font-size:14px;line-height:1.55;margin:8px 0 14px">Your request has been saved on this device. Check the summary, then contact TAJ COMMUNICATION on WhatsApp to submit it to the shop.</p>
        <div style="background:#fff8f9;border:1px solid #f0c5cd;border-left:4px solid #c8102e;border-radius:13px;padding:13px;margin-bottom:12px">
          <div style="font-size:11px;font-weight:800;color:#a20d29;letter-spacing:.08em;text-transform:uppercase">Request summary</div>
          <div style="font-weight:800;font-size:16px;margin-top:5px">${esc((order.items || [])[0]?.label || "Your request")}</div>
          <div style="font-size:13px;color:#5c4c50;margin-top:5px">Reference: <strong>${esc(order.id)}</strong></div>
          <div style="font-size:13px;color:#5c4c50;margin-top:3px">Amount: <strong>₹${Number(order.amount || 0).toLocaleString("en-IN")}</strong></div>
        </div>
        <details id="taj-confirm-more" style="border:1px solid #ead6da;border-radius:13px;padding:11px 13px;margin:0 0 14px;background:#fff">
          <summary style="cursor:pointer;color:#99132a;font-weight:800">＋ More details and contact information</summary>
          <div style="margin-top:10px;display:grid;gap:8px">${detailsHtml}</div>
          <div style="border-top:1px solid #f0dfe2;margin-top:12px;padding-top:10px;font-size:13px;line-height:1.65;color:#57494c"><strong style="color:#8b1026">TAJ COMMUNICATION · Admin desk</strong><br>WhatsApp: +91 77808 12646<br>Shop owner: +91 97978 16686<br>Location: Mirbazar, Jammu and Kashmir</div>
        </details>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
          <button type="button" id="taj-confirm-edit" style="border:1px solid #c8102e;color:#8b1026;background:#fff;border-radius:40px;padding:13px 10px;font-weight:750">Go back / edit</button>
          <button type="button" id="taj-confirm-contact" style="border:1px solid #c8102e;color:#8b1026;background:#fff;border-radius:40px;padding:13px 10px;font-weight:800">Contact admin</button>
          <button type="button" id="taj-confirm-send" style="grid-column:1/-1;border:0;color:#fff;background:linear-gradient(110deg,#d7193f,#8b001e);border-radius:40px;padding:15px 12px;font-weight:850;font-size:15px">Send request to TAJ on WhatsApp</button>
        </div>
        <p style="font-size:11px;line-height:1.5;color:#76696c;margin:11px 2px 0">WhatsApp opens with your request details prefilled. Please press Send in WhatsApp. The website cannot send messages silently or confirm that WhatsApp delivered them.</p>
      </section>`;
    document.body.appendChild(modal);
    const close = () => { if (modal.isConnected) modal.remove(); };
    modal.querySelector("#taj-confirm-close").addEventListener("click", close);
    modal.querySelector("#taj-confirm-edit").addEventListener("click", close);
    modal.addEventListener("click", event => { if (event.target === modal) close(); });
    const openAdminChat = () => {
      // Use same-tab navigation as a fallback because Android browsers may block new tabs.
      const win = window.open(url, "_blank", "noopener,noreferrer");
      if (!win) window.location.href = url;
      close();
      toast("WhatsApp opened with your request details. Press Send in WhatsApp.");
      if (typeof afterSend === "function") afterSend();
    };
    modal.querySelector("#taj-confirm-contact").addEventListener("click", openAdminChat);
    modal.querySelector("#taj-confirm-send").addEventListener("click", openAdminChat);
    modal.querySelector("#taj-confirm-more").addEventListener("toggle", event => {
      const summary = event.currentTarget.querySelector("summary");
      if (summary) summary.textContent = event.currentTarget.open ? "− Hide details and contact information" : "＋ More details and contact information";
    });
    modal.querySelector("#taj-confirm-edit").focus();
    return true;
  }
};

/* ---------------------------- Editable catalogue ---------------------------- */
/* Local demo catalogue overrides. For multi-device production use a secured API/database. */
window.Catalogue = {
  KEY: "taj.catalogue.v1",
  state() { try { return JSON.parse(localStorage.getItem(this.KEY) || '{"items":[],"deleted":[]}'); } catch(e) { return {items:[],deleted:[]}; } },
  all() {
    const st = this.state();
    const allowed = ["Samsung","Redmi","OPPO","vivo","iPhone","Infinix"];
    const merged = (window.PHONES || []).filter(p => allowed.includes(p.brand) && !st.deleted.includes(p.id)).map(p => {
      const override = st.items.find(x => x.id === p.id); return override ? Object.assign({}, p, override) : p;
    });
    st.items.filter(p => allowed.includes(p.brand) && !(window.PHONES || []).some(b => b.id === p.id)).forEach(p => merged.push(p));
    // Published cloud phone products are merged into the public catalogue.
    // The static catalogue remains as a fallback and is overridden by matching cloud IDs.
    (window.TAJ_PUBLIC_PRODUCTS || []).filter(p => p.category === "phone" && allowed.includes(p.brand)).forEach(p => {
      const specs=p.specifications&&typeof p.specifications==="object"?p.specifications:{};
      const remote={...p,price:Number(p.price||0),mrp:Number(p.mrp||p.price||0),stock:Number(p.stock||0),imageUrl:p.image_url||"",screen:specs.screen||p.screen||"",camera:specs.camera||p.camera||"",battery:specs.battery||p.battery||"",processor:specs.processor||p.processor||"",ram:specs.ram||p.ram||"",storage:specs.storage||p.storage||"",frontCamera:specs.frontCamera||p.frontCamera||"",rearCamera:specs.rearCamera||p.rearCamera||"",charging:specs.charging||p.charging||"",network:specs.network||p.network||"",highlights:Array.isArray(p.highlights)?p.highlights:[]};
      const index=merged.findIndex(x=>x.id===remote.id);
      if(index>=0)merged[index]=Object.assign({},merged[index],remote);else merged.push(remote);
    });
    return merged;
  },
  accessories() {
    return (window.TAJ_PUBLIC_PRODUCTS || []).filter(p=>p.category==="accessory"&&p.published&&p.availability!=="hidden").map(p=>({...p,imageUrl:p.image_url||"",price:Number(p.price||0),mrp:Number(p.mrp||p.price||0),stock:Number(p.stock||0)}));
  },
  save(product) {
    const st = this.state(); const item = Object.assign({mrp:product.price,accent:'#2468a8',tag:'',rating:0,reviews:0,screen:'',camera:'',battery:'',processor:'',highlights:[],emi:null}, product);
    st.deleted = st.deleted.filter(id => id !== item.id);
    const i = st.items.findIndex(x => x.id === item.id); if(i >= 0) st.items[i] = item; else st.items.push(item);
    localStorage.setItem(this.KEY, JSON.stringify(st)); return item;
  },
  remove(id) { const item=this.all().find(x=>x.id===id); if(item)Store.archive(item,"product"); const st=this.state(); st.items=st.items.filter(x=>x.id!==id); if((window.PHONES||[]).some(x=>x.id===id) && !st.deleted.includes(id)) st.deleted.push(id); localStorage.setItem(this.KEY,JSON.stringify(st)); },
  reset() { localStorage.removeItem(this.KEY); }
};

/* ---------------------------- Order store ---------------------------- */
window.STAGES = {
  sim: [
    { key: "pending", label: "Application received", note: "Waiting for shop verification" },
    { key: "processing", label: "eKYC in progress", note: "Aadhaar verification with operator" },
    { key: "ready", label: "SIM ready", note: "SIM activated, ready for pickup or delivery" },
    { key: "completed", label: "Delivered", note: "Connection active" }
  ],
  recharge: [
    { key: "pending", label: "Request received", note: "Awaiting shop confirmation; recharge has not been processed yet" },
    { key: "processing", label: "Admin processing", note: "The shop is checking the request" },
    { key: "completed", label: "Confirmed processed", note: "The shop/provider has confirmed completion" }
  ],
  phone: [
    { key: "pending", label: "Order placed", note: "Payment mode confirmed" },
    { key: "processing", label: "Payment received", note: "Invoice being generated" },
    { key: "ready", label: "Packed & ready", note: "Ready for pickup or delivery" },
    { key: "completed", label: "Delivered", note: "Warranty card handed over" }
  ],
  emi: [
    { key: "pending", label: "Application submitted", note: "Documents awaited" },
    { key: "processing", label: "Documents under verification", note: "KYC and income check" },
    { key: "approved", label: "EMI approved", note: "Agreement ready for signing" },
    { key: "ready", label: "Ready for dispatch", note: "Phone ready for handover" },
    { key: "completed", label: "Delivered", note: "EMI schedule started" }
  ]
};

window.Store = {
  KEY: "taj.orders.v3",
  BIN_KEY: "taj.recyclebin.v1",
  mem: [],
  bin() { try { return JSON.parse(localStorage.getItem(this.BIN_KEY) || "[]"); } catch(e) { return []; } },
  archive(record, kind) { const b=this.bin(); b.unshift({kind,record:JSON.parse(JSON.stringify(record)),deletedAt:Date.now()}); localStorage.setItem(this.BIN_KEY,JSON.stringify(b)); },
  restoreBin(index) { const b=this.bin(); const item=b[index]; if(!item)return false; if(item.kind==="order"){const list=this.read(); if(!list.some(x=>x.id===item.record.id)){list.push(item.record);this.mem=list;this.write();}} else if(item.kind==="product"){Catalogue.save(item.record);} b.splice(index,1);localStorage.setItem(this.BIN_KEY,JSON.stringify(b));return true; },
  permanentlyRemoveBin(index) { const b=this.bin(); b.splice(index,1);localStorage.setItem(this.BIN_KEY,JSON.stringify(b)); },
  read() {
    try {
      const raw = localStorage.getItem(this.KEY);
      this.mem = raw ? JSON.parse(raw) : [];
    } catch (e) { this.mem = this.mem || []; }
    return this.mem;
  },
  write() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.mem)); } catch (e) {}
  },
  all() {
    const list = this.read(); let changed = false;
    list.forEach(o => {
      if (!o.trackingNumber) { o.trackingNumber = "TAJ-TRK-" + String(o.id || uid("ORD")).replace(/[^A-Z0-9]/gi, "").slice(-8).toUpperCase(); changed = true; }
      if (!Array.isArray(o.messages)) { o.messages = []; changed = true; }
    });
    if (changed) { this.mem = list; this.write(); }
    return list.slice().sort((a, b) => b.createdAt - a.createdAt);
  },
  get(id) { return this.all().find((o) => o.id === id) || null; },
  add(order) {
    const account = window.TajAccounts && window.TajAccounts.current ? window.TajAccounts.current() : null;
    if (account) { order.accountId = account.id; order.accountName = account.name; order.customer = Object.assign({}, order.customer || {}, { accountId: account.id, name: (order.customer && order.customer.name && order.customer.name !== "Recharge customer") ? order.customer.name : account.name, phone: (order.customer && order.customer.phone) || account.phone, email: (order.customer && order.customer.email) || account.email || "" }); }
    order.trackingNumber = order.trackingNumber || ("TAJ-TRK-" + String(order.id || uid("ORD")).replace(/[^A-Z0-9]/gi, "").slice(-8).toUpperCase());
    order.messages = Array.isArray(order.messages) ? order.messages : [];
    const list = this.read();
    list.push(order);
    this.mem = list;
    this.write();
    return order;
  },
  addMessage(id, sender, body) {
    const list = this.read();
    const o = list.find((x) => x.id === id);
    const text = String(body || "").trim();
    if (!o || !text || text.length > 2000) return null;
    o.messages = Array.isArray(o.messages) ? o.messages : [];
    if (sender === "admin") o.messages.forEach(m => { if (m.sender === "customer") m.readByAdmin = true; });
    o.messages.push({ id: uid("MSG"), sender: sender === "admin" ? "admin" : "customer", body: text, createdAt: Date.now(), readByAdmin: sender === "admin" });
    o.updatedAt = Date.now();
    this.mem = list; this.write(); return o.messages[o.messages.length - 1];
  },
  setTrackingNumber(id, value) {
    const clean = String(value || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 40);
    if (!clean) return null;
    return this.update(id, { trackingNumber: clean });
  },
  setStatus(id, key) {
    const list = this.read();
    const o = list.find((x) => x.id === id);
    if (!o) return null;
    o.status = key;
    o.updatedAt = Date.now();
    this.mem = list;
    this.write();
    return o;
  },
  update(id, patch) {
    const list = this.read();
    const o = list.find((x) => x.id === id);
    if (!o) return null;
    Object.assign(o, patch, { updatedAt: Date.now() });
    this.mem = list;
    this.write();
    return o;
  },
  remove(id) {
    const item=this.get(id); if(item)this.archive(item,"order");
    this.mem = this.read().filter((x) => x.id !== id);
    this.write();
  },
  clear() { this.mem = []; this.write(); },
  byPhone(phone) {
    const p = String(phone || "").replace(/\D/g, "").slice(-10);
    if (!p) return [];
    return this.all().filter((o) => String(o.customer.phone || "").replace(/\D/g, "").slice(-10) === p);
  },
  exportCSV() {
    const rows = [["Order ID", "Date", "Type", "Customer", "Phone", "Item", "Amount", "EMI/month", "Status"]];
    this.all().forEach((o) => {
      rows.push([
        o.id,
        fmtDate(o.createdAt),
        o.type,
        o.customer.name,
        o.customer.phone,
        (o.items || []).map((i) => i.label).join(" | "),
        o.amount,
        o.emi ? o.emi.monthly : "",
        o.status
      ]);
    });
    return rows.map((r) => r.map((c) => `"${String(c == null ? "" : c).replace(/"/g, '""')}"`).join(",")).join("\n");
  },
  exportJSON() { return JSON.stringify({ orders: this.all(), settings: Shop.overrides }, null, 2); },
  importJSON(text) {
    const data = JSON.parse(text);
    if (data.orders) { this.mem = data.orders; this.write(); }
    if (data.settings) { Shop.save(data.settings); }
    return true;
  }
};

/* ---------------------------- Validation ---------------------------- */
window.Validate = {
  phone(v) { return /^[6-9]\d{9}$/.test(String(v || "").replace(/\D/g, "")); },
  email(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()); },
  aadhaar(v) { return /^\d{12}$/.test(String(v || "").replace(/\s/g, "")); },
  pan(v) { return /^[A-Z]{5}\d{4}[A-Z]$/.test(String(v || "").toUpperCase()); },
  required(v) { return String(v || "").trim().length > 0; }
};

window.formValues = function (root) {
  const out = {};
  $$("[data-f]", root).forEach((el) => {
    if (el.type === "checkbox") out[el.dataset.f] = el.checked;
    else if (el.type === "file") out[el.dataset.f] = el.files && el.files[0] ? el.files[0].name : "";
    else out[el.dataset.f] = el.value.trim ? el.value.trim() : el.value;
  });
  return out;
};

window.showErrors = function (root, errors) {
  $$(".input", root).forEach((el) => el.classList.remove("invalid"));
  $$(".err", root).forEach((el) => { el.classList.remove("show"); el.textContent = ""; });
  let first = null;
  Object.keys(errors).forEach((key) => {
    const field = root.querySelector(`[data-f="${key}"]`);
    if (!field) return;
    field.classList.add("invalid");
    const msg = field.parentElement.querySelector(".err");
    if (msg) { msg.textContent = errors[key]; msg.classList.add("show"); }
    if (!first) first = field;
  });
  if (first) { first.focus(); first.scrollIntoView({ behavior: "smooth", block: "center" }); }
  return first;
};
