(()=>{
'use strict'
const $=id=>document.getElementById(id), C=AtlasIndex.cities,B=AtlasIndex.b,E=AtlasSearch,fmt=n=>n.toLocaleString('en-US'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const art={search:'M20 20l-5-5 M17 10.4a6.6 6.6 0 1 1-13.2 0 6.6 6.6 0 1 1 13.2 0',menu:'M3 8h18M3 16h18',mark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.4L5 21V4a1 1 0 0 1 1-1Z',tune:'M3 7h4m5 0h9M3 17h9m5 0h4 M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',spark:'M10 2Q11.6 10.5 20 12Q11.6 13.5 10 22Q8.5 13.5 0 12Q8.5 10.5 10 2M19 0Q19.6 4.4 24 5Q19.6 5.6 19 10Q18.4 5.6 14 5Q18.4 4.4 19 0',city:'M2 21h20M5 21V5l9-3v19M14 9l5 2v10M9 8v1M9 13v1M9 18v2',chart:'M3 21V12h4v9zM10 21V8h4v13zM17 21V3h4v18z',close:'M5 5l14 14M19 5 5 19',out:'M14 4h6v6M20 4 10 14M10 5H4v15h15v-6',pause:'M8 5v14M16 5v14',play:'M7 4l12 8-12 8Z',cup:'M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 10h2a3 3 0 1 1-2 5M6 3v2m4-2v2m4-2v2',add:'M12 4v16M4 12h16',ok:'M4 12l5 5L20 6',back:'M9 5l-6 7 6 7m-6-7h18', globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2'}
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+art[k]+'"/></svg>'
const pages={home:'智慧搜尋',cities:'找城市',topics:'找需求',method:'研究方法',saved:'我的收藏'}
const field={demand:'需求線索',risk:'進入風險',cost:'成本',competition:'競爭',regulation:'法規',verdict:'模擬說明'}
const origin=''
const out=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' '+ico('out')+'</a>'
const starts=[['city','臺北 vs 東京長照','比較臺北和東京的長照需求','#225cdc'],['chart','東南亞小本創業','東南亞小本創業','#068974'],['cup','日本開咖啡店','日本開咖啡店的成本','#d96830']]
const chip=(q,t=q)=>'<button class="chip" data-q="'+esc(q)+'">'+esc(t)+'</button>'
const q=$('q'),panel=$('panel'),browse=$('browse'),dlg=$('dialog'),F=$('filters'),sug=$('suggest'),pick=$('region'),cap=$('cap'),deep=$('deep')
const homeLinks=[['explore.html?view=globe','地球探索'],['weekly.html','需求週報'],['radar.html','需求雷達'],['decision.html','驗證案例']]
const opts=(arr,title)=>'<option value="">'+title+'</option>'+arr.map(t=>'<option>'+esc(t)+'</option>').join('')
pick.innerHTML=opts(E.regions,'全球')
$('go').innerHTML=ico('search')+'搜尋';$('filter').innerHTML=ico('tune')
$('starters').innerHTML=starts.map(([i,l,v,col])=>'<button data-q="'+v+'" style="--accent:'+col+'">'+ico(i)+l+'</button>').join('')
const count=c=>c.h.split('1').length-1, nCards=C.reduce((n,c)=>n+count(c),0)
$('stats').innerHTML='<span><b>'+C.length+'</b> 座城市</span><span><b>'+B.length+'</b> 種生意</span><span><b>'+fmt(nCards)+'</b> 張模擬卡</span>'
const svg=$('paths')
$('expand').onclick=()=>{
 dlg.innerHTML='<div class="row dtop"><h2 id="dtitle">城市天際線</h2><button class="circle" id="dismiss" aria-label="關閉">'+ico('close')+'</button></div><img alt="紐約、巴黎、臺北與東京的合成全景"><div class="pancap">紐約、巴黎、臺北、東京　·　AI 合成示意圖</div>'
 dlg.querySelector('img').src=$('pan').querySelector('img').src
 dlg.showModal()
}
let media=matchMedia('(prefers-reduced-motion: reduce)'),paused=media.matches
function motion(){if(paused||document.hidden||!document.body.classList.contains('home'))svg.pauseAnimations();else svg.unpauseAnimations();$('scene').classList.toggle('paused',paused);$('motion').innerHTML=ico(paused?'play':'pause');$('motion').setAttribute('aria-label',paused?'播放連線動畫':'暫停連線動畫')}
$('motion').onclick=()=>{paused=!paused;motion()};media.onchange=()=>{paused=media.matches;motion()};document.addEventListener('visibilitychange',motion)
let saved=[],selected=[],state=null,page='',epoch=0,timer,mode='demand',view=[],shown=0,origins=[],busy=0
const cache=new Map(),key=r=>r.c.id+'_'+r.i,valid=k=>/^[A-Z]{3}_\d{1,2}$/.test(k)&&C.find(c=>c.id===k.split('_')[0])&&B[+k.split('_')[1]]
try{saved=AtlasMarks.read().map(s=>{let [id,b]=s.split('|');return id+'_'+B.findIndex(x=>x.id===b)}).filter(valid)}catch{}
async function unpackCity(id){return window.demoCards(id)}
function row(c,i){return {c,i,b:B[i],deep:c.h[i]==='1'}}
function lookup(k){let [id,i]=k.split('_');return row(C.find(c=>c.id===id),+i)}
async function read(r){if(!r.deep)return null;let id=r.c.id;if(!cache.has(id)){if(cache.size>=12)cache.delete(cache.keys().next().value);cache.set(id,unpackCity(id).catch(()=>{cache.delete(id);return null}))}return (await cache.get(id))?.[r.b.id]||null}
function msg(t){$('msg').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('msg').textContent='',2700)}
function hide(){sug.hidden=true;F.hidden=true;$('filter').setAttribute('aria-expanded','false')}
function filters(){return {area:pick.value,cap:cap.value,deep:deep.checked}}
function setfilters(f={}){pick.value=f.area||'';cap.value=f.cap||'';deep.checked=!!f.deep;$('filter').classList.toggle('on',!!(pick.value||cap.value||deep.checked))}
function switchPage(p){page=p;$('returnbar').hidden=p==='home';$('returnLast').hidden=!trail[cursor-1]||trail[cursor-1].page==='home';epoch++;hide();document.body.className=p;panel.hidden=p!=='results'&&p!=='saved';browse.hidden=!['cities','topics','method'].includes(p);$('hero').hidden=p!=='home'&&p!=='results';document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===(p==='results'?'home':p)));motion();window.scrollTo(0,0);q.placeholder=p==='home'?(innerWidth<650?'想在哪座城市做什麼生意？':'例如，臺北和東京的長照需求有什麼不同？'):'接著問，例如「那大阪呢？」';tray()}
document.addEventListener("atlas:navigate",e=>{e.preventDefault();openPage(e.detail)})
function openPage(p){if(page!==p)checkpoint();state=null;q.value='';setfilters();switchPage(p);if(p==='cities'||p==='topics')directory(p);if(p==='saved')collection()}
function suggest(){
 let v=q.value.trim();if(!v){sug.hidden=true;return}F.hidden=true;$('filter').setAttribute('aria-expanded','false')
 let m=E.parse(v,filters()),names=m.geoNames,who=m.biz.map(i=>B[i].zh),parts=[...names,...(who.length<=3?who:m.terms),m.cap&&m.cap+'資本',m.focus!=='verdict'&&field[m.focus]].filter(Boolean)
 let list=[],t=v.toLowerCase().replace(/台/g,'臺')
 const add=(val,help)=>{if(!list.some(x=>x[0]===val)&&list.length<4)list.push([val,help])}
 if(m.mode==='outside'){add(v,'未收錄這個地點')}
 else{
 if(names.length&&who.length===1){add(v,'查看資料');if(m.focus==='verdict'){add(v+'的風險','檢查限制');add(v+'的成本','比較費用')}}
 else if(names.length){for(const typ of ['咖啡店','長照','品牌顧問'])add(names.join('、')+'的'+typ,'延伸問題')}
 else if(who.length===1){add(v,'搜尋全球');add('臺北與東京的'+who[0],'比較城市');add('東南亞的'+who[0],'看地區')}
 if(state&&!state.term&&followable(v,m))list.unshift([v,'沿用上次條件'])
 for(const c of C.filter(c=>c.zh.includes(t)||c.en.toLowerCase().startsWith(t)||c.id.toLowerCase()===t))add(c.zh,c.en)
 for(const b of B.filter(b=>b.zh.toLowerCase().includes(t)))add(b.zh,b.category)
 if(!list.length&&m.mode==='ok')add(v,'查看符合條件的組合')
 }
 if(m.mode==='ok'&&list.length&&!state){let n=0,total=0;for(let c of m.pool)for(let i of m.biz.length?m.biz:B.keys()){if(m.cap&&m.cap!==B[i].capital)continue;if(c.h[i]==='1')n++;if(!m.deep||c.h[i]==='1')total++}
  list=[[v,fmt(n)+' 張模擬卡 / '+fmt(total)+' 組'],...list.filter(a=>a[0]!==v)].slice(0,4)
 }
 sug.innerHTML='<p>'+(m.mode==='outside'?'目前只涵蓋清冊中的 100 座城市':parts.length?'辨識到　'+esc(parts.join(' · ')):'可以輸入城市、地區或想服務的客群')+'</p>'+list.map(([v,t])=>'<button data-suggest="'+esc(v)+'">'+ico('search')+esc(v)+'<span>'+esc(t)+'</span></button>').join('');if(v.length>=2&&v.length<=80&&!/[「」“”"]/.test(v)&&m.mode!=='outside')sug.innerHTML+='<button data-suggest="「'+esc(v)+'」">'+ico('search')+'「'+esc(v)+'」<span>查卡片內文</span></button>';sug.hidden=false
}
q.oninput=()=>{if(!composing)suggest()};let composing=false;q.oncompositionstart=()=>composing=true;q.oncompositionend=()=>{composing=false;suggest()};q.onfocus=()=>{if(q.value)suggest();if(innerWidth<=650)requestAnimationFrame(()=>{if(document.activeElement===q)$('ask').scrollIntoView({block:'start'})})};q.onkeydown=e=>{if(e.key==='ArrowDown'&&!sug.hidden){e.preventDefault();sug.querySelector('button')?.focus()}}
sug.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();(e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling?.closest('button')||q)?.focus()}}
$('filter').onclick=()=>{let show=F.hidden;hide();F.hidden=!show;$('filter').setAttribute('aria-expanded',show)}
$('clearfilter').onclick=()=>setfilters()
$('apply').onclick=()=>{let f=filters();setfilters(f);if(q.value.trim())query(q.value);else if(state&&(!state.keys||state.term))query(state.term&&!/[「“"]/.test(state.text)?'「'+state.term+'」':state.text,false);else query('全球',false)}
$('ask').onsubmit=e=>{e.preventDefault();if(composing)return;if(!q.value.trim()&&!Object.values(filters()).some(Boolean)){q.focus();msg('請輸入城市、需求或生意');return}query(q.value||'全球')}
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
document.addEventListener('click',e=>{if(!e.target.closest('#searchbox, aitom-header'))hide()})
const fold=s=>String(s||'').toLowerCase().replace(/台/g,'臺')
function matched(d,term){return Object.keys(field).filter(k=>fold(d?.[k]).includes(fold(term)))}
function highlight(t,term){
 if(!term)return esc(t)
 const ix=fold(t).indexOf(fold(term))
 if(ix<0)return esc(t)
 return esc(t.slice(0,ix))+'<mark>'+esc(t.slice(ix,ix+term.length))+'</mark>'+esc(t.slice(ix+term.length))
}
async function fulltext(raw,term){
 const f=filters(),scope=raw.replace(term,' ').replace(/[「」“”"]/g,'').replace(/(卡片內文|全文|內文)[:：]?/g,'').trim()
 const m=E.parse(scope||'全球',f)
 if(m.mode==='outside'){remember({text:raw,m,raw,f,mode:'demand'});return}
 if(term.length<2||term.length>80){msg('請輸入 2 到 80 個字的內文關鍵詞');return}
 checkpoint();q.blur();q.value='';switchPage('results');page='loading';state=null
 const current=epoch,found=[],missing=[],fields=new Map(),lookupBiz=m.biz.length?m.biz:[...B.keys()]
 panel.innerHTML='<div class="eyebrow">FULL TEXT SEARCH</div><h2>查找「'+esc(term)+'」</h2><p role="status" id="progress">正在讀取卡片…</p><div class="line"><button class="outline" data-page="home">取消搜尋</button></div>'
 for(let i=0;i<m.pool.length;i+=4){
 const chunk=m.pool.slice(i,i+4)
 const data=await Promise.all(chunk.map(c=>unpackCity(c.id).catch(()=>null)))
 if(epoch!==current)return
 chunk.forEach((c,j)=>{
 if(!data[j]){missing.push(c.zh);return}
 for(const b of lookupBiz){
 if(m.cap&&m.cap!==B[b].capital)continue
 const hits=matched(data[j][B[b].id],term)
 if(hits.length){const r=row(c,b);fields.set(key(r),hits);found.push(key(r))}
 }
 })
 $('progress').textContent='查找卡片內文　'+Math.min(m.pool.length,i+4)+' / '+m.pool.length+' 座城市'
 }
 remember({keys:found,term,fields,missing,text:raw,m,raw,f,mode:'hit'})
}
const pay=/賺錢|付錢|付款|實付|付費|買單|成交|交易|營收|獲利|收入|支付意願|paid|paying|revenue/i
function followable(v,m){return /^(那|再|改|換|也|加上|還有|只看|排除|不要|如果|比較一下)|呢[?？]?$/.test(v)||(!m.biz.length&&!m.geoNames.length&&(m.focus!=='verdict'||m.trending||pay.test(v)||!!m.cap))||(!m.biz.length&&m.geoNames.length===1&&m.mode==='ok'&&v.length<12)}
function query(raw,follow=true){
 const quote=raw.match(/[「“"]([^」”"]+)[」”"]/),exact=raw.match(/^(?:全文|內文)[:：]\s*(.+)/);if(quote||exact){fulltext(raw,(quote||exact)[1].trim());return}
 let v=raw.trim(),text=v,m=E.parse(v),old=state?.m,f=filters()
 if(follow&&old&&!state.term&&followable(v,m)&&m.mode!=='outside'){
 const neg=m.geoNames.every(k=>k.startsWith('排除')),add=/加上|也看|再加|還有/.test(v)
 const geo=(neg||add)&&!/全球|全世界/.test(v)?old.geoNames.join('、'):''
 const biz=!m.biz.length&&!/所有生意|全部生意/.test(v)?old.biz.map(i=>B[i].zh).join('、'):''
 const facet=m.focus==='verdict'&&mode!=='hit'&&!m.biz.length&&!pay.test(v)&&!m.trending&&mode!=='verdict'?field[mode]:''
 text=[geo,biz,!m.cap&&old.cap?old.cap+'資本':'',v,facet].filter(Boolean).join(' ')
 }
 m=E.parse(text,f)
 if(m.mode==='unclear'&&m.geoNames.length&&m.explicit===1&&/^([a-z]{3}|[a-z ]+)$/i.test(v)&&m.pool.some(c=>[c.id.toLowerCase(),c.en.toLowerCase()].includes(v.toLowerCase())))m.mode='ok'
 if(m.mode==='unknown'&&v.length>=2&&v.length<30&&!pay.test(v)&&!m.trending){fulltext(v,v);return}
 const purpose=pay.test(v),money=/[0-9一二三四五六七八九十百千]+\s*(萬|元|億|美元|日圓|美金)/.test(v),facet=m.focus==='verdict'?'demand':m.focus
 if(m.mode==='unclear'&&m.geoNames.length&&(/多少錢|成本|付費|風險|法規|競爭/.test(v)))m.mode='ok'
 if(m.mode==='ok'&&!m.biz.length&&!m.cap&&!m.geoNames.length&&!/全球|全部|全世界/.test(text)&&!m.explicit){m.mode='unknown'}
 const item={text,m,raw:v,f,mode:facet,purpose,money}
 remember(item)
}
function remember(item){if(!item.term)checkpoint();results(item)}
function rows(m){
 let opts=[]
 const cities=[...m.pool].sort((a,b)=>{let x=m.geoNames.indexOf(a.zh),y=m.geoNames.indexOf(b.zh);return (x<0?100:x)-(y<0?100:y)})
 for(let i of m.biz.length?m.biz:B.keys())for(const c of cities){let r=row(c,i);if((!m.cap||r.b.capital===m.cap)&&(!m.deep||r.deep))opts.push(r)}
 return m.explicit>1&&m.biz.length===1?opts:opts.sort((a,b)=>Number(b.deep)-Number(a.deep))
}
function results(item){
 state=item;mode=item.mode;setfilters(item.f);q.value='';q.blur();switchPage('results')
 const {m,raw,purpose,money,keys}=item
 view=keys?keys.map(lookup):m.mode==='ok'?rows(m):[]
 let a=''
 let title=item.term?'卡片內文 · '+item.term:keys?'並排比較':raw
 let titlebar='<div class="row introline"><div class="eyebrow">MARKET EXPLORER</div>'+a+'</div><div class="row res querytitle"><h2>'+esc(title)+'</h2>'+(keys&&!item.term?'':'<button id="edit" class="outline" style="flex-shrink:0">修改問題</button>')+'</div>'
 if(!view.length){let desc=item.term?(item.missing.length?'部分資料未讀取，已讀內容沒有符合的原句。':'目前範圍沒有符合的原句。試試「候補」、「人力短缺」或「租金」。'):m.mode==='outside'?esc(m.unsupported)+' 不在目前的城市範圍內，請另選收錄的城市。':m.mode==='ok'?'沒有符合全部條件的組合。可取消資本限制或放寬地區。':'還不確定你想查哪個市場。請加上城市或一項具體服務。'
 panel.innerHTML=titlebar+'<div class="empty"><p>'+desc+'</p><div class="choices">'+(m.mode==='ok'&&Object.values(item.f).some(Boolean)?chip(raw,'清除篩選後重查'):'')+chip('臺北和東京的長照')+'<button class="chip" data-page="cities">瀏覽城市</button><button class="chip" data-page="topics">瀏覽生意</button></div></div>';return}
 item.originalRows=view.slice()
 let n=view.filter(r=>r.deep).length,cityN=new Set(view.map(r=>r.c.id)).size,bizN=new Set(view.map(r=>r.i)).size
 let terms=keys&&!item.term?[]:[...new Set([...m.geoNames,m.cap&&m.cap+'資本',item.f.area,m.deep&&'有深入卡',...(m.biz.length<=3?m.biz.map(i=>B[i].zh):m.terms)].filter(Boolean))]
 const notices=[item.term&&item.missing.length&&('未能讀取 '+item.missing.join('、')+'，未計入結果。'),item.term&&'依字面搜尋既有卡片內容，找到相符字詞，仍須查證。',m.trending&&'目前缺少經核對的連續期別，無法判定成長或最新趨勢。',purpose&&'現有卡片未逐筆驗證實際付款。預算、報價、使用量和決標紀錄都不足以證明成交。',money&&'目前只提供起步資本分級，尚未按你輸入的金額換算或篩選。',m.inferred&&m.biz.length&&'這是從卡片詞組推測的生意，請先確認搜尋範圍。',!n&&'這些組合只有索引，缺少深入卡，無法據此判定市場需求。'].filter(Boolean)
 let heading=cityN+' 座城市 · '+bizN+' 種生意 · '+fmt(n)+' / '+fmt(view.length)+' 組有深入卡'
 const line=terms.length?'<div class="line">'+terms.map(l=>'<span class="tag">'+esc(l)+'</span>').join('')+'</div>':''
 panel.innerHTML=titlebar+line+'<p class="sub">'+heading+'</p>'+(notices.length?'<div class="warning">'+notices.join('<br>')+'</div>':'')+'<div id="guide"></div><div class="tabs" id="tabs"></div><div id="quick"></div><div id="cards" class="grid"></div><div class="center" id="moreRows"></div><div id="follow"></div><hr class="break"><p class="sub">本頁為模擬情境。卡片尚模擬，引用前請回到原始資料。 <button data-page="method">查看研究方法</button></p>'
 if(view.length>9){
 const area=[...new Set(view.map(r=>r.c.region))],sector=[...new Set(view.map(r=>r.b.category))]
 const section=document.createElement('div');section.id='refine19'
 section.innerHTML='<select aria-label="結果地區" id="rArea" '+(area.length===1?'hidden':'')+'>'+opts(area,'全區')+'</select><select aria-label="結果領域" id="rSector" '+(sector.length===1?'hidden':'')+'>'+opts(sector,'所有領域')+'</select><select aria-label="資料完整度" id="rLevel"><option value="">全部組合</option><option value="yes">有深入卡</option><option value="no">僅有索引</option></select><span role="status" id="rCount"></span><button id="rClear">重設</button>'
 $('guide').before(section)
 const update=()=>{
  const f=item.narrow=[$('rArea').value,$('rSector').value,$('rLevel').value]
  view=item.originalRows.filter(r=>(!f[0]||r.c.region===f[0])&&(!f[1]||r.b.category===f[1])&&(!f[2]||r.deep===(f[2]==='yes')))
  $('rCount').textContent=fmt(view.length)+' 組'
  $('rClear').hidden=!f.some(Boolean)
  $('follow').replaceChildren()
  drawCards()
 }
 const controls=[...section.querySelectorAll('select')]
 controls.forEach((c,i)=>{c.value=item.narrow?.[i]||'';c.onchange=update})
 $('rClear').onclick=()=>{controls.forEach(c=>c.value='');update()}
 update()
 }else drawCards()
}
function hints(t){
 return [/全國|全国|全美|全国|國家層級|全臺|全台|全日本|全省|全國性/.test(t)&&'含全國或大區資料',/未見|缺乏|未有|無法|未提供|未公開|查無|不詳|年份不明|未標|待查|舊資料|無公開/.test(t)&&'資料有缺口',/預計|規劃|目標|預估|推估|預測|預算|推算/.test(t)&&'含推估或目標'].filter(Boolean)
}
function years(t){return [...new Set([...t.matchAll(/(?:^|[^\d.,])((?:19|20)\d{2}|1[01]\d(?=\s*年))(?!\d|[.,]\d)/g)].map(x=>x[1].length===3?+x[1]+1911:+x[1]).filter(x=>x>=1990&&x<=2035))]}
function question(r){
 const name=r.b.zh
 if(r.i===28)return '詢問當地居服機構，最近一季有多少家庭提出申請、等候多久，以及最後由誰支付費用。'
 if([0,1,6].includes(r.i))return '選兩個商圈，在相同時段觀察來客與實際購買杯數或件數，再取得同坪數店面的租金報價。'
 if([66,57,67].includes(r.i))return '訪談三位有採購權的企業主管，請他們描述最近一次委託的工作、驗收方式與實際付款紀錄。'
 return '訪談「'+name+'」的潛在客戶，先問上一次如何解決問題，再核對使用頻率、付款人與實付金額。'
}
function guide(records){
 if(!$('guide'))return
 const texts=records.map((r,i)=>r?.[mode==='hit'?state.fields.get(key(view[i]))[0]:mode]||''), ys=[...new Set(texts.flatMap(years))].sort(), risks=[...new Set(texts.flatMap(hints))]
 const pair=view.length<=3&&view.length>1, one=view.length===1
 let t=pair?'這些資料可以直接比較嗎？':one?'下一步怎麼查？':'先縮小比較範圍'
 let v=pair||one?[records.some(x=>!x)?'仍有組合缺少可讀的研究卡。':'',ys.length>1?'卡片提到不同年份（'+ys.join('、')+'），請核對統計期間。':'',risks.length?risks.join('、')+'。':'',pair?'請先統一地理範圍、期間與單位，再比較數字。':'',view.every(r=>r.i===view[0].i)?question(view[0]):'各生意的付款人與交易單位可能不同，先確認比較基準。'].join(' '):'有深入卡的組合排在前面。可勾選任意兩組並排比較，或在上方補充城市與服務。'
 let showPair=view.length===2
 const note=showPair?(records.some(x=>!x)?'部分資料缺漏，無法完整比較':ys.length>1?'年份不同，請先核對期別':risks.length?risks.join('、'):'比較前請核對地界與單位'):t
 $('guide').innerHTML='<details class="guide" '+(innerWidth>650?'open':'')+'><summary>'+esc(note)+'</summary>'+esc(v)+'</details>'
 if(showPair){
 $('quick').innerHTML='<div class="duo">'+view.map((r,i)=>'<button data-detail="'+key(r)+'"><b>'+esc(r.c.zh)+'<small> · '+esc(r.b.zh)+'</small></b><span>'+esc(texts[i]||'缺乏可讀資料')+'</span><small>'+status(r,records[i])+' · 看詳情</small></button>').join('')+'</div>'
 }
 let oneBiz=view.every(r=>r.i===view[0].i),names=view.slice(0,3).map(r=>r.c.zh),x=oneBiz&&view.length<=3?names.join('和')+'的'+view[0].b.zh:''
 $('follow').innerHTML='<div class="line"><b>接著查</b>'+(x?chip(x+'誰付錢？','誰真的有付錢？')+chip(x+'的'+(mode==='risk'?'成本':'風險'),mode==='risk'?'起步成本呢？':'有哪些風險？'):'')+(oneBiz?chip('全球'+view[0].b.zh,'換個市場'):'')+chip(view[0].c.zh,'看'+view[0].c.zh+'的其他生意')+'</div>'
}
function refs(d){
 let links=[...new Set((d?.src||[]).filter(u=>{try{return /^https?:$/.test(new URL(u).protocol)}catch{return false}}))]
 return links.length?'<details class="sources"><summary>卡片來源（'+links.length+'）</summary><p class="mini">連結對應整張卡，尚未逐句核對。</p>'+links.map((u,i)=>out(u,(i+1)+'. '+new URL(u).hostname.replace(/^www\./,'')+' · '+new URL(u).pathname.slice(-36))).join('')+'</details>':'<small>未提供可用的原始網址</small>'
}
const status=(r,d)=>!r.deep?'僅有索引':!d?'讀取失敗':d.flag?'有爭議，暫緩引用':'模擬'
function saveBtn(k){return '<button class="circle '+(saved.includes(k)?'starred':'')+'" aria-pressed="'+saved.includes(k)+'" data-save="'+k+'" aria-label="'+(saved.includes(k)?'取消收藏':'加入收藏')+'">'+ico('mark')+'</button>'}
function cmpBtn(k){return '<button class="outline '+(selected.includes(k)?'on':'')+'" data-cmp="'+k+'">'+ico(selected.includes(k)?'ok':'add')+(selected.includes(k)?'已選':'比較')+'</button>'}
function card(r,d){
 const k=key(r),chosen=mode==='hit'?state.fields.get(k)[0]:mode,v=d?.[chosen], warn=hints(v||'')
 return '<article class="card"><div class="row"><span class="mini">'+esc(r.c.en)+'　·　'+r.c.region+'</span>'+saveBtn(k)+'</div><h3><button class="title" data-detail="'+k+'">'+esc(r.c.zh)+' · '+esc(r.b.zh)+'</button></h3><div><span class="tag '+(!d||d.flag?'amber':'')+'">'+status(r,d)+'</span> <small>　'+r.b.capital+'資本</small></div>'+(mode==='hit'?'<b>'+field[chosen]+'</b>':'')+'<p>'+highlight(v||(!r.deep?'目前缺少這個組合的深入卡。'+r.b.one_line:d?'這項資料尚缺。':'目前無法讀取這張卡，請稍後重試。'),state?.term)+'</p>'+(warn.length?'<div class="mini" style="color:#8e500c">'+warn.join(' · ')+'</div>':'')+(d?refs(d):'')+'<div class="row actions"><button data-detail="'+k+'">查看詳情</button>'+cmpBtn(k)+'</div></article>'
}
function drawCards(){
 epoch++;shown=0;busy=0
 $('tabs').innerHTML=Object.entries(state?.term?{hit:'命中段落',...field}:field).map(([k,v])=>'<button data-mode="'+k+'" aria-pressed="'+(k===mode)+'" class="'+(k===mode?'on':'')+'">'+v+'</button>').join('')
 $('cards').className='grid'+(view.length===2?' comparison':view.length===1?' single':'');$('cards').innerHTML='';$('moreRows').innerHTML='';if($('guide'))$('guide').innerHTML='';$('quick')?.replaceChildren();append()
}
async function append(){
 if(busy)return
 if(!view.length){$('cards').innerHTML='<p style="grid-column:1/-1">目前篩選沒有符合的組合，請重設條件。</p>';return}
 busy=1;const v=epoch,offset=shown,rr=view.slice(shown,shown+9),dd=await Promise.all(rr.map(read));if(v!==epoch)return
 if(!offset)guide(dd)
 $('cards').insertAdjacentHTML('beforeend',rr.map((r,i)=>card(r,dd[i])).join(''));shown+=rr.length
 $('moreRows').innerHTML=view.length>shown?'<button id="next" class="outline">載入更多　'+shown+' / '+fmt(view.length)+'</button>':'';busy=0
}
function tray(){$('tray').hidden=!selected.length;$('tray').innerHTML='<button id="cancel" aria-label="取消選取">'+ico('close')+'</button>'+'<strong>'+selected.map(k=>{const r=lookup(k);return '<span>'+esc(selected.length===2&&lookup(selected[0]).i===lookup(selected[1]).i?r.c.zh:r.c.zh+' · '+r.b.zh)+'</span>'}).join('')+'</strong>'+' <button class="light" id="compare">'+(selected.length===2?'並排比較':'再選一組')+'</button>'}
let detailToken=0
async function details(k){
 const token=epoch,request=++detailToken,r=lookup(k),d=await read(r);if(token!==epoch||request!==detailToken)return
 dlg.innerHTML='<div class="row dtop"><span class="tag">'+status(r,d)+'</span><div>'+saveBtn(k)+'<button class="circle" id="dismiss" aria-label="關閉">'+ico('close')+'</button></div></div><div class="inside"><h2 id="dtitle">'+esc(r.c.zh)+' · '+esc(r.b.zh)+'</h2><p class="mini">'+esc(r.c.en)+'　/　'+esc(r.b.category)+'　/　'+r.b.capital+'資本</p><p>'+esc(r.b.one_line)+'</p><p class="mini">卡號　'+esc(r.c.id+' / '+r.b.id)+'</p>'+(d?'<p class="mini">代理核對日期　'+esc(d.verified||'未記錄')+'　·　尚未人工核閱</p>':'')+(d?.flag?'<div class="warning">原卡疑義 · 暫緩引用<br>'+esc(typeof d.flag==='string'?d.flag:'警示欄位格式異常，待人工查核。')+'</div>':'')+(d?Object.entries(field).map(([f,t])=>'<h3>'+t+'</h3><p>'+esc(d[f]||'資料未提供')+'</p>').join('')+refs(d):'<div class="warning">'+(r.deep?'未成功載入卡片，請重新載入。':'沒有深入卡，資料缺漏不代表沒有需求。')+'</div>')+'<div class="detailCompare">'+cmpBtn(k)+'</div><div class="guide"><b>建議查證方式</b><br>'+esc(question(r))+'</div><div class="choices">'+chip('全球'+r.b.zh,'比較其他城市')+chip(r.c.zh,'探索'+r.c.zh)+'</div><div class="external">'+(r.deep?out(origin+'weekly.html#card-'+r.c.id.toLowerCase()+'-'+r.b.id,'閱讀完整卡片'):'')+out(origin+'explore.html?view=globe#city-'+r.c.id.toLowerCase()+'-'+r.b.id,'地球探索')+'</div></div>'
 dlg.showModal();dlg.scrollTop=0
}
AtlasMarks.watch(()=>{
 saved=AtlasMarks.read().map(x=>{const [id,b]=x.split('|');return id+'_'+B.findIndex(y=>y.id===b)}).filter(valid)
 document.querySelectorAll('[data-save]').forEach(x=>x.outerHTML=saveBtn(x.dataset.save))
 if(page==='saved')collection()
})
function collection(){view=saved.map(lookup);mode='demand';panel.innerHTML='<div class="eyebrow">SAVED RESEARCH</div><h2>我的收藏</h2><p class="sub">搜尋、需求圖和週報共用這份收藏，僅保存在此瀏覽器。</p>'+(view.length?'<div class="tabs" id="tabs"></div><div id="cards"></div><div id="moreRows" class="center"></div>':'<div class="empty">還沒有收藏。點卡片上的書籤就能留在這裡。<div class="choices"><button class="solid" data-page="home">開始探索</button></div></div>');if(view.length)drawCards()}
function directory(p){
 let city=p==='cities',list=city?C:B,groups=city?E.regions:[...new Set(B.map(b=>b.category))]
 browse.innerHTML='<div class="eyebrow">'+(city?'CITY INDEX':'BUSINESS INDEX')+'</div><div class="row res"><h2>'+(city?'從 100 座城市出發':'從 100 種生意找需求')+'</h2>'+(city?out(origin+'explore.html?view=globe','地球模式'):'')+'</div><div class="line"><input class="field" type="search" id="find" placeholder="'+(city?'中文、英文或城市代碼':'搜尋生意或服務')+'" aria-label="搜尋清單"><select id="group" aria-label="分類">'+opts(groups,city?'所有地區':'所有領域')+'</select><span class="mini" id="amount"></span></div><div id="list"></div>'
 function update(){
 const text=$('find').value.trim().toLowerCase().replace(/台/g,'臺'),g=$('group').value
 let matches=list.filter(v=>(!g||g===(city?v.region:v.category))&&[v.zh,v.en,v.id,city?'':v.one_line].join(' ').toLowerCase().includes(text))
 $('amount').textContent=matches.length+' 項'
 $('list').className=city?'tiles':'grid topics'
 $('list').innerHTML=matches.map(v=>'<button class="tile" data-direct="'+v.id+'">'+(city?'<span class="en">'+esc(v.en)+'</span><h3>'+esc(v.zh)+'</h3><small>'+v.region+' · '+count(v)+' 張模擬卡</small>':'<small>'+v.category+' · '+v.capital+'資本</small><h3>'+v.zh+'</h3><p>'+esc(v.one_line)+'</p><div class="row"><small>'+C.filter(c=>c.h[B.indexOf(v)]==='1').length+' 座城市有深入卡</small>'+ico('search')+'</div>')+'</button>').join('')||'<p>查無符合項目，請調整關鍵字或分類。</p>'
 }
 $('find').oninput=update;$('group').onchange=update;update()
}
function direct(id){
 const c=C.find(v=>v.id===id),i=B.findIndex(v=>v.id===id)
 const m={pool:c?[c]:C,biz:c?[]:[i],geoNames:c?[c.zh]:[],mode:'ok',explicit:c?1:0}
 remember({text:c?.zh||B[i].zh,m,raw:c?.zh||B[i].zh,f:{},mode:'demand'})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;let a=b.dataset
 if(a.page==="method"){location.assign("method.html");return}
 if(a.page){openPage(a.page);return}
 if(a.pin){if(q.value.trim()){if(!q.value.includes(a.pin))q.value=(q.value+' '+a.pin).slice(0,280);q.focus();suggest()}else direct(C.find(c=>c.zh===a.pin).id);return}
 if(a.direct){direct(a.direct);return}
 if(a.q||a.suggest){dlg.close();if(a.q)setfilters();query(a.q||a.suggest,!!a.suggest);return}
 if(a.detail){details(a.detail);return}
 if(a.mode){mode=a.mode;if(state)state.mode=mode;const offset=$('tabs').scrollLeft;drawCards();$('tabs').scrollLeft=offset;return}
 if(a.save){
 const k=a.save;let remove=saved.includes(k);saved=remove?saved.filter(x=>x!==k):[k,...saved]
 const r=lookup(k),persist=AtlasMarks.toggle(r.c.id+'|'+r.b.id,!remove)
 msg(!persist?'目前只在本次瀏覽保留':remove?'已取消收藏':'已加入我的收藏')
 document.querySelectorAll('[data-save="'+k+'"]').forEach(x=>x.outerHTML=saveBtn(k));if(page==='saved')collection();return
 }
 if(a.cmp){let k=a.cmp;if(selected.includes(k))selected=selected.filter(x=>x!==k);else if(selected.length===2){msg('已選兩組，請先取消其中一組');return}else selected.push(k);document.querySelectorAll('[data-cmp="'+k+'"]').forEach(el=>el.outerHTML=cmpBtn(k));tray();if(dlg.open)dlg.close();return}
 if(b.id==='cancel'){selected=[];document.querySelectorAll('[data-cmp]').forEach(x=>x.outerHTML=cmpBtn(x.dataset.cmp));tray()}
 if(b.id==='compare'){if(selected.length!==2){msg('請在另一張卡片點選「比較」');return}let keys=selected.slice();selected=[];let both=keys.map(lookup);remember({keys,mode:mode==='hit'?'demand':mode,m:{geoNames:[...new Set(both.map(r=>r.c.zh))],biz:[...new Set(both.map(r=>r.i))]},f:{},text:both.map(r=>r.c.zh+r.b.zh).join('、')})}
 if(b.id==='dismiss')dlg.close()
 if(b.id==='next')append()

 if(b.id==='edit'){q.value=state.text;q.focus();q.select();$('ask').scrollIntoView({block:'start'})}
})
dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}})
// Derive coverage solely from the bundled index. A missing card is never zero demand.
const groups=[...new Set(B.map(b=>b.category))]
const regionBox=$('shelfRegion'), groupBox=$('shelfGroup'), shelf=$('shelfContent'), end=$('shelfEnd')
regionBox.innerHTML=opts(E.regions,'全球地區')
groupBox.innerHTML=opts(groups,'所有領域')
let shelfMode='city',limit=10
const initialCities='TPE TYO SIN LON NYC KHH SZX PAR BKK SYD'.split(' ')
const cityOrder=[...initialCities.map(id=>C.find(c=>c.id===id)),...C.filter(c=>!initialCities.includes(c.id))]
function refreshShelf(){
 const matrix=shelfMode==='matrix',city=shelfMode==='city'
 regionBox.hidden=shelfMode==='biz';groupBox.hidden=city
 document.querySelectorAll('[data-shelf]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.shelf===shelfMode))
 const places=cityOrder.filter(c=>!regionBox.value||c.region===regionBox.value)
 const trades=B.filter(b=>!groupBox.value||b.category===groupBox.value)
 shelf.className=shelfMode
 if(matrix){
  // A paged window keeps touch navigation responsive on a 100 x 100 index.
  const cols=places.slice(0,limit), head=cols.map(c=>'<th scope="col"><button data-direct="'+c.id+'">'+esc(c.zh)+'</button></th>').join('')
  const body=trades.map(b=>{
   const i=B.indexOf(b)
   return '<tr><th scope="row"><button data-direct="'+b.id+'">'+esc(b.zh)+'</button></th>'+cols.map(c=>{
    const present=c.h[i]==='1',label=c.zh+' · '+b.zh+' · '+(present?'有深入卡':'僅有索引')
    return '<td><button '+(present?'':'data-index ')+'data-detail="'+c.id+'_'+i+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"></button></td>'
   }).join('')+'</tr>'
  }).join('')
  const old=shelf.querySelector('.matrixBox')
  shelf.innerHTML='<div class="matrixHelp"><i></i>有深入卡<i></i>僅有索引<span>左右滑動看城市，點格子查內容。顏色表示收錄狀態。</span></div><div class="matrixBox" tabindex="0"><table aria-label="城市與生意收錄狀態"><thead><tr><th scope="col">生意／城市</th>'+head+'</tr></thead><tbody>'+body+'</tbody></table></div>'
  if(old){const box=shelf.querySelector('.matrixBox');box.scrollLeft=old.scrollLeft;box.scrollTop=old.scrollTop}
 }else if(city){
  shelf.innerHTML=places.slice(0,limit).map(c=>'<button class="place19" data-direct="'+c.id+'"><picture><img src="'+window.testThumbs[c.id]+'" alt="" loading="lazy"></picture><i>'+c.id+'</i><strong>'+esc(c.zh)+'<span>'+esc(c.en)+'</span></strong><small>'+esc(c.region)+' · '+count(c)+' 張模擬卡</small></button>').join('')
 }else{
  shelf.innerHTML=trades.slice(0,limit).map(b=>'<button class="trade19" data-direct="'+b.id+'"><small>'+esc(b.category)+' · '+esc(b.capital)+'資本</small><strong>'+esc(b.zh)+'</strong><span>'+esc(b.one_line)+'</span><b>'+C.filter(c=>c.h[B.indexOf(b)]==='1').length+' 座城市有深入卡</b></button>').join('')
 }
 const n=city||matrix?places.length:trades.length
 end.innerHTML='<span>'+Math.min(limit,n)+' / '+n+(city||matrix?' 座城市':' 種生意')+'</span>'+(limit<n?'<button id="moreIndex" class="outline">載入更多'+(city||matrix?'城市':'生意')+'</button>':'')+(limit>10&&limit>=n?'<button id="shortIndex" class="outline">收合</button>':'')
}
function resetShelf(){limit=shelfMode==='biz'?9:10;refreshShelf()}
regionBox.onchange=groupBox.onchange=resetShelf
$('shelfnav').onclick=e=>{let val=e.target.closest('[data-shelf]')?.dataset.shelf;if(val){shelfMode=val;resetShelf()}}
end.onclick=e=>{if(e.target.id==='moreIndex'){const old=limit;limit+=shelfMode==='biz'?12:10;refreshShelf();if(shelfMode!=='matrix')shelf.children[old]?.focus({preventScroll:true})}if(e.target.id==='shortIndex'){resetShelf();$('shelf').scrollIntoView()}}
refreshShelf()
let trail=[],restoring=false;history.scrollRestoration='manual'
const startParams=new URLSearchParams(location.search),startHash=location.hash
const recordKey=()=>window.history.state?.atlasView
let cursor=0
history.replaceState({atlasView:cursor},'',location.pathname)

function capture(){
 return {page,state,top:scrollY,shown,mode,find:$('find')?.value,group:$('group')?.value,tab:$('tabs')?.scrollLeft||0}
}
function checkpoint(){
 if(!page||restoring||page==='loading')return
 trail[cursor]=capture();trail.length=++cursor
 if(cursor>30)delete trail[cursor-31]
 history.pushState({atlasView:cursor},'',location.pathname)
}
function returnTo(last){
 if(!last)return
 restoring=true
 if(dlg.open)dlg.close()
 if(last.page==='results'&&last.state){last.state.mode=last.mode;results(last.state)}
 else openPage(last.page)
 if(['cities','topics'].includes(last.page)){$('find').value=last.find;$('group').value=last.group;$('find').oninput()}
 restoring=false
 const target=epoch
 async function restoreScroll(){
 if(target!==epoch)return
 if(['results','saved'].includes(page)&&last.shown>shown&&shown<view.length&&$('cards')){if(!busy)await append();if(shown<last.shown&&shown<view.length){requestAnimationFrame(restoreScroll);return}}
 if($('tabs'))$('tabs').scrollLeft=last.tab
 window.scrollTo(0,last.top)
 }
 requestAnimationFrame(restoreScroll)
}
window.addEventListener('popstate',()=>{
 const next=recordKey()
 if(next===cursor||!Number.isInteger(next))return
 if(page!=='loading')trail[cursor]=capture()
 cursor=next
 returnTo(trail[cursor]||{page:'home',top:0})
})
$('returnLast').onclick=()=>history.back()
$('returnIndex').onclick=()=>{if(trail[cursor-1]?.page==='home')history.back();else openPage('home')}

openPage('home')

const params=startParams
const presets={care:'比較臺北和東京的居家長照，有哪些風險？',asia:'東南亞有哪些低資本的生意？',ai:'想幫工廠導入 AI，臺灣哪座城市適合先試？'}
let incoming=Object.hasOwn(presets,params.get('case'))?presets[params.get('case')]:params.get('q')
if(startHash==='#ask')try{incoming=sessionStorage.getItem('atlasFromEarth')||incoming;sessionStorage.removeItem('atlasFromEarth')}catch{}
const incomingBiz=B.find(b=>b.id===params.get('biz'))
const incomingCity=C.find(c=>c.id===params.get('city'))
if(params.get('saved')==='1'){openPage('saved')}else if(incomingBiz){direct(incomingBiz.id)}else if(incomingCity){direct(incomingCity.id)}
else if(incoming?.trim()){query(incoming.slice(0,280),false)}
else if(['city','biz','matrix'].includes(params.get('shelf'))){
 shelfMode=params.get('shelf')
 resetShelf()
 requestAnimationFrame(()=>{if(page==='home'){
   const top=shelf.getBoundingClientRect().top+scrollY-document.querySelector('aitom-header').offsetHeight-12
   window.scrollTo(0,Math.max(0,top))
   $('shelfnav').querySelector('[aria-pressed=true]').focus({preventScroll:true})
 }})
}

})()