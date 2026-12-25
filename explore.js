// 城市商機地球：互動邏輯。資料來自 data.js（window.__D），深入卡分檔在 cards/<城市>.js。
"use strict";
{
const D = window.__D, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bizById = Object.fromEntries(D.businesses.map(b => [b.id, b]));
const cityById = Object.fromEntries(D.cities.map(c => [c.id, c]));
const cats = [...new Set(D.businesses.map(b => b.category))];
const regions = [...new Set(D.cities.map(c => c.region))];
const HAS = Object.fromEntries(Object.entries(D.has || {}).map(([k, v]) => [k, new Set(v)]));
const FIVE = Object.fromEntries(D.cities.map(c => [c.id, D.scores[c.id].filter(r => r[1] === 5).length]));
const RANK = {}; // RANK[city][biz] = [名次, 分數, raw, 理由, 來源]
for (const c of D.cities) { RANK[c.id] = {}; D.scores[c.id].forEach((r, i) => RANK[c.id][r[0]] = [i + 1, r[1], r[2], r[3], r[4]]); }
const TIERS = [[20, 5, '20 種以上'], [10, 4, '10–19'], [5, 3, '5–9'], [1, 2, '1–4'], [0, 1, '0 種']];
const tierOf = n => TIERS.find(t => n >= t[0])[1];
const sc = s => `<span class="sc" data-s="${+s || 0}">${+s || '–'}</span>`;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let selCity = null, selBiz = '', fromList = false;

// ---------- 收藏（只存在這台裝置） ----------
let FAV = [];
try { FAV = AtlasMarks.read(); } catch (e) { FAV = []; }
const favKey = (c, b) => c + '|' + b;
const isFav = (c, b) => FAV.includes(favKey(c, b));
function toggleFav(c, b) {
  const k = favKey(c, b); FAV = isFav(c, b) ? FAV.filter(x => x !== k) : [...FAV, k];
  AtlasMarks.toggle(k,isFav(c,b)); FAV=AtlasMarks.read()
  $('#favN').textContent = FAV.length;
  $$(`.star[data-k="${CSS.escape(k)}"]`).forEach(el => el.setAttribute('aria-pressed', isFav(c, b)));
}
const star = (c, b) => `<button type="button" class="star" data-k="${esc(favKey(c, b))}" aria-pressed="${isFav(c, b)}" aria-label="收藏">★</button>`;
$('#favN').textContent = FAV.length;
AtlasMarks.watch(()=>{
 FAV=AtlasMarks.read()
 $('#favN').textContent=FAV.length
 $$('.star[data-k]').forEach(el=>el.setAttribute('aria-pressed',FAV.includes(el.dataset.k)))
 if($('#favDlg').open){$('#favDlg').close();$('#favBtn').click()}
})
function favLine(k) { const [c, b] = k.split('|'), r = RANK[c]?.[b]; return r ? { c, b, r, t: `${cityById[c].zh}｜${bizById[b].zh}｜${r[1]} 分（城內第 ${r[0]} 名）` } : null; }
$('#favBtn').onclick = () => {
  const L = FAV.map(favLine).filter(Boolean);
  $('#favList').innerHTML = L.length ? L.map(x => `<li>${sc(x.r[1])}<a href="#city-${x.c.toLowerCase()}-${esc(x.b)}">${esc(cityById[x.c].zh)}・${esc(bizById[x.b].zh)}</a>${star(x.c, x.b)}</li>`).join('') : '<li class="muted">還沒有收藏。在深入卡或排行列按 ★ 就會出現在這裡。</li>';
  $('#favDlg').showModal();
};
$('#favList').addEventListener('click', e => { if (e.target.closest('a')) $('#favDlg').close(); });
$('#favCopy').onclick = async e => {
  const t = FAV.map(favLine).filter(Boolean).map(x => x.t).join('\n') || '（沒有收藏）';
  try { await navigator.clipboard.writeText(t); e.target.textContent = '已複製'; } catch (er) { e.target.textContent = '無法複製，請手動選取'; }
  setTimeout(() => e.target.textContent = '複製清單文字', 1800);
};
document.addEventListener('click', e => { const s = e.target.closest('.star'); if (s) { e.stopPropagation(); const [c, b] = s.dataset.k.split('|'); toggleFav(c, b); } }, true);
$$('dialog [data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
$('#methodBtn').onclick = () => { $('#methodBody').innerHTML = (window.__PROTO || '') + D.method; $('#method').showModal(); };

// ---------- 深入卡分檔載入 ----------
const CARDS = {}, LOADING = {};
window.__cards = (id, d) => { CARDS[id] = d; if (selCity === id) renderPanel(); };
function loadCards(id) {
  if (CARDS[id] || LOADING[id]) return; LOADING[id] = 1;
  queueMicrotask(()=>window.__cards(id,window.demoCards(id)));
}
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
const links = us => (us || []).filter(Boolean).map(u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(host(u))}</a>`).join('');
const srcIdx = ids => links((ids || []).map(i => D.sources[i]));

// ---------- 地球 ----------
const showMind = new URLSearchParams(location.search).get('view')==='map';
const photoView=new URLSearchParams(location.search).get('view')==='photo';
function updatePhoto(){
  const visible=photoView&&!!selCity;
  document.body.classList.toggle('photoStage',visible);
  const frame=$('#cityFrame');
  frame.hidden=!visible;
  const hash=selCity?'#city-'+selCity.toLowerCase():'';
  $('#earthLink').href='explore.html?view=globe'+(selCity||selBiz?location.hash:'');
  $('#photoLink').href='cities.html'+hash;
  $('#earthLink').removeAttribute('aria-current');
  $('#photoLink').removeAttribute('aria-current');
  $(visible?'#photoLink':'#earthLink').setAttribute('aria-current','page');
  if(!visible)return;
  const c=cityById[selCity];
  testPhoto(frame.querySelector('img'),selCity);
  frame.querySelector('img').style.objectPosition=selCity==='TPE'?'61% 5%':'50% 35%';
  frame.querySelector('strong').textContent=c.zh;
  frame.querySelector('span').textContent=c.en;
  $('#frameCredit').href='cities.html?credits=one'+hash;
  $('#switchTown').href='cities.html'+hash;
  document.title=c.zh+'｜城市生意 · AiTOM';
}
let globe=showMind||photoView?{select(){},focus(){},draw(){}}:null;
const createGlobe=()=>window.makeGlobe($('#globe'), {
  interrupt:()=>spin(false), cities: () => D.cities, scale:.422, rot:[-104,-22],
  dot: c => {
    if (selBiz) { const s = RANK[c.id][selBiz]?.[1] || 1; return { color: '--s' + s, r: 3 + s * 1.4 }; }
    const n = FIVE[c.id]; return { color: '--s' + tierOf(n), r: 3.4 + Math.sqrt(n) * 1.03, alpha: .92 };
  },
  pick: id => go('city-' + id.toLowerCase() + (selBiz ? '-' + selBiz : '')),
  hover: (h, e) => {
    const t = $('#tip'); if (!h) { t.style.display = 'none'; return; }
    t.textContent = h.zh + '｜' + (selBiz ? bizById[selBiz].zh + ' ' + RANK[h.id][selBiz][1] + ' 分' : '5 分生意 ' + FIVE[h.id] + ' 種・條件評分最高 ' + bizById[D.scores[h.id][0][0]].zh);
    const r = $('#stage').getBoundingClientRect(); t.style.display = 'block';
    t.style.left = Math.min(e.clientX - r.left + 14, r.width - t.offsetWidth - 8) + 'px'; t.style.top = (e.clientY - r.top + 14) + 'px';
  }
});
function legend() {
  $('#legend').innerHTML = selBiz
    ? `<b>${esc(bizById[selBiz].zh)}</b>` + [5, 4, 3, 2, 1].map(s => `<span class="k"><span class="dot" style="background:var(--s${s})"></span>${s}</span>`).join('')
    : `<b>各城成熟度 5 分的生意數</b>` + TIERS.map(t => `<span class="k"><span class="dot" style="background:var(--s${t[1]})"></span>${t[2]}</span>`).join('');
}

// ---------- 路由：#city-tpe、#city-tpe-<生意>、#biz-<生意>、#list ----------
function go(h) { if (location.hash.slice(1) === h) route(); else location.hash = h; }
function spin(on){
  if(showMind||photoView||!globe)return;
  const el=$('#spin');el.textContent=on?'暫停自轉':'開始自轉';el.setAttribute('aria-pressed',on);
  if(on)globe.startSpin();else globe.stopSpin()
}
$('#spin').hidden=showMind;
$('#spin').onclick=()=>spin($('#spin').getAttribute('aria-pressed')!=='true');
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches)spin(false)})
function route() {
  if(!showMind)spin(false);
  const h = decodeURIComponent(location.hash.slice(1));
  let m;
  document.body.classList.toggle('list', h === 'list');
  $('#navList').removeAttribute('aria-current'); $('#navGlobe').removeAttribute('aria-current');
  $(h === 'list' ? '#navList' : '#navGlobe').setAttribute('aria-current', 'page');
  if (h === 'list') { renderList(); return; }
  if(!globe){globe=createGlobe();spin(false)}
  if ((m = h.match(/^city-([a-z]{3})(?:-(.+))?$/)) && cityById[m[1].toUpperCase()]) {
    const was = selCity; selCity = m[1].toUpperCase(); selBiz = m[2] && bizById[m[2]] ? m[2] : '';
    globe.select(selCity); if(was!==selCity)globe.focus(selCity);
  } else if ((m = h.match(/^biz-(.+)$/)) && bizById[m[1]]) {
    selCity = null; selBiz = m[1]; globe.select(null); fromList = false;
  } else { selCity = null; selBiz = ''; globe.select(null); fromList = false; }
  if(photoView&&!selCity){
    location.replace(selBiz?'explore.html?view=globe'+location.hash:$('#switchTown').href);
    return;
  }
  if(!showMind)updatePhoto();
  legend(); globe.draw(); renderPanel();
}
window.addEventListener('hashchange', route);
// 清單點進城市後，「回清單」保留篩選
document.addEventListener('click', e => { if (e.target.closest('#lrows a')) fromList = true; });

// ---------- 搜尋 ----------
const IDX = [
  ...D.cities.map(c => ({ k: 'city', id: c.id, t: c.zh, s: c.en + ' ' + c.id + ' ' + c.region, h: 'city-' + c.id.toLowerCase(), sub: c.region })),
  ...D.businesses.map(b => ({ k: 'biz', id: b.id, t: b.zh, s: b.id.replace(/-/g, ' ') + ' ' + b.category, h: 'biz-' + b.id, sub: '生意・' + b.category })),
  ...cats.map(c => ({ k: 'cat', id: c, t: c, s: '類別', h: 'list', sub: '類別・在清單篩選' }))
];
let sIdx = -1, sRes = [];
function suggest() {
  const q = $('#q').value.trim().toLowerCase(), U = $('#sugg');
  if (!q) { U.hidden = true; $('.search').setAttribute('aria-expanded', 'false'); return; }
  sRes = IDX.map(x => { const t = x.t.toLowerCase(), s = x.s.toLowerCase(); const p = t.startsWith(q) ? 0 : t.includes(q) ? 1 : s.includes(q) ? 2 : -1; return [p, x]; })
    .filter(a => a[0] >= 0).sort((a, b) => a[0] - b[0]).slice(0, 9).map(a => a[1]);
  sIdx = sRes.length ? 0 : -1;
  U.innerHTML = sRes.length ? sRes.map((x, i) => `<li role="option" id="sg${i}" aria-selected="${i === sIdx}" data-i="${i}">${esc(x.t)}<small>${esc(x.sub)}</small></li>`).join('') : '<li class="muted">找不到，試試英文城市名或其他關鍵字</li>';
  U.hidden = false; $('.search').setAttribute('aria-expanded', 'true');
}
function choose(i) {
  const x = sRes[i]; if (!x) return;
  $('#q').value = ''; $('#sugg').hidden = true;
  if (x.k === 'cat') { $('#lcat').value = x.id; $('#lmin').value = '4'; listPage = 1; }
  go(x.h);
}
$('#q').addEventListener('input', suggest);
$('#q').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!sRes.length) return; sIdx = (sIdx + (e.key === 'ArrowDown' ? 1 : -1) + sRes.length) % sRes.length; $$('#sugg li').forEach((l, i) => l.setAttribute('aria-selected', i === sIdx)); }
  else if (e.key === 'Enter') { e.preventDefault(); choose(Math.max(0, sIdx)); }
  else if (e.key === 'Escape') { $('#sugg').hidden = true; }
});
$('#sugg').addEventListener('pointerdown', e => { const li = e.target.closest('li[data-i]'); if (li) { e.preventDefault(); choose(+li.dataset.i); } });
$('#q').addEventListener('blur', () => setTimeout(() => $('#sugg').hidden = true, 150));
document.addEventListener('keydown', e => { if (e.key === '/' && !/input|select|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); } });

// ---------- 右側面板 ----------
function distBar(counts, total) {
  return `<div class="bar" role="img" aria-label="${[5, 4, 3, 2, 1].map(s => s + ' 分 ' + counts[s] + '').join('、')}">${[5, 4, 3, 2, 1].map(s => counts[s] ? `<i style="width:${counts[s] / total * 100}%;background:var(--s${s})"></i>` : '').join('')}</div>
  <div class="barkey">${[5, 4, 3, 2, 1].map(s => `<span><span class="dot" style="background:var(--s${s})"></span> ${s} 分 ${counts[s]}</span>`).join('')}</div>`;
}
function cardHTML(cid, biz, d, open) {
  const r = RANK[cid][biz], b = bizById[biz];
  return `<div class="card${open ? ' open' : ''}" data-biz="${esc(biz)}">
    <div class="top" role="button" tabindex="0" aria-expanded="${!!open}"><span class="rk">#${r[0]}</span><span class="nm">${esc(b?.zh)}<small>${esc(b?.category)}・資本${esc(b?.capital)}</small></span>${sc(r[1])}${star(cid, biz)}</div>
    <p class="one"><strong>初步判斷　</strong>${esc(d.verdict)}</p>${open?detailHTML(cid,biz,d):''}</div>`;
}
function detailHTML(cid,biz,d){return `
    <div class="body">${cid==='TPE'&&biz==='home-elder-care'?'<p class="flag">模擬操作範例。<a href="decision.html">試用訪談計畫</a></p>':''}<dl><dt>需求線索</dt><dd>${esc(d.demand)}</dd><dt>競爭</dt><dd>${esc(d.competition)}</dd><dt>法規待查</dt><dd>${esc(d.regulation)}</dd><dt>成本估計</dt><dd>${esc(d.cost)}</dd><dt>風險</dt><dd>${esc(d.risk)}</dd></dl>
    ${d.flag ? `<p class="flag">${window.reviewLabel(d)}</p>` : ''}
    <div class="src"><span class="muted">來源</span>${links(d.src)}</div>${d.verified ? `<p class="muted" style="font-size:13px;margin:6px 0 0">代理核對日期 ${esc(d.verified)} · 未經人工簽核</p>` : '<p class="flag">模擬案例 · 僅供測試</p>'}</div>`;}
function expandDetail(el){
  if(!el.matches(".card"))return;
  if(!el.querySelector('.body')){
    const b=el.dataset.biz;
    el.insertAdjacentHTML('beforeend',detailHTML(selCity,b,CARDS[selCity][b]))
  }
  el.querySelector('.top').setAttribute('aria-expanded','true')
}
function homePanel() {
  const top = D.cities.slice().sort((a, b) => FIVE[b.id] - FIVE[a.id]).slice(0, 8);
  const deepN = Object.values(D.has || {}).reduce((a, v) => a + v.length, 0);
  if(showMind)return `<div class="intro"><div class="atlaslabel">研究案例</div><h2>從三座城市，看不同的需求</h2>
    <div class="sec">
    <a class="casebanner" href="decision.html"><img alt="" src="city-dawn.webp"><span>臺北 · 居家長照<b>看護休假時，誰能接班？</b></span></a>
    <a class="casebanner" href="#city-szx-cross-border-dtc"><img alt="" src="shenzhen.svg"><span>深圳 · 跨境電商<b>第一批海外顧客在哪裡？</b></span></a>
    <a class="casebanner" href="#city-los-fintech-payments"><img alt="" src="lagos.svg"><span>拉哥斯 · 行動支付<b>店家在意費率，還是入帳時間？</b></span></a></div>
    <p class="meta">案例按研究主題挑選。想比較市場條件，請切換到「5 分」或「4 分以上」。</p></div>`;
  return `<div class="intro"><div class="atlaslabel">城市探索</div><h2>從哪座城市開始？</h2>
<p class="meta">點選城市，看看哪些生意的條件較成熟。也可以搜尋生意，直接比較 100 座城市。</p>
<a class="casebanner" href="decision.html"><img alt="" src="city-dawn.webp"><span>臺北 · 居家長照<b>家庭照顧空窗怎麼補？</b></span></a>
    <div class="sec"><h3>先看哪些城市？<span class="muted">依滿分項目數排列</span></h3>${top.map((c, i) => `<div class="row" data-go="city-${c.id.toLowerCase()}"><span class="muted">${i + 1}</span><span>${esc(c.zh)} <span class="muted">${esc(c.en)}</span></span><b>${FIVE[c.id]} 種</b></div>`).join('')}</div>
    <div class="sec"><h3>依類別看生意</h3><div class="chips">${cats.map(c => `<button type="button" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>
    <div class="note">模擬分數只用來測試排序，不代表真實市場。</div></div>`;
}
function bizPanel() {
  const b = bizById[selBiz];
  const rows = D.cities.map(c => [c, RANK[c.id][selBiz]]).sort((x, y) => y[1][1]-x[1][1] || y[1][2] - x[1][2]);
  const cnt = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }; rows.forEach(r => cnt[r[1][1]]++);
  const deepN = rows.filter(([c]) => HAS[c.id]?.has(selBiz)).length;
  return `<p><button class="back" type="button" data-go="">回總覽</button></p><h2>${esc(b.zh)}</h2>
    <p><a class="seeIndex19" href="search.html?v=19&biz=${esc(b.id)}">從資料庫查這門生意</a></p><p class="meta">先選地區，再點城市看依據。依成熟度排序，同分時比較綜合指標。高分不保證銷量。</p><div class="meta">${esc(b.category)}｜資本 ${esc(b.capital)}｜${esc(b.one_line)}</div>
    <div class="sec"><h3>100 城的條件成熟度<span class="muted">${deepN} 城有深入卡</span></h3>${distBar(cnt, 100)}</div>
    <div class="sec"><h3>依地區比較市場條件</h3><div class="chips" id="regChips"><button type="button" aria-pressed="true" data-reg="">全部</button>${regions.map(r => `<button type="button" aria-pressed="false" data-reg="${esc(r)}">${esc(r)}</button>`).join('')}</div>
    <div id="bizRows">${rows.map(([c, r], i) => `<div class="row" data-reg="${esc(c.region)}" data-go="city-${c.id.toLowerCase()}-${esc(selBiz)}"><span class="muted">${i + 1}</span><span>${esc(c.zh)} <span class="muted">${esc(c.en)}</span>${HAS[c.id]?.has(selBiz) ? '<span class="tag">深入卡</span>' : ''}</span>${sc(r[1])}</div>`).join('')}</div></div>
    <div class="note">點城市會打開它的城市頁，並直接定位到這門生意。</div>`;
}
function cityPanel() {
  const c = cityById[selCity], list = D.scores[c.id], cards = CARDS[c.id], has = HAS[c.id] || new Set();
  if (!cards) loadCards(c.id);
  const cnt = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }; list.forEach(r => cnt[r[1]]++);
  const deepIds = list.map(r => r[0]).filter(b => has.has(b));
  let jump = '';
  if (selBiz && RANK[c.id][selBiz]) {
    const r = RANK[c.id][selBiz];
    jump = `<div class="jump">「<b>${esc(bizById[selBiz].zh)}</b>」在${esc(c.zh)}：${sc(r[1])} 100 種中第 ${r[0]} 名${has.has(selBiz) ? '，有深入卡' : ''}<button type="button" id="jumpGo">看這一項</button><button type="button" data-go="biz-${esc(selBiz)}">看它在其他城市</button></div>`;
  }
  const cardsHTML = LOADING[c.id]==='err'?'<p>深入卡載入失敗，請重新整理頁面。</p>': !deepIds.length ? '<p class="empty">這座城市還沒有深入卡。</p>'
    : !cards ? '<p class="muted">深入卡載入中…</p>'
    : deepIds.map((b, i) => cards[b] ? cardHTML(c.id, b, cards[b], (!selBiz&&i===0) || b === selBiz) : '').join('');
  return `<p><button class="back" type="button" data-go="${fromList ? 'list' : ''}">${fromList ? '回清單' : photoView ? '回城市實景' : '回總覽'}</button></p>
    <h2>${esc(c.zh)}</h2><div class="meta">${esc(c.en)}｜${esc(c.region)}｜${esc(c.why || '')}</div>${c.risk ? `<span class="pill risk">風險提示：${esc(c.risk)}</span>` : ''}
    <a id="cityPulse" hidden href="radar.html"></a><div class="stats"><div><b>${cnt[5]}</b><span>項成熟度 5 分</span></div><div><b>${deepIds.length}</b><span>張模擬卡</span></div><div><b style="font-size:17px">${esc(bizById[list[0][0]].zh)}</b><span>條件評分最高</span></div></div>
    ${jump}
    <div class="sec"><h3>深入卡<span class="muted">按成熟度排序 · 內容待人工審查</span></h3>${cardsHTML}</div>
    <div class="sec"><h3>比較這座城的 100 種生意</h3>${distBar(cnt, 100)}<div class="chips" id="catChips" style="margin-top:10px"><button type="button" aria-pressed="true" data-c="">全部</button>${cats.map(x => `<button type="button" aria-pressed="false" data-c="${esc(x)}">${esc(x)}</button>`).join('')}</div><div id="rows"></div></div>
    <div class="note">分數為依公開指標推估的相對適合度（1–5），不是投資建議。點一列看推估理由與來源。</div>`;
}
function fillRows(cat) {
  const list = D.scores[selCity], has = HAS[selCity] || new Set();
  $('#rows').innerHTML = list.map((r, i) => [r, i]).filter(([r]) => !cat || bizById[r[0]].category === cat).map(([r, i]) =>
    `<div class="row" data-biz="${esc(r[0])}"><span class="muted">${i + 1}</span><span>${esc(bizById[r[0]].zh)}${has.has(r[0]) ? '<span class="tag">深入卡</span>' : ''}</span><span>${star(selCity, r[0])}${sc(r[1])}</span><div class="why">${esc(r[3])}<div class="src">${srcIdx(r[4])}</div></div></div>`).join('');
}
let observations=[]
function showPulse(){
 const el=$('#cityPulse'),o=observations.find(o=>o.city===selCity)
 if(!el||!o)return
 el.textContent='需求雷達 · '+o.state+'　'+o.fact+'　查看來源'
 el.hidden=false
}
observations=window.testRadar.load().cycle.items.map(o=>({city:o.city,state:'模擬',fact:o.fact}));
function renderPanel() {
  queueMicrotask(showPulse);
  const P = $('#panel'), keep = selCity && P.dataset.city === selCity ? P.scrollTop : 0;
  P.innerHTML = selCity ? cityPanel() : selBiz ? bizPanel() : homePanel();
  P.dataset.city = selCity || '';
  if(selCity&&(CARDS[selCity]||!HAS[selCity]?.size))fillRows('');
  for(const row of P.querySelectorAll('.row[data-go],#rows .row')){row.tabIndex=0;row.setAttribute('role','button')}
  P.scrollTop = keep;
  if(selCity&&selBiz&&CARDS[selCity])requestAnimationFrame(()=>{if(selCity&&selBiz)focusBiz()});
}
function focusBiz(explicit=false) {
  const P = $('#panel'); $$('#panel .hit').forEach(e => e.classList.remove('hit'));
  let el = P.querySelector(`.card[data-biz="${CSS.escape(selBiz)}"]`);
  if (el) {expandDetail(el);el.classList.add('open')}
  else { el = P.querySelector(`#rows .row[data-biz="${CSS.escape(selBiz)}"]`); if (el) {expandDetail(el);el.classList.add('open')} }
  if (el) { el.classList.add('hit'); if(showMind||explicit||!matchMedia('(max-width:860px)').matches)el.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); }
}
$('#panel').addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
  if (e.target.closest('#jumpGo')) { focusBiz(true); return; }
  const top = e.target.closest('.card>.top'); if (top) { const c = top.parentElement;if(!c.classList.contains('open'))expandDetail(c); c.classList.toggle('open'); top.setAttribute('aria-expanded', c.classList.contains('open')); return; }
  const cat = e.target.closest('[data-cat]'); if (cat) { $('#lcat').value = cat.dataset.cat; $('#lmin').value = '4'; listPage = 1; go('list'); return; }
  const cc = e.target.closest('#catChips [data-c]'); if (cc) { $$('#catChips button').forEach(b => b.setAttribute('aria-pressed', b === cc)); fillRows(cc.dataset.c); return; }
  const rc = e.target.closest('#regChips [data-reg]'); if (rc) { $$('#regChips button').forEach(b => b.setAttribute('aria-pressed', b === rc)); $$('#bizRows .row').forEach(r => r.hidden = !!rc.dataset.reg && r.dataset.reg !== rc.dataset.reg); return; }
  const row = e.target.closest('#rows .row'); if (row) {
    const card = $('#panel').querySelector(`.card[data-biz="${CSS.escape(row.dataset.biz)}"]`);
    if (card && !e.target.closest('.why')) { expandDetail(card);card.classList.add('open'); card.classList.add('hit'); setTimeout(() => card.classList.remove('hit'), 1600); card.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); }
    else if (!e.target.closest('.why')) row.classList.toggle('open');
  }
});
$('#panel').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card>.top,.row[data-go],#rows .row')) { e.preventDefault(); e.target.click(); } });

// ---------- 10,000 組清單 ----------
const ALL = [];
function prepareList(){if(ALL.length)return;
for (const c of D.cities) D.scores[c.id].forEach((r, i) => ALL.push({key:(c.zh+c.en+bizById[r[0]].zh+r[0]).toLowerCase().replaceAll('台','臺'), c, b: bizById[r[0]], s: r[1], raw: r[2], why: r[3], rk: i + 1, deep: !!HAS[c.id]?.has(r[0]) }));
}
regions.forEach(r => $('#lreg').insertAdjacentHTML('beforeend', `<option>${esc(r)}</option>`));
cats.forEach(r => $('#lcat').insertAdjacentHTML('beforeend', `<option>${esc(r)}</option>`));
$('#lmin').value = '1';
let listPage = 1, filtered = [];
let lastFilter='', filterTimer=0;
const compareTW=new Intl.Collator('zh-Hant').compare;
function renderList(append=false) {
  prepareList();
  const q = $('#lq').value.trim().toLowerCase(), reg = $('#lreg').value, cat = $('#lcat').value, cap = $('#lcap').value, min = +$('#lmin').value, deep = $('#ldeep').checked, so = $('#lsort').value;
  const key=JSON.stringify([q,reg,cat,cap,min,deep,so]);
  if(key===lastFilter&&!append){listPage=Math.max(1,Math.ceil($('#lrows').querySelectorAll('a.lr').length/60));return;}
  if(key!==lastFilter){lastFilter=key;listPage=1;append=false}
  if(!append){
  filtered = ALL.filter(x => x.s >= min && (!reg || x.c.region === reg) && (!cat || x.b.category === cat) && (!cap || x.b.capital === cap) && (!deep || x.deep)
    && (!q || x.key.includes(q.replaceAll('台','臺'))));
  const cmp = { score: (a, b) => b.s - a.s || b.raw - a.raw, city: (a, b) => compareTW(a.c.zh,b.c.zh) || a.rk - b.rk, biz: (a, b) => compareTW(a.b.zh,b.b.zh) || b.raw - a.raw }[so];
  filtered.sort(cmp);
  const n = filtered.length, cities = new Set(filtered.map(x => x.c.id)).size, deepN = filtered.filter(x => x.deep).length;
  $('#lcount').innerHTML = `符合 <b>${n.toLocaleString()}</b> 組，分布在 ${cities} 座城市；其中 ${deepN.toLocaleString()} 組有深入卡。`;
  }
  const show = filtered.slice((listPage-1)*60, listPage * 60);
  const html = show.length ? show.map(x => `<a class="lr" href="#city-${x.c.id.toLowerCase()}-${esc(x.b.id)}">${sc(x.s)}<span><b>${esc(x.b.zh)}</b><small>${esc(x.b.category)}・資本${esc(x.b.capital)}${x.deep ? '・<span style="color:var(--brown);white-space:nowrap">深入卡</span>' : ''}</small></span><span><b>${esc(x.c.zh)}</b><small>${esc(x.c.region)}・城內第 ${x.rk} 名</small></span><span class="why">${esc(x.why)}</span></a>`).join('')
    : '<p class="empty">沒有符合的組合，放寬分數或地區試試。</p>';
  if(append)$('#lrows').insertAdjacentHTML('beforeend',html);else $('#lrows').innerHTML=html;
  $('#more').hidden=listPage*60>=filtered.length;
}
['#lq', '#lreg', '#lcat', '#lcap', '#lmin', '#lsort', '#ldeep'].forEach(s => $(s).addEventListener(s === '#lq' ? 'input' : 'change', () => {clearTimeout(filterTimer); if(s==='#lq')filterTimer=setTimeout(()=>renderList(),115);else renderList()}));
$('#clearfilters').onclick=()=>{
  for(const id of ['#lq','#lreg','#lcat','#lcap'])$(id).value='';
  $('#lmin').value='1';$('#lsort').value='score';$('#ldeep').checked=false;
  clearTimeout(filterTimer);lastFilter='';renderList()
};
$('#more').onclick = () => { listPage++; renderList(true); };
addEventListener('claude:export', e => e.detail.setRows(document.body.classList.contains('list') ? '#lrows' : '#panel',
  (document.body.classList.contains('list') ? filtered : []).map(x => ({ 分數: x.s, 生意: x.b.zh, 類別: x.b.category, 城市: x.c.zh, 地區: x.c.region, 城內名次: x.rk, 深入卡: x.deep ? '有' : '', 理由: x.why }))));

route();
if(!showMind&&!still&&!location.hash)spin(true);
}
