(()=>{
'use strict';
const $=id=>document.getElementById(id), el=tag=>document.createElement(tag);
const order='TPE TYO NYC SYD KHH LON PAR IST CAI SIN HKG SFO DXB SZX LOS'.split(' ');
const rank=id=>order.includes(id)?order.indexOf(id):order.length;
const cities=[...window.__S.cities].sort((a,b)=>rank(a.id)-rank(b.id));
const focus={TPE:61,TYO:33,NYC:51,SYD:36,KHH:48,PAR:32,IST:64,SFO:70,DXB:58,SZX:51,DFW:73};
const photoPos=c=>(focus[c.id]||50)+'% '+(c.id==='TPE'?4:33)+'%';
const norm=s=>s.trim().toLowerCase().replaceAll('台','臺');
const still=matchMedia('(prefers-reduced-motion:reduce)');
const strip=$('strip'), scene=$('scene'), library=$('library'), credit=$('credit');
const tiles=[],grid=[],regions=[...new Set(cities.map(c=>c.region))];
let at=-1,serial=0,region='',drag;
const toHash=c=>'#city-'+c.id.toLowerCase();
const initial=()=>Math.max(0,cities.findIndex(c=>location.hash.toLowerCase().split('-')[1]===c.id.toLowerCase()));
function tile(c,i,full){
 const b=el('button'),img=el('img'),label=el('span');
 b.className='tile';img.alt='';img.loading='lazy';img.decoding='async';
 img.style.objectPosition=photoPos(c);img.src=testThumbs[c.id];
 label.textContent=c.zh;
 if(full){const small=el('small');small.textContent=c.en;label.append(small)}
 b.append(img,label);
 b.onclick=()=>{if(library.open)library.close();select(i)};
 return b
}
function paint(c){
 const gen=++serial,img=new Image();
 img.alt='';img.fetchPriority='high';img.dataset.city=c.id;img.style.objectPosition=photoPos(c);
 img.onload=async()=>{
  try{await img.decode()}catch{}
  if(gen!==serial)return;
  while(scene.childElementCount>1)scene.firstChild.remove();
  const old=scene.firstElementChild;
  if(!old)img.className="entry";
  scene.append(img);
  if(old)setTimeout(()=>old.remove(),still.matches?0:600)
 };
 img.onerror=()=>{img.onerror=null;img.src=testThumbs[c.id]};
 testPhoto(img,c.id)
}
function select(i,replace=true){
 i=(i+cities.length)%cities.length;
 const c=cities[i],h=toHash(c),first=at<0;
 if(i!==at){
  if(!first){tiles[at].removeAttribute('aria-current');grid[at]?.removeAttribute('aria-current')}
  at=i;paint(c);
  $('localName').textContent=c.zh;$('english').textContent=c.en;
  $('localName').parentElement.classList.toggle('long',c.zh.length>4);
  const coord=(v,axis)=>Math.abs(v).toFixed(2)+'°'+axis[Number(v<0)];
  $('geo').textContent=c.region+'　/　'+coord(c.lat,'NS')+'　'+coord(c.lon,'EW');
  $('count').textContent=c.deep+' 張模擬卡';
  $('number').innerHTML='<b>'+String(at+1).padStart(2,'0')+'</b><i></i>'+cities.length;
  $('details').href='explore.html?view=photo'+h;$('citySearch').href='search.html?v=19&city='+c.id;
  $('earthLink').href='explore.html?view=globe'+h;
  document.title=c.zh+' '+c.en+'｜找城市 · AiTOM 城市生意';
  for(const link of document.querySelectorAll('a[href^="cities.html"]'))link.href='cities.html'+h;
  if(replace)history.replaceState(null,'',location.pathname+h);
 }
 const active=tiles[i];active.setAttribute('aria-current','true');grid[i]?.setAttribute('aria-current','true');
 const delta=active.getBoundingClientRect().left-strip.getBoundingClientRect().left;
 if(delta<0||delta+active.offsetWidth>strip.clientWidth-4)
  strip.scrollTo({left:strip.scrollLeft+delta-(strip.clientWidth-active.offsetWidth)/2,behavior:first||still.matches?'instant':'smooth'})
}
function filter(){
 const term=norm($('filter').value);
 let n=0;
 grid.forEach((b,i)=>{
  const c=cities[i];b.hidden=!!(region&&region!==c.region)||!norm([c.zh,c.en,c.id,c.region].join(' ')).includes(term);
  if(!b.hidden)n++
 });
 $('matchCount').textContent=n?n+' 座城市':'找不到符合的城市，請換個關鍵字或地區。';
 for(const b of $('regions').children)b.setAttribute('aria-pressed',b.value===region)
}
function browse(){
 if(!grid.length){
  for(const r of ['',...regions]){
   const b=el('button');b.value=r;b.textContent=r||'全部';
   b.onclick=()=>{region=r;filter()};$('regions').append(b)
  }
  cities.forEach((c,i)=>{const b=tile(c,i,true);grid.push(b);$('tiles').append(b)});
  grid[at].setAttribute('aria-current','true')
 }
 $('filter').value='';region='';filter();library.showModal();library.scrollTop=0;$('regions').scrollLeft=0
}
function sourceLink(text,url){
 const a=el(url?'a':'span');a.textContent=text;
 if(url){a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
 return a
}
function credits(all){
 $('sources').replaceChildren();
 for(const c of all?cities:[cities[at]]){
  const d=window.cityPhotos[c.id],row=el('article'),title=el('strong');
  title.textContent=c.zh+' · '+d.by;
  row.append(title,el('br'),sourceLink(d.title,d.url),el('br'),sourceLink(d.license,d.link));
  $('sources').append(row)
 }
 credit.showModal();credit.scrollTop=0
}
$('previous').onclick=()=>select(at-1);$('next').onclick=()=>select(at+1);
$('directoryBtn').onclick=browse;$('filter').oninput=filter;
$('filter').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)grid.find(b=>!b.hidden)?.click()};
$('creditBtn').onclick=()=>credits(false);$('allCredits').onclick=()=>credits(true);
for(const d of [library,credit]){
 d.querySelector('button').onclick=()=>d.close();
 d.onclick=e=>{
  if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||credit.open||library.open)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(at+(e.key==='ArrowLeft'?-1:1))}
});
$('viewer').addEventListener('pointerdown',e=>{
 drag=(!e.isPrimary||e.target.closest('a,button,#strip,aitom-header'))?null:[e.clientX,e.clientY]
});
$('viewer').addEventListener('pointercancel',()=>drag=null);
$('viewer').addEventListener('pointerup',e=>{
 if(!drag)return;
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=null;
 if(Math.abs(dx)>44&&Math.abs(dx)>1.4*Math.abs(dy))select(at+(dx<0?1:-1))
});
cells();
function cells(){
 cities.forEach((c,i)=>{const b=tile(c,i,false);tiles.push(b);strip.append(b)});
 select(initial(),false);
 window.addEventListener('hashchange',()=>select(initial(),false));
 const mode=new URLSearchParams(location.search).get('credits');
 if(mode){credits(mode==='all');history.replaceState(null,'',location.pathname+location.hash)}
}
})();
