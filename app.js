'use strict';
const el = id => document.getElementById(id);
const tabs = ['cities','b'];
const chosen = new Set();
let mode='cities', limit=12;
const norm = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('台','臺').replace(/\s/g,'');
const details = row => row.category || row.en+' · '+row.region;
const searchKey = row => norm(row.zh+' '+details(row));
for(const [key,list] of [['region',catalog.cities],['category',catalog.b]]){
 const select=el(key);
 select.add(new Option(key==='region'?'所有地區':'所有產業',''));
 for(const name of new Set(list.map(r=>r[key])))select.add(new Option(name));
 select.onchange=()=>{mode=key==='region'?'cities':'b';limit=12;render()};
}
function render(auto=false){
 const q=el('q').value.trim().replace(/\bvs\.?\s*|[，、／,。？]+/ig,' ');
 const keys=q.split(/\s+/).filter(Boolean).map(norm);
 const visible={};
 for(const t of tabs){
  const filter=t==='cities'?'region':'category';
  visible[t]=catalog[t].filter(r=>(!el(filter).value||r[filter]===el(filter).value)&&(!keys.length||keys.some(k=>searchKey(r).includes(k))));
  document.querySelector('.bar [data-tab="'+t+'"]').textContent=(t==='cities'?'城市 ':'生意 ')+visible[t].length;
 }
 if(auto)mode=visible.cities.length||!visible.b.length?'cities':'b';
 document.querySelectorAll('.bar [data-tab]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.tab===mode));
 const rows=visible[mode];
 el('hint').textContent=rows.length?'點選項目加入比較清單，再點一次即可移除。':'這個分類沒有符合的項目，請切換分類或調整搜尋條件。';
 el('grid').replaceChildren();
 for(const row of rows.slice(0,limit)){
  const btn=document.createElement('button'), sub=document.createElement('small');
  btn.className='item';btn.textContent=row.zh;sub.textContent=details(row);btn.append(sub);
  btn.setAttribute('aria-pressed',chosen.has(row));
  btn.onclick=()=>{
   if(chosen.has(row))chosen.delete(row);else chosen.add(row);
   btn.setAttribute('aria-pressed',chosen.has(row));el('num').textContent=chosen.size;
  };
  el('grid').append(btn);
 }
 el('more').hidden=rows.length<=limit;
}
const jump=()=>{el('results').focus({preventScroll:true});el('results').scrollIntoView()};
function find(){limit=12;render(true);jump()}
el('ask').onsubmit=e=>{e.preventDefault();find()};
el('q').oninput=()=>{limit=12;render(true)};
function reset(){for(const k of ['region','category','q'])el(k).value='';limit=12}
el('clear').onclick=()=>{reset();render()};
el('more').onclick=()=>{limit+=24;render()};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
 if(b.closest('nav'))reset();
 mode=b.dataset.tab;limit=12;render();jump();
});
document.querySelectorAll('#starters button,.pin').forEach(b=>b.onclick=()=>{reset();el('q').value=b.textContent;find()});
el('filter').onclick=()=>{
 el('filters').hidden=!el('filters').hidden;
 el('filter').setAttribute('aria-expanded',!el('filters').hidden);
 el('filter').lastChild.textContent=el('filters').hidden?'搜尋條件':'收起條件';
};
const dialog=el('sheet'), box=el('content');
function show(html){box.innerHTML=html;if(!dialog.open)dialog.showModal()}
el('close').onclick=()=>dialog.close();
el('expand').onclick=()=>show('<img src="skyline17.webp" alt="紐約、巴黎、臺北與東京的合成天際線">');
el('about').onclick=()=>show('<h2>100 × 100 城市生意</h2><p>開一家咖啡店，先看哪座城市？做長照服務，該從哪裡開始比較？我們希望讓創業者和研究團隊用同一套分類整理問題，縮小下一步的研究範圍。</p><p>在搜尋框輸入城市與生意名稱，用空格分開。從兩個分頁挑選項目，打開比較清單，就能並排查看城市、地區和生意分類。</p><p>展示版僅提供目錄。清單只在本頁開啟期間保留。</p>');
function compare(){
 show('<h2>比較清單</h2><p>'+(chosen.size?'依地區與產業整理所選項目。':'從城市或生意清單點選 ＋，就可以在這裡比較。')+'</p>');
 for(const t of tabs){
  const group=catalog[t].filter(r=>chosen.has(r));
  if(!group.length)continue;
  const title=document.createElement('h3');title.textContent=t==='cities'?'城市與地區':'生意與產業';box.append(title);
  for(const row of group){
   const line=document.createElement('div'), name=document.createElement('b'),desc=document.createElement('span'),remove=document.createElement('button');
   name.textContent=row.zh;desc.textContent=details(row);remove.textContent='移除';remove.setAttribute('aria-label','移除'+row.zh);
   remove.onclick=()=>{chosen.delete(row);el('num').textContent=chosen.size;render();compare()};
   line.className='pair';line.append(name,desc,remove);box.append(line);
  }
 }
}
el('compare').onclick=compare;
render();
