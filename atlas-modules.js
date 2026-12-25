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
    var header=document.querySelector('aitom-header');
    var main=document.querySelector('main');
    if(main&&!document.querySelector('.ca-skip')){
      if(!main.id)main.id='ca-main';
      if(!main.hasAttribute('tabindex'))main.setAttribute('tabindex','-1');
      var sk=document.createElement('a');
      sk.className='ca-skip';sk.href='#'+main.id;sk.textContent='跳到主要內容';
      sk.setAttribute('data-ca-module','skip');
      document.body.insertBefore(sk,document.body.firstChild);
    }
    var top=document.querySelector('.ca-disclaimer:not(.ca-disclaimer--footer)');
    if(!top){
      top=bar('');
      if(header&&header.parentNode){header.parentNode.insertBefore(top,header.nextSibling);}
      else{document.body.insertBefore(top,document.body.firstChild);}
    }
    if(header&&getComputedStyle(header).position==='fixed'){top.style.marginTop=Math.round(header.getBoundingClientRect().height)+'px';}
    if(!document.querySelector('h1')){
      var main=document.querySelector('main');
      var h=main&&main.querySelector('h2');
      if(h){var n=document.createElement('h1');for(var i=0;i<h.attributes.length;i++)n.setAttribute(h.attributes[i].name,h.attributes[i].value);while(h.firstChild)n.appendChild(h.firstChild);h.parentNode.replaceChild(n,h);n.setAttribute('data-ca-module','heading');}
    }
    var footer=document.querySelector('aitom-footer');
    if(document.querySelector('.ca-disclaimer--footer'))return;
    var bottom=bar('ca-disclaimer--footer');
    if(footer&&footer.parentNode){footer.parentNode.insertBefore(bottom,footer);}
    else{document.body.appendChild(bottom);}
  }
  /* 共用元件標記：讓各頁重複出現的卡片、篩選列、搜尋框、清單、詳情面板可被共用樣式與測試辨識（不改外觀） */
  var MARKS=[
    ['header','aitom-header'],
    ['footer','aitom-footer'],
    ['disclaimer','[data-ca-module="disclaimer"]'],
    ['card','.card,.tile,.entry,.pick,.issue,article.city,.panel,.measure,.plate,.scene.aside,.story,.place'],
    ['filterbar','.modes,.filters,nav.sections,.chips,.hot,.tabs,#shelfTools,.tools7,.filter'],
    ['search','#ask,#finder,form[role=search],.search'],
    ['list','#shelf,.shelf,#list,.columns,.rail,#shelfContent,.stories,.places'],
    ['detail','dialog#dialog,[role=dialog],dialog']
  ];

  function tag(){
    MARKS.forEach(function(m){document.querySelectorAll(m[1]).forEach(function(el){if(!el.hasAttribute('data-ca-component'))el.setAttribute('data-ca-component',m[0]);});});
  }
  function start(){mount();tag();setTimeout(tag,1500);var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(tag,200);}).observe(document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  window.CityAtlasModules={disclaimerText:TEXT};
})();
