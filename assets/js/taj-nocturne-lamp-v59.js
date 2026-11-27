/* TAJ V59 — pull-cord lamp switch. Matches the supplied Luma HTML: lighting toggles, auth form remains available. */
(function(){
 if(window.__TAJ_NOCTURNE_V59__)return;window.__TAJ_NOCTURNE_V59__=true;
 function setLamp(stage,on,button){
  stage.classList.toggle("taj-auth-awake",on);
  button.dataset.lampOn=on?"true":"false";
  button.setAttribute("aria-pressed",on?"true":"false");
  button.setAttribute("aria-label",on?"Pull to switch lamp off":"Pull to switch lamp on");
  const label=button.querySelector(".taj-auth-rope-label");if(label)label.textContent=on?"PULL TO SWITCH OFF":"PULL TO SWITCH ON";
  const knob=button.querySelector(".taj-auth-rope-knob");if(knob)knob.textContent=on?"↑":"↓";
 }
 function toggle(button){const stage=button.closest(".taj-auth-stage");if(stage)setLamp(stage,button.dataset.lampOn!=="true",button);}
 document.addEventListener("click",function(e){
  const b=e.target.closest("[data-taj-pull-rope]");if(!b)return;
  if(b.dataset.dragHandled==="true"){delete b.dataset.dragHandled;e.preventDefault();return;}
  toggle(b);
 });
 document.addEventListener("pointerdown",function(e){
  const b=e.target.closest("[data-taj-pull-rope]");if(!b||!e.isPrimary)return;
  b.dataset.pullStartY=String(e.clientY);b.dataset.pullPointer=String(e.pointerId);
  try{b.setPointerCapture(e.pointerId)}catch(_){}
 });
 document.addEventListener("pointerup",function(e){
  const b=e.target.closest("[data-taj-pull-rope]");if(!b||b.dataset.pullPointer!==String(e.pointerId))return;
  const moved=Math.abs(e.clientY-Number(b.dataset.pullStartY));
  delete b.dataset.pullStartY;delete b.dataset.pullPointer;
  if(moved>=12){b.dataset.dragHandled="true";toggle(b);}
 });
 document.addEventListener("pointercancel",function(e){
  const b=e.target.closest("[data-taj-pull-rope]");if(b){delete b.dataset.pullStartY;delete b.dataset.pullPointer;delete b.dataset.dragHandled;}
 });
 function init(root){(root||document).querySelectorAll(".taj-auth-stage").forEach(stage=>{const b=stage.querySelector("[data-taj-pull-rope]");if(b&&!b.dataset.lampOn){setLamp(stage,false,b);}});}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>init(document));else init(document);
 const root=document.getElementById("view");if(root&&window.MutationObserver)new MutationObserver(()=>init(root)).observe(root,{childList:true,subtree:true});
})();