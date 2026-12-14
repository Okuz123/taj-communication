/* TAJ V75 — persistent analogue wall clocks for every admin section. */
(function(){
"use strict";
const NS="http://www.w3.org/2000/svg";
let timer=null,observer=null;
const parts=()=>Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).filter(x=>x.type!=="literal").map(x=>[x.type,Number(x.value)]));
function face(){
 let ticks="";
 for(let i=0;i<60;i++){
  const major=i%5===0;
  ticks+='<line x1="50" y1="'+(major?7:9)+'" x2="50" y2="'+(major?14:12)+'" stroke="'+(major?"#99152e":"#c9aab0")+'" stroke-width="'+(major?2.1:1)+'" stroke-linecap="round" transform="rotate('+(i*6)+' 50 50)"/>';
 }
 return '<svg class="taj-v75-dial" viewBox="0 0 100 100" role="img" aria-label="Live analogue wall clock showing India Standard Time"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#c8102e" stroke-width="3"/><circle cx="50" cy="50" r="43" fill="#fffaf9" stroke="#f0d9dd" stroke-width="1"/>'+ticks+'<g fill="#4b2029" font-family="Arial,sans-serif" font-size="8" font-weight="700" text-anchor="middle"><text x="50" y="22">12</text><text x="78" y="53">3</text><text x="50" y="82">6</text><text x="22" y="53">9</text></g><line data-hand="hour" x1="50" y1="52" x2="50" y2="32" stroke="#29242a" stroke-width="4.4" stroke-linecap="round"/><line data-hand="minute" x1="50" y1="53" x2="50" y2="20" stroke="#29242a" stroke-width="2.8" stroke-linecap="round"/><line data-hand="second" x1="50" y1="58" x2="50" y2="15" stroke="#c8102e" stroke-width="1.4" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#c8102e"/><circle cx="50" cy="50" r="1.2" fill="#fff"/></svg>';
}
function updateFaces(root=document){
 const p=parts(),s=p.second,m=p.minute,h=p.hour%12;
 root.querySelectorAll(".taj-v75-dial").forEach(svg=>{
  const hour=svg.querySelector('[data-hand="hour"]'),minute=svg.querySelector('[data-hand="minute"]'),second=svg.querySelector('[data-hand="second"]');
  if(hour)hour.setAttribute("transform","rotate("+(h*30+m*.5)+" 50 50)");
  if(minute)minute.setAttribute("transform","rotate("+(m*6+s*.1)+" 50 50)");
  if(second)second.setAttribute("transform","rotate("+(s*6)+" 50 50)");
 });
 root.querySelectorAll("[data-taj-v75-date]").forEach(el=>el.textContent=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",weekday:"short",day:"2-digit",month:"short",year:"numeric"}).format(new Date()));
}
function globalMarkup(){
 return '<div class="taj-v75-global-clock" role="region" aria-label="Shop time and order reminders"><div class="taj-v75-clock-art">'+face()+'</div><div class="taj-v75-clock-copy"><span class="taj-v75-eyebrow">TAJ COMMUNICATION · MIRBAZAR</span><strong>Shop wall clock</strong><span data-taj-v75-date></span><small>India Standard Time · IST</small></div><div class="taj-v75-reminder-copy"><span>ORDER DESK</span><strong id="taj-v74-global-summary">Loading order reminders…</strong><small>Live queue and unread shop alerts</small></div><button type="button" data-tab-v27="workflow" class="taj-v75-open-orders">Open order desk ↗</button></div>';
}
function installInRoot(root){
 const shell=root.querySelector(".taj-admin-v18");if(!shell)return;
 let bar=shell.querySelector(".taj-v75-global-clock");
 if(!bar){bar=document.createElement("div");bar.className="taj-v75-global-clock";bar.innerHTML=globalMarkup().replace(/^<div class="taj-v75-global-clock"[^>]*>|<\/div>$/g,"");}
 const adminBar=shell.querySelector(".admin-bar");
 if(adminBar&&bar.previousElementSibling!==adminBar)adminBar.insertAdjacentElement("afterend",bar);
 // The earlier V74 digital strip is deliberately replaced, not duplicated.
 const legacy=shell.querySelector(".taj-v74-globalbar");if(legacy&&legacy!==bar)legacy.remove();
 // Keep the order-workflow clock analogue too; MutationObserver reapplies it after queue refreshes.
 shell.querySelectorAll(".taj-v74-clock").forEach(el=>{
  if(el.dataset.wallClockReady==="yes")return;
  el.dataset.wallClockReady="yes";
  el.innerHTML='<div class="taj-v75-workflow-clock">'+face()+'<div><small>SHOP LOCAL TIME</small><strong>Mirbazar · IST</strong><span data-taj-v75-date></span></div></div>';
 });
 updateFaces(shell);
}
function mount(result){
 if(!result||!result.html||typeof result.mount!=="function")return result;
 const old=result.mount;
 const oldUnmount=result.unmount;
 result.mount=function(root){
  if(observer)observer.disconnect();
  if(timer)clearInterval(timer);
  old.call(this,root);
  installInRoot(root);
  observer=new MutationObserver(()=>installInRoot(root));
  const shell=root.querySelector(".taj-admin-v18");if(shell)observer.observe(shell,{childList:true,subtree:true});
  timer=setInterval(()=>{if(!root.isConnected){clearInterval(timer);timer=null;if(observer)observer.disconnect();observer=null;return;}installInRoot(root);updateFaces(root)},1000);
 };
 result.unmount=function(){
  if(observer){observer.disconnect();observer=null;}
  if(timer){clearInterval(timer);timer=null;}
  if(typeof oldUnmount==="function")oldUnmount.call(this);
 };
 return result;
}
function install(){
 if(!window.Admin||typeof window.Admin.view!=="function"){setTimeout(install,100);return;}
 const original=window.Admin.view;
 if(original.__tajV75Wrapped)return;
 const wrapped=function(...args){return mount(original.apply(this,args));};
 wrapped.__tajV75Wrapped=true;window.Admin.view=wrapped;
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});else install();
console.info("TAJ V75 analogue admin wall clock loaded.");
})();