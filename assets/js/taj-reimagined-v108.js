/* TAJ V108 interaction polish. Keeps existing action handlers and data-tab-v27 contracts intact. */
(function(){
 "use strict";
 const rootSelector=".taj-admin-v18.v104-admin";
 function root(){return document.querySelector(rootSelector)}
 function setDrawer(open){
  const r=root(); if(!r)return;
  r.classList.toggle("th-sidebar-open",!!open);
  const menu=r.querySelector("#th-admin-menu");
  if(menu)menu.setAttribute("aria-expanded",open?"true":"false");
  document.body.style.overflow=open?"hidden":"";
 }
 document.addEventListener("click",function(e){
  const r=root(); if(!r)return;
  const menu=e.target.closest("#th-admin-menu");
  if(menu){e.preventDefault();setDrawer(!r.classList.contains("th-sidebar-open"));return;}
  const backdrop=e.target.closest("#th-admin-backdrop");
  if(backdrop){e.preventDefault();setDrawer(false);return;}
  const group=e.target.closest("[data-nav-group]");
  if(group){
   e.preventDefault();
   const section=group.closest(".v104-nav-group");
   const items=section&&section.querySelector(".v104-group-items");
   if(!items)return;
   const opening=items.hidden;
   items.hidden=!opening;
   group.setAttribute("aria-expanded",opening?"true":"false");
   return;
  }
  const nav=e.target.closest(".v104-nav-item[data-tab-v27]");
  if(nav){
   r.querySelectorAll(".v104-nav-item[aria-current='page']").forEach(x=>x.removeAttribute("aria-current"));
   nav.setAttribute("aria-current","page");
   if(window.matchMedia&&window.matchMedia("(max-width: 1100px)").matches)setDrawer(false);
  }
 });
 document.addEventListener("keydown",function(e){
  if(e.key==="Escape"&&root()?.classList.contains("th-sidebar-open"))setDrawer(false);
 });
 const observer=new MutationObserver(function(){
  const r=root();if(!r)return;
  const active=r.querySelector(".v104-nav-item.active");
  if(active&&!active.hasAttribute("aria-current"))active.setAttribute("aria-current","page");
 });
 function start(){
  const r=root();
  if(r)observer.observe(r,{subtree:true,attributes:true,attributeFilter:["class"]});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("hashchange",function(){setDrawer(false)});
 console.info("TAJ V108 design interactions ready; business actions remain with existing modules.");
})();