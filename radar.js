const $=s=>document.querySelector(s),main=$('#content'),status=$('#status')
let db,region='',kind='',token=0
const e=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const fmt=v=>v==null?'未提供':Number(v).toLocaleString('zh-TW',{maximumFractionDigits:4})
const link=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+e(url)+'">'+e(text)+'</a>'
const get=async q=>window.testRadar.load(q);const post=async b=>window.testRadar.write(b);
const mark=o=>({'口徑衝突':'#db593b','歷史資料':'#647685','反證':'#078877','待交叉核對':'#db593b','優先訪談':'#078877','持續觀察':'#224d70','背景資料':'#647685'}[o.label]||'#224d70')
function draw(items){
 const c=$('#map'),x=c.getContext('2d'),W=window.__W
 x.clearRect(0,0,c.width,c.height)
 const point=(lon,lat,r,color)=>{x.beginPath();x.arc(480+lon*2.6,217-lat*2.56,r,0,7);x.fillStyle=color;x.fill()}
 const used=new Set()
 for(let i=0;i<W.length;i+=3){
 const a=Math.round(Math.atan2(W[i],W[i+2])*180/Math.PI/3)*3,b=Math.round(Math.asin(W[i+1])*180/Math.PI/3)*3
 const k=a+':'+b;if(b< -59||used.has(k))continue;used.add(k);point(a,b,2.85,'#c6d0dc')
 }
 for(const id of new Set(items.map(o=>o.city))){
 const c=window.__S.cities.find(c=>c.id===id);if(!c)continue
 const tone=mark(items.find(i=>i.city===id));point(c.lon,c.lat,18,tone+'2c');point(c.lon,c.lat,10,'white');point(c.lon,c.lat,7.7,tone)
 }
}
const opts=(a,first)=>'<option value="">'+first+'</option>'+[...new Set(a)].map(v=>'<option>'+e(v)+'</option>').join('')
const labels={gap:'缺口',counter:'反證',usage:'使用量',context:'背景'},verdict={pending:'待核閱',reject:'退回',accept:'已核閱'}
function card(o,i){
 const b=o.baseline,comparable=b&&Number.isFinite(o.value)&&Number.isFinite(b.value),diff=comparable?o.value-b.value:null
 const change=comparable?e(b.date.slice(0,7))+' 為 '+fmt(b.value)+'，'+(diff===0?'持平':(diff>0?'增加 ':'減少 ')+fmt(Math.abs(diff))+' '+e(o.unit)):'缺少同口徑比較期'
 return `<article class="entry"><div class="marks"><h3>${e(o.name)} · ${e(o.topic)}</h3><span class="tag7" style="--spot:${mark(o)}">${e(o.label)}</span></div>
 <div class="value7">${fmt(o.value)}<span>${e(o.unit)}</span></div>
 <div class="meta7">${e(o.date)} 期末標記　/　${change}</div>
 <p>${e(o.fact)}</p><div class="question"><b>下一步要問</b><br>${e(o.question)}</div><p class="meta7">${e(o.caveat)}</p>
 <div class="links">${link(o.url,'核對來源')}<a href="search.html?v=19&city=${encodeURIComponent(o.city)}">查城市資料卡</a><a href="explore.html?view=globe#city-${o.city.toLowerCase()}">查看${e(o.name)}條件</a></div>
 <details><summary>${verdict[o.audit?.verdict||'pending']}　·　${labels[o.kind]}　·　查證優先度 ${o.priority}</summary>
 <p>發布單位　${e(o.publisher)}<br>適用範圍　${e(o.scope)}<br>同口徑缺口來源　${o.count} 組<br>資料距本期　${o.age} 天</p>
 <p class="meta7">代碼　${e(o.metric)}<br>此分數用於安排查證順序，不能推估營收。來源獨立性仍需人工核對。</p>
 ${o.audit?'<p>審查紀錄　'+e(o.audit.note)+'</p>':''}
 <form data-review="${i}"><label>核閱備註<textarea required minlength="3" maxlength="300" placeholder="記下核對的表格、日期或退回原因"></textarea></label>
 <div class="tools7"><select aria-label="審查結果"><option value="pending">待核閱</option><option value="accept">已核閱</option><option value="reject">退回</option></select><button>儲存模擬核閱</button></div></form></details></article>`
}
function feed(cycle){
 const rows=cycle.items
 main.innerHTML=`<div class="bar"><div><h2>${cycle.initial?'跨洲研究基準':e(cycle.period)+' 當週觀察'}</h2><div class="meta7">${cycle.date} 整理　·　新增 ${rows.length} 筆　·　排除重複 ${cycle.duplicates} 筆</div></div>
 <div class="tools7"><select aria-label="選擇地區" id="region">${opts(rows.map(o=>o.region),'所有地區')}</select><select aria-label="證據狀態" id="kind">${opts(rows.map(o=>o.label),'所有狀態')}</select></div></div>
 <div class="meta7" role="status" id="match19"></div><button type="button" id="reset19" hidden>清除篩選</button><div id="list7" class="group"></div>`
 const render=()=>{const list=rows.filter(o=>(!region||region===o.region)&&(!kind||kind===o.label));draw(list);$('#match19').textContent='符合 '+list.length+' / '+rows.length+' 筆';$('#reset19').hidden=!(region||kind);$('#list7').innerHTML=list.map(o=>card(o,rows.indexOf(o))).join('')||'<p>本期沒有符合條件的新資料。可到週期紀錄查詢搜尋範圍。</p>'}
 $('#reset19').onclick=()=>{region=kind='';$('#region').value=$('#kind').value='';render()}
 if(!rows.some(o=>o.region===region))region=''
 if(!rows.some(o=>o.label===kind))kind=''
 $('#region').value=region;$('#kind').value=kind;$('#region').onchange=t=>{region=t.target.value;render()};$('#kind').onchange=t=>{kind=t.target.value;render()};render()
}
function historyUI(){
 const {cycle:c,stats:s}=db
 main.innerHTML=`<div class="bar"><h2>已累積 ${s.n} 筆，涵蓋 ${s.cities} 座城市</h2><button id="download">匯出本期 JSON</button></div>
 <p class="meta7">每週一為週期起點。每期保留當時的資料、研究參數及查詢結果。相同事件再次出現不重複計數。</p>
 <div id="archive"></div><button id="older" hidden>顯示更早紀錄</button>
 <div class="block7"><h3>${c.period} 當週　/　參數 v${c.rev}</h3><p>${e(c.summary)}</p>
 <p>${db.previous?'與前期 '+db.previous+' 對照，本期新增資料中有 '+db.changes.filter(r=>r.newSeries).length+' 筆指標上期未出現。':'首期建立基準，尚不能計算週與週之間的差異。'}</p>
 <p class="meta7">本期未出現的指標可能未排入輪巡，不能據此判定問題消失。</p>
 ${c.scans.map(o=>'<p>'+e(o.city)+' · '+({found:'找到資料',empty:'未找到',failed:'查詢失敗'})[o.status]+'　'+e(o.note)+'</p>').join('')}
 <details><summary>本期參數快照</summary><p>缺口 / 時效 / 交叉核對　'+WEIGHTS+'</p>${c.config.regions.map(o=>'<p>'+e(o.name)+' · '+(o.enabled?o.count+' 城 / '+o.days+' 天':'停用')+'　'+e(o.focus)+'</p>').join('')}</details></div><div id="cycleRows" class="group">${c.items.map(card).join('')}</div>`.replace("'+WEIGHTS+'",[c.config.direct,c.config.fresh,c.config.replication].join(' / '))
 const add=list=>{$('#archive').insertAdjacentHTML('beforeend',list.map(h=>`<div class="archive"><b>${h.period} 當週</b><span>${h.n} 筆新增</span><span>參數 v${h.revision}</span><button data-period="${h.period}">${h.period===c.period?'目前檢視':'查看本期'}</button></div>`).join(''));$('#older').hidden=list.length<52;if(list.length)$('#older').onclick=async()=>add(await get('?history&before='+list.at(-1).period))}
 add(db.hist)
 $('#download').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}));a.download='AiTOM-Test-'+c.period+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
const input=(k,t,v,min=0,max=100)=>`<label>${t}<input name="${k}" type="number" min="${min}" max="${max}" step="1" required value="${v}"></label>`
function settings(){
 const c=db.cfg
 main.innerHTML=`<div class="bar"><h2>搜尋與分析參數</h2><span>使用版本 v${db.rev}</span></div><p>儲存後更新測試預覽，已結束的週期不會重算。每週依序輪巡，預設每區一城。每批上限 54 筆，請為反證留一筆空間。<a href="method.html#sampling">查看取樣方法</a></p>
 <form id="cfg"><div class="block7"><h3>先查哪些證據？</h3><p>前三項權重合計須為 100。未達最低來源數時，即使分數高，也要先查證。</p><div class="fields">
 ${input('direct','直接缺口權重',c.direct)}${input('fresh','資料時效權重',c.fresh)}${input('replication','交叉核對權重',c.replication)}${input('minimum','最低來源組數',c.minimum,2,5)}${input('threshold','優先訪談門檻',c.threshold)}</div></div>
 <div class="block7"><h3>各區搜尋規則</h3>
 ${c.regions.map((r,i)=>`<details><summary>${e(r.name)}　<span class="meta7">${r.enabled?r.count+' 城 · '+r.days+' 天':'停用'}　/　${e(r.focus)}</span></summary>
 <label><input type="checkbox" name="on${i}" ${r.enabled?'checked':''}>納入輪巡</label>
 <div class="fields">${input('count'+i,'每週城市數',r.count,1,3)}${input('days'+i,'資料有效天數',r.days,30,1095)}</div>
 <label>優先搜尋的問題<input name="focus${i}" required maxlength="90" value="${e(r.focus)}"></label><label>必查的反證與限制<textarea name="check${i}" required maxlength="140">${e(r.check)}</textarea></label></details>`).join('')}</div>
 <button class="primary">儲存測試參數</button></form><div class="block7"><h3>${db.current} 當週輪巡預覽</h3><p>以下查詢詞會搭配上方研究主題，依城市語言調整。首批基準採專題取樣。</p>
 ${db.jobs.map(j=>'<p><b>'+e(j.zh)+'</b>　'+e(j.focus)+'<br><span class="meta7">'+j.queries.map(e).join('　 /　')+'</span></p>').join('')}</div>`
}
function method(){
 main.innerHTML=`<h2>什麼值得進一步訪談？</h2><a href="method.html#priority">開啟完整方法與試算 →</a>
 <div class="block7"><h3>先找生活裡的阻礙</h3><p>誰在什麼情境下，想做什麼，卻要等、要繞路、得不到服務？先看輪候、缺額與未滿足的申請。使用量可能隨供給增加，新聞聲量也會受報導影響，兩者都不能單獨證明有缺口。</p>
 <p>每區按週輪巡。以地方語言查市府原始統計、營運紀錄及獨立調查，再查供給增加、名單清零或定義變更。遇到缺值就記下限制，不補零。只比較範圍、單位和統計口徑相同的資料。月份與年度以期末標記。</p></div>
 <div class="block7"><h3>先看證據，再排查證順序</h3><p>查證優先度為三項加權分數的總和，四捨五入為整數。下列為目前設定，每期實際權重保留在週期紀錄。</p>
 <p><b>直接性　${db.cfg.direct} 分</b><br>直接缺口取 100%，使用量取 45%，背景取 20%，反證取 0%。反證會保留，不會列為優先訪談。</p>
 <p><b>時效　${db.cfg.fresh} 分</b><br>以 1 減去資料天數除以該區有效天數，最低為零。過期資料單獨標記。</p>
 <p><b>交叉核對　${db.cfg.replication} 分</b><br>同一批、同城、同指標、同範圍、同單位及同日期的缺口資料，以發布單位數與網域數的較小值估計來源組數。第一組不加分，其後等比例給分，到 ${db.cfg.minimum} 組為滿分。轉載、共用原始資料仍須人工剔除。</p>
 <p>同口徑數值衝突或正反證並存時，先釐清差異。直接缺口須在期限內，達到來源組數與 ${db.cfg.threshold} 分才建議優先訪談。權重與門檻是源點的試行假設，仍需用訪談結果校準。</p></div>
 <div class="block7"><h3>把觀察帶回現場</h3><p>先問最近一次怎麼處理、花了多少時間和錢，再確認使用者、付款者與替代方案。缺口變大不代表有人願意付費。既有的條件成熟度另行呈現。</p>
 <p class="links">${link('https://www.oecd.org/en/about/programmes/strategic-foresight.html','OECD 前瞻研究')}${link('https://www.gov.uk/service-manual/user-research/user-research-in-discovery','GOV.UK 需求探索')}${link('https://www.oecd.org/content/dam/oecd/en/publications/reports/2008/08/handbook-on-constructing-composite-indicators-methodology-and-user-guide_g1gh9301/9789264043466-en.pdf','OECD／JRC 綜合指標手冊')}</p></div>`
}
const mode=()=>location.hash.slice(1).split('/')[0]||'feed'
function render(){
 const m=mode()
 document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.hash==='#'+m))
 draw(db.cycle?.items||[])
 if(m==='settings')settings()
 else if(m==='method')method()
 else if(!db.cycle)main.innerHTML=db.hist.length?'<a href="#history">回到最新一期</a>':'<button id="init">建立研究基準</button>'
 else if(m==='history')historyUI()
 else feed(db.cycle)
}
async function load(msg='',quiet=false){
 const t=++token
 try{
 const match=location.hash.match(/^#history\/(\d{4}-\d\d-\d\d)$/)
 const data=await get(match?'?period='+match[1]:'')
 if(t!==token||quiet&&(mode()!=='feed'||main.contains(document.activeElement)||main.querySelector('details[open]')||JSON.stringify(db?.cycle)===JSON.stringify(data.cycle)))return
 db=data;$('#world').hidden=false;render();status.textContent=msg+' 模擬週期與核閱結果只保存在這個瀏覽器，請勿輸入個資。'
 }catch(err){
  if(t!==token)return
  if(!db)$('#world').hidden=true
  status.textContent=db?'更新失敗，目前保留上一次讀取的資料。':'目前無法載入研究紀錄。'
  const retry=document.createElement('button')
  retry.type='button';retry.textContent='重新讀取'
  retry.onclick=()=>{status.textContent='正在讀取紀錄…';load()}
  status.append(' ',retry)
 }
}
async function save(body,button){
 button.disabled=true
 try{await post(body);await load('已儲存。')}
 catch(err){status.textContent=err.message;alert(err.message)}
 finally{button.disabled=false}
}
main.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return
 if(b.dataset.period)location.hash='history/'+b.dataset.period
 if(b.id==='init')save({action:'ingest',initial:true,period:db.current},b)
})
main.addEventListener('submit',ev=>{
 ev.preventDefault();const f=ev.target,b=f.querySelector('button')
 if(f.id==='cfg'){
 const d=new FormData(f),cfg=structuredClone(db.cfg)
 for(const k of ['direct','fresh','replication','minimum','threshold'])cfg[k]=Number(d.get(k))
 cfg.regions.forEach((r,i)=>{r.enabled=d.has('on'+i);for(const k of ['count','days'])r[k]=Number(d.get(k+i));for(const k of ['focus','check'])r[k]=d.get(k+i)})
 save({action:'settings',cfg},b)
 }else if(f.hasAttribute('data-review'))save({action:'review',id:db.cycle.items[f.dataset.review].id,verdict:f.querySelector('select').value,note:f.querySelector('textarea').value},b)
})
window.addEventListener('hashchange',()=>{region=kind='';load();$('#tabs').scrollIntoView()})
function refresh(){if(!document.hidden&&mode()==='feed'&&!main.querySelector('details[open]')&&!main.contains(document.activeElement))load('',true)}
document.addEventListener('visibilitychange',refresh);setInterval(refresh,300000)
load()
