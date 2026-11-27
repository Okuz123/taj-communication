/* =====================================================================
   VIEWS — customer facing screens
   ===================================================================== */
window.Views = window.Views || {};

/* ---------------------------- small builders ---------------------------- */
function F(label, name, o) {
  o = o || {};
  return `<div class="field ${o.span ? "span-2" : ""}">
    <label for="f-${name}">${label} ${o.required ? '<span class="req">*</span>' : ""}</label>
    ${o.type === "select"
      ? `<select class="input select" id="f-${name}" data-f="${name}">${o.options
          .map((op) => `<option value="${esc(op.v)}"${op.sel ? " selected" : ""}>${esc(op.t)}</option>`)
          .join("")}</select>`
      : `<input class="input" id="f-${name}" data-f="${name}" type="${o.type || "text"}" value="${esc(o.val || "")}" placeholder="${esc(o.ph || "")}" ${o.attrs || ""}>`}
    <div class="err"></div>${o.hint ? `<div class="hint">${o.hint}</div>` : ""}
  </div>`;
}
function TA(label, name, o) {
  o = o || {};
  return `<div class="field ${o.span ? "span-2" : ""}">
    <label for="f-${name}">${label} ${o.required ? '<span class="req">*</span>' : ""}</label>
    <textarea class="input" id="f-${name}" data-f="${name}" placeholder="${esc(o.ph || "")}">${esc(o.val || "")}</textarea>
    <div class="err"></div></div>`;
}
const INDIA_STATES_UTS = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"];
const JK_DISTRICTS = ["Anantnag","Bandipora","Baramulla","Budgam","Doda","Ganderbal","Jammu","Kathua","Kishtwar","Kulgam","Kupwara","Poonch","Pulwama","Rajouri","Ramban","Reasi","Samba","Shopian","Srinagar","Udhampur"];
function stateSelect(name="state", selected="Jammu and Kashmir") {
  return F("State / Union Territory", name, { required:true, type:"select", options:INDIA_STATES_UTS.map(x=>({v:x,t:x,sel:x===selected})) });
}
function districtSelect(name="district") {
  return F("District", name, { required:true, type:"select", options:[{v:"",t:"Select district"}, ...JK_DISTRICTS.map(x=>({v:x,t:x})), {v:"Other",t:"Other"}] });
}
function cityDistrictSelect(name="city") {
  return F("District / City", name, { required:true, type:"select", options:[{v:"",t:"Select district"}, ...JK_DISTRICTS.map(x=>({v:x,t:x})), {v:"Other",t:"Other"}] });
}
window.bindLocationFields = function(root) {
  const states = root.querySelectorAll('[data-f="state"]');
  states.forEach(state => {
    const form = state.closest("form") || root;
    const district = form.querySelector('[data-f="district"], [data-f="city"]');
    if (!district) return;
    const refresh = () => {
      const isJK = state.value === "Jammu and Kashmir";
      if (isJK) {
        district.disabled = false;
        district.innerHTML = `<option value="">Select district</option>${JK_DISTRICTS.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("")}<option value="Other">Other</option>`;
      } else {
        district.innerHTML = '<option value="Other">Other</option>';
        district.value = "Other";
        district.disabled = true;
      }
    };
    state.addEventListener("change", refresh);
    refresh();
  });
};

function phoneArt(p) {
  const id = "g" + String(p.id).replace(/[^a-z0-9]/gi, "");
  return `<svg viewBox="0 0 80 164" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.accent}" stop-opacity=".98"/>
      <stop offset="1" stop-color="#0d1117" stop-opacity=".98"/>
    </linearGradient></defs>
    <rect x="5" y="3" width="70" height="158" rx="14" fill="#0c1015" opacity=".92"/>
    <rect x="9" y="7" width="62" height="150" rx="11" fill="url(#${id})"/>
    <rect x="27" y="10" width="26" height="5" rx="2.5" fill="#0c1015" opacity=".7"/>
    <rect x="15" y="24" width="50" height="84" rx="7" fill="#ffffff" opacity=".1"/>
    <circle cx="40" cy="149" r="3.2" fill="#0c1015" opacity=".55"/>
  </svg>`;
}
function stars(n) {
  return Number(n)>0 ? `<span class="rating">${icon("star")}${Number(n).toFixed(1)}</span>` : "";
}
function moneyOff(p, mrp) {
  const off = Math.round(((mrp - p) / mrp) * 100);
  return off > 0 ? `<span class="off">${off}% off</span>` : "";
}
function phoneCard(p) {
  const availability = p.availability === "hidden" ? "" : p.availability === "pre-order" ? `<span class="stock-pill delayed">Pre-order · upcoming launch</span>` : p.availability === "out-of-stock" ? `<span class="stock-pill delayed">Out of stock</span>` : `<span class="stock-pill in-stock">Available · ask on WhatsApp</span>`;
  const photo = p.imageUrl ? `<img class="phone-product-photo" src="${esc(p.imageUrl)}" alt="${esc(p.brand + " " + p.model)} product photo" loading="lazy" onerror="this.style.display='none'">` : phoneArt(p);
  const message = `Hi TAJ COMMUNICATION, please share price and details for ${p.brand} ${p.model}.`;
  return `<article class="phone">
    <a class="phone-art" href="#/phones/${p.id}" style="--c1:${p.accent||"#b99b65"}22;background:linear-gradient(150deg,${p.accent||"#b99b65"}26,#eef1f3)">${photo}</a>
    <div class="phone-body">
      <div><div class="phone-brand">${esc(p.brand)}</div><h3 class="phone-name">${esc(p.model)}</h3></div>
      ${availability}
      <div class="phone-actions">
        <a class="btn btn-sm btn-ghost" href="#/phones/${p.id}">Details</a>
        <a class="btn btn-sm" href="#/checkout/${encodeURIComponent(p.id)}">Order now</a>
      </div>
    </div>
  </article>`;
}
function planCard(plan, op, selected) {
  return `<article class="plan ${selected ? "selected" : ""}" data-plan="${plan.id}" data-op="${op.id}">
    <div class="plan-top">
      <div>
        <div class="plan-type">${esc(plan.type)}</div>
        <div class="plan-name">${esc(op.name)}</div>
      </div>
      <div class="plan-price">${money(plan.price)}<small>/${plan.type === "Postpaid" ? "mo" : "pack"}</small></div>
    </div>
    <dl class="plan-specs">
      <div><dt>Validity</dt><dd>${esc(plan.validity)}</dd></div>
      <div><dt>Data</dt><dd>${esc(plan.data)}</dd></div>
      <div><dt>Calls</dt><dd>${esc(plan.calls)}</dd></div>
      <div><dt>SMS</dt><dd>${esc(plan.sms)}</dd></div>
    </dl>
    <ul class="plan-perks">${plan.perks.map((p) => `<li>${icon("check")}<span>${esc(p)}</span></li>`).join("")}</ul>
    <button class="btn btn-sm ${selected ? "btn-dark" : "btn-ghost"} btn-block" data-select-plan="${plan.id}" data-op="${op.id}">
      ${selected ? "Selected" : "Select plan"}
    </button>
  </article>`;
}
function timelineHtml(order) {
  const stages = window.STAGES[order.type] || [];
  const idx = stages.findIndex((s) => s.key === order.status);
  const cancelled = order.status === "cancelled";
  return `<div class="timeline">${stages
    .map((s, i) => {
      const done = !cancelled && i < idx;
      const now = !cancelled && i === idx;
      return `<div class="tl ${done ? "done" : ""} ${now ? "now" : ""}">
        <span class="tl-dot">${icon(done ? "check" : "clock")}</span>
        <h4>${esc(s.label)}</h4>
        <p>${esc(s.note)}</p>
        ${now ? `<time>${window.fmtDate(order.updatedAt || order.createdAt)}</time>` : ""}
      </div>`;
    })
    .join("")}${
      cancelled
        ? `<div class="tl"><span class="tl-dot">${icon("close")}</span><h4>Cancelled</h4><p>Call the shop if this was a mistake.</p></div>`
        : ""
    }</div>`;
}
function stepsList(steps) {
  return `<div class="steps">${steps
    .map((s) => `<div class="step"><h4>${esc(s)}</h4></div>`)
    .join("")}</div>`;
}

/* ---------------------------- shared state ---------------------------- */
const VState = { op: "airtel", plan: "atl-p-199", pack: null, bill: false, checkoutId: null };

function findPlan(opId, planId) {
  const op = window.OPERATORS.find((o) => o.id === opId) || window.OPERATORS[0];
  const plan = op.plans.find((p) => p.id === planId) || op.plans[0];
  return { op, plan };
}
function allPhones() {
  const local = window.Catalogue ? window.Catalogue.all() : (window.PHONES || []);
  const merged = new Map((local || []).map(p => [String(p.id), p]));
  (window.TAJ_PUBLIC_PRODUCTS || []).filter(p => p.category === "phone" && p.published && p.availability !== "hidden").forEach(p => {
    const spec = p.specifications && typeof p.specifications === "object" ? p.specifications : {};
    merged.set(String(p.id), {
      ...spec, ...p,
      id: String(p.id), brand: p.brand || "Other", model: p.model || "Phone",
      variant: p.variant || "", price: Number(p.price || 0), mrp: Number(p.mrp || p.price || 0),
      imageUrl: p.image_url || p.imageUrl || "", accent: spec.accent || "#c8102e",
      tag: spec.tag || "", rating: Number(spec.rating || 0), reviews: Number(spec.reviews || 0),
      screen: spec.screen || "", camera: spec.camera || "", rearCamera: spec.rearCamera || spec.camera || "",
      frontCamera: spec.frontCamera || "", battery: spec.battery || "", processor: spec.processor || "",
      charging: spec.charging || "", network: spec.network || "",
      highlights: Array.isArray(p.highlights) ? p.highlights : (Array.isArray(spec.highlights) ? spec.highlights : [])
    });
  });
  return Array.from(merged.values()).filter(p => p.availability !== "hidden");
}
function findPhone(id) {
  return allPhones().find((p) => String(p.id) === String(id)) || null;
}

/* =====================================================================
   VIEW: HOME
   ===================================================================== */
Views.home = function () {
  const s = Shop.info();
  const op = window.OPERATORS[0];
  const svc = window.SERVICES;

  const html = `

  <section class="shop-hero">
    <div class="wrap shop-hero-in">
      <div class="shop-hero-copy">
        <span class="shop-kicker"><span class="live-dot"></span> ${esc(s.name)} · MIRBAZAR</span>
        <h1>Upgrade your<br><em>everyday tech.</em></h1>
        <p>Explore the latest smartphones from the brands you love. Get friendly advice, local support and easy enquiries — all in one place.</p>
        <form class="taj-search" id="home-phone-search" role="search">
          <span aria-hidden="true">⌕</span>
          <input id="home-phone-query" type="search" placeholder="Search phones or brands..." aria-label="Search phones or brands">
          <button type="submit">Search</button>
        </form>
        <div class="shop-hero-actions">
          <a class="shop-primary" href="#/phones">Explore smartphones <span>↗</span></a>
          <a class="shop-secondary" href="#/contact">Visit our store</a>
        </div>
        <div class="shop-hero-meta"><span>✦ Six leading brands</span><span>✦ Friendly local assistance</span><span>✦ Enquire on WhatsApp</span></div>
      </div>
      <div class="shop-hero-art" aria-label="Decorative smartphone showcase">
        <div class="hero-orbit orbit-one"></div><div class="hero-orbit orbit-two"></div>
        <div class="hero-note note-top"><b>FIND YOUR MATCH</b><small>Explore phones with confidence</small></div>
        <div class="hero-device device-back"><span></span><i></i><i></i><i></i></div>
        <div class="hero-device device-front"><span class="device-camera"></span><div class="device-screen-glow"></div><b>TAJ</b><small>COMMUNICATION</small></div>
        <div class="hero-note note-bottom"><b>SMARTER CHOICES</b><small>Start with TAJ ✦</small></div>
      </div>
    </div>
  </section>

  <section class="taj-promo-strip wrap" aria-label="Shop benefits">
    <div><span>✦</span><strong>Latest smartphones</strong><small>Explore popular models</small></div>
    <div><span>◈</span><strong>Local assistance</strong><small>Advice from our team</small></div>
    <div><span>↗</span><strong>Easy enquiries</strong><small>Connect on WhatsApp</small></div>
  </section>

  <section class="brand-section wrap">
    <div class="brand-heading"><span class="eyebrow">Browse your favourite</span><h2>Shop by brand</h2><p>Six brands. A world of choices.</p></div>
    <div class="brand-logos">
      ${["Samsung","Redmi","OPPO","vivo","iPhone","Infinix"].map((b)=>`<a class="brand-logo brand-${b.toLowerCase()}" href="#/phones" aria-label="Browse ${b} phones"><img class="brand-logo-image" src="assets/brands/${({Samsung:"samsung",Redmi:"redmi",OPPO:"oppo",vivo:"vivo",iPhone:"iphone",Infinix:"infinix"})[b]}.svg" alt="${b} logo" loading="lazy"><strong>${b}</strong><small>Explore phones</small></a>`).join("")}
    </div>
  </section>

  <section class="quick-links wrap">
    <a href="#/phones"><span>▣</span><b>Smartphones</b><small>Explore models</small></a>
    <a href="#/sim"><span>◉</span><b>New SIM</b><small>Get connected</small></a>
    <a href="#/recharge"><span>↗</span><b>Recharge</b><small>Quick assistance</small></a>
    <a href="#/contact"><span>⌖</span><b>Visit store</b><small>We're here to help</small></a>
  </section>

  <section class="section wrap">
    <div class="section-head">
      <div>
        <span class="eyebrow">Services</span>
        <h2 class="h2 mt-8">Everything a phone needs, under one roof</h2>
        <p class="sub lead">Explore services online and get guided assistance at our Mirbazar shop.</p>
      </div>
      <a class="link-more" href="#/contact">Visit Mirbazar ${icon("arrowRight")}</a>
    </div>
    <div class="svc-grid">
      ${svc.map((x, i) => `<article class="svc ${i === 0 ? "svc-wide" : ""}">
        <span class="svc-ico">${icon(x.icon)}</span>
        <h3 class="h3">${esc(x.title)}</h3>
        <p>${esc(x.lead)}</p>
        <ul>${x.points.map((p) => `<li>${icon("check")}<span>${esc(p)}</span></li>`).join("")}</ul>
        <a class="btn btn-sm" href="#/${x.id}">${esc(x.id === "emi" ? "Start application" : x.id === "phone" ? "See phones" : "Get started")} ${icon("arrowRight")}</a>
      </article>`).join("")}
    </div>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <div>
        <span class="eyebrow">Popular right now</span>
        <h2 class="h2 mt-8">Best selling phones in the shop</h2>
      </div>
      <a class="link-more" href="#/phones">All ${allPhones().length} phones ${icon("arrowRight")}</a>
    </div>
    <div class="phone-grid">${allPhones().slice(0, 3).map(phoneCard).join("")}</div>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <div>
        <span class="eyebrow">Prepaid &amp; postpaid</span>
        <h2 class="h2 mt-8">Plans we activate at the counter</h2>
        <p class="sub lead">Choose a plan and submit an enquiry. Identity verification is completed only through the operator’s authorized KYC process.</p>
      </div>
      <a class="link-more" href="#/sim">All operators ${icon("arrowRight")}</a>
    </div>
    <div class="op-tabs" style="margin-bottom:18px">
      ${window.OPERATORS.map((o) => `<button class="op-tab ${o.id === op.id ? "active" : ""}" data-op-tab="${o.id}" style="--op:${o.color}">
        <span class="op-dot"></span>${esc(o.name)}
      </button>`).join("")}
    </div>
    <div class="plan-grid" id="home-plans">${op.plans.slice(0, 3).map((p) => planCard(p, op, false)).join("")}</div>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <div>
        <span class="eyebrow">Offers</span>
        <h2 class="h2 mt-8">What's running at the shop</h2>
      </div>
    </div>
    <div class="grid-2" style="gap:14px">
      ${window.OFFERS.map((o) => `<div class="offer">
        <span class="tag">${esc(o.tag)}</span>
        <strong>${esc(o.title)}</strong>
        <span>${esc(o.note)}</span>
      </div>`).join("")}
    </div>
    <div class="acc-grid mt-24">
      ${window.ACCESSORIES.map((a) => `<div class="acc">
        <div class="acc-art" style="--c1:linear-gradient(140deg,${a.accent},${a.accent}99)">${icon("package")}</div>
        <strong>${esc(a.name)}</strong>
        <div class="row-between"><span class="price">${money(a.price)}</span>
        <a class="link-more" href="#/contact">Enquire ${icon("arrowRight")}</a></div>
      </div>`).join("")}
    </div>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <div>
        <span class="eyebrow">How it works</span>
        <h2 class="h2 mt-8">Order in minutes, collect in the shop</h2>
      </div>
    </div>
    <div class="grid-2" style="align-items:start;gap:28px">
      <div class="card">
        ${stepsList(["Choose what you need online", "Fill the short form with your details", "Our team calls to confirm", "Pay at the shop or by UPI", "Take the SIM / phone home"])}
      </div>
      <div class="card">
        <h3 class="h3">Why customers come back</h3>
        <div class="mt-16 stack" style="gap:14px">
          ${[
            ["shield", "Authorised dealer", "Product condition, invoice and warranty details are confirmed before purchase."],
            ["users", "Honest advice", "We tell you which phone suits your budget and usage — not the costliest one."],
            ["calculator", "Finance options explained", "We explain the options available at the shop. Final terms and approval depend on the finance provider."],
            ["headphones", "After-sales help", "Warranty claim support, exchange valuation and accessories at one counter."]
          ].map((r) => `<div class="row" style="align-items:flex-start;gap:12px">
            <span class="info-ico">${icon(r[0])}</span>
            <div><strong style="display:block;font-size:14.5px">${esc(r[1])}</strong>
            <span class="small">${esc(r[2])}</span></div>
          </div>`).join("")}
        </div>
      </div>
    </div>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <div>
        <span class="eyebrow">FAQ</span>
        <h2 class="h2 mt-8">Questions we get asked daily</h2>
      </div>
    </div>
    <div class="card" style="padding-top:6px;padding-bottom:6px">
      ${window.FAQS.map((f, i) => `<div class="faq-item" data-faq="${i}">
        <button class="faq-q">${esc(f.q)} ${icon("plus")}</button>
        <div class="faq-a">${esc(f.a)}</div>
      </div>`).join("")}
    </div>
  </section>`;

  return {
    title: s.name,
    html,
    mount(root) {
      const searchForm = $("#home-phone-search", root);
      if (searchForm) searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = ($("#home-phone-query", root)?.value || "").trim();
        location.hash = "#/phones";
        if (query) sessionStorage.setItem("taj.catalogue.search", query);
      });
      // operator tabs on home
      $$("[data-op-tab]", root).forEach((btn) => {
        btn.addEventListener("click", () => {
          const o = window.OPERATORS.find((x) => x.id === btn.dataset.opTab);
          $$("[data-op-tab]", root).forEach((b) => b.classList.toggle("active", b === btn));
          $("#home-plans", root).innerHTML = o.plans.slice(0, 3).map((p) => planCard(p, o, false)).join("");
        });
      });
      // faq accordion
      $$(".faq-item", root).forEach((it) => {
        $(".faq-q", it).addEventListener("click", () => it.classList.toggle("open"));
      });
    }
  };
};

/* =====================================================================
   VIEW: SIM APPLICATION
   ===================================================================== */
Views.sim = function () {
  const s = Shop.info();
  const html = `
  <section class="section wrap premium-page">
    <div class="premium-heading">
      <span class="eyebrow">New connection · SIM application</span>
      <h1 class="h1 mt-8">Apply for a <span class="accent">new SIM card</span></h1>
      <p class="lead mt-12">This form is only for a new SIM request. No recharge plan or recharge payment is required here. SIM issue and activation depend on the operator's authorised KYC and availability.</p>
    </div>
    <div class="form-layout mt-24">
      <form class="premium-card" id="sim-form" novalidate>
        <span class="eyebrow">New SIM request</span><h2 class="h2 mt-8">Your details</h2>
        <div class="grid-2 mt-24">
          ${F("Full name", "name", { required:true, ph:"As per your valid ID" })}
          ${F("Contact mobile number", "phone", { required:true, ph:"10-digit mobile number", attrs:'inputmode="numeric" maxlength="10"' })}
          ${F("WhatsApp number (optional)", "whatsapp", { ph:"10-digit WhatsApp number", attrs:'inputmode="numeric" maxlength="10"' })}
          ${F("Email (optional)", "email", { type:"email", ph:"Email address" })}
          ${F("Preferred operator", "preferredOperator", { required:true, type:"select", options:["Airtel","Jio"].map(x=>({v:x,t:x})) })}
          ${F("SIM type", "simFormat", { type:"select", options:[{v:"Physical SIM",t:"Physical SIM"},{v:"eSIM (device/operator support required)",t:"eSIM"}] })}
          ${F("Connection type", "connectionType", { type:"select", options:[{v:"Prepaid",t:"Prepaid"},{v:"Postpaid",t:"Postpaid"}] })}
          ${F("Collection preference", "delivery", { type:"select", options:[{v:"Shop pickup",t:"Shop pickup"},{v:"Home delivery enquiry",t:"Home delivery enquiry"}] })}
          ${stateSelect("state", "Jammu and Kashmir")}
          ${districtSelect("district")}
          ${F("PIN code", "pincode", { required:true, ph:"6-digit PIN code", attrs:'inputmode="numeric" maxlength="6"' })}
          ${TA("Full address / landmark", "address", { required:true, ph:"House, street, village, landmark", span:true })}
          ${TA("Additional instructions (optional)", "note", { ph:"Any preferred contact time or other details", span:true })}
        </div>
        <p class="support-note">Supported operators: <strong>Airtel and Jio</strong>. Vi, BSNL and all other operators are <strong>Not supported yet</strong>.</p>
        <div class="trust-box mt-16">
          <div>${icon("shield")}<span>Bring original, valid documents accepted by the operator for its authorised KYC process. Never submit Aadhaar numbers, OTPs or identity document images in this form or ordinary WhatsApp messages.</span></div>
          <div>${icon("info")}<span>This is an enquiry, not an issued or activated SIM. The operator decides availability, KYC and activation.</span></div>
        </div>
        <label class="check mt-16"><input type="checkbox" data-f="consent"><span>I agree that the shop may contact me about this new SIM enquiry and understand that final KYC is completed through the authorised operator process.</span></label>
        <div class="err" id="consent-err"></div>
        <button class="btn btn-lg btn-block mt-20" type="submit">${icon("sim")} Submit new SIM request</button>
      </form>
      <aside class="premium-card">
        <span class="eyebrow">Before you visit</span><h3 class="h3 mt-8">What to bring for a new SIM</h3>
        <ul class="plan-perks mt-16">
          <li>${icon("check")}<span>Original identity and address proof accepted by your chosen operator</span></li>
          <li>${icon("check")}<span>Your phone and an active contact number</span></li>
          <li>${icon("check")}<span>For eSIM, a compatible device and operator support are required</span></li>
          <li>${icon("check")}<span>Operator KYC, eligibility and stock confirmation</span></li>
        </ul>
        <div class="banner mt-20">${icon("info")}<span>Do not pay a recharge amount to submit a new SIM enquiry. Any SIM charges, plan choice or delivery fee will be explained separately before confirmation.</span></div>
        <a class="btn btn-ghost btn-block mt-16" href="${Shop.adminWhatsAppLink("Hello, I have a question about a new SIM application in Mirbazar.")}" target="_blank" rel="noopener">${icon("whatsapp")} Ask the shop</a>
      </aside>
    </div>
  </section>`;
  return {
    title:"New SIM application — "+s.name,
    html,
    mount(root) {
      $("#sim-form",root).addEventListener("submit", e=>{
        e.preventDefault(); const v=formValues(e.target); const errs={};
        if(!Validate.required(v.name)) errs.name="Enter your full name";
        if(!Validate.required(v.preferredOperator)) errs.preferredOperator="Choose an operator";
        if(!Validate.required(v.state)) errs.state="Enter your state";
        if(!Validate.phone(v.phone)) errs.phone="Enter a valid 10-digit mobile number";
        if(v.whatsapp && !Validate.phone(v.whatsapp)) errs.whatsapp="Enter a valid 10-digit WhatsApp number";
        if(v.email && !Validate.email(v.email)) errs.email="Enter a valid email address";
        if(!Validate.required(v.district)) errs.district="Enter your district";
        if(!Validate.required(v.address)) errs.address="Enter your full address";
        if(!/^\d{6}$/.test(v.pincode||"")) errs.pincode="Enter a valid 6-digit PIN code";
        if(!v.consent){const ce=$("#consent-err",root);ce.textContent="Please accept the contact and KYC notice";ce.classList.add("show");}
        if(Object.keys(errs).length || !v.consent){showErrors(e.target,errs);return;}
        const order={id:uid("TAJ"),type:"sim",status:"pending",createdAt:Date.now(),updatedAt:Date.now(),customer:{name:v.name,phone:v.phone,email:"",address:v.address,city:v.district,state:v.state,pincode:v.pincode},items:[{label:"New SIM application — "+v.preferredOperator,sub:v.connectionType+" · "+v.simFormat+" · "+v.delivery,qty:1,price:0}],amount:0,emi:null,meta:{operator:v.preferredOperator,simFormat:v.simFormat,connectionType:v.connectionType,delivery:v.delivery,whatsapp:v.whatsapp||"",district:v.district,note:v.note||"",requestType:"New SIM connection",marketingOptIn:!!v.marketingOptIn}};
        Store.add(order); toast("New SIM enquiry saved — "+order.id); Shop.openOrderWhatsApp(order, () => { location.hash="#/order/"+order.id; });
      });
    }
  };
};

/* =====================================================================
   VIEW: RECHARGE
   ===================================================================== */
Views.recharge = function () {
  const s = Shop.info();
  const plans = {
    airtel: [
      { price: 349, validity: "28 days", data: "1.5 GB/day", benefits: "Unlimited calls; eligible unlimited 5G; Adobe Express Premium benefit shown on Airtel plan listing" },
      { price: 1199, validity: "84 days", data: "2.5 GB/day", benefits: "Amazon Prime Lite and Airtel Xstream Play benefits are shown on selected plan details" }
    ],
    jio: [
      { price: 349, validity: "28 days", data: "2 GB/day + eligible unlimited 5G", benefits: "Jio's current listing shows additional OTT benefits; check exact subscriptions and eligibility before purchase" },
      { price: 899, validity: "90 days", data: "2 GB/day + 20 GB", benefits: "JioHotstar / Canva-related benefits are shown on the current plan listing; exact entitlement is plan-specific" }
    ],
    vi: [
      { price: 349, validity: "28 days", data: "1.5 GB/day", benefits: "Hero Unlimited: night data, weekend rollover, Data Delight and Vi Movies & TV access subject to current eligibility" },
      { price: 365, validity: "28 days", data: "2 GB/day", benefits: "Vi listing currently shows 12am–6am unlimited data, weekend rollover and Vi Movies & TV access" }
    ],
    bsnl: [
      { price: 219, validity: "28 days", data: "2 GB/day", benefits: "Unlimited voice and 100 SMS/day; Jammu & Kashmir circle listing, subject to current BSNL confirmation" },
      { price: 299, validity: "30 days", data: "3 GB/day", benefits: "Unlimited voice and 100 SMS/day; Jammu & Kashmir circle listing, subject to current BSNL confirmation" }
    ]
  };
  const official = {
    airtel: "https://www.airtel.in/recharge-online",
    jio: "https://www.jio.com/selfcare/plans/mobility/prepaid-plans-list/",
    vi: "https://www.myvi.in/prepaid/online-mobile-recharge",
    bsnl: "https://portal.bsnl.in/myportal/quickrecharge"
  };
  const operators = [
    { id: "airtel", name: "Airtel", color: "#e1262f", mark: "A" },
    { id: "jio", name: "Jio", color: "#0878c9", mark: "J" }
  ];
  const html = `
  <section class="section wrap premium-page">
    <div class="premium-heading">
      <span class="eyebrow">Recharge centre · Mirbazar</span>
      <h1 class="h1 mt-8">Find the <span class="accent">right plan</span> for your number.</h1>
      <p class="lead mt-12">Compare selected operator offers, check OTT and data benefits, then request shop assistance. Final availability and circle pricing must be confirmed by the operator.</p>
    </div>
    <div class="operator-switch" id="plan-operators">
      ${operators.map((o,i)=>`<button class="operator-pill ${i===0?'active':''}" data-plan-op="${o.id}" style="--brand:${o.color}"><span class="operator-mark">${o.mark}</span><span>${o.name}</span></button>`).join("")}
    </div>
    <p class="support-note">Currently supported: Airtel and Jio. Vi, BSNL and other operators are <strong>Not supported yet</strong>.</p>
    <div class="premium-card mt-24">
      <div class="row-between"><div><span class="eyebrow">Featured plan examples</span><h2 class="h2 mt-8" id="operator-title">Airtel plans</h2></div><a class="btn btn-ghost btn-sm" id="official-plan-link" target="_blank" rel="noopener" href="${official.airtel}">View official plans ${icon("external")}</a></div>
      <div class="plan-grid mt-16" id="official-plan-cards"></div>
      <p class="small mt-16">Plan examples checked 22 November 2026. These are not a complete catalogue. Operator offers, OTT entitlements, 5G eligibility and prices can vary by circle, number, account and date. Always verify on the operator's official page before taking payment.</p>
    </div>
    <div class="form-layout mt-24">
      <form class="premium-card" id="rc-form" novalidate>
        <span class="eyebrow">Request a recharge</span><h2 class="h2 mt-8">Recharge details</h2>
        <p class="small mt-8">No recharge is processed by this demo website. Your request is sent to the shop for confirmation.</p>
        <div class="grid-2 mt-24">
          ${F("Operator", "rcOperator", { type:"select", options:operators.map(o=>({v:o.id,t:o.name})) })}
          ${F("Plan type", "rcType", { type:"select", options:[{v:"Prepaid",t:"Prepaid"},{v:"Postpaid enquiry",t:"Postpaid bill enquiry"}] })}
          ${F("Mobile number", "rcNumber", { required:true, ph:"10-digit mobile number", attrs:'inputmode="numeric" maxlength="10"' })}
          ${F("Selected plan / amount (₹)", "rcAmount", { required:true, ph:"Enter plan amount", attrs:'inputmode="decimal"' })}
          ${F("Circle / state", "rcCircle", { val:"Jammu and Kashmir", ph:"Circle / state" })}
          ${F("Payment preference", "payment", { type:"select", options:[{v:"Cash at shop",t:"Cash at shop"},{v:"UPI at shop",t:"UPI at shop"},{v:"Need payment guidance",t:"Need payment guidance"}] })}
          ${F("Plan not listed?", "rcOther", { type:"select", options:[{v:"No",t:"No — selected plan above"},{v:"Yes — custom plan / other amount",t:"Yes — custom plan / other amount"}] })}
          ${TA("Additional instructions (optional)", "rcNote", { span:true, ph:"Mention the plan name or special benefit you want checked" })}
        </div>
        <button class="btn btn-lg btn-block mt-24" type="submit">${icon("zap")} Submit recharge request</button>
      </form>
      <aside class="premium-card plan-side">
        <span class="eyebrow">Good to know</span><h3 class="h3 mt-8">What happens next?</h3>
        <ol class="steps mt-16"><li>Submit your number and preferred plan.</li><li>The shop checks the operator and circle offer.</li><li>You confirm the amount and payment method.</li><li>The request stays pending until recharge is verified.</li></ol>
        <div class="trust-box mt-16"><div>${icon("shield")}<span>Never share OTPs, UPI PINs or card details with the shop.</span></div><div>${icon("info")}<span>OTT subscriptions may have separate eligibility, activation and device limits.</span></div></div>
        <a class="btn btn-ghost btn-block mt-16" href="#/contact">Contact TAJ COMMUNICATION</a>
      </aside>
    </div>
  </section>`;
  return {
    title: "Mobile Recharge — " + s.name,
    html,
    mount(root) {
      let active = "airtel";
      const drawPlans = () => {
        const op = operators.find(x=>x.id===active);
        $("#operator-title",root).textContent = op.name + " plans";
        $("#official-plan-link",root).href = official[active];
        $("#official-plan-cards",root).innerHTML = plans[active].map(p=>`<article class="plan premium-plan"><div class="plan-top"><div><span class="plan-type">${p.validity}</span><div class="plan-name">₹${p.price}</div></div><div class="plan-price">${p.data}</div></div><p class="small mt-12">${p.benefits}</p><button type="button" class="btn btn-sm btn-ghost btn-block mt-16" data-use-plan="${p.price}">Use this plan</button></article>`).join("");
        $("#f-rcOperator",root).value=active;
      };
      $$('[data-plan-op]',root).forEach(btn=>btn.addEventListener('click',()=>{
        active=btn.dataset.planOp; $$('[data-plan-op]',root).forEach(x=>x.classList.toggle('active',x===btn)); drawPlans();
      }));
      $("#official-plan-cards",root).addEventListener('click',e=>{
        const b=e.target.closest('[data-use-plan]'); if(!b)return;
        $("#f-rcAmount",root).value=b.dataset.usePlan; $("#f-rcOther",root).value="No"; toast("Plan amount added to your request");
      });
      $("#f-rcOperator",root).addEventListener('change',e=>{active=e.target.value; $$('[data-plan-op]',root).forEach(x=>x.classList.toggle('active',x.dataset.planOp===active)); drawPlans();});
      drawPlans();
      const showRechargeConfirmation = (order) => {
        // Dedicated recharge modal: does not depend on window.open or the shared order modal.
        document.getElementById("taj-confirm-modal")?.remove();
        const details = [
          ["Reference", order.id], ["Operator", order.meta.operator],
          ["Recharge type", order.meta.mode], ["Mobile number", order.meta.number],
          ["Circle / state", order.customer.state], ["Amount", "₹" + Number(order.amount).toLocaleString("en-IN")],
          ["Payment preference", order.meta.payment], ["Plan choice", order.items[0].label],
          ["Instructions", order.meta.note || "None"], ["Status", "Pending shop confirmation"]
        ];
        const message = Shop.orderWhatsAppText(order);
        const waUrl = Shop.adminWhatsAppLink(message);
        const modal = document.createElement("div");
        modal.id = "taj-confirm-modal";
        modal.setAttribute("role", "presentation");
        modal.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:rgba(20,8,11,.78);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;overflow:auto";
        const safe = (value) => esc(value == null ? "" : value);
        modal.innerHTML = `<section role="dialog" aria-modal="true" aria-labelledby="taj-recharge-confirm-title" style="width:min(540px,100%);max-height:94vh;overflow:auto;background:#fff;color:#241b1d;border:2px solid #c8102e;border-radius:20px;padding:18px;box-shadow:0 22px 70px #0008;box-sizing:border-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><div><div style="font-size:12px;font-weight:900;letter-spacing:.12em;color:#c8102e">TAJ COMMUNICATION</div><h2 id="taj-recharge-confirm-title" style="font-size:22px;color:#8b1026;margin:5px 0">Recharge request submitted</h2></div><button type="button" id="taj-recharge-close" aria-label="Close" style="width:40px;height:40px;border-radius:50%;border:1px solid #edc5cc;background:#fff5f6;color:#8b1026;font-size:24px">×</button></div>
          <p style="font-size:14px;line-height:1.5;color:#57494c">Please review your recharge details. Tap the WhatsApp button below to send this request to the TAJ shop order desk.</p>
          <div style="background:#fff7f8;border:1px solid #f0c5cd;border-left:4px solid #c8102e;border-radius:12px;padding:12px;margin:12px 0"><div style="font-size:11px;color:#a20d29;font-weight:900;letter-spacing:.08em">REQUEST SUMMARY</div><div style="font-size:18px;font-weight:850;margin-top:5px">${safe(order.items[0].label)}</div><div style="font-size:13px;margin-top:5px">Reference: <strong>${safe(order.id)}</strong></div><div style="font-size:13px;margin-top:3px">Mobile: <strong>${safe(order.meta.number)}</strong></div><div style="font-size:13px;margin-top:3px">Amount: <strong>₹${Number(order.amount).toLocaleString("en-IN")}</strong></div></div>
          <details open style="border:1px solid #ead6da;border-radius:12px;padding:11px;margin:0 0 14px"><summary style="font-weight:850;color:#97132b;cursor:pointer">More details and contact</summary><div style="display:grid;gap:7px;margin-top:10px">${details.map(([k,v])=>`<div style="display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #f3e7e9;padding:5px 0;font-size:13px"><span style="color:#6b5b5e">${safe(k)}</span><strong style="text-align:right;overflow-wrap:anywhere">${safe(v)}</strong></div>`).join("")}</div><div style="font-size:13px;line-height:1.7;border-top:1px solid #f0dfe2;margin-top:10px;padding-top:9px"><strong style="color:#8b1026">TAJ COMMUNICATION · Mirbazar</strong><br>Shop WhatsApp: +91 77808 12646</div></details>
          <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:9px"><button type="button" id="taj-recharge-edit" style="border:1px solid #c8102e;color:#8b1026;background:#fff;border-radius:40px;padding:13px 8px;font-weight:800">Edit details</button><a id="taj-recharge-wa" href="${safe(waUrl)}" target="_blank" rel="noopener noreferrer" style="display:flex;align-items:center;justify-content:center;text-align:center;text-decoration:none;border-radius:40px;padding:13px 8px;background:#c8102e;color:#fff;font-weight:900">Send to shop on WhatsApp</a></div>
          <p style="font-size:11px;color:#75696b;line-height:1.5;margin:10px 2px 0">WhatsApp opens with the request details filled in. Please press Send in WhatsApp. Your recharge remains pending until the shop confirms it.</p></section>`;
        document.body.appendChild(modal);
        const close = () => modal.remove();
        modal.querySelector("#taj-recharge-close").addEventListener("click", close);
        modal.querySelector("#taj-recharge-edit").addEventListener("click", () => { close(); root.querySelector('[data-f="rcNumber"]')?.focus(); });
        modal.addEventListener("click", event => { if (event.target === modal) close(); });
        modal.querySelector("#taj-recharge-wa").addEventListener("click", (event) => {
          // Keep navigation attached to the visitor's tap so Android/Chrome can
          // hand the wa.me URL to WhatsApp instead of blocking a scripted popup.
          const link = event.currentTarget;
          link.href = waUrl;
          link.removeAttribute("target");
          toast("Opening WhatsApp with your recharge details. Press Send in WhatsApp.");
        });
        modal.querySelector("#taj-recharge-close").focus();
      };
      $("#rc-form",root).addEventListener('submit',e=>{
        e.preventDefault();
        const form = e.currentTarget;
        const v=formValues(form); const errs={};
        if(!Validate.phone(v.rcNumber)) errs.rcNumber="Enter a valid 10-digit mobile number";
        if(!(Number(v.rcAmount)>0)) errs.rcAmount="Enter a valid positive amount";
        if(Object.keys(errs).length){showErrors(form,errs);return;}
        const op=operators.find(x=>x.id===v.rcOperator)||operators[0]; const amount=Number(v.rcAmount);
        const order={id:uid(),type:"recharge",status:"pending",createdAt:Date.now(),updatedAt:Date.now(),customer:{name:"Recharge customer",phone:v.rcNumber,email:"",address:"",city:"",state:v.rcCircle,pincode:""},items:[{label:op.name+" "+v.rcType+" recharge — ₹"+amount,sub:"Mobile "+v.rcNumber+(v.rcOther&&v.rcOther!=="No"?" · Custom / other plan":""),qty:1,price:amount}],amount,emi:null,meta:{operator:op.name,number:v.rcNumber,payment:v.payment,mode:v.rcType,note:(v.rcOther||"")+" "+(v.rcNote||""),marketingOptIn:!!v.marketingOptIn}};
        try {
          Store.add(order);
          Promise.resolve(window.TAJ_LAST_ORDER_PROMISE).then(()=>showRechargeConfirmation(order)).catch(error=>{toast("Cloud save failed; continuing to WhatsApp. This request may not appear in the shared shop order list. "+(error.message||""),"err");showRechargeConfirmation(order)});
        } catch (error) {
          console.error("Recharge submit failed:", error);
          toast("Could not save or display the recharge request. Please check browser storage and try again.", "err");
        }
      });
    }
  };
};

/* =====================================================================
   VIEW: PHONE CATALOGUE
   ===================================================================== */
Views.phones = function () {
  const s = Shop.info();
  const brands = ["Samsung","Redmi","OPPO","vivo","iPhone","Infinix"];
  const html = `
  <section class="section wrap">
    <div class="section-head">
      <div><span class="eyebrow">TAJ COMMUNICATION</span><h1 class="h2">Smartphone catalogue</h1><p class="sub lead">Choose a brand and model. Contact us on WhatsApp for current prices and availability.</p></div>
    </div>
    <div class="card filter-card mt-24">
      <div class="grid-2">
        <div class="field"><label for="f-search">Search phone name</label><input class="input" id="f-search" type="search" placeholder="Search model…"></div>
        <div class="field"><label for="f-brand">Manufacturer</label><select class="input select" id="f-brand"><option value="">All manufacturers</option>${brands.map(b=>`<option value="${b}">${b}</option>`).join("")}</select></div>
      </div>
    </div>
    <div class="row-between mt-16" style="margin-bottom:16px"><span class="small" id="ph-count"></span><span class="badge completed">Price & details on WhatsApp</span></div>
    <div class="phone-grid" id="ph-grid"></div><div id="ph-empty"></div>
  </section>`;
  return { title:"Phones — "+s.name, html, mount(root) {
    const grid=$("#ph-grid",root),count=$("#ph-count",root),empty=$("#ph-empty",root);
    const savedQuery=sessionStorage.getItem("taj.catalogue.search")||"";
    if(savedQuery){$("#f-search",root).value=savedQuery;sessionStorage.removeItem("taj.catalogue.search");}
    const render=()=>{
      const q=$("#f-search",root).value.trim().toLowerCase();
      const brand=$("#f-brand",root).value;
      const list=allPhones().filter(p=>p.availability!=="hidden").filter(p=>(!brand||p.brand===brand)&&(!q||(p.brand+" "+p.model).toLowerCase().includes(q)));
      grid.innerHTML=list.map(phoneCard).join("");
      count.textContent=list.length+" phone model"+(list.length===1?"":"s");
      empty.innerHTML=list.length?"":`<div class="empty">${icon("search")}<div class="h3">No phone found</div><p class="small mt-8">Ask us on WhatsApp about this model or a new launch.</p><a class="btn btn-sm btn-wa mt-16" href="${Shop.whatsappLink("Hi TAJ COMMUNICATION, please help me find a phone model.")}" target="_blank" rel="noopener">Ask on WhatsApp</a></div>`;
    };
    $("#f-search",root).addEventListener("input",render);
    $("#f-brand",root).addEventListener("change",render);
    render();
  }};
};

/* =====================================================================
   VIEW: PHONE DETAIL
   ===================================================================== */
Views.phoneDetail = function (id) {
  const s = Shop.info();
  const p = findPhone(id) || allPhones()[0];
  const status = p.availability === "pre-order" ? "Pre-order · upcoming launch" : p.availability === "out-of-stock" ? "Out of stock" : p.availability === "hidden" ? "Not currently listed" : "Available · confirm with shop";
  const html = `
  <section class="section wrap">
    <a class="link-more back-link" href="#/phones">${icon("arrowRight")} Back to all phones</a>
    <div class="grid-2 mt-24" style="align-items:center;gap:28px">
      <div class="phone-art phone-art-lg" style="height:380px;border-radius:var(--r-lg);background:linear-gradient(160deg,${p.accent||"#b99b65"}2e,#eceff1);position:relative">
        ${p.imageUrl ? `<img class="phone-product-photo phone-product-photo-lg" src="${esc(p.imageUrl)}" alt="${esc(p.brand+" "+p.model)} product photo">` : phoneArt(p)}
        <span class="phone-tag" style="top:18px;left:18px">${esc(p.brand)}</span>
      </div>
      <div class="card">
        <div class="phone-brand">TAJ COMMUNICATION · PHONE CATALOGUE</div>
        <h1 class="h2" style="margin:8px 0 12px">${esc(p.model)}</h1>
        <span class="badge ${p.availability==="out-of-stock"?"pending":"completed"}">${status}</span>
        <p class="mt-16" style="color:var(--text-2)">Contact our shop for the latest price, colour options, availability, offers and purchase details.</p>
        <div class="row mt-24" style="gap:10px;flex-wrap:wrap">
          <a class="btn btn-lg" href="#/checkout/${encodeURIComponent(p.id)}">${icon("shoppingBag")} Order this phone</a>
          <button class="btn btn-lg btn-wa" type="button" id="taj-phone-enquiry">${icon("whatsapp")} Ask on WhatsApp</button>
          <a class="btn btn-lg btn-ghost" href="#/phones">Browse more phones</a>
        </div>
      </div>
    </div>
  </section>`;
  return { title: p.model + " — " + s.name, html, mount(root) {
    const button=root.querySelector("#taj-phone-enquiry");
    if(!button)return;
    button.addEventListener("click",async()=>{
      if(button.disabled)return;
      button.disabled=true;button.textContent="Preparing your request…";
      try{
        const session=await window.TAJ_AUTH?.session();
        if(!session?.user){sessionStorage.setItem("taj.afterLogin",location.hash||("#/phones/"+p.id));toast("Please login or create your account before sending a tracked phone enquiry.");location.hash="#/login";return;}
        const profile=await window.TAJ_AUTH.profile();
        const name=String(profile?.display_name||session.user.user_metadata?.display_name||session.user.user_metadata?.name||"").trim();
        const phone=String(profile?.phone||session.user.user_metadata?.phone||"").replace(/\D/g,"").slice(-10);
        if(!name||! /^[6-9]\d{9}$/.test(phone)){
          toast("Your account needs a name and valid contact mobile number before this enquiry can be saved.","err");
          location.hash="#/account";return;
        }
        const order={id:uid("TAJ"),type:"phone",status:"pending",createdAt:Date.now(),updatedAt:Date.now(),
          customer:{name,phone,email:session.user.email||"",city:profile?.city||"",state:profile?.state||""},
          items:[{label:p.brand+" "+p.model+" phone enquiry",sub:(p.variant||"Price and availability enquiry")+" · "+(p.availability||"availability to confirm"),qty:1,price:Number(p.price||0)}],
          amount:Number(p.price||0),emi:null,
          meta:{requestType:"Phone enquiry",sourcePage:"#/phones/"+p.id,enquiryChannel:"WhatsApp",marketingOptIn:false}};
        Store.add(order);
        await Shop.openOrderWhatsApp(order,()=>{location.hash="#/order/"+order.id});
      }catch(error){console.error("TAJ phone enquiry:",error);toast(error?.message||"Could not prepare the phone enquiry. Please try again.","err");}
      finally{button.disabled=false;button.textContent="Ask on WhatsApp";}
    });
  }};
};

/* =====================================================================
   VIEW: CHECKOUT (full payment)
   ===================================================================== */
Views.checkout = function (id) {
  const s = Shop.info();
  const p = findPhone(id) || allPhones()[0];

  const html = `
  <section class="section wrap">
    <a class="link-more" href="#/phones/${p.id}">${icon("arrowRight")} Back to ${esc(p.model)}</a>
    <div class="section-head mt-24">
      <div>
        <span class="eyebrow">Checkout</span>
        <h2 class="h2 mt-8">Order ${esc(p.model)}</h2>
        <p class="sub lead">Reserve it now — we will call to confirm payment and delivery.</p>
      </div>
    </div>

    <div class="form-layout">
      <form class="card" id="co-form" novalidate>
        <div class="card-head">
          <h3>Your details</h3>
          <p>Exact delivery details so the phone reaches the right person.</p>
        </div>
        <fieldset>
          <legend>Contact</legend>
          <div class="grid-2">
            ${F("Full name", "name", { required: true, ph: "As per ID proof" })}
            ${F("Mobile number", "phone", { required: true, ph: "10-digit mobile", attrs: 'inputmode="numeric" maxlength="10"' })}
            ${F("Email", "email", { type: "email", ph: "Enter your email address", span: true })}
          </div>
        </fieldset>
        <fieldset>
          <legend>Delivery</legend>
          <div class="grid-2">
            ${TA("Full address", "address", { required: true, ph: "House, street, area, landmark", span: true })}
            ${cityDistrictSelect("city")}
            ${F("PIN code", "pincode", { required: true, attrs: 'inputmode="numeric" maxlength="6"' })}
            ${stateSelect("state", "Jammu and Kashmir")}
            ${F("Delivery method", "delivery", {
              type: "select",
              options: [{ v: "Home delivery", t: "Home delivery (₹30)" }, { v: "Pickup from shop", t: "Pickup from shop" }]
            })}
          </div>
        </fieldset>
        <fieldset>
          <legend>Payment</legend>
          <div class="grid-2">
            ${F("Payment mode", "payment", {
              type: "select",
              options: [{ v: "UPI", t: "UPI (shop UPI id shown on the bill)" }, { v: "Cash at counter", t: "Cash at counter" }, { v: "Card", t: "Debit / credit card" }]
            })}
            ${F("Do you have an old phone to exchange?", "exchange", { type: "select", options: [{ v: "No", t: "No" }, { v: "Yes", t: "Yes — please call me" }] })}
            ${F("Finance option (optional)", "financeOption", { type: "select", options: [{v:"No, full payment",t:"No — full payment"},{v:"Yes, ask me about EMI",t:"Yes — ask me about EMI"},{v:"Not sure",t:"Not sure yet"}] })}
            ${F("Preferred finance provider (optional)", "financeProvider", { ph: "Enter a provider if you already have one in mind" })}
            ${F("Preferred tenure (optional)", "financeTenure", { type: "select", options: [{v:"",t:"No preference"},{v:"6",t:"6 months"},{v:"9",t:"9 months"},{v:"12",t:"12 months"},{v:"18",t:"18 months"},{v:"24",t:"24 months"},{v:"36",t:"36 months"}] })}
            ${TA("Note for the shop", "note", { ph: "Optional" })}
          </div>
        </fieldset>
        <label class="check mt-8">
          <input type="checkbox" data-f="consent">
          <span>${Number(p.price)>0?`I understand the listed price is ${money(p.price)} and accept the shop's warranty &amp; return policy.`:"I understand the shop must confirm the final price, stock, warranty and delivery before I decide."}</span>
        </label>
        <div class="err" id="co-consent-err"></div>
        <button class="btn btn-lg btn-block mt-16" type="submit">${icon("checkCircle")} Place order</button>
      </form>

      <aside class="summary">
        <div class="card">
          <span class="eyebrow">Order summary</span>
          <div class="summary-list">
            <div class="summary-row"><span>Model</span><b>${esc(p.model)}</b></div>
            <div class="summary-row"><span>Variant</span><b>${esc(p.variant)}</b></div>
            <div class="summary-row"><span>Colour</span><b>${esc(p.color)}</b></div>
            <div class="summary-row"><span>Warranty</span><b>${esc(p.warranty||"Confirm with shop")}</b></div>
          </div>
          <div class="summary-total"><span>${Number(p.price)>0?"Listed price":"Final price"}</span><b>${Number(p.price)>0?money(p.price):"To be confirmed"}</b></div>
          <div class="trust-box">
            <div>${icon("shield")}<span>Brand-new sealed product with GST invoice.</span></div>
            <div>${icon("truck")}<span>Delivery availability and timing are confirmed by the shop.</span></div>
          </div>
        </div>
      </aside>
    </div>
  </section>`;

  return {
    title: "Checkout — " + p.model,
    html,
    mount(root) {
      $("#co-form", root).addEventListener("submit", (e) => {
        e.preventDefault();
        const v = formValues(e.target);
        const errs = {};
        if (!Validate.required(v.name)) errs.name = "Please enter your name";
        if (!Validate.phone(v.phone)) errs.phone = "Enter a valid 10-digit mobile number";
        if (v.email && !Validate.email(v.email)) errs.email = "Enter a valid email address";
        if (!Validate.required(v.address)) errs.address = "Delivery address is required";
        if (!Validate.required(v.city)) errs.city = "City is required";
        if (!/^\d{6}$/.test(v.pincode)) errs.pincode = "Enter a valid 6-digit PIN code";
        if (!v.consent) { const ce = $("#co-consent-err", root); ce.textContent = "Please accept the terms"; ce.classList.add("show"); }
        if (Object.keys(errs).length || !v.consent) { showErrors(e.target, errs); return; }

        const order = {
          id: uid("TAJ"), type: "phone", status: "pending", createdAt: Date.now(), updatedAt: Date.now(),
          customer: { name: v.name, phone: v.phone, email: v.email || "", address: v.address, city: v.city, state: v.state, pincode: v.pincode },
          items: [{ label: p.model, sub: p.variant + " · " + p.color, qty: 1, price: p.price }],
          amount: p.price, emi: null,
          meta: { phoneId: p.id, payment: v.payment, delivery: v.delivery, exchange: v.exchange, financeOption: v.financeOption || "No preference", financeProvider: v.financeProvider || "", financeTenure: v.financeTenure || "", note: v.note, marketingOptIn: !!v.marketingOptIn, requestChannel: "Website phone order" }
        };
        Store.add(order);
        Shop.openOrderWhatsApp(order);
        toast("Order placed — " + order.id);
        location.hash = "#/order/" + order.id;
      });
    }
  };
};

/* =====================================================================
   VIEW: EMI APPLICATION
   ===================================================================== */
Views.apply = function (id) {
  const s = Shop.info();
  const availablePhones = allPhones();
  const p = findPhone(id) || availablePhones.find((x) => x.emi) || availablePhones[0];
  const emi = p.emi || { down: 2000, months: 24, monthly: Math.round(p.price / 24) };
  const docs = s.documents && s.documents.emi ? s.documents.emi : [];
  const tenures = [6, 12, 18, 24, 36];

  const html = `
  <section class="section wrap emi-page">
    <div class="section-head emi-page-head">
      <div>
        <span class="eyebrow">TAJ COMMUNICATION · PHONE FINANCE</span>
        <h2 class="h2 mt-8">Buy a phone in monthly instalments</h2>
        <p class="sub lead">Choose your phone and plan. Your estimated EMI updates automatically.</p>
      </div>
      <a class="link-more" href="#/phones">Change phone ${icon("arrowRight")}</a>
    </div>

    <div class="form-layout emi-layout">
      <div class="stack emi-main" style="gap:18px">
        <div class="card emi-step-card">
          <div class="card-head">
            <div class="emi-step-title"><span class="emi-step-number">1</span><div><h3>Pick your phone &amp; plan</h3><p>Choose a phone and preferred tenure. The shop will confirm finance terms.</p></div></div>
          </div>
          <div class="grid-2">
            ${F("Phone model", "phoneModel", {
              type: "select", required: true,
              options: availablePhones.map((x) => ({ v: x.id, t: x.model + " — " + x.variant + " (" + money(x.price) + ")", sel: x.id === p.id }))
            })}
            ${F("Tenure", "tenure", { type: "select", required: true, options: tenures.map((t) => ({ v: String(t), t: t + " months", sel: t === emi.months })) })}
            ${F("Preferred finance provider (optional)", "financeProvider", { type:"select", options:[{v:"",t:"Let the shop recommend"}, ...["DMI Finance","Chola Finance","TVS Credit","Bajaj Finance","Axio Finance","Other Finance Provider"].map(x=>({v:x,t:x}))] })}
          </div>
          <div class="emi-quick-actions">
            <span class="small">Have a question before applying?</span>
            <a class="btn btn-sm btn-wa" id="emi-ask-top" href="#" target="_blank" rel="noopener">${icon("whatsapp")} Ask about this plan</a>
          </div>
          <div class="banner mt-16">${icon("info")}<span>${esc(s.policies.emi)} No down payment or EMI is promised here. The shop will confirm available terms after reviewing your enquiry.</span></div>
        </div>

        <aside class="summary emi-summary-card" aria-live="polite">
          <div class="card emi-summary-inner">
            <div class="emi-summary-heading"><span class="eyebrow">YOUR EMI SUMMARY</span><span class="emi-live-pill">Shop confirmation</span></div>
            <div class="summary-list">
              <div class="summary-row"><span>Phone</span><b id="emi-model">${esc(p.model)}</b></div>
              <div class="summary-row"><span>Phone price</span><b id="emi-price">${money(p.price)}</b></div>
              <div class="summary-row"><span>Requested tenure</span><b id="emi-tenure">${emi.months} months</b></div>
              <div class="summary-row"><span>Finance provider</span><b id="emi-provider">To be confirmed</b></div>
            </div>
            <div class="summary-total"><span>Down payment &amp; monthly EMI</span><b>To be confirmed by the shop team</b></div>
            <div class="small mt-8" id="emi-total">The shop will discuss available finance terms with you before you decide.</div>
            <div class="trust-box">
              <div>${icon("fileText")}<span><strong>Documents &amp; verification</strong><br>${docs.map((d) => esc(d)).join(" · ")}</span></div>
              <div>${icon("shield")}<span>Do not send PAN, Aadhaar, OTPs or identity documents in this form or ordinary WhatsApp messages. Use only the finance provider’s authorised secure process.</span></div>
              <div>${icon("clock")}<span>Charges, eligibility and approval timelines are confirmed by the finance provider.</span></div>
            </div>
          </div>
        </aside>

        <form class="card emi-step-card" id="emi-form" novalidate>
          <div class="card-head">
            <div class="emi-step-title"><span class="emi-step-number">2</span><div><h3>Your contact &amp; delivery details</h3><p>TAJ COMMUNICATION will use these details to follow up on your enquiry.</p></div></div>
          </div>
          <div class="banner mt-16">${icon("shield")}<span>For your privacy, this demo does not collect PAN, Aadhaar, income documents or OTPs. Complete verification only through the finance provider’s authorised process.</span></div>
          <fieldset>
            <legend>Applicant details</legend>
            <div class="grid-2">
              ${F("Full name", "name", { required: true, ph: "Enter your full name" })}
              ${F("Mobile number", "phone", { required: true, ph: "10-digit mobile number", attrs: 'inputmode="numeric" maxlength="10"' })}
              ${F("Email (optional)", "email", { type: "email", ph: "Enter your email address" })}
              ${TA("Full address", "address", { required: true, ph: "House, street, area, landmark", span: true })}
              ${cityDistrictSelect("city")}
              ${F("PIN code", "pincode", { required: true, attrs: 'inputmode="numeric" maxlength="6"' })}
              ${stateSelect("state", "Jammu and Kashmir")}
            </div>
          </fieldset>
          <label class="check mt-8"><input type="checkbox" data-f="consent"><span>I agree that TAJ COMMUNICATION may contact me about this finance enquiry. I will complete identity or credit checks only through the finance provider’s authorised process.</span></label>
          <div class="err" id="emi-consent-err"></div>
          <button class="btn btn-lg btn-block mt-16 emi-submit" type="submit">${icon("whatsapp")} Submit enquiry &amp; continue to WhatsApp</button>
          <p class="small emi-submit-note">A reference number and receipt are created. Review the confirmation popup, then continue to WhatsApp and press Send.</p>
        </form>
      </div>
    </div>
  </section>`;

  return {
    title: "EMI application — " + s.name,
    html,
    mount(root) {
      const modelSel = $('[data-f="phoneModel"]', root);
      const tenureSel = $('[data-f="tenure"]', root);
      const askLink = $("#emi-ask-top", root);
      const providerSelect = $('[data-f="financeProvider"]', root);

      const calc = () => {
        const phone = findPhone(modelSel.value) || p;
        const months = Number(tenureSel.value) || 24;
        const provider = providerSelect.value;
        $("#emi-model", root).textContent = phone.model;
        $("#emi-price", root).textContent = money(phone.price);
        $("#emi-tenure", root).textContent = months + " months";
        $("#emi-provider", root).textContent = provider || "To be confirmed";
        $("#emi-total", root).textContent = "The shop will discuss available finance terms with you before you decide.";
        const askText = ["Hello TAJ COMMUNICATION, I have a question about a phone finance plan.", "Phone: " + phone.model, "Variant: " + phone.variant, "Listed price: " + money(phone.price), "Requested tenure: " + months + " months", "Preferred finance provider: " + (provider || "Please recommend"), "Please explain available down payment and monthly EMI options.", "I have not submitted an application yet."].join("\n");
        askLink.href = Shop.adminWhatsAppLink(askText);
        return { phone, months, provider };
      };
      modelSel.addEventListener("change", calc);
      tenureSel.addEventListener("change", calc);
      providerSelect.addEventListener("change", calc);
      calc();

      $("#emi-form", root).addEventListener("submit", (e) => {
        e.preventDefault();
        const v = formValues(e.target);
        const errs = {};
        const c = calc();
        if (!Validate.required(v.name)) errs.name = "Please enter your full name";

        if (!Validate.phone(v.phone)) errs.phone = "Enter a valid 10-digit mobile number";
        if (v.email && !Validate.email(v.email)) errs.email = "Enter a valid email address";
        if (!Validate.required(v.address)) errs.address = "Address is required";
        if (!Validate.required(v.city)) errs.city = "Please select a district";
        if (!/^\d{6}$/.test(v.pincode)) errs.pincode = "Enter a valid 6-digit PIN code";
        if (!v.consent) { const ce = $("#emi-consent-err", root); ce.textContent = "Please accept the terms"; ce.classList.add("show"); }
        if (Object.keys(errs).length || !v.consent) { showErrors(e.target, errs); return; }

        const order = {
          id: uid("TAJ"), type: "emi", status: "pending", createdAt: Date.now(), updatedAt: Date.now(),
          customer: { name: v.name, phone: v.phone, email: v.email || "", address: v.address, city: v.city, state: v.state, pincode: v.pincode },
          items: [{ label: c.phone.model + " (phone finance enquiry)", sub: c.phone.variant + " · requested tenure: " + c.months + " months", qty: 1, price: c.phone.price }],
          amount: c.phone.price,
          emi: null,
          meta: { phoneId: c.phone.id, financeProvider: c.provider || "Shop to recommend", financeTenure: c.months, enquiryChannel: "WhatsApp", financeTerms: "Down payment and monthly EMI to be quoted by the shop team", marketingOptIn: !!v.marketingOptIn }
        };
        Store.add(order);
        toast("Application reference " + order.id + " created. Please review and confirm the WhatsApp message.");
        Shop.openOrderWhatsApp(order, () => { location.hash = "#/order/" + order.id; });
      });
    }
  };
};

/* =====================================================================
   VIEW: TRACK ORDER
   ===================================================================== */
Views.track = function () {
  const s = Shop.info();
  const orders = Store.all().filter(o => !o.cloudOrderId);

  const html = `
  <section class="section wrap">
    <div class="section-head">
      <div>
        <span class="eyebrow">Track &amp; history</span>
        <h2 class="h2 mt-8">Where is my order?</h2>
        <p class="sub lead">Enter the order ID from your receipt, or the mobile number you ordered with.</p>
      </div>
      <a class="btn btn-wa" target="_blank" rel="noopener" href="${Shop.whatsappLink("Hi, I want to check my order status.")}">${icon("whatsapp")} Check on WhatsApp</a>
    </div>

    <div class="card">
      <div class="grid-2" style="align-items:end">
        ${F("Order ID or tracking reference", "orderId", { ph: "TAJ-2026-ABCDEFG or TAJ-TRK-12345678" })}
        ${F("Or mobile number", "trackPhone", { ph: "10-digit number", attrs: 'inputmode="numeric" maxlength="10"' })}
      </div>
      <div class="row mt-16">
        <button class="btn" id="track-go">${icon("search")} Find my order</button>
        <span class="small" id="track-msg"></span>
      </div>
    </div>

    <div class="mt-24" id="track-results"></div>

    ${
      orders.length
        ? `<div class="section-head mt-32"><div><span class="eyebrow">This device</span>
             <h3 class="h3 mt-8">${orders.length} order${orders.length === 1 ? "" : "s"} placed from this device</h3></div>
           </div>
           <div class="stack" id="device-orders">
             ${orders.map((o) => `<div class="card">
               <div class="row-between">
                 <div>
                   <span class="mono" style="font-weight:700">${esc(o.id)}</span>
                   <div class="small">${esc((o.items[0] || {}).label || o.type)} · ${window.fmtDate(o.createdAt)}</div>
                 </div>
                 <span class="badge ${esc(o.status)}">${esc(o.status)}</span>
               </div>
               <div class="row mt-16" style="gap:8px">
                 <a class="btn btn-sm btn-ghost" href="#/order/${o.id}">View receipt</a>
                 <a class="btn btn-sm btn-ghost" href="#/track">Track status</a>
               </div>
             </div>`).join("")}
           </div>`
        : `<div class="empty mt-24">${icon("package")}<div class="h3">No orders on this device yet</div>
             <p class="small mt-8">Orders placed on this phone or browser will show up here with live status.</p>
             <a class="btn btn-sm mt-16" href="#/sim">Start with a SIM</a></div>`
    }
  </section>`;

  return {
    title: "Track order — " + s.name,
    html,
    mount(root) {
      const results = $("#track-results", root);
      const msg = $("#track-msg", root);

      const card = (o) => `<div class="card">
        <div class="row-between">
          <div>
            <span class="eyebrow">${esc(o.type === "emi" ? "EMI application" : o.type === "sim" ? "SIM application" : o.type === "recharge" ? "Recharge" : "Phone order")}</span>
            <h3 class="h3 mt-8">${esc((o.items[0] || {}).label || o.id)}</h3>
            <div class="small mono mt-8">${esc(o.id)} · ${window.fmtDate(o.createdAt)}</div>
            <div class="small mono mt-8">Tracking reference: ${esc(o.trackingNumber||'Awaiting assignment')}</div>
          </div>
          <span class="badge ${esc(o.status)}">${esc(o.status)}</span>
        </div>
        <div class="divider"></div>
        <div class="grid-2" style="gap:24px;align-items:start">
          <div>${timelineHtml(o)}</div>
          <div>
            <div class="summary-list">
              <div class="summary-row"><span>Amount</span><b>${window.money(o.amount)}</b></div>
              ${o.emi ? `<div class="summary-row"><span>EMI</span><b>${window.money(o.emi.monthly)} × ${o.emi.months}</b></div>` : ""}
              <div class="summary-row"><span>Customer</span><b>${esc(o.customer.name)}</b></div>
              <div class="summary-row"><span>Contact</span><b>${esc(o.customer.phone)}</b></div>
            </div>
            <div class="row mt-16" style="gap:8px">
              <a class="btn btn-sm" href="#/order/${o.id}">${icon("fileText")} Receipt</a>
              <a class="btn btn-sm btn-ghost" href="${Shop.whatsappLink("Hi, about my order " + o.id)}" target="_blank" rel="noopener">${icon("whatsapp")} Ask</a>
            </div>
          </div>
        </div>
      </div>`;

      const cloudCard = (o) => `<div class="card taj-track-cloud-card">
        <div class="row-between"><div><span class="eyebrow">Online ${esc(o.order_type || "shop")} request</span><h3 class="h3 mt-8">${esc(o.item_summary || o.public_reference || "TAJ request")}</h3>
        <div class="small mono mt-8">Reference: ${esc(o.public_reference || o.id)}</div><div class="small mono mt-8">Tracking: ${esc(o.tracking_code || "Not assigned yet")}</div>
        <div class="small mt-8">Placed: ${o.created_at ? window.fmtDate(o.created_at) : "—"} · Amount: ${o.amount == null ? "To be confirmed" : window.money(o.amount)}</div></div><span class="badge ${esc(o.status || "pending")}">${esc(o.status || "pending")}</span></div>
        <p class="small mt-12">This is a shared shop request linked to your signed-in TAJ account.</p><a class="btn btn-sm mt-8" href="#/account">Open account and messages</a></div>`;
      const run = async () => {
        const id = $('[data-f="orderId"]', root).value.trim().toUpperCase();
        const ph = $('[data-f="trackPhone"]', root).value.replace(/\D/g, "");
        let found = [], cloudFound = [];
        if (!id && !ph) {
          msg.innerHTML = `<span style="color:var(--danger)">Enter an order ID or mobile number</span>`;
          results.innerHTML = "";
          return;
        }
        const local = Store.all().filter(o => !o.cloudOrderId);
        if (id) {
          const o = local.find(x => String(x.id).toUpperCase() === id || String(x.trackingNumber || "").toUpperCase() === id || String(x.localReference || "").toUpperCase() === id);
          found = o ? [o] : [];
        } else {
          found = Store.byPhone(ph).filter(o => !o.cloudOrderId);
        }
        try {
          if (window.TAJ_AUTH && window.TAJ_ORDERS) {
            const session = await window.TAJ_AUTH.session();
            if (session) {
              const online = await window.TAJ_ORDERS.mine();
              cloudFound = id
                ? online.filter(o => [o.public_reference, o.tracking_code, o.id, o.order_details?.local_reference].some(v => String(v || "").toUpperCase() === id))
                : online.filter(o => String(o.customer_phone || "").replace(/\D/g, "").slice(-10) === ph);
            }
          }
        } catch (error) {
          console.warn("TAJ online tracking lookup:", error.message);
        }
        const total = found.length + cloudFound.length;
        msg.innerHTML = total ? `<span>${total} order(s) found</span>` : `<span style="color:var(--danger)">No matching order was found in this device or your signed-in online account.</span>`;
        results.innerHTML = cloudFound.map(cloudCard).join("") + found.map(card).join("");
      };
      $("#track-go", root).addEventListener("click", run);
      $$("input", root).forEach((i) => i.addEventListener("keydown", (e) => { if (e.key === "Enter") run(); }));
    }
  };
};

/* =====================================================================
   VIEW: RECEIPT
   ===================================================================== */
Views.receipt = function (id) {
  const s = Shop.info();
  const o = Store.get(id);

  if (!o) {
    return {
      title: "Order not found — " + s.name,
      html: `<section class="section wrap"><div class="notfound">
        <h2>404</h2>
        <h3 class="h3">We could not find that order</h3>
        <p class="lead mt-8">Check the order ID on your receipt, or call the shop and we will look it up.</p>
        <div class="row mt-24" style="justify-content:center">
          <a class="btn" href="#/track">${icon("search")} Track an order</a>
          <a class="btn btn-ghost" href="tel:+917780812646">${icon("phoneCall")} Call shop</a>
        </div>
      </div></section>`,
      mount() {}
    };
  }

  const typeLabel = { sim: "SIM service request", recharge: "Recharge request", phone: "Phone order", emi: "EMI application" }[o.type] || "Order";
  const stages = window.STAGES[o.type] || [];
  const stage = stages.find((x) => x.key === o.status);
  const waText = Shop.orderWhatsAppText(o);
  const receiptProduct = (o.meta?.phoneId && window.Catalogue) ? allPhones().find(p => String(p.id) === String(o.meta.phoneId)) : null;
  const hasProductPhoto = !!(receiptProduct && receiptProduct.imageUrl);

  const html = `
  <section class="section wrap">
    <div class="row-between" style="margin-bottom:20px">
      <div>
        <span class="eyebrow">${esc(typeLabel)}</span>
        <h2 class="h2 mt-8">Request saved</h2>
        <p class="lead mt-8">Your request is saved on this device. Send the prepared WhatsApp message to notify the shop. Keep this order ID for reference. Order notifications go to the TAJ COMMUNICATION shop team.</p>
      </div>
      <span class="badge ${esc(o.status)}" style="font-size:13px;padding:7px 14px">${esc(stage ? stage.label : o.status)}</span>
    </div>

    <div class="receipt">
      <div class="rc-head">
        <div>
          <h2>${esc(s.name)}</h2>
          <div class="shop-line">
            ${esc(s.address.line1)}, ${esc(s.address.line2)}<br>
            ${esc(s.address.city)}, ${esc(s.address.state)} ${esc(s.address.pincode)}<br>
            ${esc(s.phones.join(" · "))}
          </div>
          <div class="shop-line" style="margin-top:8px">GSTIN ${esc(s.gstin)} · Licence ${esc(s.licence)}</div>
        </div>
        <div class="rc-id">
          <div class="k">Order ID</div>
          <div class="v">${esc(o.id)}</div>
          <div class="k" style="margin-top:10px">Tracking reference</div>
          <div class="v" style="font-size:13px">${esc(o.trackingNumber||'Awaiting assignment')}</div>
          <div class="k" style="margin-top:10px">Date</div>
          <div class="v" style="font-size:13px">${window.fmtDate(o.createdAt)}</div>
        </div>
      </div>

      <div class="rc-grid">
        <div class="rc-sec">
          <h4>Customer</h4>
          <div class="kv">
            <div><span>Name</span><span>${esc(o.customer.name)}</span></div>
            <div><span>Mobile</span><span>${esc(o.customer.phone)}</span></div>
            ${o.customer.email ? `<div><span>Email</span><span>${esc(o.customer.email)}</span></div>` : ""}
            ${o.customer.address ? `<div><span>Address</span><span>${esc(o.customer.address)}, ${esc(o.customer.city || "")} ${esc(o.customer.pincode || "")}</span></div>` : ""}
            ${o.meta && o.meta.delivery ? `<div><span>Delivery</span><span>${esc(o.meta.delivery)}</span></div>` : ""}
          </div>
        </div>
        <div class="rc-sec">
          <h4>Order details</h4>
          <div class="kv">
            <div><span>Type</span><span>${esc(typeLabel)}</span></div>
            <div><span>Status</span><span>${esc(stage ? stage.label : o.status)}</span></div>
            ${o.meta && o.meta.operator ? `<div><span>Operator</span><span>${esc(o.meta.operator)}</span></div>` : ""}
            ${o.meta && o.meta.number ? `<div><span>Number</span><span>${esc(o.meta.number)}</span></div>` : ""}
            ${o.meta && o.meta.vehicle ? `<div><span>Vehicle</span><span>${esc(o.meta.vehicle)}</span></div>` : ""}
            ${o.meta && o.meta.payment ? `<div><span>Payment</span><span>${esc(o.meta.payment)}</span></div>` : ""}
            ${o.meta && o.meta.financeOption ? `<div><span>Finance preference</span><span>${esc(o.meta.financeOption)}</span></div>` : ""}
            ${o.meta && o.meta.financeProvider ? `<div><span>Preferred provider</span><span>${esc(o.meta.financeProvider)}</span></div>` : ""}
            ${o.meta && o.meta.financeTenure ? `<div><span>Preferred tenure</span><span>${esc(o.meta.financeTenure)} months</span></div>` : ""}
            ${o.emi ? `<div><span>Down payment</span><span>${window.money(o.emi.down)}</span></div>` : ""}
            ${o.emi ? `<div><span>Monthly EMI</span><span>${window.money(o.emi.monthly)} × ${o.emi.months}</span></div>` : ""}
          </div>
        </div>
      </div>

      <div class="rc-items">
        ${(o.items || []).map((i) => `<div class="rc-item">
          <div><div style="font-weight:600">${esc(i.label)}</div>${i.sub ? `<div class="small">${esc(i.sub)}</div>` : ""}</div>
          <div style="font-weight:600">${window.money(i.price)}</div>
        </div>`).join("")}
      </div>

      <div class="rc-total"><span>Total ${o.emi ? "(phone value)" : "payable"}</span><b>${window.money(o.amount)}</b></div>

      <div class="rc-foot">
        <strong>Next step:</strong> ${esc(stage ? stage.note : "Our team will call you shortly.")}<br>
        Keep your order ID and tracking reference for future enquiries. For customer enquiries, contact the TAJ COMMUNICATION shop desk at +91 77808 12646.<br>
        ${esc(s.policies[o.type] || "")}
      </div>

      <div class="rc-actions">
        <button class="btn" id="rc-print">${icon("printer")} Print / save as PDF</button>
        <a class="btn btn-wa" target="_blank" rel="noopener" href="${Shop.adminWhatsAppLink(waText)}">${icon("whatsapp")} Send details on WhatsApp</a>
        ${hasProductPhoto ? `<button class="btn btn-ghost" id="rc-share-photo">${icon("image")} Share phone photo</button>` : ""}
        <button class="btn btn-ghost" id="rc-txt">${icon("download")} Download receipt</button>
        <a class="btn btn-ghost" href="#/track">${icon("search")} Track order</a>
      </div>
    </div>

    <div class="banner mt-16">${icon("info")}<span>Demo version: orders are stored only in this browser on this device. They are not yet saved to a shared online database or visible to the shop automatically. WhatsApp opens with a message for you to review and send.</span></div>

    <div class="card mt-24">
      <h3 class="h3">What happens next</h3>
      <div class="mt-16">${timelineHtml(o)}</div>
    </div>
  </section>`;

  return {
    title: "Order " + o.id + " — " + s.name,
    html,
    mount(root) {
      $("#rc-print", root).addEventListener("click", () => window.print());
      const photoShare = $("#rc-share-photo", root);
      if (photoShare && receiptProduct) photoShare.addEventListener("click", async () => {
        try {
          const response = await fetch(receiptProduct.imageUrl);
          if (!response.ok) throw new Error("Image could not be fetched");
          const blob = await response.blob();
          const file = new File([blob], `${String(receiptProduct.brand||"phone")}-${String(receiptProduct.model||"photo")}.jpg`.replace(/[^a-z0-9._-]/gi,"-"), {type: blob.type || "image/jpeg"});
          const shareData = { title: `${receiptProduct.brand} ${receiptProduct.model}`, text: `Phone photo for order ${o.id}`, files: [file] };
          if (navigator.canShare && navigator.canShare({files:[file]}) && navigator.share) await navigator.share(shareData);
          else { const url = URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=file.name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),3000); toast("Photo downloaded. Attach it in WhatsApp."); }
        } catch (err) { if (receiptProduct.imageUrl) window.open(receiptProduct.imageUrl, "_blank", "noopener"); toast("Opened the product photo separately. Save it, then attach it in WhatsApp.", "err"); }
      });
      $("#rc-txt", root).addEventListener("click", () => {
        const lines = [
          s.name, s.address.line1 + ", " + s.address.line2 + ", " + s.address.city + " " + s.address.pincode,
          s.phones.join(" · "), "GSTIN: " + s.gstin, "",
          "ORDER " + o.id, window.fmtDate(o.createdAt), "",
          "Type: " + typeLabel,
          "Status: " + (stage ? stage.label : o.status),
          "Customer: " + o.customer.name + " (" + o.customer.phone + ")",
          ...(o.items || []).map((i) => "- " + i.label + " | " + i.sub + " | " + window.money(i.price)),
          "",
          "TOTAL: " + window.money(o.amount),
          o.emi ? "EMI: " + window.money(o.emi.monthly) + " x " + o.emi.months + " months, down " + window.money(o.emi.down) : "",
          "", "Thank you for choosing " + s.name + "."
        ].filter(Boolean);
        const blob = new Blob([lines.join("\n")], { type: "text/plain" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "receipt-" + o.id + ".txt";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast("Receipt downloaded");
      });
    }
  };
};

/* =====================================================================
   VIEW: CONTACT
   ===================================================================== */
Views.contact = function () {
  const s=Shop.info();
  const full=[s.address.line1,s.address.line2,s.address.city+", "+s.address.state].filter(Boolean);
  const html=`<section class="section wrap"><div class="section-head"><div><span class="eyebrow">Visit or contact us</span><h1 class="h2 mt-8">We're here to help</h1><p class="lead sub">Talk to the TAJ COMMUNICATION team about phones, recharge, SIM services and orders.</p></div></div><div class="grid-2" style="gap:18px;align-items:start"><div class="card"><h3 class="h3">Customer order desk</h3><div class="info-row mt-16"><span class="info-ico">${icon("phoneCall")}</span><div><div class="lbl">Call the shop</div><div class="val"><a href="tel:+917780812646">+91 77808 12646</a></div><a class="small" target="_blank" rel="noopener" href="${Shop.adminWhatsAppLink("Hello TAJ COMMUNICATION, I need help with an order.")}">WhatsApp the shop ${icon("arrowRight")}</a></div></div><div class="info-row mt-16"><span class="info-ico">${icon("mapPin")}</span><div><div class="lbl">Shop location</div><div class="val">${full.map(esc).join("<br>")}</div></div></div><a class="btn btn-block mt-20" target="_blank" rel="noopener" href="${s.mapDirectionsUrl}">Get directions ${icon("arrowRight")}</a></div><div class="card"><span class="eyebrow">Customer assistance</span><h3 class="h3 mt-8">Need help with a service?</h3><p class="small mt-8">Choose the service and submit its form. You can follow your phone and service requests from your account.</p><div class="stack mt-16"><a class="btn btn-block" href="#/phones">Browse and order phones</a><a class="btn btn-ghost btn-block" href="#/recharge">Mobile recharge</a><a class="btn btn-ghost btn-block" href="#/sim">New SIM or porting</a><a class="btn btn-wa btn-block" target="_blank" rel="noopener" href="${Shop.whatsappLink("Hello TAJ COMMUNICATION, I need customer assistance.")}">${icon("whatsapp")} WhatsApp the shop</a></div></div></div></section>`;
  return {title:"Contact — "+s.name,html};
};


/* =====================================================================
   CUSTOMER ACCOUNT SCREENS — local demo auth (no OTP)
   For public launch replace this browser-only account store with hosted auth.
   ===================================================================== */

/* TAJ V56 — premium customer authentication presentation. Existing Supabase auth calls are preserved. */
window.TajAuthVisual = function () {
  return `<aside class="taj-auth-visual" aria-label="TAJ illuminated lamp illustration">
    <div class="taj-auth-glow"></div>
    <svg class="taj-auth-lamp" viewBox="0 0 360 440" role="img" aria-label="A warm illuminated desk lamp">
      <defs>
        <linearGradient id="tajLampMetal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#080a0e"/><stop offset=".25" stop-color="#777f8c"/><stop offset=".5" stop-color="#1b2029"/><stop offset=".78" stop-color="#555e6a"/><stop offset="1" stop-color="#080a0e"/></linearGradient>
        <linearGradient id="tajLampShade" x1="0" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#65707d"/><stop offset=".5" stop-color="#242a34"/><stop offset="1" stop-color="#07090e"/></linearGradient>
        <linearGradient id="tajLampGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b7"/><stop offset=".5" stop-color="#e8b451"/><stop offset="1" stop-color="#80501b"/></linearGradient>
        <radialGradient id="tajLampBulb"><stop offset="0" stop-color="#fffbe7"/><stop offset=".45" stop-color="#ffe3a0"/><stop offset="1" stop-color="#d98b25"/></radialGradient>
        <filter id="tajLampBlur"><feGaussianBlur stdDeviation="18"/></filter>
      </defs>
      <ellipse cx="157" cy="405" rx="120" ry="17" fill="#000" opacity=".6"/>
      <ellipse cx="176" cy="200" rx="100" ry="95" fill="#ffbb45" opacity=".28" filter="url(#tajLampBlur)"/>
      <path d="M112 145 L25 380 Q155 425 300 380 L240 145Z" fill="#ffbd54" opacity=".11"/>
      <ellipse cx="150" cy="395" rx="102" ry="23" fill="#080a0e" stroke="#333944" stroke-width="4"/>
      <ellipse cx="150" cy="390" rx="91" ry="17" fill="url(#tajLampMetal)" stroke="#737a84" stroke-width="2"/>
      <path d="M143 382 L111 244" stroke="url(#tajLampMetal)" stroke-width="17" stroke-linecap="round"/>
      <circle cx="111" cy="244" r="18" fill="#11151b" stroke="#59616d" stroke-width="4"/><circle cx="111" cy="244" r="10" fill="url(#tajLampGold)"/>
      <path d="M111 244 L173 119" stroke="url(#tajLampMetal)" stroke-width="16" stroke-linecap="round"/>
      <circle cx="173" cy="119" r="17" fill="#10141b" stroke="#525a65" stroke-width="3"/><circle cx="173" cy="119" r="9" fill="url(#tajLampGold)"/>
      <path d="M105 112 C110 62 143 29 183 30 C222 31 247 65 252 113 L231 153 Q178 177 126 151Z" fill="url(#tajLampShade)" stroke="#626c79" stroke-width="2"/>
      <path d="M105 112 Q178 154 252 113 L231 153 Q178 177 126 151Z" fill="#080a0e"/>
      <ellipse cx="178" cy="131" rx="74" ry="25" fill="url(#tajLampGold)"/><ellipse cx="178" cy="129" rx="65" ry="19" fill="#191918"/>
      <ellipse cx="178" cy="130" rx="23" ry="11" fill="url(#tajLampBulb)"/>
      <path d="M178 135 L180 231" stroke="#d7a846" stroke-width="2.5" stroke-linecap="round"/><path d="M180 231 L180 288" stroke="#d7a846" stroke-width="3.5" stroke-linecap="round"/><circle cx="180" cy="298" r="10" fill="url(#tajLampGold)" stroke="#fff0bd" stroke-width="2"/>
      <circle cx="180" cy="244" r="15" fill="#080a0e" stroke="#454b55" stroke-width="3"/><circle cx="180" cy="244" r="9" fill="none" stroke="url(#tajLampGold)" stroke-width="4"/>
    </svg>
    <button class="taj-auth-rope-pull" type="button" data-taj-pull-rope aria-expanded="false"><span class="taj-auth-rope-label">PULL THE ROPE</span><span class="taj-auth-rope-knob">↓</span></button><div class="taj-auth-visual-caption"><span class="taj-auth-status-dot"></span> SECURE CONNECTION <span>✦</span></div>
    <p>YOUR SHOPPING, YOUR SPACE.</p>
  </aside>`;
};
document.addEventListener("click", function(event){
  const pull=event.target.closest("[data-taj-pull-rope]");
  if(pull){
    const stage=pull.closest(".taj-auth-stage");
    if(stage){
      stage.classList.add("taj-auth-awake");
      pull.setAttribute("aria-expanded","true");
      pull.querySelector(".taj-auth-rope-label").textContent="LAMP SWITCHED ON";
      const reveal=stage.querySelector("[data-taj-reveal]");
      if(reveal){reveal.hidden=false;reveal.setAttribute("aria-hidden","false");}
      const form=stage.querySelector("[data-taj-form]");
      if(form){form.hidden=false;form.setAttribute("aria-hidden","false");}
    }
    return;
  }
  const toggle=event.target.closest("[data-password-toggle]");
  if(!toggle)return;
  const input=document.getElementById(toggle.getAttribute("data-password-toggle"));
  if(!input)return;
  const show=input.type==="password";
  input.type=show?"text":"password";
  toggle.setAttribute("aria-label",show?"Hide password":"Show password");
  toggle.setAttribute("aria-pressed",show?"true":"false");
  toggle.textContent=show?"◉":"◎";
});
function tajAuthPageMarkup(mode){
  const signup=mode==="signup";
  const form=signup?`<form id="taj-register-form" class="taj-auth-form">
    <div class="taj-auth-field"><label for="taj-reg-name">FULL NAME</label><input id="taj-reg-name" name="name" autocomplete="name" required maxlength="80" placeholder="Your full name"></div>
    <div class="taj-auth-field"><label for="taj-reg-phone">MOBILE NUMBER</label><div class="taj-auth-phone"><span>+91</span><input id="taj-reg-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" required minlength="10" maxlength="10" pattern="[6-9][0-9]{9}" placeholder="10-digit mobile number"></div></div>
    <div class="taj-auth-field"><label for="taj-reg-email">EMAIL ADDRESS</label><input id="taj-reg-email" name="email" type="email" autocomplete="email" required maxlength="254" placeholder="you@example.com"></div>
    <div class="taj-auth-field"><label for="taj-reg-password">CREATE PASSWORD</label><div class="taj-auth-password"><input id="taj-reg-password" name="password" type="password" autocomplete="new-password" required minlength="10" placeholder="Create a strong password"><button type="button" data-password-toggle="taj-reg-password" aria-label="Show password" aria-pressed="false">◎</button></div><small>10+ characters with uppercase, lowercase, number and symbol.</small></div>
    <div class="taj-auth-field"><label for="taj-reg-confirm">CONFIRM PASSWORD</label><div class="taj-auth-password"><input id="taj-reg-confirm" name="confirm" type="password" autocomplete="new-password" required minlength="10" placeholder="Enter password again"><button type="button" data-password-toggle="taj-reg-confirm" aria-label="Show password" aria-pressed="false">◎</button></div></div>
    <label class="taj-auth-check"><input name="terms" type="checkbox" required><span>I agree to the website terms and privacy notice.</span></label>
    <button class="taj-auth-submit" type="submit"><span id="taj-register-submit-text">Create account</span><span>↗</span></button>
    <div id="taj-register-notice" class="taj-auth-notice" role="status" aria-live="polite"></div>
  </form>`:`<form id="taj-login-form" class="taj-auth-form">
    <div class="taj-auth-field"><label for="taj-login-email">EMAIL ADDRESS</label><input id="taj-login-email" name="email" type="email" autocomplete="username" required maxlength="254" placeholder="you@example.com"></div>
    <div class="taj-auth-field"><label for="taj-login-password">PASSWORD</label><div class="taj-auth-password"><input id="taj-login-password" name="password" type="password" autocomplete="current-password" required placeholder="Enter your password"><button type="button" data-password-toggle="taj-login-password" aria-label="Show password" aria-pressed="false">◎</button></div></div>
    <div class="taj-auth-options"><span>Secure customer sign-in</span><a href="#" id="taj-customer-forgot">Forgot password?</a></div>
    <button class="taj-auth-submit" type="submit"><span>Sign in</span><span>↗</span></button>
    <div id="taj-login-notice" class="taj-auth-notice" role="status" aria-live="polite"></div>
  </form>`;
  return `<section class="taj-auth-stage"><div class="taj-auth-frame">
    <div class="taj-auth-topbar"><a class="taj-auth-brand" href="#/home"><span>✳</span> TAJ COMMUNICATION<span class="taj-auth-brand-dot">.</span></a><span>YOUR CONNECTION, YOUR WAY</span></div>
    <div class="taj-auth-layout">${window.TajAuthVisual()}
      <section class="taj-auth-panel">
        <div class="taj-auth-eyebrow"><i></i> CUSTOMER ACCOUNT</div><p class="taj-auth-pull-hint">Pull the lamp rope to reveal your secure sign-in options.</p>
        <h1>${signup?"Create your":"Welcome back to"}<br><span>${signup?"TAJ account.":"TAJ COMMUNICATION."}</span></h1>
        <p class="taj-auth-subtitle">${signup?"Create your account to keep your requests and order updates together.":"Sign in securely to view your orders and manage your TAJ account."}</p>
        <div class="taj-auth-choice" data-taj-reveal hidden aria-hidden="true"><p>Choose the access you need</p><a href="#/login">Customer login</a><a href="#/register">Create account</a><a href="#/admin">Admin login</a></div><div data-taj-form hidden aria-hidden="true"><div class="taj-auth-tabs"><a class="${signup?"":"active"}" href="#/login">Sign in</a><a class="${signup?"active":""}" href="#/register">Create account</a></div>
        ${form}
        <p class="taj-auth-bottom">${signup?'Already have an account? <a href="#/login">Sign in</a>.':'New to TAJ? <a href="#/register">Create an account</a>.'} <a href="#/home">Browse shop</a></p>
        <p class="taj-auth-admin-link"><a href="#/admin">Admin sign in</a></p>
        <p class="taj-auth-privacy">◇ YOUR PASSWORD IS PRIVATE · NEVER SHARE IT WITH ANYONE</p></div>
      </section>
    </div>
    <footer class="taj-auth-footer"><span>© 2026 TAJ COMMUNICATION</span><span>SECURE CUSTOMER ACCESS ✦</span></footer>
  </div></section>`;
}


Views.register = function () {
  const signedIn=TajAccounts.current();
  if(signedIn)return {title:"Account already signed in — TAJ COMMUNICATION",html:`<section class="taj-auth-stage"><div class="taj-auth-card"><h1>You are already signed in</h1><p>Your TAJ account is active on this device.</p><a class="taj-auth-submit" href="#/account">Go to My Account</a><button class="btn btn-ghost btn-block mt-8" id="taj-register-logout" type="button">Logout</button></div></section>`,mount(root){root.querySelector("#taj-register-logout")?.addEventListener("click",async e=>{const b=e.currentTarget;b.disabled=true;try{await TajAccounts.logout();location.hash="#/register";}catch(error){toast(error.message||"Logout failed.","err");b.disabled=false;}})}};
  return {title:"Create account — TAJ COMMUNICATION",html:tajAuthPageMarkup("signup"),mount(root){
    const f=root.querySelector("#taj-register-form");
    f?.addEventListener("submit",async e=>{
      e.preventDefault();
      const fd=new FormData(f),notice=root.querySelector("#taj-register-notice");
      const name=String(fd.get("name")||"").trim(),phone=String(fd.get("phone")||"").replace(/\D/g,""),email=String(fd.get("email")||"").trim().toLowerCase(),pw=String(fd.get("password")||""),confirmPw=String(fd.get("confirm")||"");
      if(pw!==confirmPw){notice.textContent="Passwords do not match.";notice.classList.add("is-visible");return;}
      if(!/^[6-9]\d{9}$/.test(phone)){notice.textContent="Enter a valid 10-digit Indian mobile number.";notice.classList.add("is-visible");return;}
      if(!email||!Validate.email(email)){notice.textContent="Enter a valid email address.";notice.classList.add("is-visible");return;}
      notice.textContent="Creating your account…";notice.classList.add("is-visible");
      const submit=f.querySelector('button[type="submit"]');submit.disabled=true;
      try{
        const result=await TajAccounts.register({name,phone,email,password:pw});
        if(result.requiresEmailConfirmation){notice.textContent="Account created. Check your email for the Supabase confirmation link, then return here and sign in.";f.reset();return;}
        toast("Account created successfully");location.hash="#/account";
      }catch(err){notice.textContent=err.message||"Could not create account.";submit.disabled=false;}
    });
  }};
};
Views.guide = function () {
  const html=`<section class="section wrap taj-auth-page"><div class="taj-auth-card" style="width:min(100%,760px)"><div class="eyebrow">TAJ COMMUNICATION · QUICK START</div><h1 class="h1 mt-8">How to use the website</h1><p class="lead mt-8">A short guide for first-time visitors. You can skip this guide and continue browsing at any time.</p><div class="taj-guide-steps"><article><strong>1. Browse services</strong><p>Explore phones, recharge and SIM services from the navigation.</p></article><article><strong>2. Create an account</strong><p>Use your name, unique 10-digit Indian mobile number, unique email address and a strong password.</p></article><article><strong>3. Place an order</strong><p>Sign in before submitting an order. Review the details before confirming.</p></article><article><strong>4. Track your requests</strong><p>Open My Account to see your own order history and status updates.</p></article><article><strong>5. Need help?</strong><p>Use Contact to reach the shop. Never share your password with anyone, including support staff.</p></article></div><div class="row" style="flex-wrap:wrap;margin-top:18px"><a class="btn" href="#/register">Create account</a><a class="btn btn-ghost" href="#/home">Skip guide and browse</a></div></div></section>`;
  return {title:'How to use TAJ COMMUNICATION',html,mount(){}};
};


Views.login = function () {
  const signedIn=TajAccounts.current();
  if(signedIn)return {title:"Already signed in — TAJ COMMUNICATION",html:`<section class="taj-auth-stage"><div class="taj-auth-card"><h1>You are already signed in</h1><p>Your account is active on this device.</p><a class="taj-auth-submit" href="#/account">Go to My Account</a><button class="btn btn-ghost btn-block mt-8" id="taj-login-logout" type="button">Logout</button></div></section>`,mount(root){root.querySelector("#taj-login-logout")?.addEventListener("click",async e=>{const b=e.currentTarget;b.disabled=true;try{await TajAccounts.logout();location.hash="#/login";}catch(error){toast(error.message||"Logout failed.","err");b.disabled=false;}})}};
  return {title:"Customer login — TAJ COMMUNICATION",html:tajAuthPageMarkup("login"),mount(root){
    root.querySelector("#taj-login-form")?.addEventListener("submit",async e=>{
      e.preventDefault();const fd=new FormData(e.currentTarget),notice=root.querySelector("#taj-login-notice"),submit=e.currentTarget.querySelector('button[type="submit"]');
      notice.textContent="Signing in…";notice.classList.add("is-visible");submit.disabled=true;
      try{
        await TajAccounts.login(String(fd.get("email")||""),String(fd.get("password")||""));
        toast("Login successful");const back=sessionStorage.getItem("taj.afterLogin")||"#/account";sessionStorage.removeItem("taj.afterLogin");location.hash=back.replace(/^#/,"");
      }catch(err){notice.textContent=err.message||"Login failed.";submit.disabled=false;}
    });
    root.querySelector("#taj-customer-forgot")?.addEventListener("click",async e=>{
      e.preventDefault();const email=String(root.querySelector("#taj-login-form [name='email']")?.value||"").trim(),notice=root.querySelector("#taj-login-notice");
      if(!email){notice.textContent="Enter your email address first, then choose Forgot password.";notice.classList.add("is-visible");return;}
      notice.textContent="Requesting a password-reset email…";notice.classList.add("is-visible");
      try{await window.TAJ_AUTH.resetPassword(email);notice.textContent="If an account exists for that email, Supabase will send a password-reset link. Check your inbox and spam folder.";}
      catch(err){notice.textContent=err.message||"Could not request password reset.";}
    });
  }};
};
Views.resetPassword = function () {
  const html = `<section class="section wrap taj-auth-page"><div class="taj-auth-card"><div class="eyebrow">TAJ COMMUNICATION · ACCOUNT SECURITY</div><h1 class="h1 mt-8">Reset password</h1><p class="lead mt-8">Open this page from the password-reset email sent by TAJ COMMUNICATION.</p><form id="taj-reset-password-form" class="stack mt-20"><label>New password<div class="taj-auth-password"><input id="taj-reset-password" name="password" type="password" autocomplete="new-password" minlength="10" required placeholder="At least 10 characters"><button type="button" data-password-toggle="taj-reset-password" aria-label="Show password" aria-pressed="false">◎</button></div></label><label>Confirm new password<div class="taj-auth-password"><input id="taj-reset-confirm" name="confirm" type="password" autocomplete="new-password" minlength="10" required placeholder="Enter it again"><button type="button" data-password-toggle="taj-reset-confirm" aria-label="Show password" aria-pressed="false">◎</button></div></label><button class="btn btn-block" type="submit">Save new password</button></form><div id="taj-reset-notice" class="taj-auth-notice" role="status"></div><p class="small mt-16"><a href="#/login">Return to login</a></p></div></section>`;
  return { title:'Reset password — TAJ COMMUNICATION', html, mount(root) {
    const form=root.querySelector('#taj-reset-password-form');
    form?.addEventListener('submit',async e=>{
      e.preventDefault();
      const fd=new FormData(form), password=String(fd.get('password')||''), confirm=String(fd.get('confirm')||''), notice=root.querySelector('#taj-reset-notice');
      if(password!==confirm){notice.textContent='Passwords do not match.';notice.classList.add('is-visible');return;}
      if(password.length<10 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[!@#$%^&*(),.?":{}|<>_\\-]/.test(password)){notice.textContent='Use at least 10 characters with uppercase, lowercase, a number and a symbol.';notice.classList.add('is-visible');return;}
      notice.textContent='Saving your new password…';notice.classList.add('is-visible');
      try{await window.TAJ_AUTH.completePasswordReset(password);notice.textContent='Password updated. You can now sign in with your new password.';form.reset();}
      catch(err){notice.textContent=err.message||'Password could not be updated. Request a new reset email.';}
    });
  }};
};

Views.account = function () {
  const user=TajAccounts.current();
  if(!user)return {title:'My account — TAJ COMMUNICATION',html:`<section class="section wrap taj-auth-page"><div class="taj-auth-card"><h1 class="h1">Login required</h1><p>Please login if you already have an account, or create a new account to view your orders.</p><a class="btn btn-block mt-16" href="#/login">Login</a><a class="btn btn-ghost btn-block mt-8" href="#/register">Create account</a></div></section>`,mount(){}};
  const notices=window.TajNotifications?TajNotifications.all():[];
  const noticeCards=notices.map(n=>'<article class="taj-notice-card"><strong>'+esc(n.title)+'</strong><p class="mt-8">'+esc(n.message)+'</p><div class="small mt-8">'+fmtDate(n.createdAt)+'</div></article>').join("");
  const html=`<section class="section wrap taj-auth-page"><div class="taj-auth-card taj-account-wide">
    <div class="row-between" style="gap:12px;flex-wrap:wrap;align-items:center"><div><div class="eyebrow">CUSTOMER CENTRE</div><h1 class="h1 mt-8">Hello, ${esc(user.name||"Customer")}</h1><p class="lead mt-8">${esc(user.phone||"")} · ${esc(user.email||"")}</p></div><button class="btn btn-ghost" id="taj-logout" type="button">Logout</button></div>
    <section class="taj-customer-updates mt-16"><h3 class="h3">🔔 Shop updates</h3><p class="small mt-8">Shared account notifications and older device-only notices.</p><div class="taj-notice-list mt-12">${noticeCards||'<p class="small">No device-only shop updates.</p>'}</div><div id="taj-cloud-notifications" class="taj-notice-list mt-12"><p class="small">Loading shared shop updates…</p></div></section>
    <div class="row-between mt-16" style="gap:10px;flex-wrap:wrap"><strong id="taj-cloud-order-count">Online orders</strong><button class="btn btn-sm btn-ghost" id="taj-account-refresh" type="button">Refresh orders</button></div>
    <div id="taj-account-orders" class="taj-customer-orders mt-12" aria-live="polite"><p class="small">Loading your orders…</p></div>
    <div class="taj-account-actions mt-16"><a class="taj-action-tile is-primary" href="#/orders"><span>▤</span><strong>Order history</strong><small>View status, details and replies</small></a><a class="taj-action-tile" href="#/track"><span>⌕</span><strong>Track an order</strong><small>Find by reference or mobile</small></a><a class="taj-action-tile" href="#/phones"><span>▣</span><strong>Browse phones</strong><small>Explore the catalogue</small></a><a class="taj-action-tile" href="#/recharge"><span>↗</span><strong>Recharge</strong><small>Submit a recharge enquiry</small></a></div><div class="row mt-12" style="gap:8px;flex-wrap:wrap"><a class="btn btn-sm btn-ghost" href="#/sim">New SIM</a><a class="btn btn-sm btn-ghost" href="#/contact">Contact shop</a></div>
    <p class="small mt-16">Online orders are loaded from your TAJ account. Older requests saved on this device are shown separately below. Never share passwords or OTPs.</p>
  </div></section>`;
  return {title:'My account — TAJ COMMUNICATION',html,mount(root){
    const host=root.querySelector("#taj-account-orders"),count=root.querySelector("#taj-cloud-order-count");
    const logout=root.querySelector("#taj-logout"),refresh=root.querySelector("#taj-account-refresh");
    const load=async()=>{
      host.innerHTML='<p class="small">Loading your orders securely…</p>';
      try{
        const session=await window.TAJ_AUTH.session();
        if(!session){TajAccounts.setCurrent(null);toast("Please sign in again.","err");location.hash="#/login";return;}
        const cloud=await window.TAJ_ORDERS.mine();
        const cloudMessages={};
        for(const order of cloud){const mr=await window.TAJ_DB.from("order_messages").select("id,sender_role,message,created_at").eq("order_id",order.id).order("created_at",{ascending:true}).limit(100);if(!mr.error)cloudMessages[order.id]=mr.data||[];}
        const local=Store.all().filter(o=>o.accountId===user.id&&!o.cloudOrderId);
        count.textContent="Online orders ("+cloud.length+") · This-device requests ("+local.length+")";
        const cloudHtml=cloud.length?cloud.map(o=>{
          const d=o.order_details||{};
          const rows=[["Request type",o.order_type||"Shop service"],["Customer",o.customer_name],["Contact",o.customer_phone],["Service details",d.operator||d.plan],["Mobile number",d.number],["Delivery",d.delivery],["Payment preference",d.payment],["Customer note",d.note]].filter(x=>x[1]);
          return `<details class="taj-customer-order taj-order-disclosure"><summary class="taj-order-summary"><span><strong>${esc(o.item_summary||o.order_type||"Shop request")}</strong><span class="small taj-order-ref">Reference: ${esc(o.public_reference||o.id)}</span><span class="small mono taj-order-ref">Tracking: ${esc(o.tracking_code||"Not assigned yet")}</span></span><span class="badge ${esc(o.status||"pending")}">${esc(o.status||"pending")}</span></summary><div class="taj-order-detail-body"><div class="small">Placed: ${o.created_at?fmtDate(o.created_at):"—"} · Amount: ${o.amount==null?"To be confirmed":money(o.amount)}</div><div class="taj-order-detail-meta"><strong>Request details</strong><div class="taj-order-detail-grid">${rows.map(x=>`<div><small>${esc(x[0])}</small><strong>${esc(String(x[1]))}</strong></div>`).join("")}</div></div><a class="btn btn-sm btn-ghost mt-8" href="#/orders">Open order history</a></div></details>`;
        }).join(""):'<div class="empty">No online orders are linked to this account yet.</div>';
        const localHtml=local.length?'<h3 class="h3 mt-16">Older requests saved on this device ('+local.length+')</h3><p class="small mt-8">These records are available only in this browser and are not shared with the shop database.</p>'+local.map(o=>{const messages=Array.isArray(o.messages)?o.messages:[];return '<details class="taj-customer-order taj-order-disclosure"><summary class="taj-order-summary"><span><strong>'+esc((o.items?.[0]||{}).label||o.type||"Request")+'</strong><span class="small taj-order-ref">Local reference: '+esc(o.id)+'</span></span><span class="badge '+esc(o.status||"pending")+'">'+esc(o.status||"pending")+'</span></summary><div class="taj-order-detail-body"><div class="small mt-8">Placed: '+fmtDate(o.createdAt)+' · Amount: '+money(o.amount||0)+'</div><div class="small mt-8">This request is only stored in this browser. Syncing creates a shared shop record linked to your signed-in account; it does not send another WhatsApp message.</div><div class="taj-order-detail-meta"><strong>Saved request information</strong><div class="taj-order-detail-grid">'+[["Service",o.type], ["Customer",o.customer?.name], ["Mobile",o.customer?.phone], ["Items",(o.items||[]).map(x=>x.label).filter(Boolean).join(", ")], ["Note",o.meta?.note||o.meta?.message], ["EMI",o.emi?money(o.emi.monthly)+" × "+o.emi.months+" months":"Not applicable"]].filter(x=>x[1]).map(x=>"<div><small>"+esc(x[0])+"</small><strong>"+esc(String(x[1]))+"</strong></div>").join("")+'</div></div><button type="button" class="btn btn-sm mt-8" data-sync-local-order="'+esc(o.id)+'">Sync this request with TAJ</button><div class="taj-customer-thread mt-12"><strong>Messages saved on this device</strong>'+(messages.length?messages.map(m=>'<div class="taj-thread-message '+(m.sender==="admin"?"from-admin":"from-customer")+'"><div class="small"><strong>'+(m.sender==="admin"?"TAJ team":"You")+'</strong> · '+fmtDate(m.createdAt)+'</div><div>'+esc(m.body)+'</div></div>').join(""):'<p class="small mt-8">No local messages.</p>')+'</div><form class="taj-customer-message-form mt-12" data-local-order="'+esc(o.id)+'"><label class="field"><span>Local note / message</span><textarea class="input" name="message" rows="2" maxlength="2000" required></textarea></label><button class="btn btn-sm" type="submit">Save note on this device</button></form></div></details>';}).join(""):'';
        const cloudThreads=cloud.map(o=>{const msgs=cloudMessages[o.id]||[];return '<article class="taj-customer-order mt-12"><strong>Messages for '+esc(o.public_reference||o.id)+'</strong><div class="taj-customer-thread mt-8">'+(msgs.map(m=>'<div class="taj-thread-message '+(m.sender_role==="admin"?"from-admin":"from-customer")+'"><div class="small"><strong>'+(m.sender_role==="admin"?"TAJ COMMUNICATION":"You")+'</strong> · '+fmtDate(m.created_at)+'</div><div>'+esc(m.message)+'</div></div>').join("")||'<p class="small">No messages yet.</p>')+'</div><form class="taj-customer-message-form mt-12" data-cloud-order="'+esc(o.id)+'"><label class="field"><span>Reply to TAJ about this order</span><textarea class="input" name="message" rows="2" maxlength="2000" required></textarea></label><button class="btn btn-sm" type="submit">Send private message</button></form></article>'}).join("");
        host.innerHTML='<section><h3 class="h3">Online order history</h3><div class="taj-customer-orders mt-12">'+cloudHtml+'</div>'+cloudThreads+'</section>'+localHtml;
      }catch(error){host.innerHTML='<div class="taj-auth-notice is-visible" role="alert">Could not load your online orders: '+esc(error.message||"Unknown error")+'. Your older local requests may still be available after refreshing.</div>';}
    };
    logout?.addEventListener("click",async()=>{logout.disabled=true;logout.textContent="Logging out…";try{await TajAccounts.logout();toast("Logged out successfully.");location.hash="#/home";}catch(error){toast(error.message||"Logout failed.","err");logout.disabled=false;logout.textContent="Logout";}});
    refresh?.addEventListener("click",load);
    host.addEventListener("click",async e=>{const b=e.target.closest("[data-sync-local-order]");if(!b)return;const id=b.dataset.syncLocalOrder,order=Store.get(id);if(!order||order.accountId!==user.id||order.cloudOrderId){toast("This local request is no longer available to sync.","err");return;}b.disabled=true;b.textContent="Syncing securely…";try{const session=await window.TAJ_AUTH.session();if(!session||session.user.id!==user.id)throw new Error("Please sign in to the same customer account again.");const profile=await window.TAJ_AUTH.profile();const account=TajAccounts.current()||{};const name=String(profile?.display_name||session.user.user_metadata?.display_name||session.user.user_metadata?.name||order.customer?.name||account.name||"").trim();const profilePhone=String(profile?.phone||session.user.user_metadata?.phone||account.phone||"").replace(/\D/g,"").slice(-10);const orderPhone=String(order.customer?.phone||"").replace(/\D/g,"").slice(-10);const phone=order.type==="recharge"?profilePhone:(profilePhone||orderPhone);if(!name)throw new Error("Add your name to your customer profile before syncing.");if(!/^[6-9]\d{9}$/.test(phone))throw new Error("Add a valid contact mobile number to your customer profile before syncing.");const items=Array.isArray(order.items)?order.items:[];const summary=items.map(x=>String(x.label||"Service request")+(x.sub?" — "+String(x.sub):"")+" x"+Number(x.qty||1)).join(", ").slice(0,1500)||"Shop request";const existing=(await window.TAJ_ORDERS.mine()).find(x=>x.order_details?.local_reference===id);const cloud=existing||await window.TAJ_ORDERS.create({order_type:order.type||"support",item_summary:summary,customer_name:name,customer_phone:phone,amount:Number(order.amount||0),details:{local_reference:String(id),items,customer:{...(order.customer||{}),name,phone,email:session.user.email||""},account:{user_id:session.user.id,email:session.user.email||"",name,phone},meta:order.meta||{},emi:order.emi||null,source:"customer-account-local-request-sync"}});if(!cloud?.id)throw new Error("TAJ did not return a saved order record. Please retry.");const saved=Store.update(id,{localReference:id,cloudOrderId:cloud.id,cloudReference:cloud.public_reference||"",trackingNumber:cloud.tracking_code||order.trackingNumber,cloudCreatedAt:cloud.created_at||new Date().toISOString()});if(!saved)throw new Error("The online request was saved, but this browser could not mark the old request as synced. Refresh and try again.");toast(existing?"This request was already synced. Your account history has been refreshed.":"Request synced to TAJ. It is now visible in your online history and the admin Orders page.");await load();}catch(error){console.error("TAJ local request sync failed:",error);toast(error.message||"Could not sync this request. Please retry.","err");b.disabled=false;b.textContent="Sync this request with TAJ";}});
    host.addEventListener("submit",e=>{const form=e.target.closest("[data-local-order]");if(!form)return;e.preventDefault();const id=form.dataset.localOrder,message=String(new FormData(form).get("message")||"").trim(),order=Store.get(id);if(!order||order.accountId!==user.id){toast("Local order not found.","err");return;}if(!message||message.length>2000){toast("Enter a note up to 2,000 characters.","err");return;}Store.addMessage(id,"customer",message);toast("Note saved on this device.");load();});
    const cloudNoticeHost=root.querySelector("#taj-cloud-notifications");
    const loadCloudNotices=async()=>{if(!cloudNoticeHost)return;try{const session=await window.TAJ_AUTH.session();if(!session){cloudNoticeHost.innerHTML="";return;}const r=await window.TAJ_DB.from("customer_notifications").select("id,title,message,notification_type,created_at,read_at").eq("customer_user_id",session.user.id).order("created_at",{ascending:false}).limit(40);if(r.error)throw r.error;cloudNoticeHost.innerHTML=(r.data||[]).map(n=>'<article class="taj-notice-card"><div class="row-between"><strong>'+esc(n.title)+'</strong><span class="small">'+(n.read_at?"Read":"New")+'</span></div><p class="mt-8">'+esc(n.message)+'</p><div class="small mt-8">'+fmtDate(n.created_at)+'</div>'+(n.read_at?"":'<button type="button" class="btn btn-sm btn-ghost mt-8" data-notice-read="'+esc(n.id)+'">Mark as read</button>')+'</article>').join("")||'<p class="small">No shared shop updates yet.</p>';}catch(error){cloudNoticeHost.innerHTML='<p class="small">Shared updates unavailable: '+esc(error.message||"Please refresh.")+'</p>';}}
    cloudNoticeHost?.addEventListener("click",async e=>{const b=e.target.closest("[data-notice-read]");if(!b)return;try{const r=await window.TAJ_DB.from("customer_notifications").update({read_at:new Date().toISOString()}).eq("id",b.dataset.noticeRead);if(r.error)throw r.error;await loadCloudNotices()}catch(error){toast(error.message||"Could not mark update read.","err")}});
    host.addEventListener("submit",async e=>{const form=e.target.closest("[data-cloud-order]");if(!form)return;e.preventDefault();const message=String(new FormData(form).get("message")||"").trim();if(!message||message.length>2000)return;try{const session=await window.TAJ_AUTH.session();const r=await window.TAJ_DB.from("order_messages").insert({order_id:form.dataset.cloudOrder,sender_user_id:session.user.id,sender_role:"customer",message});if(r.error)throw r.error;toast("Private message sent to TAJ.");await load()}catch(error){toast(error.message||"Could not send message.","err")}});
    loadCloudNotices();
    load();
  }};
};



/* V36 — dedicated customer order history and details screen. */
Views.orders = function () {
  const user=TajAccounts.current();
  if(!user)return {title:"Order history — TAJ COMMUNICATION",html:`<section class="taj-orders-page"><div class="taj-orders-shell"><div class="taj-orders-hero"><span>TAJ CUSTOMER CENTRE</span><h1>Your order history</h1><p>Sign in to see your shared shop requests, current status, tracking references and private replies from TAJ.</p><div class="taj-orders-hero-actions"><a class="taj-order-hero-btn" href="#/login">Sign in</a><a class="taj-order-hero-link" href="#/register">Create account</a></div></div></div></section>`,mount(){}}; 
  const html=`<section class="taj-orders-page"><div class="taj-orders-shell">
    <div class="taj-orders-hero"><div class="taj-orders-hero-top"><span>TAJ CUSTOMER CENTRE</span><a href="#/account">← My account</a></div><h1>Your order history</h1><p>Every online request in one place. Open a request to see its details, status and private conversation with the shop.</p><div class="taj-orders-hero-actions"><a class="taj-order-hero-btn" href="#/track">Track an order</a><a class="taj-order-hero-link" href="#/contact">Need help?</a></div></div>
    <div class="taj-orders-toolbar"><div><span class="taj-orders-eyebrow">YOUR REQUESTS</span><h2>Orders &amp; service history</h2><p>Only requests linked to your signed-in TAJ account appear here.</p></div><button id="taj-orders-refresh" class="taj-refresh-btn" type="button">↻ Refresh</button></div>
    <div id="taj-orders-summary" class="taj-orders-summary"><div class="taj-orders-stat"><span>Online requests</span><strong>—</strong></div><div class="taj-orders-stat"><span>Latest update</span><strong>Loading…</strong></div></div>
    <div id="taj-orders-list" class="taj-orders-list" aria-live="polite"><div class="taj-orders-loading"><span class="taj-orders-spinner"></span><strong>Loading your order history…</strong><small>Connecting securely to your TAJ account</small></div></div>
    <div class="taj-orders-help"><div><strong>Need help with a request?</strong><p>Send a private message from an order card or contact the shop team.</p></div><a href="#/contact">Contact TAJ <span>→</span></a></div>
  </div></section>`;
  return {title:"Order history — TAJ COMMUNICATION",html,mount(root){
    const host=root.querySelector("#taj-orders-list"),summary=root.querySelector("#taj-orders-summary"),refresh=root.querySelector("#taj-orders-refresh");
    const cleanError=e=>{const m=String(e?.message||"Could not load orders.");try{const j=JSON.parse(m);return j.message||j.error_description||j.error||"The service returned an unexpected response."}catch(_){return m.replace(/^\s*\{[\s\S]*\}\s*$/,"The service returned an unexpected response.")}};
    const statusSteps=["pending","reviewing","processing","ready","completed"];
    const friendlyStatus=s=>({pending:"Received",reviewing:"Under review",processing:"In progress",ready:"Ready",completed:"Completed",cancelled:"Cancelled",rejected:"Not approved"}[String(s||"pending").toLowerCase()]||String(s||"Received").replace(/[_-]/g," "));
    const load=async()=>{
      host.innerHTML='<div class="taj-orders-loading"><span class="taj-orders-spinner"></span><strong>Refreshing your requests…</strong><small>Your records are private to your account</small></div>';
      refresh.disabled=true;refresh.textContent="Refreshing…";
      try{
        const session=await window.TAJ_AUTH.session();
        if(!session||session.user.id!==user.id)throw new Error("Your sign-in session has expired. Please sign in again.");
        const orders=await window.TAJ_ORDERS.mine();
        const sorted=[...orders].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
        summary.innerHTML='<div class="taj-orders-stat"><span>Online requests</span><strong>'+sorted.length+'</strong></div><div class="taj-orders-stat"><span>Latest request</span><strong>'+(sorted[0]?.created_at?esc(fmtDate(sorted[0].created_at)):"No requests yet")+'</strong></div>';
        if(!sorted.length){host.innerHTML='<div class="taj-orders-empty"><div class="taj-orders-empty-icon">▤</div><h3>No online orders yet</h3><p>When you submit a request while signed in, it will appear here with its reference and status.</p><div><a class="taj-order-hero-btn" href="#/recharge">Start a recharge</a><a class="taj-order-hero-link" href="#/phones">Browse phones</a></div></div>';return;}
        host.innerHTML=sorted.map(o=>{
          const st=String(o.status||"pending").toLowerCase(),idx=statusSteps.indexOf(st),details=o.order_details||{},items=Array.isArray(details.items)?details.items:[];
          const detailRows=[
            ["Request type",o.order_type||"Shop service"],["Customer",o.customer_name||"—"],["Contact",o.customer_phone||"—"],
            ["Service",details.operator||details.plan||items.map(x=>x.label).filter(Boolean).join(", ")||"Shop will confirm"],
            ["Mobile number",details.number||"—"],["Delivery",details.delivery||"—"],["Payment preference",details.payment||"—"],
            ["Customer note",details.note||"—"]
          ].filter(x=>x[1]&&x[1]!=="—");
          return '<article class="taj-history-card"><div class="taj-history-card-top"><div class="taj-history-type"><span class="taj-history-type-icon">'+(String(o.order_type).toLowerCase()==="recharge"?"↗":String(o.order_type).toLowerCase()==="phone"?"▣":"▤")+'</span><div><span>TAJ SERVICE REQUEST</span><h3>'+esc(o.item_summary||o.order_type||"Shop request")+'</h3><small>'+esc(o.created_at?fmtDate(o.created_at):"Date unavailable")+'</small></div></div><span class="taj-history-status is-'+esc(st)+'">'+esc(friendlyStatus(st))+'</span></div><div class="taj-history-ref-row"><div><small>ORDER REFERENCE</small><strong>'+esc(o.public_reference||o.id)+'</strong></div><div><small>TRACKING CODE</small><strong>'+esc(o.tracking_code||"Pending assignment")+'</strong></div><div><small>AMOUNT</small><strong>'+(o.amount==null?"To be confirmed":money(o.amount))+'</strong></div></div><div class="taj-history-progress">'+statusSteps.map((s,i)=>'<div class="taj-progress-step '+(idx>=i&&idx>=0?"is-done":"")+' '+(st===s?"is-current":"")+'"><span>'+(idx>i?"✓":String(i+1))+'</span><small>'+friendlyStatus(s)+'</small></div>').join("")+'</div><details class="taj-history-details"><summary>View order details <span>＋</span></summary><div class="taj-history-detail-grid">'+detailRows.map(x=>'<div><small>'+esc(x[0])+'</small><strong>'+esc(String(x[1]))+'</strong></div>').join("")+'</div><div class="taj-history-detail-actions"><a href="#/track" class="taj-history-outline">Track status</a><a href="#/contact" class="taj-history-outline">Contact shop</a></div></details><div class="taj-history-conversation" data-order-thread="'+esc(o.id)+'"><div class="taj-history-conversation-head"><strong>Private conversation</strong><small>Only you and authorised TAJ staff can view this</small></div><div class="taj-history-messages" data-messages="'+esc(o.id)+'"><small>Loading messages…</small></div><form class="taj-history-reply" data-order-reply="'+esc(o.id)+'"><textarea name="message" maxlength="2000" rows="2" required placeholder="Write a message about this request…"></textarea><button type="submit">Send message ↗</button></form></div></article>';
        }).join("");
        for(const o of sorted){
          const box=host.querySelector('[data-messages="'+CSS.escape(o.id)+'"]');
          try{const r=await window.TAJ_DB.from("order_messages").select("id,sender_role,message,created_at").eq("order_id",o.id).order("created_at",{ascending:true}).limit(40);if(r.error)throw r.error;box.innerHTML=(r.data||[]).map(m=>'<div class="taj-history-message '+(m.sender_role==="admin"?"from-shop":"from-you")+'"><small>'+(m.sender_role==="admin"?"TAJ COMMUNICATION":"You")+' · '+esc(fmtDate(m.created_at))+'</small><p>'+esc(m.message)+'</p></div>').join("")||'<small>No messages yet. Use the box below to contact the shop about this request.</small>';}catch(e){box.innerHTML='<small>Messages are temporarily unavailable.</small>';}
        }
      }catch(error){host.innerHTML='<div class="taj-orders-error"><strong>We could not load your orders</strong><p>'+esc(cleanError(error))+'</p><a href="#/login">Sign in again</a></div>';}
      finally{refresh.disabled=false;refresh.textContent="↻ Refresh";}
    };
    refresh?.addEventListener("click",load);
    host.addEventListener("submit",async e=>{const form=e.target.closest("[data-order-reply]");if(!form)return;e.preventDefault();const message=String(new FormData(form).get("message")||"").trim();if(!message)return;const btn=form.querySelector("button");btn.disabled=true;btn.textContent="Sending…";try{const session=await window.TAJ_AUTH.session();const r=await window.TAJ_DB.from("order_messages").insert({order_id:form.dataset.orderReply,sender_user_id:session.user.id,sender_role:"customer",message});if(r.error)throw r.error;form.reset();toast("Your private message was sent.");const b=host.querySelector('[data-messages="'+CSS.escape(form.dataset.orderReply)+'"]');const rr=await window.TAJ_DB.from("order_messages").select("id,sender_role,message,created_at").eq("order_id",form.dataset.orderReply).order("created_at",{ascending:true}).limit(40);if(!rr.error)b.innerHTML=(rr.data||[]).map(m=>'<div class="taj-history-message '+(m.sender_role==="admin"?"from-shop":"from-you")+'"><small>'+(m.sender_role==="admin"?"TAJ COMMUNICATION":"You")+' · '+esc(fmtDate(m.created_at))+'</small><p>'+esc(m.message)+'</p></div>').join("")||'<small>No messages yet.</small>';}catch(err){toast(cleanError(err),"err");}finally{btn.disabled=false;btn.textContent="Send message ↗";}});
    load();
  }};
};

/* V27 privacy notice: explains the data this website actually uses. */
Views.privacy = function () {
  const html = `<section class="section wrap"><div class="card" style="max-width:860px;margin:0 auto"><div class="eyebrow">TAJ COMMUNICATION · PRIVACY</div><h1 class="h2 mt-8">Privacy and data use</h1><p class="lead mt-8">This notice explains the information used to operate customer accounts, service requests and website security.</p>
  <h3 class="h3 mt-24">Information you provide</h3><p class="mt-8">When you register or request a service, TAJ may store your name, email address, mobile number, city/state, selected product or service, order details and messages related to that request.</p>
  <h3 class="h3 mt-24">Device and website security information</h3><p class="mt-8">The website records basic browser/device categories during registration. Cloudflare server logs may record an IP address, browser user-agent and requested page for website security and visit statistics. Visitor IP and browser logs are assigned a 30-day expiry and expired records are purged when the authorised admin opens visitor analytics. These logs are not used to claim an exact phone model, SIM operator or precise physical location.</p>
  <h3 class="h3 mt-24">Orders and WhatsApp</h3><p class="mt-8">Service requests are saved to the website database when online order saving is available. You are then asked to open WhatsApp and press Send to contact the shop. The website cannot send a WhatsApp message silently or verify that you sent it. EMI submissions are enquiries for shop review, not automatic finance approval.</p>
  <h3 class="h3 mt-24">Payments and sensitive documents</h3><p class="mt-8">This website does not currently provide online card payment or automated operator recharge/activation. Do not enter card details, passwords or OTPs into messages. Any future EMI/KYC document collection must be handled through a secure, clearly identified process.</p>
  <h3 class="h3 mt-24">Optional marketing</h3><p class="mt-8">Promotional WhatsApp updates are optional and require your consent. A service message about an order is separate from marketing.</p>
  <h3 class="h3 mt-24">Access and requests</h3><p class="mt-8">Only authorised shop administrators should access customer account and order information. To ask about your information or request a correction, contact the shop using the contact details on this website. Some order records may be retained in a restricted archive when an account is deleted so the shop can resolve an existing request.</p>
  <p class="small mt-24">Last updated: 25 November 2026. This notice should be reviewed by the business owner for local legal requirements before publication.</p><a class="btn btn-ghost mt-16" href="#/home">Back to website</a></div></section>`;
  return {title:"Privacy and data use — TAJ COMMUNICATION",html,mount(){}};
};
