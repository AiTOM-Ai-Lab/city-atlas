(()=>{
 const $=id=>document.getElementById(id), {defaults,priorityParts,classify,perCityLimit}=window.researchModel
 const fmt=x=>Number(x.toFixed(2))
 const state={cfg:defaults,rev:null,jobs:[]}
 const explain={
 '口徑衝突':'先查原始表格、發布時間與定義。即使分數很高，也要先解開矛盾。',
 '歷史資料':'超過該區有效期，只作歷史背景。先找更新的原表。',
 '反證':'保留相反的結果，回頭檢查原假設是否仍成立。',
 '背景資料':'背景與使用量可以說明情境，還需要找到實際未被滿足的需求。',
 '待交叉核對':'先找另一筆同口徑的原始資料。轉載同一份統計不算交叉核對。',
 '持續觀察':'來源組數已足夠，但分數尚未達門檻。下一期再查。',
 '優先訪談':'先人工核對來源是否獨立，再訪談當事人。尚未證明有人願意付費。'
 }
 function showScore(){
  const cfg=state.cfg, days=cfg.regions[$('region').selectedIndex].days
  const kind=$('kind').value,age=+$('days').value
  $('sources').min=kind==='gap'?1:0
  if(kind==='counter')$('sources').value=0
  if(kind==='gap'&&+$('sources').value<1)$('sources').value=1
  $('sources').disabled=kind==='counter'
  const n=+$('sources').value
  const p=priorityParts(kind,age,days,n,cfg)
  const label=classify(kind,1,$('conflict').checked,age,days,n,p.priority,cfg)
  $('daysOut').value=age+' 天';$('sourcesOut').value=n+' 組'
  $('score').textContent=p.priority;$('label').textContent=label
  $('why').textContent=explain[label]
  $('formula').textContent='最低 '+cfg.minimum+' 組來源　／　門檻 '+cfg.threshold+' 分　／　有效 '+days+' 天'
  $('parts').replaceChildren()
  for(const [k,t] of [['direct','直接性'],['fresh','時效'],['replication','交叉核對']]){
   const row=document.createElement('div'),meter=document.createElement('meter')
   meter.min=0;meter.max=cfg[k]||1;meter.value=p[k];meter.setAttribute('aria-label',t)
   row.append(t,meter,fmt(p[k])+' / '+cfg[k]);$('parts').append(row)
  }
 }
 let selected=0
 function region(i){
  selected=i
  const r=state.cfg.regions[i],jobs=state.jobs.filter(j=>j.region===r.name)
  Array.from($('regionList').children).forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
  $('area').textContent=r.name
  $('plan').textContent=(r.enabled?'每週排定 '+r.count+' 城，上限依區內城市數調整':'目前停用')+'　／　有效 '+r.days+' 天'
  $('focus').textContent=r.focus;$('check').textContent=r.check
  $('queries').textContent=jobs.length?jobs.map(j=>j.zh+'　'+j.queries.join('　／　')).join('\n'):'先查當地的缺額、等候或中斷，再查服務增加、等候縮短及統計修訂。'
 }
 function setup(){
  const {cfg,rev,jobs}=state,live=rev!==null
  const label=live?'現行設定 v'+rev:'模型預設值'
  $('modelState').textContent='模擬試算　／　'+label
  $('profile').textContent=live?label+'　·　'+state.period+' 當週計畫　·　'+jobs.length+' 座城市，模擬設定，僅在此瀏覽器生效。':'目前顯示預設規則，尚未取得線上工作單。'
  const cap=perCityLimit(cfg,live?jobs.length:9)
  $('limit').textContent=label+'下，每城至多收 '+cap+' 筆。每批上限 54 筆，各城均分後取整數，最多保留最低來源數再加一筆反證。'+(cap<cfg.minimum?'目前配額低於最低來源數，無法通過。請縮小每週查詢範圍。':cap===cfg.minimum?'若無空間另列反證，必須將限制寫入查詢紀錄，暫停推進。':'資料不足就留白，不為湊足筆數而重複收錄。')
  const was=$('region').selectedIndex
  $('regionList').replaceChildren();$('region').replaceChildren()
  cfg.regions.forEach((r,i)=>{
   const b=document.createElement('button');b.textContent=r.name;b.onclick=()=>region(i);$('regionList').append(b)
   $('region').add(new Option(r.name+' · '+r.days+' 天',String(i)))
  })
  if(was>=0)$('region').selectedIndex=was
  region(selected);showScore()
 }
 $('inputs').oninput=showScore;$('inputs').onreset=()=>requestAnimationFrame(showScore)
 $('inputs').onsubmit=e=>e.preventDefault()
 setup()
 Object.assign(state,window.testRadar.load());setup();
 const nav=[...document.querySelectorAll('.topics a')]
 let last=-1,busy=false
 function track(){
  busy=false
  let i=nav.findLastIndex(a=>$(a.hash.slice(1)).getBoundingClientRect().top<125)
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-5)i=nav.length-1
  i=Math.max(0,i);if(last===i)return;last=i
  nav.forEach((a,k)=>{if(k===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
  const p=nav[i].parentElement
  if(p.scrollWidth>p.clientWidth)p.scrollLeft=nav[i].offsetLeft-(p.clientWidth-nav[i].offsetWidth)/2
 }
 addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(track)}},{passive:true});track()
})();
