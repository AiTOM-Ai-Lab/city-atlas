/* atlas-modules.js — 共用元件：聲明條（每頁頁首下方＋頁尾），全站唯一來源 */
(function(){
  'use strict';
  var TEXT='研究原型，尚未完成人工核閱，請勿作為投資決策依據';
  function bar(extra){
    var d=document.createElement('div');
    d.className='ca-disclaimer'+(extra?' '+extra:'');
    d.setAttribute('role','note');
    d.setAttribute('data-ca-module','disclaimer');
    d.textContent=TEXT;
    return d;
  }
  function mount(){
    if(document.querySelector('[data-ca-module="disclaimer"]'))return;
    var header=document.querySelector('aitom-header');
    var top=bar('');
    if(header&&header.parentNode){header.parentNode.insertBefore(top,header.nextSibling);}
    else{document.body.insertBefore(top,document.body.firstChild);}
    if(header&&getComputedStyle(header).position==='fixed'){top.style.marginTop=Math.round(header.getBoundingClientRect().height)+'px';}
    if(!document.querySelector('h1')){
      var main=document.querySelector('main');
      var h=main&&main.querySelector('h2');
      if(h){var n=document.createElement('h1');for(var i=0;i<h.attributes.length;i++)n.setAttribute(h.attributes[i].name,h.attributes[i].value);while(h.firstChild)n.appendChild(h.firstChild);h.parentNode.replaceChild(n,h);n.setAttribute('data-ca-module','heading');}
    }
    var footer=document.querySelector('aitom-footer');
    var bottom=bar('ca-disclaimer--footer');
    if(footer&&footer.parentNode){footer.parentNode.insertBefore(bottom,footer);}
    else{document.body.appendChild(bottom);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
  window.CityAtlasModules={disclaimerText:TEXT};
})();
