(() => {
  "use strict";
  const SHOP_PHONE = "917780812646";
  const byId = id => document.getElementById(id);
  const wa = (message) => "https://wa.me/" + SHOP_PHONE + "?text=" + encodeURIComponent(message);
  const defaultMessage = "Hi TAJ COMMUNICATION, I would like to enquire about your services.";
  ["headerWhatsApp","heroWhatsApp","contactWhatsApp"].forEach(id => { const el=byId(id); if(el) el.href=wa(defaultMessage); });
  document.querySelectorAll("[data-wa]").forEach(el => { el.href=wa(el.dataset.wa); el.target="_blank"; el.rel="noopener"; });
  byId("year").textContent = new Date().getFullYear();
  const toggle=byId("menuToggle"), nav=byId("mobileNav");
  toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"×":"☰";});
  nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰";}));

  let client=null, allProducts=[];
  const config=window.TAJ_SUPABASE_URL && window.TAJ_SUPABASE_PUBLISHABLE_KEY;
  if(config && window.supabase) client=window.supabase.createClient(window.TAJ_SUPABASE_URL,window.TAJ_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const grid=byId("productGrid");
  const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const money=v=>v===null||v===undefined||v===""?"Ask for price":"₹"+Number(v).toLocaleString("en-IN");
  function renderProducts(brand="all"){
    const rows=allProducts.filter(p=>brand==="all"||String(p.brand).toLowerCase()===brand.toLowerCase());
    if(!rows.length){grid.innerHTML='<div class="catalog-empty">No published models to show right now. <a href="#contact"><u>Ask the shop</u></a> for current availability.</div>';return;}
    grid.innerHTML=rows.map(p=>{const title=[p.brand,p.model,p.variant].filter(Boolean).join(" ");const image=p.image_url?'<img loading="lazy" src="'+escapeHTML(p.image_url)+'" alt="'+escapeHTML(title)+'">':'<span class="product-placeholder">'+escapeHTML(String(p.brand||"T").slice(0,2).toUpperCase())+'</span>';const spec=p.specifications&&typeof p.specifications==="object"?Object.values(p.specifications).filter(Boolean).slice(0,2).join(" · "):"";return '<article class="product-card"><div class="product-image">'+image+'</div><div class="product-brand">'+escapeHTML(p.brand)+'</div><h3>'+escapeHTML(p.model)+'</h3><div class="product-meta">'+escapeHTML([p.variant,spec].filter(Boolean).join(" · ")||"Ask us for specifications")+'</div><div class="product-bottom"><strong class="product-price">'+money(p.price)+'</strong><button class="product-ask" data-product="'+escapeHTML(title)+'">Enquire ↗</button></div></article>';}).join("");
    grid.querySelectorAll("[data-product]").forEach(btn=>btn.addEventListener("click",()=>window.open(wa("Hi TAJ COMMUNICATION, please share the current price and availability for "+btn.dataset.product+"."),"_blank","noopener")));
  }
  async function loadProducts(){
    if(!client){grid.innerHTML='<div class="catalog-empty">Catalogue connection is not configured. <a href="#contact"><u>Message the shop</u></a> for current models and prices.</div>';return;}
    try{const {data,error}=await client.from("products").select("id,brand,model,variant,price,image_url,specifications,availability,published").eq("published",true).neq("availability","hidden").order("created_at",{ascending:false}).limit(24);if(error)throw error;allProducts=data||[];renderProducts();}
    catch(err){console.warn("Catalogue unavailable:",err.message);grid.innerHTML='<div class="catalog-empty">The live catalogue is temporarily unavailable. Please contact the shop for current stock and prices.</div>';}
  }
  byId("brandFilters").addEventListener("click",e=>{const btn=e.target.closest("[data-brand]");if(!btn)return;byId("brandFilters").querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===btn));renderProducts(btn.dataset.brand);});
  loadProducts();
})();