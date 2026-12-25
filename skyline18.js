// Shared city markers and routes for both homepage addresses and smart search.
;(()=>{
const $=id=>document.getElementById(id)
const pts=[['紐約',8.75,29,'#185bfd'],['巴黎',29.75,41,'#eb732c'],['臺北',75.2,34,'#155afb'],['東京',92.6,42,'#009f97']]
$('markers').innerHTML=pts.map(([name,x,y,col])=>'<button class="pin" data-pin="'+name+'" style="left:'+x+'%;top:calc('+y+'% - var(--stem));--color:'+col+'" title="探索'+name+'"><i></i>'+name+'</button>').join('')
const svg=$('paths');svg.setAttribute('preserveAspectRatio','none')
const bridges=[[0,1,4],[1,2,-45],[2,3,3],[0,2,-74],[1,3,-32]]
function bridge([a,b,h],i){
 const x=pts[a][1]*12,y=pts[b][1]*12,path='M'+x+' '+pts[a][2]*4+' Q'+(x+y)/2+' '+h+' '+y+' '+pts[b][2]*4
 return '<path d="'+path+'" stroke="url(#strand)" stroke-width="'+(i<3?1.5:1)+'" opacity="'+(i<3?.94:.55)+'"/><circle r="3.8" fill="#fff" stroke="'+pts[a][3]+'" stroke-width="1.5"><animateMotion dur="'+(4+i*1.35)+'s" path="'+path+'" begin="-'+(i+.8)+'s" repeatCount="indefinite"/></circle>'
}
svg.innerHTML='<defs><linearGradient id="strand"><stop stop-color="#296bfa"/><stop offset=".45" stop-color="#437ff8"/><stop offset="1" stop-color="#05a9be"/></linearGradient></defs>'+bridges.map(bridge).join('')
const small=matchMedia('(max-width:650px)')
function updatePan(){
 const west=$('scene').classList.contains('west')
 $('swap').setAttribute('aria-label',west?'看臺北與東京':'看紐約與巴黎')
 document.querySelectorAll('.pin').forEach((b,i)=>{b.hidden=small.matches&&(west?i>1:i<2)})
}
small.onchange=updatePan
$('swap').onclick=()=>{$('scene').classList.toggle('west');updatePan()}
updatePan()

const form=$('handoff')
if (!form) return
$('markers').addEventListener('click', e=>{
 const city=e.target.closest('[data-pin]')?.dataset.pin
 if(!city)return
 const q=form.elements.q
 if(q.value.trim()){
   if(!q.value.includes(city)) q.value=(q.value.trim()+' '+city).slice(0,q.maxLength)
   q.focus()
 }else location.assign('search.html?q='+encodeURIComponent(city))
})
let active=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches
function playback(){
 if(paused || !active || document.hidden)svg.pauseAnimations()
 else svg.unpauseAnimations()
 $('motion').setAttribute('aria-label',paused?'播放城市連線':'暫停城市連線')
 $('motion').querySelector('path').setAttribute('d',paused?'M7 5l11 7-11 7z':'M8 6v12M16 6v12')
}
$('motion').onclick=()=>{paused=!paused;playback()}
document.addEventListener('visibilitychange',playback)
reduced.onchange=()=>{paused=reduced.matches;playback()}
new IntersectionObserver(([entry])=>{active=entry.isIntersecting;playback()}).observe($('scene'))
playback()
})()
