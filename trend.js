(()=>{
 const years=[80,100,120],$=s=>document.getElementById(s);
 const bars=[...$('series').querySelectorAll('button')];
 let timer,step=2;
 function select(i){
   step=i;$('period').textContent=i+2022+' 年';$('total').textContent=years[i].toLocaleString('en-US');
   $('delta').textContent=i?'年增 '+((years[i]/years[i-1]-1)*100).toFixed(1)+'%':'比較基期';
   bars.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 }
 function stop(){clearInterval(timer);timer=null;$('replay').textContent='播放變化'}
 $('replay').onclick=()=>{
   if(timer)return stop();
   select(0);$('replay').textContent='暫停';
   timer=setInterval(()=>{select(step+1);if(step===2)stop()},1700)
 }
 bars.forEach((b,i)=>b.onclick=()=>{stop();select(i)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe($('series'));
 select(2)
})();

(()=>{
 const news=window.demoSignals, get=id=>document.getElementById(id);
 let item=news.length-1;
 function publish(offset){
  item=(item+offset+news.length)%news.length;
  const n=news[item];
  for(const [k,v] of Object.entries({counter:(item+1)+' / '+news.length,when:n.date,kind:n.type,headline:n.title,limit:n.bound}))get(k).textContent=v;
  get('origin').href=n.src
 }
 get('backNews').onclick=()=>publish(-1);get('moreNews').onclick=()=>publish(1);publish(0);
})();
