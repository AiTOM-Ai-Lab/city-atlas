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
  /* L21 計畫介紹頁：段落圓點的等效操作——「選擇段落」按鈕開啟 4 個大按鈕，點選後觸發原本的圓點 */
  function chapterMenu(){
    var chapters=document.getElementById('chapters'),control=document.getElementById('control');
    if(!chapters||!control||control.querySelector('.ca-chapmenu'))return;
    var dots=Array.prototype.slice.call(chapters.querySelectorAll('button'));
    if(!dots.length)return;
    var box=document.createElement('div');box.className='ca-chapmenu';box.setAttribute('data-ca-module','chapter-menu');
    var btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label','選擇段落');btn.setAttribute('aria-haspopup','menu');btn.setAttribute('aria-expanded','false');
    btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>';
    var menu=document.createElement('div');menu.setAttribute('role','menu');menu.setAttribute('aria-label','選擇段落');menu.hidden=true;
    dots.forEach(function(d){var it=document.createElement('button');it.type='button';it.setAttribute('role','menuitem');it.textContent=d.getAttribute('aria-label')||'';it.addEventListener('click',function(){d.click();close(true);});menu.appendChild(it);});
    function mark(){dots.forEach(function(d,i){if(d.hasAttribute('aria-current'))menu.children[i].setAttribute('aria-current','step');else menu.children[i].removeAttribute('aria-current');});}
    function open(){mark();menu.hidden=false;btn.setAttribute('aria-expanded','true');var c=menu.querySelector('[aria-current]')||menu.firstChild;c.focus();}
    function close(f){menu.hidden=true;btn.setAttribute('aria-expanded','false');if(f)btn.focus({preventScroll:true});}
    btn.addEventListener('click',function(){if(menu.hidden)open();else close(true);});
    box.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){e.stopPropagation();close(true);}var items=Array.prototype.slice.call(menu.children),i=items.indexOf(document.activeElement);if(e.key==='ArrowDown'&&i>=0){e.preventDefault();items[(i+1)%items.length].focus();}if(e.key==='ArrowUp'&&i>=0){e.preventDefault();items[(i-1+items.length)%items.length].focus();}});
    document.addEventListener('click',function(e){if(!menu.hidden&&!box.contains(e.target))close(false);});
    box.appendChild(btn);box.appendChild(menu);control.appendChild(box);
  }
  function start(){mount();chapterMenu();tag();setTimeout(tag,1500);var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(tag,200);}).observe(document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  window.CityAtlasModules={disclaimerText:TEXT};
})();
