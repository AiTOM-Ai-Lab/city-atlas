;(()=>{
 const $=s=>document.getElementById(s),stage=$('stage'),track=$('story'),canvas=$('universe')
 const scenes=['start','compare','local','need'].map($)
 const chapters=Array.from($('chapters').children)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const landings=[0,1.08,2.43,3.56],labels=['向下探索','走進臺北','看見需求','試試搜尋']
 const clamp=x=>Math.max(0,Math.min(x,1)),ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 let width=0,height=0,dpr=1,draw=null,raf=0,timer=0,prev=0,clock=0,dx=0,paused=reduce.matches,chapter=-1,drag=null
 let pending=true,visible=true,ready=false,slow=0,lastY=-1
 const mark=window.cityLights($('marks'),window.__S.cities)
 function resize(){
  let w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h||width===w&&height===h)return
  width=w;height=h;lastY=-1
  dpr=Math.min(devicePixelRatio||1,1.65,Math.sqrt((w<720?820000:1760000)/(w*h)))
  wake()
 }
 // The four dark chapters keep their original scroll timeline. Once the
 // skyline appears, move the boundary to the top, then remove the film.
 const root=document.documentElement,find=$('find'),input=$('handoff').elements.q
 const readingAnchors=['#find','#why','#approach','#value','#vision','#guide']
 let entered=root.classList.contains('in-search'),transition=null
 function remember(){
   try{sessionStorage.setItem('atlas:entered','1')}catch{}
   history.scrollRestoration='manual'
   history.replaceState({...history.state,atlasSearch:true},'')
 }
 function finishEntry(){
   if(!transition)return
   transition.onfinish=transition.oncancel=null
   transition.cancel()
   transition=null
   root.classList.remove('entering-search')
   for(const event of ['touchmove','wheel'])removeEventListener(event,blockTail)
   window.scrollTo(0,0)
 }
 function enterSearch({animate=true,focus=true}={}){
   if(entered)return
   const from=Math.max(0,Math.min(innerHeight,find.getBoundingClientRect().top))
   if(height)timeline(3.92)
   entered=true
   remember()
   clearTimeout(timer)
   cancelAnimationFrame(raf)
   track.inert=true
   document.body.classList.add('down')
   root.classList.add('in-search')
   if(animate&&from>1&&!reduce.matches&&find.parentElement.animate){
     root.classList.add('entering-search')
     for(const event of ['touchmove','wheel'])addEventListener(event,blockTail,{passive:false})
     transition=find.parentElement.animate(
       [{transform:'translateY('+from+'px)'},{transform:'translateY(0)'}],
       {duration:Math.min(460,200+from*.35),easing:'cubic-bezier(.22,.74,.25,1)'})
     transition.onfinish=transition.oncancel=finishEntry
   }
   window.scrollTo(0,0)
   // A scroll gesture must not summon the touch keyboard over the skyline.
   if(focus&&matchMedia('(hover:hover) and (pointer:fine)').matches)input.focus({preventScroll:true})
 }
 function restoreSearch(){
   if(!entered)enterSearch({animate:false,focus:false})
   finishEntry()
   if(readingAnchors.includes(location.hash)&&location.hash!=='#find')$(location.hash.slice(1))?.scrollIntoView()
   else window.scrollTo(0,0)
 }
 function followAnchor(){
   if(readingAnchors.includes(location.hash))restoreSearch()
 }
 addEventListener('hashchange',followAnchor)
 addEventListener('pageshow',e=>{if(e.persisted&&entered)restoreSearch()})
 addEventListener('pagehide',()=>{finishEntry();if(entered)remember()})
 addEventListener('resize',finishEntry)
 input.addEventListener('pointerdown',finishEntry)
 find.addEventListener('focusin',()=>{if(!entered)enterSearch({animate:false,focus:false})})
 // Consume the tail of the entrance gesture only, never the guide's scroll.
 const blockTail=e=>{if(transition&&e.cancelable&&!e.ctrlKey&&(!e.touches||e.touches.length===1))e.preventDefault()}
 function onScroll(){
   if(entered)return
   if(readingAnchors.includes(location.hash))return restoreSearch()
   if(height&&scrollY>3.6*height&&find.getBoundingClientRect().top<=innerHeight-18){
     enterSearch()
   }else wake()
 }
 function step(i){
  if(i===4)return enterSearch()
  const top=height*landings[i]
  window.scrollTo({top:top,behavior:reduce.matches?'instant':'smooth'})
 }
 chapters.forEach((button,i)=>button.onclick=()=>step(i))
 $('step').onclick=()=>step(chapter+1)
 function switchChapter(active){
  if(chapter===active)return
  chapter=active
  chapters.forEach((button,i)=>{if(i===active)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current')})
  $('stepText').textContent=labels[active]
  $('control').querySelector('.caption').style.display=active>1?'block':'none'
  sync()
 }
 const copy=scenes.map(node=>[...node.children].map(k=>[k,k.matches('p,.pair,small')?1:k.matches('a')?2:0]))
 const hidden=[false,false,false,false],alt=stage.querySelector('.alt')
 function setScene(i,alpha,y,detail,action){
  if(!alpha&&hidden[i])return
  hidden[i]=!alpha
  const node=scenes[i],live=alpha>.48
  node.style.opacity=alpha;node.style.visibility=alpha>.004?'visible':'hidden'
  node.style.translate=reduce.matches?'none':'0 '+y.toFixed(1)+'px'
  node.classList.toggle('live',live)
  node.inert=!live
  node.setAttribute('aria-hidden',String(!live))
  for(const [child,role] of copy[i]){
   if(!role)continue
   const opacity=role===1?detail:action
   child.style.opacity=opacity
   child.style.translate=reduce.matches||opacity===1?'none':'0 '+((1-opacity)*12).toFixed(1)+'px'
   if(role===2)child.inert=opacity<.55
  }
 }
 function timeline(u){
  const shot=window.shotAt(u),active=shot.section,still=reduce.matches
  switchChapter(active)
  stage.classList.toggle('onLand',still?active>=2:u>=2.08)
  scenes.forEach((_,i)=>setScene(i,still?+(active===i):shot.levels[i],shot.offsets[i],still?1:shot.details[i],still?1:shot.actions[i]))
  $('city').style.opacity=still?+(active>=2):shot.city
  $('family').style.opacity=still?+(active===3):shot.family
  $('city').firstElementChild.style.transform=still?'none':'scale('+shot.cityScale+')'
  $('family').firstElementChild.style.transform=still?'none':'scale('+shot.familyScale+')'
  document.body.classList.toggle('down',u>.35)
  if(!ready&&u<2.08){
   alt.style.opacity=still?+(active>=1):ease(.31,.8,u)
   alt.style.transform=still?'none':'scale('+(1+.14*(1-ease(.22,1,u))+.48*ease(1.26,2.04,u))+')'
   if(u>.65&&u<1.68){
    const mobile=width/height<=.97,w=mobile?780:1440,h=mobile?1688:900
    const cam=window.Dawn.camera(w,h,1,0),ratio=Math.max(width/w,height/h)
    const scale=still?1:1+.14*(1-ease(.22,1,u))+.48*ease(1.26,2.04,u)
    cam.cx=.5*width+(cam.cx-w*.5)*ratio*scale
    cam.cy=.5*height+(cam.cy-h*.5)*ratio*scale
    cam.r*=scale*ratio
    mark(cam,still?1:u<1?u:1+Math.max(0,u-1.22)*2.3,width,height,dpr)
   }else mark(null,3,width,height,dpr)
  }else if(!ready)mark(null,3,width,height,dpr)
 }
 function sync(){
  $('still').style.visibility=chapter>1||!draw||reduce.matches?'hidden':'visible'
  const label=paused?'繼續地球自轉':'暫停地球自轉'
  $('still').setAttribute('aria-label',label);$('still').title=label
  $('still').querySelector('path').setAttribute('d',paused?'M7 5l11 7-11 7z':'M8 6v12M16 6v12')
 }
 function wake(){
  if(entered)return
  pending=true;clearTimeout(timer)
  if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)
 }
 function frame(now){
  raf=0
  if(!height||document.hidden)return
  const u=Math.max(0,window.scrollY/height),dt=Math.min(80,now-prev)
  if(pending&&(u!==lastY||reduce.matches)){timeline(u);lastY=u}
  pending=false
  const running=draw&&visible&&u<1.69&&!paused&&!drag&&!reduce.matches
  if(running)clock+=dt
  if(draw&&visible&&u<2.14){
   const t=reduce.matches?+(u>.55):u
   const offset=(dx+6*Math.sin(clock*.000155))*(1-ease(1.22,1.85,u))
   const cam=window.Dawn.camera(width,height,t,offset)
   draw(cam,width,height,dpr)
   if(!ready){ready=true;stage.classList.add('rendering')}
   mark(cam,u,width,height,dpr)
   if(!reduce.matches&&prev&&now-prev>74&&now-prev<200&&++slow===6){dpr=Math.max(.7,dpr*.78);slow=0}
  }else if(ready)mark(null,3,width,height,dpr)
  prev=now
  if(running)timer=setTimeout(()=>{if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)},22)
 }
 $('still').onclick=()=>{paused=!paused;sync();wake()}
 const fallback=()=>{
   draw=null;lastY=-1;ready=false;stage.classList.remove('rendering');sync();wake()
 }
 function init(){
  if(entered)return
  if(reduce.matches||navigator.connection?.saveData)return
  const texture=new Image()
  texture.decoding='async';texture.fetchPriority='low';texture.onload=()=>{
   try{draw=window.Dawn.renderer(canvas,texture);sync();wake()}catch{fallback()}
  }
  texture.src=matchMedia('(max-width:820px)').matches?'media/bluehour-mobile.webp':'bluehour.webp'
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
 canvas.addEventListener('webglcontextrestored',init)
 stage.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('button,a,.scene')||scrollY>1.45*height)return
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:dx,active:false}
 })
 stage.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const x=e.clientX-drag.x,y=e.clientY-drag.y
   if(!draw||reduce.matches)return
   if(!drag.active){
    if(Math.abs(y)>6&&Math.abs(y)>Math.abs(x)){drag=null;wake();return}
    if(Math.abs(x)<8||Math.abs(x)<Math.abs(y)*1.35)return
    drag.active=true;stage.setPointerCapture(e.pointerId)
   }
   dx=drag.start-x/width*112;wake()
 })
 const up=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const tap=!drag.active&&e.type==='pointerup'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7
  drag=null;wake()
  if(tap&&scrollY<height*.3&&e.clientY>height*.51)location.assign('explore.html?view=globe')
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture','pointerleave'])stage.addEventListener(name,up)
 reduce.addEventListener('change',()=>{lastY=-1;paused=reduce.matches;if(!paused&&!draw)init();sync();wake()})
 document.addEventListener('visibilitychange',wake)
 addEventListener('scroll',onScroll,{passive:true});addEventListener('pageshow',wake)
 new ResizeObserver(resize).observe(stage)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(track)
 document.documentElement.classList.add('js')
 if(entered){
   remember()
   document.body.classList.add('down')
   track.inert=true
   restoreSearch()
 }else{
   resize();timeline(Math.max(0,scrollY/height))
   // L21 效能：3D 光影貼圖 bluehour.webp（1.5 MB）改在頁面載入完成、主執行緒空檔時才開始下載；
   // 在那之前顯示原本的靜態底圖（與不支援 WebGL 時相同），載入後效果與原本一致。
   const later=()=>{if('requestIdleCallback' in window)requestIdleCallback(()=>init(),{timeout:2000});else setTimeout(init,300)}
   // L22：等第一次捲動、觸控、點擊或按鍵才啟動 3D 光影；一直沒有操作時，載入完成 6 秒後自動啟動。
   // 啟動前畫面是原本的靜態底圖，啟動後效果與原本一致。
   const evs=['scroll','pointerdown','touchstart','keydown','wheel']
   let armed=false
   const go=()=>{if(armed)return;armed=true;evs.forEach(e=>removeEventListener(e,go));clearTimeout(auto);later()}
   const auto=setTimeout(go,6000)
   evs.forEach(e=>addEventListener(e,go,{once:true,passive:true}))
 }
 $('handoff').onsubmit=e=>{
  const q=e.currentTarget.elements.q.value.trim()
  if(!q){e.preventDefault();input.focus();return}
  e.preventDefault()
  try{sessionStorage.setItem('atlasFromEarth',q);location.assign('search.html?v=20#ask')}catch{location.assign('search.html?q='+encodeURIComponent(q))}
 }
})()
