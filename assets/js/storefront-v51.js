/* V51: remove the duplicated recharge title banner introduced by the generic page wrapper. */
(function(){
  "use strict";
  var V=window.Views;
  if(!V||typeof V.recharge!=="function")return;
  var original=V.recharge;
  V.recharge=function(){
    var view=original.apply(this,arguments);
    if(view&&typeof view.html==="string"){
      view.html=view.html.replace(/<div class="v50-page-banner">[\s\S]*?<\/div>/,"");
    }
    return view;
  };
})();
