/* Shared compact icons for TAJ storefront and admin controls.
   Unknown labels intentionally receive no icon; never inject placeholder dots. */
(()=>{"use strict";
const rules=[
 [/sign in|login|secure/i,"↪"],[/sign out|logout/i,"⇥"],[/account|profile/i,"♙"],
 [/order|track|reference/i,"▣"],[/message|reply|inbox/i,"✉"],[/alert|notification/i,"♢"],
 [/search|filter/i,"⌕"],[/refresh|reload|sync/i,"↻"],[/save|publish|submit|send/i,"✓"],
 [/add|new|create|invite/i,"＋"],[/edit|manage|details|view/i,"✎"],[/delete|remove|recycle|trash/i,"×"],
 [/restore/i,"↶"],[/export|download|backup/i,"⇩"],[/payment|pay|upi|cash/i,"₹"],
 [/customer|user/i,"♙"],[/product|phone|mobile/i,"▣"],[/design|layout|theme/i,"✧"],
 [/offer|coupon|discount/i,"✦"],[/security|diagnostic/i,"◈"],[/settings|maintenance/i,"⚙"],
 [/whatsapp|contact|call|support/i,"☎"],[/close|cancel|back/i,"×"],[/menu|sidebar/i,"☰"],
 [/print|pdf/i,"▤"],[/share/i,"↗"],[/recharge/i,"↯"],[/sim/i,"▣"],[/emi/i,"₹"],
 [/home/i,"⌂"],[/phones/i,"▯"],[/offers/i,"✦"]
];
function decorate(root=document){
 root.querySelectorAll('button,a.btn,.btn,.side-link,.quick,.app-bottom-nav a,.app-bottom-nav button').forEach(el=>{
  if(el.dataset.tajDecorated==="1"||el.querySelector(".taj-btn-icon"))return;
  const label=(el.getAttribute("aria-label")||el.getAttribute("title")||el.textContent||"").trim();
  const match=rules.find(([re])=>re.test(label));
  if(match){const span=document.createElement("span");span.className="taj-btn-icon";span.setAttribute("aria-hidden","true");span.textContent=match[1];el.prepend(span)}
  el.dataset.tajDecorated="1";
 });
 root.querySelectorAll('input[type="password"]').forEach(input=>{
  if(input.dataset.tajEye==="1")return;input.dataset.tajEye="1";
  const wrap=document.createElement("span");wrap.className="taj-password-wrap";input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
  const b=document.createElement("button");b.type="button";b.className="taj-password-toggle";b.setAttribute("aria-label","Show password");b.textContent="◉";
  b.addEventListener("click",()=>{const show=input.type==="password";input.type=show?"text":"password";b.setAttribute("aria-label",show?"Hide password":"Show password");b.textContent=show?"◎":"◉"});wrap.appendChild(b);
 });
}
function start(){decorate();new MutationObserver(()=>decorate()).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();