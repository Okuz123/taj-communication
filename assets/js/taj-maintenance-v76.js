/* TAJ COMMUNICATION V76 — admin-controlled public maintenance mode.
   Admin routes remain available; all public routes show the shared maintenance notice. */
(function(){
"use strict";
const esc=v=>window.esc?window.esc(String(v??"")):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let liveOverride=null;
const db=()=>{if(!window.TAJ_DB||!window.TAJ_AUTH)throw new Error("Admin database connection is unavailable.");return window.TAJ_DB;};
const current=()=>({...{enabled:false,title:"Website under maintenance",message:"We are making improvements. Please check back soon.",contactName:"",contactEmail:"",contactPhone:""},...(liveOverride||window.TAJ_CLOUD_V27?.getPublicSettings?.().maintenance||{})});
function maintenanceHtml(cfg){
 const email=String(cfg.contactEmail||"").trim(),phone=String(cfg.contactPhone||"").replace(/[^+0-9]/g,"");
 return '<main class="taj-maintenance-screen"><section class="taj-maintenance-card"><div class="taj-maintenance-mark">TAJ</div><span class="taj-maintenance-kicker">TAJ COMMUNICATION</span><h1>'+esc(cfg.title||"Website under maintenance")+'</h1><p>'+esc(cfg.message||"We are making improvements. Please check back soon.")+'</p><div class="taj-maintenance-line"></div>'+(cfg.contactName?'<p class="taj-maintenance-contact-name">Maintained by '+esc(cfg.contactName)+'</p>':"")+(email?'<a href="mailto:'+esc(email)+'">Email: '+esc(email)+'</a>':"")+(phone?'<a href="tel:'+esc(phone)+'">Phone: '+esc(phone)+'</a>':"")+'<small>Our website will be available again as soon as maintenance is complete.</small></section></main>';
}
function installAdmin(){
 const original=window.Admin?.view;if(typeof original!=="function"||window.__tajMaintenanceAdminWrapped)return;
 window.__tajMaintenanceAdminWrapped=true;
 window.Admin.view=function(...args){
  const view=original.apply(this,args);if(!view?.html||!view.html.includes('taj-admin-v18'))return view;
  view.html=view.html.replace('id="v27-refresh"','id="v27-refresh"');
  view.html=view.html.replace('id="v27-export"','id="v27-export"');
  view.html=view.html.replace('id="v27-refresh">Refresh','id="v27-refresh">Refresh');
  if(!view.html.includes('data-maintenance-open'))view.html=view.html.replace('id="v27-logout"','data-maintenance-open="1" class="btn btn-sm btn-ghost" type="button">Maintenance settings</button><button id="v27-logout"');
  const oldMount=view.mount;
  const oldUnmount=view.unmount;
  let maintenanceController=null;
  view.mount=function(root){
   if(maintenanceController)maintenanceController.abort();
   maintenanceController=new AbortController();
   if(typeof oldMount==="function")oldMount.call(this,root);
   const panel=root.querySelector("#ad-panel-v27");
   root.addEventListener("click",async e=>{
    const target=e.target instanceof Element?e.target:null;
    const open=target?.closest("[data-maintenance-open]");if(!open)return;
    e.preventDefault();
    const cfg=current();
    panel.innerHTML='<div class="v27-page-head"><div><div class="v27-kicker">PUBLIC WEBSITE CONTROL</div><h2>Maintenance mode</h2><p>The admin panel stays available while all public website pages show your maintenance notice.</p></div></div><form id="taj-maintenance-form" class="taj-maintenance-admin-form"><label class="taj-maintenance-toggle"><input type="checkbox" name="enabled" '+(cfg.enabled?'checked':'')+'><span><b>Website under maintenance</b><small>Turn ON to temporarily hide the public storefront. Admin access remains enabled.</small></span></label><label>Notice heading<input name="title" maxlength="100" value="'+esc(cfg.title)+'"></label><label>Message shown to visitors<textarea name="message" rows="4" maxlength="1200">'+esc(cfg.message)+'</textarea></label><label>Maintainer / contact name (optional)<input name="contactName" maxlength="100" value="'+esc(cfg.contactName)+'"></label><label>Contact email (optional)<input name="contactEmail" type="email" maxlength="254" value="'+esc(cfg.contactEmail)+'"></label><label>Contact phone (optional)<input name="contactPhone" type="tel" maxlength="30" value="'+esc(cfg.contactPhone)+'"></label><div class="taj-maintenance-admin-actions"><button class="v27-btn primary" type="submit">Save maintenance settings</button><span id="taj-maintenance-save-status" role="status"></span></div></form>';
    const form=panel.querySelector("#taj-maintenance-form");
    form.addEventListener("submit",async ev=>{
     ev.preventDefault();const data=new FormData(form),email=String(data.get("contactEmail")||"").trim();
     if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){form.elements.contactEmail.focus();return;}
     const next={enabled:form.elements.enabled.checked,title:String(data.get("title")||"").trim()||"Website under maintenance",message:String(data.get("message")||"").trim()||"We are making improvements. Please check back soon.",contactName:String(data.get("contactName")||"").trim(),contactEmail:email,contactPhone:String(data.get("contactPhone")||"").trim()};
     const save=form.querySelector('button[type="submit"]'),status=form.querySelector("#taj-maintenance-save-status");save.disabled=true;status.textContent="Saving…";
     try{const session=await window.TAJ_AUTH.session();if(!session)throw new Error("Admin session expired. Sign in again.");const result=await db().from("site_settings").upsert({setting_key:"maintenance",setting_value:next,updated_by:session.user.id,updated_at:new Date().toISOString()},{onConflict:"setting_key"});if(result.error)throw result.error;liveOverride=next;status.textContent="Saved. Public website setting updated.";if(window.TAJ_CLOUD_V27?.getPublicSettings)window.dispatchEvent(new CustomEvent("taj:maintenance-updated",{detail:next}));}
     catch(err){status.textContent="Could not save: "+err.message;}finally{save.disabled=false;}
    });
   },{signal:maintenanceController.signal});
  };
  view.unmount=function(){
   if(maintenanceController){maintenanceController.abort();maintenanceController=null;}
   if(typeof oldUnmount==="function")oldUnmount.call(this);
  };
  return view;
 };
}
function installPublic(){
 const app=window.App;if(!app||typeof app.render!=="function"||window.__tajMaintenancePublicWrapped)return;
 window.__tajMaintenancePublicWrapped=true;const original=app.render;
 app.render=function(...args){
  const result=original.apply(this,args);
  const route=String(location.hash||"").replace(/^#\/?/,"").split("/")[0];
  const cfg=current();
  if(route!=="admin"&&cfg.enabled){
   const view=document.getElementById("view");if(view)view.innerHTML=maintenanceHtml(cfg);
   ["header","footer","drawer"].forEach(id=>{const el=document.getElementById(id);if(el)el.hidden=true;});
   document.title=(cfg.title||"Website under maintenance")+" · TAJ COMMUNICATION";
  }else{
   ["header","footer","drawer"].forEach(id=>{const el=document.getElementById(id);if(el)el.hidden=false;});
  }
  return result;
 };
 window.addEventListener("taj:maintenance-updated",()=>{if(String(location.hash||"").replace(/^#\/?/,"").split("/")[0]!=="admin")app.render();});
}
function boot(){installAdmin();installPublic();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
console.info("TAJ V76 maintenance controls loaded.");
})();