(()=>{
 const $=s=>document.getElementById(s),{cities,businesses}=window.__S;
 const byId=new Map(businesses.map(b=>[b.id,b]));
 for(const c of cities){
   const category=byId.get(c.top)?.category;
   c.sector=category;c.marker={r:3.3,ink:'#079881'}
 }
 const link=id=>'cities.html#city-'+id.toLowerCase();
 const cv=$('earth'),tip=$('balltip'),rot=$('rotate');
 let probe,report;
 if(new URLSearchParams(location.search).get('perf')==='1'){
   const data={drag:[],city:[],settle:[],gap:[],handler:[],eventWait:[]};
   const add=(k,ms)=>{if(ms>=0&&Number.isFinite(ms)){const a=data[k];a.push(+ms.toFixed(2));if(a.length>300)a.shift()}};
   let finger,click,first=false,notify,arrive;
   probe=document.createElement('details');probe.className='perfMonitor';
   probe.innerHTML='<summary>操作量測</summary><pre></pre><button>匯出數據</button> <button>重新量測</button><textarea aria-label="原始量測數據，可複製" readonly hidden></textarea>';
   document.body.append(probe);
   function display(){
     const line=(k,title)=>{const a=data[k].slice().sort((a,b)=>a-b),n=a.length;
        return title+'  '+(n?[.5,.95].map(p=>a[Math.ceil(n*p)-1].toFixed(1)).join(' / ')+'  ('+n+')':'尚未量測')};
     probe.querySelector('pre').textContent=[cv.dataset.engine+' · '+cv.dataset.quality+' · ms','中位數 / P95（筆數）',line('drag','拖曳總計'),line('eventWait','事件等候'),line('handler','收到至畫完'),line('city','切城首幀'),line('settle','切城到位'),line('gap','動畫回呼'),'事件至繪圖指令完成，未含螢幕顯示'].join('\n')
   }
   const reset=()=>{for(const a of Object.values(data))a.length=0;finger=click=null;probe.querySelector('textarea').hidden=true;display()};
   probe.ontoggle=display;
   probe.querySelectorAll('button')[1].onclick=reset;
   probe.querySelector('button').onclick=()=>{
     const a=document.createElement('a');a.download='Atlas-performance.json';
     const json=JSON.stringify({engine:cv.dataset.engine,quality:cv.dataset.quality,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,ms:data},null,2);
     const field=probe.querySelector('textarea');field.value=json;field.hidden=false;
     a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
   };
   const ts=e=>e.timeStamp>0&&e.timeStamp<=performance.now()?e.timeStamp:performance.now();
   cv.addEventListener('pointerdown',()=>{click=finger=null},{passive:true});
   for(const id of ['nextCity','prevCity','center'])$(id).addEventListener('click',e=>{click=ts(e);first=true;finger=null},{capture:true});
   document.addEventListener('visibilitychange',()=>{finger=click=null});
   report={move:e=>{finger=ts(e);arrive=performance.now()},gap:ms=>{if(ms>0)add('gap',ms)},paint:inFlight=>{
     const t=performance.now();
     if(finger!=null){add('drag',t-finger);add('eventWait',arrive-finger);add('handler',t-arrive);finger=null}
     if(click!=null){
       if(first){add('city',t-click);first=false}
       if(!inFlight){add('settle',t-click);click=null}
     }
     clearTimeout(notify);if(probe.open)notify=setTimeout(display,170)
   }};
 }
 const itinerary=['TPE','TYO','SIN','DXB','LOS','LON','NYC','SYD'];
 let index=0,running=false,held=false,mid=false,timer=0;
 const g=makeGlobe(cv,{stations:itinerary,arrived:id=>{index=itinerary.indexOf(id);ui()},sample:report?.gap,move:report?.move,paint:report?.paint,cities:()=>cities,hero:true,power:(on,adaptive)=>{

    $('eco').setAttribute('aria-pressed',on);
    $('eco').title=on?'關閉省電模式':adaptive?'已自動調整畫質 · 開啟省電模式':'開啟省電模式'
 },interrupt:()=>stop(),rot:[-110,-19],scale:.421,dot:c=>c.marker,pick:id=>location.href=link(id),hover:(h,e)=>{
   tip.hidden=!h;if(h){tip.textContent=h.zh+' · '+h.sector;const r=cv.parentElement.getBoundingClientRect();tip.style.left=Math.max(4,Math.min(e.clientX-r.left+14,r.width-164))+'px';tip.style.top=Math.max(3,Math.min(e.clientY-r.top+21,r.height-38))+'px'}
 }});
 function ui(){
   rot.firstChild.innerHTML=running?'<path d="M8 5v14m8-14v14" stroke-width="4"/>':'<path d="M7 4v16l13-8z" fill="currentColor"/>';
   rot.title=running?'暫停導覽':held?'繼續導覽':'播放導覽';rot.setAttribute('aria-label',rot.title);
   $('playText').textContent=running?'暫停':held?'繼續':'導覽';
   const city=cities.find(c=>c.id===itinerary[index]);
   const sector=$('sectorKey');
   sector.style.setProperty('--spot','#ff653f');
   sector.querySelector('span').textContent=city.zh+' · '+city.sector.replace('物流、製造與 B2B 服務','物流與製造');
   sector.title='珊瑚橘為目前城市，文字為該城成熟度排名第一的生意領域';
   $('stopName').setAttribute('aria-label','探索'+city.zh+'，第 '+(index+1)+' 站，共 8 站');$('stopName').textContent=city.zh;$('stopName').href=link(city.id);$('stopName').title=city.en+' · 開啟探索';
 }
 function stop(){clearTimeout(timer);held=mid=running=false;if(rot.title!=='播放導覽')ui();tip.hidden=true}
 function onward(){
   if(!running)return;
   if(document.hidden||cv.getBoundingClientRect().bottom<0){stop();return}
   travel(1)
 }
 function travel(delta,home=false){
   clearTimeout(timer);index=home?0:(index+delta+itinerary.length)%itinerary.length;
   held=false;mid=true;ui();tip.hidden=true;
   g.fly(itinerary[index],()=>{mid=false;if(running)timer=setTimeout(onward,3000)},home,!running)
 }
 rot.onclick=()=>{clearTimeout(timer);running=!running;held=mid&&!running;ui();if(mid)g.pause(!running);else if(running)travel(1)};
 $('prevCity').onclick=()=>{running=false;travel(-1)};
 $('nextCity').onclick=()=>{running=false;travel(1)};
 $('center').onclick=()=>{stop();travel(0,true)};ui();
 $('eco').onclick=()=>{stop();g.cancel();g.economy($('eco').getAttribute('aria-pressed')!=='true')};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;held=mid;clearTimeout(timer);if(mid)g.pause(true);ui()}});
 if(cv.dataset.engine!=='2D'){
  let untouched=window.scrollY<2;const cancelIntro=()=>{untouched=false};
  for(const type of ['pointerdown','keydown'])document.addEventListener(type,cancelIntro,{once:true,capture:true});
  window.addEventListener('scroll',cancelIntro,{once:true,passive:true});
  const start=()=>{if(untouched&&!document.hidden)g.enter()};
  if(cv.dataset.surface)start();
  else {const ready=new MutationObserver(()=>{if(cv.dataset.surface){ready.disconnect();start()}});ready.observe(cv,{attributes:true,attributeFilter:['data-surface']})}
 }
 const IDX=cities.map(c=>[c.zh,c.en+' · '+c.region,link(c.id),c.id]).concat(businesses.map(b=>[b.zh,b.category,'explore.html?view=globe#biz-'+b.id,b.id]));
 const q=$('query'),m=$('matches');
 let idx=-1,results=[];
 function hide(){m.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')}
 function show(){
    const norm=s=>s.toLowerCase().replace(/台/g,'臺').replace(/\s+/g,'');
    const key=norm(q.value);idx=-1;
    results=IDX.filter(([a,b,u,c])=>!key?['TPE','TYO','SIN','cross-border-dtc','home-elder-care','specialty-coffee'].includes(c):norm(a+b+c).includes(key)||[...key].every(letter=>norm(a).includes(letter))).sort((a,b)=>Number(norm(b[0]).startsWith(key))-Number(norm(a[0]).startsWith(key))).slice(0,7);
    m.innerHTML=results.map(([a,b,u],i)=>'<a role="option" id="res'+i+'" href="'+u+'"><b>'+a+'</b><span>'+(u.includes('#biz-')?'比較各城 · ':'城市 · ')+b+'</span></a>').join('')||''
    if(key)m.innerHTML+='<a role="option" id="askDB" href="search.html?v=19&amp;q='+encodeURIComponent(q.value.trim())+'"><b>查詢城市生意資料庫</b><span>比較城市與查找原文</span></a>';
    m.hidden=false;q.setAttribute('aria-expanded','true')
 }
 q.onfocus=show;q.oninput=show;
 q.onkeydown=e=>{
   if(e.key==='Escape')hide();
   if(['ArrowDown','ArrowUp'].includes(e.key)&&results.length){e.preventDefault();if(m.hidden)show();idx=(idx+(e.key==='ArrowDown'?1:idx===-1?0:-1)+results.length)%results.length;
    [...m.children].forEach((a,i)=>a.setAttribute('aria-selected',i===idx));q.setAttribute('aria-activedescendant','res'+idx);m.children[idx].scrollIntoView({block:'nearest'})}
 };
 $('finder').onsubmit=e=>{e.preventDefault();if(m.hidden)show();if(idx>=0)location.href=results[idx][2];else if(q.value.trim()){const v=q.value.trim().toLowerCase().replace(/台/g,'臺');const hit=results.find(([a,b,u,c])=>[a.toLowerCase(),c.toLowerCase(),b.split(' · ')[0].toLowerCase()].includes(v));location.href=hit?hit[2]:$('askDB').href}else q.focus()};
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.find'))hide()});
 document.addEventListener('focusin',e=>{if(!e.target.closest('.find'))hide()});
 const zones=[...new Set(cities.map(c=>c.region))];
 function zone(z){
   $('zones').innerHTML=zones.map(r=>'<button aria-pressed="'+(z===r)+'">'+r+'</button>').join('');
   $('directory').innerHTML=cities.filter(c=>z===c.region).map(c=>'<a href="'+link(c.id)+'" style="--spot:'+c.marker.ink+'" title="'+c.sector+'"><b>'+c.zh+'</b> '+c.en+'<span>'+c.deep+' 張模擬卡</span></a>').join('')
 }
 $('zones').onclick=e=>{if(e.target.matches('button'))zone(e.target.textContent)};zone(zones[0]);
})();
