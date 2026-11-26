/* =====================================================================
   APP — router, header, footer
   ===================================================================== */

window.Views = window.Views || {};

window.TajDesign = {
  get(){try{return Object.assign({primary:"#c8102e",dark:"#8f0d24",border:"#e7a6b1",surface:"#ffffff",radius:"16",logoUrl:""},JSON.parse(localStorage.getItem("taj.design.v1")||"{}"));}catch(e){return {primary:"#c8102e",dark:"#8f0d24",border:"#e7a6b1",surface:"#ffffff",radius:"16",logoUrl:""};}},
  apply(){const d=this.get(),root=document.documentElement,valid=(v,f)=>/^#[0-9a-f]{6}$/i.test(v||"")?v:f;const primary=valid(d.primary,"#c8102e"),dark=valid(d.dark,"#8f0d24"),border=valid(d.border,"#e7a6b1"),surface=valid(d.surface,"#ffffff");root.style.setProperty("--primary",primary);root.style.setProperty("--primary-ink",dark);root.style.setProperty("--line",border);root.style.setProperty("--line-soft",border+"55");root.style.setProperty("--surface",surface);root.style.setProperty("--r-lg",Math.max(10,Math.min(24,Number(d.radius)||16))+"px");root.style.setProperty("--r",Math.max(8,Math.min(22,Number(d.radius)||16))+"px");}
};


/* ---------------------------- customer accounts ---------------------------- */
window.TajAccounts = {
  CACHE_KEY: 'taj.supabase.customer.cache.v1',
  all(){ return []; },
  current(){
    try { return JSON.parse(localStorage.getItem(this.CACHE_KEY) || 'null'); }
    catch(e){ return null; }
  },
  setCurrent(user){
    try {
      if(user) localStorage.setItem(this.CACHE_KEY, JSON.stringify(user));
      else localStorage.removeItem(this.CACHE_KEY);
    } catch(e) {}
  },
  async register(data){
    const activeSession=window.TAJ_AUTH?await window.TAJ_AUTH.session():null;
    if(activeSession){this.setCurrent({id:activeSession.user.id,name:activeSession.user.user_metadata?.display_name||activeSession.user.user_metadata?.name||"",phone:activeSession.user.user_metadata?.phone||"",email:activeSession.user.email||""});throw new Error("You are already signed in. Log out before creating another account.");}
    if(!window.TAJ_AUTH) throw new Error('Account service is not initialized. Refresh the page and try again.');
    const phone=String(data.phone||'').replace(/\D/g,'').slice(-10);
    const email=String(data.email||'').trim().toLowerCase();
    const name=String(data.name||'').trim();
    if(!/^[6-9]\d{9}$/.test(phone)) throw new Error('Enter a valid 10-digit Indian mobile number.');
    if(!name) throw new Error('Enter your full name.');
    if(!email || !Validate.email(email)) throw new Error('Enter a valid email address.');
    if(String(data.password).length<10 || !/[A-Z]/.test(data.password) || !/[a-z]/.test(data.password) || !/[0-9]/.test(data.password) || !/[!@#$%^&*(),.?":{}|<>_\-]/.test(data.password))
      throw new Error('Use at least 10 characters with uppercase, lowercase, a number and a symbol.');
    const result=await window.TAJ_AUTH.register(name,email,data.password,phone,{city:String(data.city||""),state:String(data.state||"")});
    if(result.session && result.user){
      const user={id:result.user.id,name,phone,email,createdAt:Date.now(),active:true};
      this.setCurrent(user);
      return {user,requiresEmailConfirmation:false};
    }
    return {user:result.user,requiresEmailConfirmation:true};
  },
  async login(email,password){
    if(!window.TAJ_AUTH) throw new Error('Account service is not initialized. Refresh the page and try again.');
    const result=await window.TAJ_AUTH.login(String(email||'').trim().toLowerCase(),password);
    const u=result.user;
    const user={id:u.id,name:u.user_metadata?.display_name||u.user_metadata?.name||'',phone:u.user_metadata?.phone||'',email:u.email||String(email).trim().toLowerCase(),createdAt:Date.now(),active:true};
    this.setCurrent(user);
    return user;
  },
  async logout(){
    if(window.TAJ_AUTH) await window.TAJ_AUTH.logout();
    this.setCurrent(null);
  },
  require(form){
    const user=this.current();
    if(user)return true;
    try{
      sessionStorage.setItem('taj.afterLogin',location.hash||'#/home');
      sessionStorage.setItem('taj.pendingForm',form.id||'');
      sessionStorage.setItem('taj.pendingValues',JSON.stringify(Object.fromEntries(new FormData(form).entries())));
    }catch(e){}
    location.hash='#/login';
    return false;
  }
};
// Keep the local UI cache in sync with the real Supabase session.
if(window.TAJ_DB?.auth?.onAuthStateChange){
  window.TAJ_DB.auth.onAuthStateChange((_event,session)=>{
    if(!session){window.TajAccounts.setCurrent(null);return;}
    // A cloud-blocked customer is signed out on restored sessions too.
    Promise.resolve().then(async()=>{
      try {
        const check=await window.TAJ_DB.from("customer_profiles").select("is_blocked").eq("user_id",session.user.id).maybeSingle();
        if(check.data && check.data.is_blocked){ await window.TAJ_AUTH.logout(); window.TajAccounts.setCurrent(null); toast("This customer account is blocked. Please contact TAJ COMMUNICATION.","err"); }
      } catch(e) { console.warn("TAJ account status check unavailable:",e); }
    });
    const u=session.user||{};
    window.TajAccounts.setCurrent({
      id:u.id,
      name:u.user_metadata?.display_name||u.user_metadata?.name||'',
      phone:u.user_metadata?.phone||'',
      email:u.email||'',
      createdAt:Date.now(),
      active:true
    });
  });
}

function uid(prefix){return (prefix||'TAJ')+'-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,8).toUpperCase();}


/* In-app customer notification inbox. Local-browser storage until a hosted backend is connected. */
window.TajNotifications={
  KEY:'taj.customer.notifications.v1',
  all(){try{return JSON.parse(localStorage.getItem(this.KEY)||'[]')}catch(e){return[]}},
  publish(title,message){const t=String(title||'').trim().slice(0,90),m=String(message||'').trim().slice(0,1200);if(!t||!m)return false;const rows=this.all();rows.unshift({id:'NTF-'+Date.now().toString(36).toUpperCase(),title:t,message:m,createdAt:Date.now(),audience:'all'});localStorage.setItem(this.KEY,JSON.stringify(rows.slice(0,500)));return true;}
};

window.TajBroadcast={bar(){let b={};try{b=JSON.parse(localStorage.getItem('taj.broadcast.v1')||'{}')}catch(e){}if(!b.enabled||!b.message)return '';return `<div class="taj-live-broadcast" role="status"><span>${window.esc(b.icon||'📢')}</span><div class="taj-broadcast-track"><span>${window.esc(b.message)}</span></div><a href="#/contact" aria-label="Contact shop">Contact</a></div>`;}};

window.App = (function () {
  const ROUTES = {
    "": () => Views.home(),
    home: () => Views.home(),
    sim: () => Views.sim(),
    recharge: () => Views.recharge(),
    phones: () => Views.phones(),
    accessories: () => Views.accessories(),
    contact: () => Views.contact(),
    track: () => Views.track(),
    login: () => Views.login(),
    register: () => Views.register(),
    "reset-password": () => Views.resetPassword(),
    guide: () => Views.guide(),
    privacy: () => Views.privacy(),
    account: () => Views.account(),
    admin: () => Admin.view()
  };

  const NAV = [
    { path: "#/recharge", label: "Recharge", key: "recharge" },
    { path: "#/sim", label: "New SIM", key: "sim" },
    { path: "#/phones", label: "Phones", key: "phones" },
    { path: "#/accessories", label: "Accessories", key: "accessories" },
    { path: "#/track", label: "Track order", key: "track" },
    { path: "#/guide", label: "How to use", key: "guide" },
    { path: "#/contact", label: "Contact", key: "contact" }
  ];

  let current = null;

  function parse() {
    const hashText = String(location.hash || "");
    if (/type=recovery(?:&|$)/.test(hashText)) return { name: "reset-password", param: null };
    const raw = hashText.replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean);
    return { name: parts[0] || "home", param: parts[1] ? decodeURIComponent(parts[1]) : null };
  }

  function header() {
    const s = Shop.info();
    const { name } = parse();
    const active = (k) => (name === k ? "active" : "");
    return `<div class="wrap header-in">
      <a class="logo" href="#/home">
        <img class="logo-mark taj-logo-img" src="${window.esc(window.TajDesign?.get().logoUrl || "assets/icon.svg")}" alt="TAJ logo">
        <span class="logo-text">
          <span class="logo-name">${window.esc(s.name)}</span>
          <span class="logo-sub">${window.esc(s.tagline || "")}</span>
        </span>
      </a>
      <nav class="nav">
        ${NAV.map((n) => `<a href="${n.path}" class="${active(n.key)}">${n.label}</a>`).join("")}
      </nav>
      <div class="header-actions">
        ${TajAccounts.current() ? `<a class="btn btn-sm taj-account-link" href="#/account">My Account</a>` : `<a class="btn btn-sm btn-ghost taj-account-link" href="#/login">Login</a><a class="btn btn-sm taj-account-link" href="#/register">Register</a>`}
        ${name !== "admin" ? `<button type="button" class="taj-alert-toggle" id="taj-alert-toggle" aria-label="Open notifications" aria-expanded="false" aria-controls="taj-alert-panel"><span aria-hidden="true">♧</span><span class="taj-alert-label">Alerts</span><span class="taj-alert-count" id="taj-alert-count" hidden>0</span></button>` : ""}
        <label class="language-wrap" aria-label="Choose website language"><span class="language-label">Language</span><select id="language-select" aria-label="Select language"><option value="en">EN</option><option value="hi">हिन्दी</option></select></label>
        <div class="header-contact"><a href="tel:+917780812646">${icon("phoneCall")} <span>+91 77808 12646</span></a><a href="tel:+919797816686">${icon("user")} <span>+91 97978 16686</span></a></div>
        <button class="menu-btn" id="menu-btn" aria-label="Open menu">${icon("menu")}</button>
      </div>
    </div>
    <div class="header-contact-strip"><a href="tel:+917780812646">${icon("phoneCall")} Admin · +91 77808 12646</a><a href="tel:+919797816686">${icon("user")} Owner · +91 97978 16686</a></div>${window.TajBroadcast?.bar()||""}`;
  }

  function footer() {
    const s = Shop.info();
    const full = [s.address.line1, s.address.line2, s.address.city + ", " + s.address.state + " " + s.address.pincode].filter(Boolean);
    return `<div class="wrap">
      <div class="footer-grid">
        <div>
          <div class="logo" style="margin-bottom:14px">
            <img class="logo-mark taj-logo-img" src="${window.esc(window.TajDesign?.get().logoUrl || "assets/icon.svg")}" alt="TAJ logo">
            <span class="logo-text">
              <span class="logo-name">${window.esc(s.name)}</span>
              <span class="logo-sub">${window.esc(s.tagline || "")}</span>
            </span>
          </div>
          <p style="font-size:14px;max-width:34ch">${window.esc(s.subline || "")}</p>
          <div class="social">
            ${s.social && s.social.facebook ? `<a href="${window.esc(s.social.facebook)}" target="_blank" rel="noopener" aria-label="Facebook">${icon("facebook")}</a>` : ""}
            ${s.social && s.social.instagram ? `<a href="${window.esc(s.social.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${icon("instagram")}</a>` : ""}
            ${s.social && s.social.youtube ? `<a href="${window.esc(s.social.youtube)}" target="_blank" rel="noopener" aria-label="YouTube">${icon("youtube")}</a>` : ""}
            <a href="${Shop.whatsappLink("Hello " + s.name)}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon("whatsapp")}</a>
          </div>
        </div>

        <div>
          <h4>Services</h4>
          <ul>
            <li><a href="#/sim">New SIM card</a></li>
            <li><a href="#/recharge">Mobile recharge</a></li>
            <li><a href="#/phones">Buy a phone</a></li>\n            <li><a href="#/accessories">Mobile accessories</a></li>
            <li><a href="#/apply">Phone on EMI</a></li>
            <li><a href="#/track">Track my order</a></li>
          </ul>
        </div>

        <div>
          <h4>Contact</h4>
          <ul>
            ${full.map((l) => `<li>${window.esc(l)}</li>`).join("")}
            <li>Admin: <a href="tel:+917780812646">+91 77808 12646</a></li>
            <li>Shop owner: <a href="tel:+919797816686">+91 97978 16686</a></li>
          </ul>
        </div>

        <div>
          <h4>Open</h4>
          <ul>
            ${s.timings.map((t) => `<li>${window.esc(t.day)}<br><span style="color:#8d98a4">${window.esc(t.open)}${t.close ? " – " + window.esc(t.close) : ""}</span></li>`).join("")}
          </ul>
          <div class="row" style="gap:8px;margin-top:12px">
            <a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="${Shop.whatsappLink("Hello " + s.name)}">${icon("whatsapp")} WhatsApp</a>
            <a class="btn btn-sm btn-ghost" href="#/admin">${icon("lock")} Owner</a>
          </div>
        </div>
      </div>
      <div class="footer-note">
        <span>© ${new Date().getFullYear()} ${window.esc(s.name)}. GSTIN ${window.esc(s.gstin)} · Licence ${window.esc(s.licence)}</span>
        <span><a href="#/privacy" style="color:#8d98a4">Privacy &amp; data use</a> · Made for the shop counter · <a href="#/admin" style="color:#8d98a4">Shop control panel</a></span>
      </div>
    </div>`;
  }

  function drawer() {
    const s = Shop.info();
    const { name } = parse();
    return `<div class="drawer-scrim" data-close></div>
    <div class="drawer-panel">
      <div class="drawer-head">
        <div class="logo">
          <img class="logo-mark taj-logo-img" src="${window.esc(window.TajDesign?.get().logoUrl || "assets/icon.svg")}" alt="TAJ logo">
          <span class="logo-text"><span class="logo-name">${window.esc(s.name)}</span>
          <span class="logo-sub">${window.esc(s.tagline || "")}</span></span>
        </div>
        <button class="icon-btn" data-close aria-label="Close menu">${icon("close")}</button>
      </div>
      <a href="#/home" class="${name === "home" ? "active" : ""}">Home</a>
      ${NAV.map((n) => `<a href="${n.path}" class="${name === n.key ? "active" : ""}">${n.label}</a>`).join("")}
      ${TajAccounts.current()
        ? `<a href="#/account" class="${name === "account" ? "active" : ""}">My account</a><button type="button" class="btn btn-ghost btn-block" id="taj-drawer-logout">Logout</button>`
        : `<a href="#/login" class="${name === "login" ? "active" : ""}">Customer login</a><a href="#/register" class="${name === "register" ? "active" : ""}">Create account</a>`}
      <a href="#/admin" class="${name === "admin" ? "active" : ""}">Admin panel</a>
      <div class="drawer-foot">
        <a class="btn btn-block" href="tel:+917780812646">${icon("phoneCall")} ${window.esc(s.phones[0] || "Call shop")}</a>
        <a class="btn btn-wa btn-block" target="_blank" rel="noopener" href="${Shop.whatsappLink("Hello " + s.name)}">${icon("whatsapp")} WhatsApp us</a>
      </div>
    </div>`;
  }

  function chrome() {
    $("#header").innerHTML = header();
    $("#footer").innerHTML = footer();
    $("#drawer").innerHTML = drawer();
    const mobile = document.createElement("nav");
    mobile.className = "mobile-service-nav";
    const activeName = parse().name;
    mobile.innerHTML = [
      ["home","Home","home"],["recharge","Recharge","recharge"],["sim","SIM","sim"],["phones","Phones","smartphone"],["accessories","Accessories","package"],["contact","Contact","mapPin"]
    ].map(([path,label,ico]) => `<a class="${activeName===path?'active':''}" href="#/${path}">${icon(ico)}<span>${label}</span></a>`).join("");
    document.body.querySelector(".mobile-service-nav")?.remove();
    document.body.appendChild(mobile);
    bindChrome();
    mountCustomerUtilities();
  }

  function mountCustomerUtilities() {
    document.getElementById("taj-customer-tools")?.remove();
    if(parse().name==="admin")return;
    const host=document.createElement("div");
    host.id="taj-customer-tools";
    const wa=Shop.adminWhatsAppLink("Hello TAJ COMMUNICATION, I need help with a service or order.");
    host.innerHTML=`<section class="taj-alert-panel" id="taj-alert-panel" role="dialog" aria-label="Customer alerts" aria-live="polite" hidden><div class="taj-alert-panel-head"><div><strong>Notifications</strong><p class="small">Shop announcements and account updates</p></div><button type="button" class="taj-alert-close" id="taj-alert-close" aria-label="Close notifications">×</button></div><div id="taj-alert-items" class="taj-alert-items"><p class="small">Loading updates…</p></div><div class="taj-alert-panel-foot"><a href="#/account">View account updates</a></div></section><a class="taj-contact-fab" href="${window.esc(wa)}" target="_blank" rel="noopener noreferrer" aria-label="Contact TAJ COMMUNICATION on WhatsApp"><span class="taj-contact-fab-icon" aria-hidden="true">✆</span><span>Contact shop</span></a>`;
    document.body.appendChild(host);
    const toggle=document.getElementById("taj-alert-toggle"),panel=host.querySelector("#taj-alert-panel"),items=host.querySelector("#taj-alert-items"),count=toggle?.querySelector("#taj-alert-count");
    const escape=window.esc;
    const stamp=value=>value?new Date(value).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}):"";
    async function refreshAlerts(){
      const rows=[];let broadcast=null;
      try{
        if(window.TAJ_DB){
          const setting=await window.TAJ_DB.from("site_settings").select("setting_value").eq("setting_key","broadcast").maybeSingle();
          if(!setting.error)broadcast=setting.data?.setting_value||null;
        }
      }catch(error){console.warn("TAJ broadcast refresh:",error.message)}
      if(!broadcast){try{broadcast=JSON.parse(localStorage.getItem("taj.broadcast.v1")||"null")}catch(e){}}
      if(broadcast?.enabled&&String(broadcast.message||"").trim())rows.push({id:"broadcast",title:"Shop announcement",message:broadcast.message,created_at:broadcast.updated_at||null,kind:"broadcast",read:true});
      try{
        const session=window.TAJ_AUTH?await window.TAJ_AUTH.session():null;
        if(session?.user&&window.TAJ_DB){
          const result=await window.TAJ_DB.from("customer_notifications").select("id,title,message,notification_type,created_at,read_at").eq("customer_user_id",session.user.id).order("created_at",{ascending:false}).limit(40);
          if(result.error)throw result.error;
          (result.data||[]).filter(n=>String(n.message||"").trim().toLowerCase()!==String(broadcast?.message||"").trim().toLowerCase()).forEach(n=>rows.push({...n,kind:"notice",read:!!n.read_at}));
        }
      }catch(error){rows.push({id:"load-error",title:"Updates temporarily unavailable",message:error.message||"Please try again later.",kind:"error",read:true});}
      const unread=rows.filter(x=>!x.read).length;
      if(count){count.textContent=unread>99?"99+":String(unread);count.hidden=unread===0;}
      if(toggle)toggle.setAttribute("aria-label",unread?"Notifications, "+unread+" unread":"Open notifications");
      items.innerHTML=rows.length?rows.map(n=>`<article class="taj-alert-item ${n.read?"is-read":"is-unread"}"><div class="row-between"><strong>${escape(n.title||"Shop update")}</strong><span class="small">${n.read?"Read":"New"}</span></div><p>${escape(n.message||"")}</p><div class="small taj-alert-date">${stamp(n.created_at)}</div>${n.kind==="notice"&&!n.read?`<button type="button" class="taj-alert-mark-read" data-alert-read="${escape(n.id)}">Mark as read</button>`:""}</article>`).join(""):'<p class="small taj-alert-empty">No notifications yet. Shop updates will appear here.</p>';
    }
    toggle?.addEventListener("click",async()=>{const open=panel.hidden;panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));if(open)await refreshAlerts();});
    host.querySelector("#taj-alert-close")?.addEventListener("click",()=>{panel.hidden=true;toggle?.setAttribute("aria-expanded","false");toggle?.focus();});
    items.addEventListener("click",async event=>{const button=event.target.closest("[data-alert-read]");if(!button)return;button.disabled=true;try{const result=await window.TAJ_DB.from("customer_notifications").update({read_at:new Date().toISOString()}).eq("id",button.dataset.alertRead);if(result.error)throw result.error;await refreshAlerts();}catch(error){button.disabled=false;toast(error.message||"Could not mark notification as read.","err");}});
    const closePanel=()=>{panel.hidden=true;toggle?.setAttribute("aria-expanded","false");};
    host.addEventListener("keydown",event=>{if(event.key==="Escape"&&!panel.hidden)closePanel();});
    toggle?.addEventListener("keydown",event=>{if(event.key==="Escape"&&!panel.hidden)closePanel();});
    refreshAlerts();
  }

  function bindChrome() {
    const mb = $("#menu-btn");
    if (mb) {
      mb.addEventListener("click", () => {
        $("#drawer").classList.add("open");
        document.body.classList.add("no-scroll");
      });
    }
    $$("#drawer [data-close]").forEach((el) =>
      el.addEventListener("click", () => {
        $("#drawer").classList.remove("open");
        document.body.classList.remove("no-scroll");
      })
    );
    // querySelectorAll is required here: the drawer contains several links.
    // Using the single-element $ helper caused a TypeError during every render,
    // leaving the storefront on its generic startup-error screen.
    $$("#drawer a").forEach((a) =>
      a.addEventListener("click", () => {
        $("#drawer").classList.remove("open");
        document.body.classList.remove("no-scroll");
      })
    );
    const drawerLogout=$("#taj-drawer-logout");
    if(drawerLogout) drawerLogout.addEventListener("click",async()=>{
      drawerLogout.disabled=true;drawerLogout.textContent="Logging out…";
      try{await TajAccounts.logout();toast("Logged out successfully.");$("#drawer").classList.remove("open");document.body.classList.remove("no-scroll");location.hash="#/home";}
      catch(error){toast(error.message||"Logout failed.","err");drawerLogout.disabled=false;drawerLogout.textContent="Logout";}
    });
    const lang = $("#language-select");
    if (lang) {
      lang.value = localStorage.getItem("taj-language") || "en";
      lang.addEventListener("change", () => {
        const value = lang.value;
        localStorage.setItem("taj-language", value);
        document.cookie = `googtrans=/en/${value};path=/;max-age=31536000;SameSite=Lax`;
        document.cookie = `googtrans=/en/${value};path=/;domain=${location.hostname};max-age=31536000;SameSite=Lax`;
        const applyTranslation = () => {
          const combo = document.querySelector(".goog-te-combo");
          if (combo) { combo.value = value; combo.dispatchEvent(new Event("change", { bubbles: true })); return true; }
          return false;
        };
        let tries = 0;
        const timer = setInterval(() => { tries++; if (applyTranslation() || tries > 20) clearInterval(timer); }, 350);
        if (value === "en") { document.cookie = "googtrans=;path=/;max-age=0"; location.reload(); }
        else if (!document.querySelector(".goog-te-combo")) toast("Hindi translation is loading. Please check your internet connection and wait a few seconds.");
      });
    }
  }


  window.TajPopup = {
    show(force=false){
      let cfg={};
      try{cfg=JSON.parse(localStorage.getItem("taj.promo.popup")||"{}");}catch(e){}
      if(!cfg.enabled && !force)return;
      const old=document.getElementById("taj-promo-overlay");if(old)old.remove();
      const overlay=document.createElement("div");overlay.id="taj-promo-overlay";overlay.className="taj-promo-overlay";
      const safe=(v)=>String(v||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
      const color=(v,fallback)=>/^#[0-9a-f]{6}$/i.test(String(v||""))?v:fallback;
      const theme=window.TajDesign?.get()||{},titleColor=color(theme.dark,"#8f0d24"),bodyColor="#4b3035",accent=color(theme.primary,"#c8102e"),bg=color(theme.surface,"#ffffff");
      const format=(v)=>safe(v).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\n/g,"<br>");
      const url=String(cfg.buttonUrl||"");const safeUrl=/^https:\/\//i.test(url)?url:"";
      overlay.innerHTML=`<section class="taj-promo-card ${cfg.design==='glass'?'is-glass':cfg.design==='bold'?'is-bold':''}" role="dialog" aria-modal="true" aria-labelledby="taj-promo-title" aria-describedby="taj-promo-message" tabindex="-1" style="--promo-title:${titleColor};--promo-copy:${bodyColor};--promo-accent:${accent};--promo-bg:${bg}"><button type="button" class="taj-promo-close" aria-label="Close announcement">×</button><div class="taj-promo-ribbon">✦ TAJ COMMUNICATION · ANNOUNCEMENT ✦</div><div class="taj-promo-orbit" aria-hidden="true">✦</div><h2 id="taj-promo-title">${safe(cfg.title||"Special announcement")}</h2><div class="taj-promo-copy" id="taj-promo-message">${format(cfg.body||"")}</div>${cfg.buttonText&&safeUrl?`<a class="btn taj-promo-action" href="${safe(safeUrl)}" target="_blank" rel="noopener noreferrer">${safe(cfg.buttonText)}</a>`:""}<div class="taj-promo-foot">You can close this announcement at any time.</div></section>`;
      document.body.appendChild(overlay);
      const card=overlay.querySelector('.taj-promo-card'),closeButton=overlay.querySelector('.taj-promo-close');
      const previousFocus=document.activeElement;
      const oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
      const close=()=>{if(!overlay.isConnected)return;overlay.remove();document.body.style.overflow=oldOverflow;if(previousFocus&&previousFocus.focus)previousFocus.focus();document.removeEventListener('keydown',onKey);};
      const onKey=(e)=>{if(e.key==='Escape'){close();return;}if(e.key==='Tab'){const items=[...card.querySelectorAll('a[href],button:not([disabled])')];if(!items.length)return;const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};
      closeButton.addEventListener('click',close);
      overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
      document.addEventListener('keydown',onKey);
      requestAnimationFrame(()=>card.focus());
    }
  };

  function render() {
    const { name, param } = parse();
    let view = null;

    if (name === "phones" && param) view = Views.phoneDetail(param);
    else if (name === "checkout" && param) view = Views.checkout(param);
    else if (name === "apply") view = Views.apply(param);
    else if (name === "order" && param) view = Views.receipt(param);
    else if (ROUTES[name]) view = ROUTES[name]();
    else view = Views.home();

    current = view;
    const viewEl = $("#view");
    viewEl.innerHTML = view.html;
    const pendingForm=sessionStorage.getItem('taj.pendingForm');
    if(pendingForm && name!=='login' && name!=='register'){
      try{const vals=JSON.parse(sessionStorage.getItem('taj.pendingValues')||'{}');const f=viewEl.querySelector('#'+CSS.escape(pendingForm));if(f)Object.entries(vals).forEach(([k,v])=>{const el=f.elements.namedItem(k);if(el&&el.type!=='checkbox'&&el.type!=='radio')el.value=v;});}catch(e){}
      sessionStorage.removeItem('taj.pendingForm');sessionStorage.removeItem('taj.pendingValues');
    }
    document.title = view.title;
    if (view.mount) view.mount(viewEl);
    // Optional marketing consent on public order forms; never pre-checked.
    viewEl.querySelectorAll('#rc-form, #sim-form, #co-form, #emi-form').forEach((form) => {
      if (form.querySelector('[data-f="marketingOptIn"]')) return;
      const submit = form.querySelector('button[type="submit"]');
      if (!submit) return;
      const consent = document.createElement('label');
      consent.className = 'taj-marketing-consent';
      consent.innerHTML = '<input type="checkbox" data-f="marketingOptIn" name="marketingOptIn"> <span>Yes, TAJ COMMUNICATION may send me occasional offers and updates on WhatsApp. This is optional; I can opt out anytime.</span>';
      form.insertBefore(consent, submit);
    });
    if (window.bindLocationFields) window.bindLocationFields(viewEl);
    chrome();
    if (current && current !== undefined) window.scrollTo({ top: 0, behavior: "auto" });
  }

  function installOrderLoginGuard(){
    if(window.__tajOrderGuardInstalled)return;window.__tajOrderGuardInstalled=true;
    document.addEventListener('submit',function(e){const form=e.target;if(!form?.matches('#rc-form,#sim-form,#co-form,#emi-form'))return;if(!TajAccounts.current()){e.preventDefault();e.stopImmediatePropagation();toast('Please login or create an account before placing an order.','err');TajAccounts.require(form);}},true);
  }
  async function init() {
    Shop.load();
    installOrderLoginGuard();
    window.TajDesign?.apply();
    // Resolve the real Supabase session before drawing account links.
    // This prevents a stale local cache from showing Login/Register to a
    // signed-in customer or My Account after the session has expired.
    try {
      const session = window.TAJ_AUTH ? await window.TAJ_AUTH.session() : null;
      if (session && session.user) {
        const u = session.user;
        TajAccounts.setCurrent({
          id: u.id,
          name: u.user_metadata?.display_name || u.user_metadata?.name || "",
          phone: u.user_metadata?.phone || "",
          email: u.email || "",
          active: true
        });
      } else {
        TajAccounts.setCurrent(null);
      }
    } catch (error) {
      console.warn("TAJ session could not be refreshed before render:", error);
      TajAccounts.setCurrent(null);
    }
    // Load shared website settings before the first public render.
    try {
      await window.TAJ_CLOUD_V27?.loadPublicSettings();
    } catch (error) {
      console.warn("Shared site settings unavailable:", error);
    }
    try {
      if(window.TAJ_DB){
        const shared=await window.TAJ_DB.from("site_settings").select("setting_value").eq("setting_key","broadcast").maybeSingle();
        if(!shared.error&&shared.data?.setting_value)localStorage.setItem("taj.broadcast.v1",JSON.stringify(shared.data.setting_value));
      }
    } catch(error) { console.warn("Shared broadcast unavailable:",error.message); }
    render();
    // Display the shared admin-published popup only after the public page has rendered.
    if(parse().name!=="admin")window.TAJ_CLOUD_V27?.showPublicPopup?.();
    window.addEventListener("hashchange", render);
  }

  return { render, init };
})();

// The app scripts are loaded dynamically by index.html. DOMContentLoaded may
// already have fired by the time this file is evaluated, so initialise
// immediately when the document is no longer loading.
(function bootTAJApp() {
  if (window.__TAJ_APP_BOOTED) return;
  window.__TAJ_APP_BOOTED = true;
  const start = () => {
    try {
      Promise.resolve(App.init()).catch(error => {
        console.error("TAJ app initialisation failed:", error);
        const view = document.getElementById("view");
        if (view) view.innerHTML = '<section class="section wrap"><div class="card"><h2 class="h2">TAJ COMMUNICATION is loading</h2><p class="lead mt-8">We could not refresh your account session. Please reload the page and try again.</p></div></section>';
      });
    } catch (error) {
      console.error("TAJ app startup failed:", error);
      const view = document.getElementById("view");
      if (view) {
        view.innerHTML = '<section class="section wrap"><div class="card"><h2 class="h2">TAJ COMMUNICATION is loading</h2><p class="lead mt-8">The page could not finish starting. Please refresh once. If the problem continues, contact the shop.</p></div></section>';
      }
    }
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
