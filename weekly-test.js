// 城市生意週報｜前端邏輯
// 資料：data.js（window.__D，由 build_site 產生）、themes.js（window.__T，人工編輯設定）、cards/<城市>.js（深入卡分檔）
// 路由（artifact 只接受 ASCII＋連字號）：#、#theme-<id>、#city-<xxx>、#biz-<id>、#card-<xxx>-<biz>、#explore、#explore-list、#saved、#method
"use strict";
{
const D = window.__D, T = window.__T, V2 = window.__V2 || {};
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = n => Number(n).toLocaleString('zh-TW');

// ---------- 資料索引 ----------
const bizById = Object.fromEntries(D.businesses.map(b => [b.id, b]));
const cityById = Object.fromEntries(D.cities.map(c => [c.id, c]));
const CATS = [...new Set(D.businesses.map(b => b.category))];
const REGS = [...new Set(D.cities.map(c => c.region))];
const THEMES = T.themes.map(t => ({ ...t, biz: t.biz.filter(b => bizById[b]) })).filter(t => t.biz.length);
const themeOf = b => THEMES.find(t => t.biz.includes(b));
const themeByName = n => n ? THEMES.find(t => t.zh === n || (t.alias || []).includes(n) || t.zh.startsWith(n)) : null;
const v2 = (c, b) => V2[c + '|' + b];
const themeFor = (c, b) => themeByName(v2(c, b)?.theme) || themeOf(b);
const HAS = Object.fromEntries(Object.entries(D.has || {}).map(([k, v]) => [k, new Set(v)]));
const hasCard = (c, b) => !!HAS[c]?.has(b) || !!V2[c + '|' + b];
const R = {}; // R[c][b] = {rk, s, raw, why, src}
for (const c of D.cities) { R[c.id] = {}; D.scores[c.id].forEach((r, i) => R[c.id][r[0]] = { rk: i + 1, s: r[1], raw: r[2], why: r[3], src: r[4] }); }
const ORDER = {}; // 依原始分數排好的 100 城
for (const b of D.businesses) ORDER[b.id] = D.cities.map(c => c.id).sort((x, y) => R[y][b.id].raw - R[x][b.id].raw);
const gRank = (c, b) => ORDER[b].indexOf(c) + 1;
const FIVE = Object.fromEntries(D.cities.map(c => [c.id, D.scores[c.id].filter(r => r[1] === 5).length]));
const DEEPN = Object.values(D.has || {}).reduce((a, v) => a + v.length, 0) + Object.keys(V2).filter(k => { const [c, b] = k.split('|'); return !HAS[c]?.has(b); }).length;
const N5 = Object.values(FIVE).reduce((a, b) => a + b, 0);
const themeAvg = (c, t) => t.biz.reduce((a, b) => a + R[c][b].s, 0) / t.biz.length;
const THEME_ORDER = Object.fromEntries(THEMES.map(t => [t.id, D.cities.map(c => c.id).sort((x, y) => themeAvg(y, t) - themeAvg(x, t))]));
const srcUrls = ids => (ids || []).map(i => D.sources[i]).filter(Boolean);
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
const sc = s => `<span class="sc s${+s}">${+s}</span>`;
const H = { theme: id => '#theme-' + id, city: c => 'explore.html#city-' + c.toLowerCase(), biz: b => 'explore.html#biz-' + b, issue: n => '#issue-' + n, card: (c, b) => '#card-' + c.toLowerCase() + '-' + b };

// 頭條：前 10 城集中在哪個國家群組或地區
function headline(b) {
  const top = ORDER[b].slice(0, 10), B = bizById[b], first = cityById[top[0]].zh;
  let best = null;
  for (const g of T.groups) { const n = top.filter(id => g.ids.includes(id)).length; if (n >= 3 && (!best || n > best.n)) best = { zh: g.zh, n, ids: new Set(g.ids) }; }
  if (!best) for (const r of REGS) { const n = top.filter(id => cityById[id].region === r).length; if (n >= 3 && (!best || n > best.n)) best = { zh: r, n, ids: new Set(D.cities.filter(c => c.region === r).map(c => c.id)) }; }
  const text = best ? `${B.zh}的前 10 城，有 ${best.n} 座在${best.zh}，第一名是${first}`
    : `${B.zh}的前 10 城分散在 ${new Set(top.map(id => cityById[id].region)).size} 個地區，第一名是${first}`;
  return { text, grp: best, top };
}

// ---------- 深入卡分檔 ----------
const CARDS = {}, WAIT = {};
window.__cards = (id, d) => { CARDS[id] = d; (WAIT[id] || []).forEach(f => f(d)); WAIT[id] = []; };
function cards(id){return Promise.resolve(CARDS[id] ||= window.demoCards(id))}
// ---------- 研究夾（只存在這台裝置） ----------
let PINS = [];
try { PINS = AtlasMarks.read().filter(k => { const [c, b] = k.split('|'); return R[c]?.[b]; }); } catch (e) { PINS = []; }
const pinned = (c, b) => PINS.includes(c + '|' + b);
function togglePin(c, b) {
  const k = c + '|' + b; PINS = pinned(c, b) ? PINS.filter(x => x !== k) : [...PINS, k];
  AtlasMarks.toggle(k,pinned(c,b)); syncPins()
  $$(`[data-pin="${CSS.escape(k)}"]`).forEach(el => { el.setAttribute('aria-pressed', pinned(c, b)); el.textContent = pinned(c, b) ? '已收藏' : '加入收藏'; });
  const n = $('#pinN'); if (n) n.textContent = PINS.length;
}
function syncPins(){
 PINS=AtlasMarks.read().filter(k=>{const [c,b]=k.split('|');return R[c]?.[b]})
 $$('[data-pin]').forEach(el=>{const on=PINS.includes(el.dataset.pin);el.setAttribute('aria-pressed',on);el.textContent=on?'已收藏':'加入收藏'})
 if(location.hash==='#saved')saved()
}
AtlasMarks.watch(syncPins)
const pinBtn = (c, b) => `<button type="button" class="pin sharedPin" data-pin="${esc(c + '|' + b)}" aria-pressed="${pinned(c, b)}">${pinned(c, b) ? '已收藏' : '加入收藏'}</button>`;
document.addEventListener('click', e => { const p = e.target.closest('[data-pin]'); if (p) { const [c, b] = p.dataset.pin.split('|'); togglePin(c, b); } });
function brief(c, b, d) {
  if (v2(c, b)) return briefV2(v2(c, b));
  const C = cityById[c], B = bizById[b], r = R[c][b];
  let t = `## ${C.zh} × ${B.zh}\n條件成熟度 ${r.s}/5｜城內第 ${r.rk} 名｜綜合指標在 100 城中第 ${gRank(c, b)} 名\n\n`;
  if (d) t += `${d.verdict}\n\n- 需求：${d.demand}\n- 競爭：${d.competition}\n- 法規：${d.regulation}\n- 成本：${d.cost}\n- 風險：${d.risk}\n\n來源：\n${(d.src || []).map((u, i) => `${i + 1}. ${u}`).join('\n')}\n`;
  else t += `推估理由：${r.why}\n\n來源：\n${srcUrls(r.src).map((u, i) => `${i + 1}. ${u}`).join('\n')}\n`;
  return t;
}
async function copy(btn, text) {
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = '已複製'; } catch (e) { btn.textContent = '瀏覽器不允許複製'; }
  setTimeout(() => btn.textContent = old, 1800);
}

// ---------- 共用元件 ----------
function bars(b, n, opt = {}) {
  const top = ORDER[b].slice(0, n), hl = opt.hl || new Set();
  const row = (id, i) => `<a class="hb${hl.has(id) ? ' on' : ''}" href="${H.card(id, b)}"><span>${esc(cityById[id].zh)}</span><i style="width:${Math.max(2, R[id][b].raw * 100)}%"></i><em class="num">第 ${i + 1}</em></a>`;
  return `<div class="chart">${opt.title ? `<h4>${esc(opt.title)}</h4><p>長條為綜合指標的百分位（在 100 城中的相對位置）${hl.size ? '；深藍色為' + esc(opt.hlName) : ''}。點城市讀它的報導。</p>` : ''}
    ${top.map((id, i) => row(id, i)).join('')}${opt.also && !top.includes(opt.also) ? `<div class="hb-gap">⋯</div>${row(opt.also, gRank(opt.also, b) - 1)}` : ''}</div>`;
}
function strip(b, c) {
  return `<div class="strip" role="img" aria-label="${esc(cityById[c].zh)}在 100 城中排第 ${gRank(c, b)}">${ORDER[b].map(id => `<i class="${id === c ? 'me' : ''}"></i>`).join('')}</div>
    <div class="strip-k"><span>第 1 名</span><span>${esc(cityById[c].zh)}：第 ${gRank(c, b)} 名</span><span>第 100 名</span></div>`;
}
function dist(counts, total) {
  return `<div class="dist" role="img" aria-label="${[5, 4, 3, 2, 1].map(s => s + ' 分 ' + counts[s]).join('、')}">${[5, 4, 3, 2, 1].map(s => counts[s] ? `<i class="s${s}" style="width:${counts[s] / total * 100}%"></i>` : '').join('')}</div>
    <div class="dist-k">${[5, 4, 3, 2, 1].map(s => `<span><span class="sw s${s}"></span>${s} 分 ${counts[s]}</span>`).join('')}</div>`;
}
const SRCNOTE = '資料為排序測試而產生，不反映真實市場。';

// ---------- 欄目導覽 ----------
function nav(cur) {
  const L = [['', '本期'], ['issues', '往期'], ['themes', '世界變化']];
  $('#sections').innerHTML = L.map(([h, t]) => `<a href="#${h}"${cur === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')
    + `<span class="sp"></span><a href="#method"${cur === 'method' ? ' aria-current="page"' : ''}>資料與方法</a>`;
}
const ISSUES = (window.__ISSUES || []).slice().sort((a, b) => b.no - a.no);
const zhDate = d => { const [y, m, dd] = String(d).split('-'); return `${+y} 年 ${+m} 月 ${+dd} 日`; };
$('#issue').innerHTML = ISSUES.length ? `第 ${ISSUES[0].no} 期<br>${zhDate(ISSUES[0].date)}` : '';

// ---------- 頭版 ----------
// 有 deep_v2 極致卡時，頭條用它的編輯標題；沒有時，用資料自動產生的「前 10 城集中在哪裡」標題
function issue(n) {
  const I = ISSUES.find(x => x.no === n) || ISSUES[0];
  if (!I) return front();
  const [lc, lb] = (I.lead || '').split('|'), L = v2(lc, lb);
  const next = ISSUES.find(x => x.no === I.no + 1), prev = ISSUES.find(x => x.no === I.no - 1);
  let leadHTML = '';
  if (L) {
    const t = themeFor(lc, lb), C = cityById[lc], B = bizById[lb];
    const sig = (L.signals || []).slice(0, 4), dat = (L.data || []).slice(0, 3);
    leadHTML = `<article class="i-lead"><div class="i-note">模擬測試，未使用實際數據。<a href="decision.html">查資料與訪談設計</a></div><div class="k">模擬專題｜${esc(t ? t.zh : B.category)}｜${esc(C.zh)}</div>
      <h2><a href="${H.card(lc, lb)}">${esc(L.headline)}</a></h2><p class="stand">${esc(txt(L.dek))}</p>
      ${dat.length ? `<div class="i-figs">${dat.map(x => `<div><b class="num">${esc(x.value)}<small>${esc(x.unit || '')}</small></b><span>${esc(x.label)}${x.year ? `（${esc(x.year)}）` : ''}</span></div>`).join('')}</div>` : ''}
      ${sig.length ? `<h3 class="i-h">依日期看事件</h3><ol class="tl">${sig.map(x => `<li><time class="num">${esc(x.date)}</time><span>${esc(x.text)}</span></li>`).join('')}</ol>` : ''}
      <p><a class="pill" href="${H.card(lc, lb)}">看研究底稿</a> ${lc==="TPE" && lb==="home-elder-care"?'<a class="pill" href="decision.html">看驗證計畫</a>':""}</p></article>`;
  }
  const briefs = (I.briefs || []).map(id => THEMES.find(t => t.id === id)).filter(Boolean).map((t, k) => {
    const b = t.lead || t.biz[0], h = headline(b);
    return `<article class="i-brief c${k % 4}"><div class="k">${esc(t.zh)}</div><h3><a href="${H.theme(t.id)}">${esc(h.text)}</a></h3><p>${esc(t.q)}${esc(bizById[b].one_line || '')}</p>
      ${bars(b, 5, { title: `${bizById[b].zh}，前 5 名城市`, hl: h.grp?.ids, hlName: h.grp?.zh })}</article>`;
  }).join('');
  $('#app').innerHTML = `<header class="i-head"><div class="edition"><div class="i-no"><span>需求週報</span><b class="num">No.${String(I.no).padStart(2, '0')}</b><span>${zhDate(I.date)}</span></div>
      <h1>${esc(I.title).replace('，','，<br>')}</h1><p class="dek">${esc(I.intro || '')}</p></div><img src="family-dawn.webp" width="1672" height="941" alt="長輩扶著家人。AI 生成情境圖"></header>
    ${leadHTML}
    ${briefs ? `<section class="i-sec"><h3 class="i-h">本期快訊</h3><div class="i-briefs">${briefs}</div></section>` : ''}
    <section class="i-note"><p><b>怎麼讀這份週報。</b>分數衡量市場條件，無法反映變化速度：所得、人口結構、法規越成熟，分數越高。進場前仍須檢查在地需求與執行成本。近期的變化，請對照有日期與來源的訊號。<a href="#method">資料與方法</a></p>
      <p class="m sm">想自己查城市或生意，請到 <a href="explore.html">地球探索</a>。</p></section>
    <nav class="i-pn">${prev ? `<a href="${H.issue(prev.no)}">第 ${prev.no} 期</a>` : '<span></span>'}<a href="#issues">往期目錄</a>${next ? `<a href="${H.issue(next.no)}">第 ${next.no} 期</a>` : '<span></span>'}</nav>`;
}
function issuesIdx() {
  $('#app').innerHTML = `<div class="ph"><div class="k">往期</div><h1>需求週報目錄</h1><p class="dek">每期一個頭條、幾則快訊。從世界正在發生的變化出發，看需求往哪些城市移動。</p></div>
   <section class="band"><div class="i-arch">${ISSUES.map(I => { const [c, b] = (I.lead || '').split('|'), L = v2(c, b); return `<a href="${H.issue(I.no)}"><b class="num">No.${String(I.no).padStart(2, '0')}</b><span class="m sm">${zhDate(I.date)}</span><strong>${esc(I.title)}</strong>${L ? `<span class="m">頭條：${esc(L.headline)}</span>` : ''}</a>`; }).join('')}</div></section>`;
}
function front() {
  const feats = Object.values(V2).filter(d => R[d.city]?.[d.biz]).sort((a, b) => String(b.asof).localeCompare(String(a.asof)));
  const dataHeads = THEMES.map(t => ({ t, b: t.lead || t.biz[0], h: headline(t.lead || t.biz[0]) }));
  let leadHTML, sideItems;
  if (feats.length) {
    const f = feats[0], t = themeFor(f.city, f.biz), h = headline(f.biz);
    leadHTML = `<article class="lead"><div class="k">${esc(t ? t.zh : bizById[f.biz].category)}｜${esc(cityById[f.city].zh)}</div>
      <h1><a href="${H.card(f.city, f.biz)}">${esc(f.headline)}</a></h1><p class="stand">${esc(txt(f.dek))}</p>
      ${bars(f.biz, 10, { title: `${bizById[f.biz].zh}適合度：前 10 名與${cityById[f.city].zh}`, hl: new Set([f.city]), hlName: cityById[f.city].zh, also: f.city })}
      <div class="src-line">${SRCNOTE}</div></article>`;
    sideItems = [...feats.slice(1).map(d => { const tt = themeFor(d.city, d.biz); return `<div class="story"><div class="k">${esc(tt ? tt.zh : '')}｜${esc(cityById[d.city].zh)}</div><h2><a href="${H.card(d.city, d.biz)}">${esc(d.headline)}</a></h2><p>${esc(txt(d.dek))}</p></div>`; }),
      ...dataHeads.filter(x => x.t !== t).map(x => `<div class="story"><div class="k">${esc(x.t.zh)}</div><h2><a href="${H.theme(x.t.id)}">${esc(x.h.text)}</a></h2><p>${esc(x.t.q)}</p></div>`)];
  } else {
    const lead = dataHeads.slice().sort((a, b) => (b.h.grp?.n || 0) - (a.h.grp?.n || 0))[0], top1 = lead.h.top[0];
    leadHTML = `<article class="lead"><div class="k">${esc(lead.t.zh)}</div><h1><a href="${H.card(top1, lead.b)}">${esc(lead.h.text)}</a></h1>
      <p class="stand">${esc(lead.t.q)}${esc(bizById[lead.b].one_line)}</p>${bars(lead.b, 10, { title: `${bizById[lead.b].zh}適合度，前 10 名城市`, hl: lead.h.grp?.ids, hlName: lead.h.grp?.zh })}<div class="src-line">${SRCNOTE}</div></article>`;
    sideItems = dataHeads.filter(x => x !== lead).map(x => `<div class="story"><div class="k">${esc(x.t.zh)}</div><h2><a href="${H.theme(x.t.id)}">${esc(x.h.text)}</a></h2><p>${esc(x.t.q)}</p></div>`);
  }
  $('#app').innerHTML = `<div class="front">${leadHTML}<div class="side">${sideItems.slice(0, 4).join('')}</div></div>
  <section class="band"><h3 class="sec-h">世界正在發生的 ${THEMES.length} 個變化<a href="#themes">全部變化</a></h3><div class="grid3 idx">${THEMES.map(t => `<a href="${H.theme(t.id)}"><b>${esc(t.zh)}</b><span>${esc(t.q)}</span></a>`).join('')}</div></section>
  <section class="band grid2">
    <div><h3 class="sec-h">探索全部 10,000 組<a href="#explore">打開矩陣</a></h3>
      <div class="figs"><div><b>10,000</b><span>組城市 × 生意</span></div><div><b class="r">${fmt(N5)}</b><span>組拿 5 分</span></div><div><b>${fmt(DEEPN)}</b><span>篇附來源的深入報導</span></div></div>
      <p class="m sm" style="margin-top:14px">100 城 × 100 種生意攤成一張熱度矩陣，可以依變化、地區、資本篩選，把看中的組合放進研究夾，一鍵匯出研究摘要。</p></div>
    <div><h3 class="sec-h">這份分數怎麼讀</h3><div class="note-box"><p style="margin:0 0 8px"><b>分數衡量的是條件成熟度，不是變化速度。</b>所得、人口結構、法規品質越成熟，分數越高。所以 ${fmt(N5)} 個 5 分裡，前 10 座城市拿走 ${D.cities.slice().sort((a, b) => FIVE[b.id] - FIVE[a.id]).slice(0, 10).reduce((a, c) => a + FIVE[c.id], 0)} 個；非洲 10 座城市合計只有 ${D.cities.filter(c => c.region === '非洲').reduce((a, c) => a + FIVE[c.id], 0)} 個。</p><p style="margin:0">請把分數當成「現在進場最容易的地方」，不是「下一個爆發的市場」。變化本身，請讀報導裡的訊號與數據。<a href="#method">方法與驗收</a></p></div></div>
  </section>
  <section class="band"><h3 class="sec-h">城市索引<a href="#cities">全部城市</a></h3>${cityIndex()}</section>`;
}
const cityIndex = () => `<div class="grid3">${REGS.map(r => `<div style="padding:6px 0 14px"><b class="sm">${esc(r)}</b><div class="sm" style="line-height:2">${D.cities.filter(c => c.region === r).map(c => `<a href="${H.city(c.id)}">${esc(c.zh)}</a>`).join('　')}</div></div>`).join('')}</div>`;
function themesIdx() {
  $('#app').innerHTML = `<div class="ph"><div class="k">世界變化</div><h1>世界正在發生什麼</h1><p class="dek">每個變化都是一股驅動力，會同時推動好幾種生意。點進去看哪些城市最先感受到它。</p></div>
   <section class="band"><div class="grid2 idx">${THEMES.map(t => { const h = headline(t.lead || t.biz[0]); return `<a href="${H.theme(t.id)}"><b>${esc(t.zh)}</b><span>${esc(t.q)}｜${t.biz.length} 種生意｜${esc(h.text)}</span></a>`; }).join('')}</div></section>`;
}
function citiesIdx() {
  $('#app').innerHTML = `<div class="ph"><div class="k">城市</div><h1>100 座城市</h1><p class="dek">依地區排列。數字是這座城市拿到 5 分的生意數。</p></div>
   <section class="band"><div class="grid3">${REGS.map(r => `<div style="padding:0 0 22px"><h3 class="sec-h">${esc(r)}</h3>${D.cities.filter(c => c.region === r).map(c => `<a class="hb" style="grid-template-columns:minmax(0,1fr) 3em" href="${H.city(c.id)}"><span>${esc(c.zh)} <span class="m sm">${esc(c.en)}</span></span><em class="num">${FIVE[c.id]}</em></a>`).join('')}</div>`).join('')}</div></section>`;
}
function bizIdx() {
  $('#app').innerHTML = `<div class="ph"><div class="k">生意</div><h1>100 種生意</h1><p class="dek">依類別排列。數字是拿到 5 分的城市數。</p></div>
   <section class="band"><div class="grid3">${CATS.map(k => `<div style="padding:0 0 22px"><h3 class="sec-h">${esc(k)}</h3>${D.businesses.filter(b => b.category === k).map(b => `<a class="hb" style="grid-template-columns:minmax(0,1fr) 3em" href="${H.biz(b.id)}"><span>${esc(b.zh)}</span><em class="num">${ORDER[b.id].filter(c => R[c][b.id].s === 5).length}</em></a>`).join('')}</div>`).join('')}</div></section>`;
}

// ---------- 變化專題 ----------
function theme(id) {
  const t = THEMES.find(x => x.id === id); if (!t) return front();
  const ord = THEME_ORDER[t.id];
  $('#app').innerHTML = `<div class="ph"><div class="k">世界變化</div><h1>${esc(t.zh)}</h1><p class="dek">${esc(t.q)}這個變化帶出 ${t.biz.length} 種生意，以下是每一種最適合的城市。</p></div>
  ${t.biz.map(b => { const h = headline(b); return `<section class="band grid2"><div><div class="k">${esc(bizById[b].category)}</div><h2 class="serif" style="font-size:clamp(24px,2.6vw,32px);line-height:1.3;margin:4px 0 10px"><a href="${H.biz(b)}" style="text-decoration:none">${esc(h.text)}</a></h2><p class="m">${esc(bizById[b].one_line)}</p><p class="sm"><a href="${H.biz(b)}">在地球上看 100 城</a></p></div>${bars(b, 10, { title: '前 10 名城市', hl: h.grp?.ids, hlName: h.grp?.zh })}</section>`; }).join('')}
  <section class="band"><h3 class="sec-h">${esc(t.zh)}帶出的生意，平均分數最高的 15 城</h3><table class="tbl"><thead><tr><th>名次</th><th>城市</th><th>地區</th><th style="text-align:right">平均分數</th></tr></thead><tbody>${ord.slice(0, 15).map((c, i) => `<tr><td class="num">${i + 1}</td><td><a href="${H.city(c)}">${esc(cityById[c].zh)}</a></td><td class="m">${esc(cityById[c].region)}</td><td class="n num">${themeAvg(c, t).toFixed(1)}</td></tr>`).join('')}</tbody></table><div class="src-line">${SRCNOTE}</div></section>`;
}

// ---------- 城市特刊 ----------
function city(id) {
  const C = cityById[id], list = D.scores[id], deep = list.map(r => r[0]).filter(b => hasCard(id, b));
  const cnt = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }; list.forEach(r => cnt[r[1]]++);
  $('#app').innerHTML = `<div class="ph"><div class="k">${esc(C.region)}</div><h1>${esc(C.zh)} <span class="m" style="font-size:.5em;font-weight:700">${esc(C.en)}</span></h1><p class="dek">${esc(C.why || '')}</p>${C.risk ? `<span class="risk">風險提示：${esc(C.risk)}</span>` : ''}
    <div class="figs"><div><b class="r">${cnt[5]}</b><span>種生意拿 5 分</span></div><div><b>${deep.length}</b><span>篇深入報導</span></div><div><b class="num">${D.cities.slice().sort((a, b) => FIVE[b.id] - FIVE[a.id]).findIndex(c => c.id === id) + 1}</b><span>5 分數量在 100 城的名次</span></div></div></div>
  <section class="band"><h3 class="sec-h">在 ${THEMES.length} 個變化裡的位置<span class="m">各變化帶出的生意平均分數，以及在 100 城的名次</span></h3>
    ${THEMES.map(t => { const v = themeAvg(id, t), rk = THEME_ORDER[t.id].indexOf(id) + 1; return `<a class="hb${rk <= 10 ? ' on' : ''}" href="${H.theme(t.id)}" style="grid-template-columns:8em minmax(0,1fr) 7em"><span>${esc(t.zh)}</span><i style="width:${v / 5 * 100}%"></i><em class="num">${v.toFixed(1)}｜第 ${rk}</em></a>`; }).join('')}</section>
  <section class="band"><h3 class="sec-h">深入報導<span class="m">依城內名次排序</span></h3><div class="heads" id="heads">${deep.length ? deep.map(b => head(id, b)).join('') : '<p class="m">這座城市還沒有深入卡。</p>'}</div></section>
  <section class="band"><h3 class="sec-h">100 種生意排行</h3>${dist(cnt, 100)}<div class="chips" id="catChips" style="margin-top:14px"><button type="button" aria-pressed="true" data-c="">全部</button>${CATS.map(x => `<button type="button" aria-pressed="false" data-c="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <table class="tbl" id="cityTbl"><thead><tr><th>名次</th><th>生意</th><th>類別</th><th style="text-align:right">分數</th></tr></thead><tbody></tbody></table></section>`;
  const fill = k => { $('#cityTbl tbody').innerHTML = list.map((r, i) => [r, i]).filter(([r]) => !k || bizById[r[0]].category === k).map(([r, i]) => `<tr class="${hasCard(id, r[0]) ? 'hasc' : ''}"><td class="num">${i + 1}</td><td><a href="${H.card(id, r[0])}">${esc(bizById[r[0]].zh)}</a>${hasCard(id, r[0]) ? ' <span class="k" style="font-size:12px">深入卡</span>' : ''}</td><td class="m">${esc(bizById[r[0]].category)}</td><td class="n">${sc(r[1])}</td></tr>`).join(''); };
  fill('');
  $('#catChips').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#catChips button').forEach(x => x.setAttribute('aria-pressed', x === b)); fill(b.dataset.c); };
  cards(id).then(d => deep.forEach(b => { const el = $(`#heads [data-b="${CSS.escape(b)}"] b`); if (el && d[b]) el.textContent = d[b].verdict; }));
}
const head = (c, b) => `<a href="${H.card(c, b)}" data-b="${esc(b)}"><span class="rk num">#${R[c][b].rk}</span><span><small>${esc(bizById[b].zh)}・${esc(bizById[b].category)}</small><b>${esc(bizById[b].zh)}</b></span>${sc(R[c][b].s)}</a>`;

// ---------- 產業專題 ----------
function biz(id) {
  const B = bizById[id], ord = ORDER[id], h = headline(id), t = themeOf(id);
  const cnt = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }; ord.forEach(c => cnt[R[c][id].s]++);
  const deepC = ord.filter(c => hasCard(c, id));
  $('#app').innerHTML = `<div class="ph"><div class="k">${t ? `<a href="${H.theme(t.id)}" style="text-decoration:none">${esc(t.zh)}</a>｜` : ''}${esc(B.category)}</div><h1>${esc(B.zh)}</h1><p class="dek">${esc(B.one_line)}</p>
    <div class="figs"><div><b class="r">${cnt[5]}</b><span>座城市拿 5 分</span></div><div><b>${deepC.length}</b><span>座城市有深入報導</span></div><div><b style="font-size:clamp(22px,2.4vw,30px)">${esc(B.capital)}</b><span>資本規模</span></div></div></div>
  <section class="band grid2"><div><h2 class="serif" style="font-size:clamp(24px,2.6vw,32px);line-height:1.3;margin:0 0 12px">${esc(h.text)}</h2><h3 class="sec-h" style="margin-top:18px">100 城分數分布</h3>${dist(cnt, 100)}</div>${bars(id, 10, { title: '前 10 名城市', hl: h.grp?.ids, hlName: h.grp?.zh })}</section>
  ${deepC.length ? `<section class="band"><h3 class="sec-h">深入報導<span class="m">${deepC.length} 座城市</span></h3><div class="heads" id="bheads">${deepC.map(c => `<a href="${H.card(c, id)}" data-c="${c}"><span class="rk num">#${gRank(c, id)}</span><span><small>${esc(cityById[c].zh)}・${esc(cityById[c].region)}</small><b>${esc(cityById[c].zh)}</b></span>${sc(R[c][id].s)}</a>`).join('')}</div></section>` : ''}
  <section class="band"><h3 class="sec-h">100 城完整排名</h3><div class="chips" id="regChips"><button type="button" aria-pressed="true" data-r="">全部</button>${REGS.map(r => `<button type="button" aria-pressed="false" data-r="${esc(r)}">${esc(r)}</button>`).join('')}</div>
    <table class="tbl"><thead><tr><th>名次</th><th>城市</th><th>地區</th><th style="text-align:right">分數</th></tr></thead><tbody id="bizTbl">${ord.map((c, i) => `<tr data-r="${esc(cityById[c].region)}" class="${hasCard(c, id) ? 'hasc' : ''}"><td class="num">${i + 1}</td><td><a href="${H.card(c, id)}">${esc(cityById[c].zh)}</a>${hasCard(c, id) ? ' <span class="k" style="font-size:12px">深入卡</span>' : ''}</td><td class="m">${esc(cityById[c].region)}</td><td class="n">${sc(R[c][id].s)}</td></tr>`).join('')}</tbody></table><div class="src-line">${SRCNOTE}</div></section>`;
  $('#regChips').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#regChips button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('#bizTbl tr').forEach(tr => tr.hidden = !!b.dataset.r && tr.dataset.r !== b.dataset.r); };
  deepC.forEach(c => cards(c).then(d => { const el = $(`#bheads [data-c="${c}"] b`); if (el && d[id]) el.textContent = d[id].verdict; }));
}

// ---------- 單卡：一篇報導 ----------
function card(c, b) {
  if (v2(c, b)) return cardV2(c, b);
  const C = cityById[c], B = bizById[b], r = R[c][b], t = themeOf(b);
  $('#app').innerHTML = '<p class="loading">載入報導中…</p>';
  cards(c).then(all => {
    if (location.hash !== H.card(c, b)) return;
    const d = all[b], ord = ORDER[b], i = ord.indexOf(c), peers = ord.slice(Math.max(0, i - 3), i + 4).filter(x => x !== c);
    const others = D.scores[c].map(x => x[0]).filter(x => x !== b && hasCard(c, x)).slice(0, 5);
    const sameTheme = t ? t.biz.filter(x => x !== b) : [];
    const srcs = d ? (d.src || []) : srcUrls(r.src);
    const body = d ? `<h2>需求：數字怎麼說</h2><p>${esc(d.demand)}</p><h2>誰已經在做</h2><p>${esc(d.competition)}</p><h2>法規門檻</h2><p>${esc(d.regulation)}</p><h2>開一家要多少錢</h2><p>${esc(d.cost)}</p><h2>可能出錯的地方</h2><p>${esc(d.risk)}</p>`
      : `<h2>為什麼是這個分數</h2><p>${esc(r.why)}</p><p class="m sm">這一組還沒有附來源的深入卡，上面是評分模型的推估理由。</p>`;
    $('#app').innerHTML = `<article class="art">
      <div class="k">${t ? `<a href="${H.theme(t.id)}" style="text-decoration:none">${esc(t.zh)}</a>` : esc(B.category)}｜<a href="${H.city(c)}" style="text-decoration:none">${esc(C.zh)}</a>｜<a href="${H.biz(b)}" style="text-decoration:none">${esc(B.zh)}</a></div>
      <h1>${esc(d ? d.verdict : `${C.zh}的${B.zh}：綜合指標在 100 城中第 ${i + 1} 名`)}</h1>
      <p class="stand">${esc(r.why)}</p>
      <div class="byline"><b>條件成熟度 ${r.s} / 5</b><span>城內第 ${r.rk} 名</span><span>綜合指標在 100 城中第 ${i + 1} 名</span>${d ? `<span>${srcs.length} 個來源・${d.verified ? '代理核對 ' + esc(d.verified) : '核對日期待補'} · 模擬測試</span>` : ''}<span class="sp"></span>${pinBtn(c, b)}</div>
      ${d && d.flag ? `<div class="flag">${window.reviewLabel(d)}</div>` : ''}
      <div class="fig"><h4>${esc(B.zh)}在 100 城的位置</h4>${strip(b, c)}</div>
      ${body}
      <aside class="aside" aria-label="來源"><b>本篇來源</b><ol>${srcs.map(u => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(host(u))}</a></li>`).join('')}</ol></aside>
      <section class="kit"><h3>研究工具箱</h3>
        <h4>名次相鄰的城市（同一門生意）</h4><ul>${peers.map(x => `<li><a href="${H.card(x, b)}">${esc(cityById[x].zh)}</a>　<span class="m">第 ${ord.indexOf(x) + 1} 名・${R[x][b].s} 分</span></li>`).join('')}</ul>
        ${sameTheme.length ? `<h4>同一個變化裡，${esc(C.zh)}的其他生意</h4><ul>${sameTheme.map(x => `<li><a href="${H.card(c, x)}">${esc(bizById[x].zh)}</a>　<span class="m">${R[c][x].s} 分・城內第 ${R[c][x].rk} 名</span></li>`).join('')}</ul>` : ''}
        ${others.length ? `<h4>${esc(C.zh)}的其他深入報導</h4><ul>${others.map(x => `<li><a href="${H.card(c, x)}">${esc(bizById[x].zh)}</a></li>`).join('')}</ul>` : ''}
        <div class="acts"><button type="button" class="pri" id="cpBrief">複製研究摘要（Markdown）</button>${pinBtn(c, b)}</div>
        <p class="tbd">這一篇是第一版深入卡。第二版極致卡（訊號、問題、背景脈絡、數據、商業切入、研究起點、反方觀點，逐句附來源）完成後，會直接換成新版報導。</p></section>
    </article>`;
    $('#cpBrief').onclick = e => copy(e.target, brief(c, b, d));
  });
}

// ---------- deep_v2 極致卡：逐句註腳的完整報導 ----------
// 文字欄位可能是字串，或 {text, refs, kind}；refs 對應 sources[].id
const txt = x => typeof x === 'string' ? x : (x?.text || '');
const refs = x => (x && typeof x === 'object' && x.refs?.length) ? `<sup class="ref">${x.refs.map(i => `<button type="button" data-ref="${+i}" aria-label="來源 ${+i}">${+i}</button>`).join('')}</sup>` : '';
const inf = x => x && typeof x === 'object' && x.kind === '推論' ? ' <span class="kind">推論</span>' : '';
const T2 = x => esc(txt(x)) + inf(x) + refs(x);
function briefV2(d) {
  const C = cityById[d.city], B = bizById[d.biz], r = R[d.city][d.biz], L = [];
  L.push(`## ${d.headline}`, `${C.zh} × ${B.zh}｜條件成熟度 ${r.s}/5｜綜合指標在 100 城中第 ${gRank(d.city, d.biz)} 名｜資料截至 ${d.asof || ''}`, '', txt(d.dek), '');
  if (d.signals?.length) L.push('### 訊號', ...d.signals.map(x => `- ${x.date}　${x.text}（${x.src}）`), '');
  if (d.questions?.length) L.push('### 問題', ...d.questions.map((x, i) => `${i + 1}. ${txt(x)}`), '');
  if (d.data?.length) L.push('### 數據', '| 指標 | 數值 | 年份 | 範圍 | 性質 | 來源 |', '|---|---|---|---|---|---|', ...d.data.map(x => `| ${x.label} | ${x.value} ${x.unit || ''} | ${x.year || ''} | ${x.scope || ''} | ${x.kind || ''} | ${x.src || ''} |`), '');
  if (d.models?.length) L.push('### 商業切入（推論）', ...d.models.map(x => `- ${x.name}：${txt(x.how) || x.how}｜資本 ${x.capex}｜回收期 ${x.payback}｜風險 ${txt(x.risk) || x.risk}`), '');
  if (d.research) { const q = d.research; L.push('### 研究起點', `關鍵字：${(q.keywords || []).join('、')}`, ...(q.databases || []).map(x => `- 資料庫：${x.name} ${x.url}`), `訪談對象：${(q.interviews || []).join('、')}`, '待驗證假設：', ...(q.hypotheses || []).map((x, i) => `${i + 1}. ${txt(x)}`), ''); }
  if (d.counter?.length) L.push('### 反方觀點', ...d.counter.map(x => `- ${txt(x)}`), '');
  if (d.sources?.length) L.push('### 來源', ...d.sources.map(x => `${x.id}. ${x.title}｜${x.publisher || ''}｜${x.date || ''}｜${x.url}`));
  return L.join('\n') + '\n';
}
function cardV2(c, b) {
  const d = v2(c, b), C = cityById[c], B = bizById[b], r = R[c][b], t = themeFor(c, b), ord = ORDER[b], i = ord.indexOf(c);
  const peers = ord.slice(Math.max(0, i - 3), i + 4).filter(x => x !== c), cx = d.context || {}, lc = d.local || {}, rs = d.research || {}, vf = d.verify || {};
  const sec = (title, html) => html ? `<h2>${title}</h2>${html}` : '';
  $('#app').innerHTML = `<article class="art">
    <div class="k">${t ? `<a href="${H.theme(t.id)}" style="text-decoration:none">${esc(t.zh)}</a>` : esc(B.category)}｜<a href="${H.city(c)}" style="text-decoration:none">${esc(C.zh)}</a>｜<a href="${H.biz(b)}" style="text-decoration:none">${esc(B.zh)}</a></div>
    <h1>${esc(d.headline)}</h1>${c==="TPE"&&b==="home-elder-care"?'<p class="flag">模擬情境，請勿引用。<a href="decision.html">前往 30 天行動包</a></p>':""}
    <p class="stand">${esc(txt(d.dek))}${d.dek_refs?.length ? refs({ refs: d.dek_refs }) : ''}</p>
    <div class="byline"><b>條件成熟度 ${r.s} / 5</b><span>綜合指標在 100 城中第 ${i + 1} 名</span><span>${(d.sources || []).length} 個來源${vf.date ? `・獨立核對 ${esc(vf.date)}` : ''}</span>${d.asof ? `<span>資料截至 ${esc(d.asof)}</span>` : ''}<span class="sp"></span>${pinBtn(c, b)}</div>
    <div class="fig"><h4>${esc(B.zh)}在 100 城的位置（條件成熟度）</h4>${strip(b, c)}</div>
    ${sec('訊號：最近發生了什麼', d.signals?.length ? `<ol class="tl">${d.signals.map(x => `<li><time class="num">${esc(x.date)}</time><span>${esc(x.text)} <a class="h" href="${esc(x.src)}" target="_blank" rel="noopener">${esc(host(x.src))}</a></span></li>`).join('')}</ol>` : '')}
    ${sec('這個變化提出的問題', d.questions?.length ? `<ol class="qs">${d.questions.map(x => `<li>${T2(x)}</li>`).join('')}</ol>` : '')}
    ${sec('背景脈絡', (cx.history ? `<p>${T2(cx.history)}</p>` : '') + (cx.drivers?.length ? `<h3 class="h3">結構性驅動力</h3><ul>${cx.drivers.map(x => `<li>${T2(x)}</li>`).join('')}</ul>` : '') + (cx.stakeholders?.length ? `<h3 class="h3">利害關係人</h3><div class="scroll"><table class="tbl"><tbody>${cx.stakeholders.map(x => `<tr><td style="white-space:nowrap;font-weight:700">${esc(x.who)}</td><td>${esc(txt(x.stake) || x.stake)}${refs(x)}</td></tr>`).join('')}</tbody></table></div>` : ''))}
    ${sec('數據', d.data?.length ? `<div class="scroll"><table class="tbl dt stack"><thead><tr><th>指標</th><th>數值</th><th>年份</th><th>範圍</th><th>性質</th><th>來源</th></tr></thead><tbody>${d.data.map(x => `<tr><td>${esc(x.label)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</td><td class="v num">${esc(x.value)} <span>${esc(x.unit || '')}</span></td><td class="num">${esc(x.year || '')}</td><td>${esc(x.scope || '')}</td><td>${x.kind === '推估' ? '<span class="kind">推估</span>' : esc(x.kind || '')}</td><td>${x.src ? `<a href="${esc(x.src)}" target="_blank" rel="noopener">${esc(host(x.src))}</a>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '')}
    ${sec('在地現況', (lc.players?.length ? `<h3 class="h3">主要業者</h3><ul>${lc.players.map(x => `<li><b>${esc(x.name)}</b>${x.type ? `<span class="m">（${esc(x.type)}）</span>` : ''}：${esc(x.note || '')}${refs(x)}</li>`).join('')}</ul>` : '') + [['通路', lc.channels], ['法規', lc.regulation], ['文化', lc.culture]].filter(x => x[1]).map(([k, v]) => `<p><b>${k}</b>　${T2(v)}</p>`).join(''))}
    ${sec('商業切入', d.models?.length ? `<p class="m sm">以下為推論，回收期等數字未經驗證者會標「待驗證」。</p><div class="scroll"><table class="tbl stack"><thead><tr><th>模式</th><th>怎麼做</th><th>資本</th><th>回收期</th><th>風險</th></tr></thead><tbody>${d.models.map(x => `<tr><td style="font-weight:700">${esc(x.name)}${refs(x)}</td><td>${esc(txt(x.how) || x.how || '')}</td><td>${esc(x.capex || '')}</td><td>${esc(x.payback || '')}</td><td>${esc(txt(x.risk) || x.risk || '')}</td></tr>`).join('')}</tbody></table></div>` : '')}
    ${sec('反方觀點：這個機會可能是錯的', d.counter?.length ? `<ul class="counter">${d.counter.map(x => `<li>${T2(x)}</li>`).join('')}</ul>` : '')}
    <aside class="aside" aria-label="來源"><b>本篇來源</b><ol>${(d.sources || []).map(x => `<li id="ref-${+x.id}" value="${+x.id}"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title || host(x.url))}</a>${x.publisher ? `<br>${esc(x.publisher)}` : ''}${x.date ? `，${esc(x.date)}` : ''}</li>`).join('')}</ol></aside>
    <section class="kit"><h3>研究工具箱</h3>
      ${rs.hypotheses?.length ? `<h4>下一步要驗證的假設</h4><ol>${rs.hypotheses.map(x => `<li>${T2(x)}</li>`).join('')}</ol>` : ''}
      ${rs.keywords?.length ? `<h4>搜尋關鍵字</h4><p class="kw">${rs.keywords.map(k => `<span>${esc(k)}</span>`).join('')}</p>` : ''}
      ${rs.databases?.length ? `<h4>資料庫與報告</h4><ul>${rs.databases.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a></li>`).join('')}</ul>` : ''}
      ${rs.interviews?.length ? `<h4>可以訪談的人</h4><p>${rs.interviews.map(esc).join('、')}</p>` : ''}
      ${vf.pending?.length ? `<h4>仍待驗證</h4><ul>${vf.pending.map(x => `<li>${esc(txt(x))}</li>`).join('')}</ul>` : ''}
      <h4>同一門生意，名次相鄰的城市</h4><ul>${peers.map(x => `<li><a href="${H.card(x, b)}">${esc(cityById[x].zh)}</a>　<span class="m">第 ${ord.indexOf(x) + 1} 名・${R[x][b].s} 分</span></li>`).join('')}</ul>
      <div class="acts"><button type="button" class="pri" id="cpBrief">複製研究摘要（Markdown）</button>${pinBtn(c, b)}</div></section>
  </article>`;
  $('#cpBrief').onclick = e => copy(e.target, briefV2(d));
}
document.addEventListener('click', e => {
  const r = e.target.closest('[data-ref]'); if (!r) return;
  const li = document.getElementById('ref-' + r.dataset.ref); if (!li) return;
  $$('.aside li.hl').forEach(x => x.classList.remove('hl')); li.classList.add('hl');
  li.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
});

// ---------- 探索：熱度矩陣與清單 ----------
const XS = { theme: '', regs: new Set(REGS), caps: new Set(['低', '中', '高']), sel: ['HKG', 'senior-daycare'] };
function explore(tab) {
  $('#app').innerHTML = `<div class="ph" style="padding-bottom:0;border:0"><div class="k">探索</div><h1>10,000 組，一次攤開</h1></div>
   <nav class="tabs" aria-label="檢視"><a href="#explore"${tab === 'm' ? ' aria-current="page"' : ''}>熱度矩陣</a><a href="#explore-list"${tab === 'l' ? ' aria-current="page"' : ''}>清單</a></nav><div id="xv"></div>`;
  tab === 'm' ? matrix() : list();
}
function matrix() {
  $('#xv').innerHTML = `<div class="desk"><aside class="rail" aria-label="篩選">
     <h3>世界變化</h3><label><input type="radio" name="xt" value="" ${XS.theme ? '' : 'checked'}>全部 100 種</label>${THEMES.map(t => `<label><input type="radio" name="xt" value="${t.id}" ${XS.theme === t.id ? 'checked' : ''}>${esc(t.zh)}</label>`).join('')}
     <h3>地區</h3>${REGS.map(r => `<label><input type="checkbox" data-reg="${esc(r)}" ${XS.regs.has(r) ? 'checked' : ''}>${esc(r)}</label>`).join('')}
     <h3>資本</h3>${['低', '中', '高'].map(c => `<label><input type="checkbox" data-cap="${c}" ${XS.caps.has(c) ? 'checked' : ''}>${c}</label>`).join('')}</aside>
   <section class="mid"><div class="figs" id="mFigs" style="margin:0 0 12px"></div><div class="hm"><canvas id="hm"></canvas></div>
     <div class="dist-k" style="margin-top:8px">${[1, 2, 3, 4, 5].map(s => `<span><span class="sw s${s}"></span>${s}</span>`).join('')}<span>列為城市（依地區），行為生意（依類別）。點一格看詳情。</span></div></section>
   <aside class="insp" id="insp" aria-live="polite"></aside></div>`;
  $$('.rail input[name=xt]').forEach(i => i.onchange = () => { XS.theme = i.value; heat(); });
  $$('.rail [data-reg]').forEach(i => i.onchange = () => { i.checked ? XS.regs.add(i.dataset.reg) : XS.regs.delete(i.dataset.reg); heat(); });
  $$('.rail [data-cap]').forEach(i => i.onchange = () => { i.checked ? XS.caps.add(i.dataset.cap) : XS.caps.delete(i.dataset.cap); heat(); });
  heat(); insp();
}
function insp() {
  const [c, b] = XS.sel, r = R[c][b];
  $('#insp').innerHTML = `<div class="m sm">${esc(cityById[c].region)}・${esc(bizById[b].category)}</div><h2>${esc(cityById[c].zh)} × ${esc(bizById[b].zh)}</h2><div class="big">${r.s}</div>
   <dl class="kv"><dt>城內名次</dt><dd class="num">${r.rk} / 100</dd><dt>100 城名次</dt><dd class="num">${gRank(c, b)} / 100</dd><dt>資本</dt><dd>${esc(bizById[b].capital)}</dd><dt>深入卡</dt><dd>${hasCard(c, b) ? '有' : '無'}</dd></dl>
   <p class="m" style="margin:0 0 12px">${esc(r.why)}</p><p><a href="${H.card(c, b)}"><b>讀這篇報導 →</b></a></p>${pinBtn(c, b)}`;
}
function heat() {
  const cols = CATS.flatMap(k => D.businesses.filter(b => b.category === k && XS.caps.has(b.capital) && (!XS.theme || THEMES.find(t => t.id === XS.theme).biz.includes(b.id))));
  const rows = REGS.filter(r => XS.regs.has(r)).flatMap(r => D.cities.filter(c => c.region === r));
  let n5 = 0; rows.forEach(c => cols.forEach(b => { if (R[c.id][b.id].s === 5) n5++; }));
  $('#mFigs').innerHTML = `<div><b>${fmt(rows.length * cols.length)}</b><span>組在畫面上</span></div><div><b class="r">${fmt(n5)}</b><span>組拿 5 分</span></div><div><b>${cols.length}</b><span>種生意 × ${rows.length} 城</span></div>`;
  const cv = $('#hm'), ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  let LW = 70, cw = 6, ch = 7;
  const draw = () => {
    const wrapW = cv.parentElement.clientWidth; cw = Math.max(cols.length < 20 ? 24 : 6, Math.floor((wrapW - LW) / Math.max(1, cols.length))); ch = cols.length < 20 ? 14 : 7;
    const W = LW + cw * cols.length, Hh = ch * rows.length + 2;
    cv.style.width = W + 'px'; cv.style.height = Hh + 'px'; cv.width = W * dpr; cv.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const col = ['', css('--h1'), css('--h2'), css('--h3'), css('--h4'), css('--red')];
    ctx.font = '11px "Noto Sans TC", sans-serif'; ctx.textBaseline = 'top';
    let prev = '';
    rows.forEach((c, i) => {
      if (c.region !== prev) { prev = c.region; ctx.fillStyle = css('--rule'); ctx.fillRect(0, i * ch, W, 1); ctx.fillStyle = css('--mute'); ctx.fillText(c.region, 0, i * ch + 2); }
      if (ch >= 14) { ctx.fillStyle = css('--ink'); ctx.fillText(c.zh, 0, i * ch + 1); }
      cols.forEach((b, j) => { ctx.fillStyle = col[R[c.id][b.id].s] || col[1]; ctx.fillRect(LW + j * cw, i * ch + 1, cw - 1, ch - 1); });
    });
    const si = rows.findIndex(c => c.id === XS.sel[0]), sj = cols.findIndex(b => b.id === XS.sel[1]);
    if (si >= 0 && sj >= 0) { ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.strokeRect(LW + sj * cw - 1, si * ch, cw + 1, ch + 1); }
  };
  const at = e => { const r = cv.getBoundingClientRect(), i = Math.floor((e.clientY - r.top) / ch), j = Math.floor((e.clientX - r.left - LW) / cw); return rows[i] && cols[j] && j >= 0 ? [rows[i].id, cols[j].id] : null; };
  cv.onclick = e => { const p = at(e); if (p) { XS.sel = p; insp(); draw(); } };
  cv.onpointermove = e => { const p = at(e), tip = $('#hmTip'); if (!p) { tip.style.display = 'none'; return; } tip.textContent = `${cityById[p[0]].zh} × ${bizById[p[1]].zh}｜${R[p[0]][p[1]].s} 分`; tip.style.display = 'block'; tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; };
  cv.onpointerleave = () => $('#hmTip').style.display = 'none';
  cv.setAttribute('aria-label', `${rows.length} 座城市乘 ${cols.length} 種生意的分數熱度矩陣`);
  draw();
  if (window.__hmRO) window.__hmRO.disconnect();
  window.__hmRO = new ResizeObserver(draw); window.__hmRO.observe(cv.parentElement);
}
const ALL = [];
for (const c of D.cities) D.scores[c.id].forEach((r, i) => ALL.push({ c, b: bizById[r[0]], s: r[1], raw: r[2], why: r[3], rk: i + 1, deep: hasCard(c.id, r[0]) }));
const LS = { q: '', reg: '', cat: '', cap: '', min: '5', so: 'score', deep: false, page: 1 };
let FILTERED = [];
function list() {
  $('#xv').innerHTML = `<div class="lf"><label>關鍵字<input id="lq" type="search" placeholder="城市或生意" value="${esc(LS.q)}"></label>
    <label>變化<select id="lth"><option value="">全部</option>${THEMES.map(t => `<option value="${t.id}">${esc(t.zh)}</option>`).join('')}</select></label>
    <label>地區<select id="lreg"><option value="">全部地區</option>${REGS.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
    <label>類別<select id="lcat"><option value="">全部類別</option>${CATS.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
    <label>資本<select id="lcap"><option value="">不限</option><option>低</option><option>中</option><option>高</option></select></label>
    <label>分數<select id="lmin"><option value="5">只看 5 分</option><option value="4">4 分以上</option><option value="3">3 分以上</option><option value="1">全部</option></select></label>
    <label>排序<select id="lso"><option value="score">分數高到低</option><option value="city">依城市</option><option value="biz">依生意</option></select></label>
    <label class="ck"><input id="ldeep" type="checkbox" ${LS.deep ? 'checked' : ''}>只看有深入卡</label></div>
    <p class="m sm" id="lcount"></p><div id="lrows"></div><button type="button" id="lmore" class="more" hidden>再顯示 60 組</button>`;
  $('#lth').value = LS.th || ''; $('#lreg').value = LS.reg; $('#lcat').value = LS.cat; $('#lcap').value = LS.cap; $('#lmin').value = LS.min; $('#lso').value = LS.so;
  const upd = () => { LS.q = $('#lq').value; LS.th = $('#lth').value; LS.reg = $('#lreg').value; LS.cat = $('#lcat').value; LS.cap = $('#lcap').value; LS.min = $('#lmin').value; LS.so = $('#lso').value; LS.deep = $('#ldeep').checked; LS.page = 1; rows(); };
  ['#lq'].forEach(s => $(s).addEventListener('input', upd));
  ['#lth', '#lreg', '#lcat', '#lcap', '#lmin', '#lso', '#ldeep'].forEach(s => $(s).addEventListener('change', upd));
  $('#lmore').onclick = () => { LS.page++; rows(); };
  rows();
}
function rows() {
  const q = LS.q.trim().toLowerCase(), th = LS.th ? THEMES.find(t => t.id === LS.th) : null;
  FILTERED = ALL.filter(x => x.s >= +LS.min && (!LS.reg || x.c.region === LS.reg) && (!LS.cat || x.b.category === LS.cat) && (!LS.cap || x.b.capital === LS.cap) && (!LS.deep || x.deep) && (!th || th.biz.includes(x.b.id))
    && (!q || (x.c.zh + x.c.en + x.b.zh + x.b.id).toLowerCase().includes(q)));
  const cmp = { score: (a, b) => b.s - a.s || b.raw - a.raw, city: (a, b) => a.c.zh.localeCompare(b.c.zh, 'zh-Hant') || a.rk - b.rk, biz: (a, b) => a.b.zh.localeCompare(b.b.zh, 'zh-Hant') || b.raw - a.raw }[LS.so];
  FILTERED.sort(cmp);
  const n = FILTERED.length, show = FILTERED.slice(0, LS.page * 60);
  $('#lcount').innerHTML = `符合 <b class="num">${fmt(n)}</b> 組，分布在 ${new Set(FILTERED.map(x => x.c.id)).size} 座城市；其中 ${fmt(FILTERED.filter(x => x.deep).length)} 組有深入卡。`;
  $('#lrows').innerHTML = show.length ? show.map(x => `<a class="lr" href="${H.card(x.c.id, x.b.id)}">${sc(x.s)}<span><b>${esc(x.b.zh)}</b><small>${esc(x.b.category)}・資本${esc(x.b.capital)}${x.deep ? '・<span class="k" style="font-size:13px">深入卡</span>' : ''}</small></span><span><b>${esc(x.c.zh)}</b><small>${esc(x.c.region)}・城內第 ${x.rk} 名</small></span><span class="why">${esc(x.why)}</span></a>`).join('') : '<p class="m" style="padding:30px 0">沒有符合的組合，放寬分數或地區試試。</p>';
  $('#lmore').hidden = show.length >= n;
}
addEventListener('claude:export', e => { if (/^#explore-list/.test(location.hash)) e.detail.setRows('#lrows', FILTERED.map(x => ({ 分數: x.s, 生意: x.b.zh, 類別: x.b.category, 城市: x.c.zh, 地區: x.c.region, 城內名次: x.rk, 深入卡: x.deep ? '有' : '', 理由: x.why }))); });

// ---------- 研究夾 ----------
function saved() {
  const L = PINS.map(k => k.split('|'));
  $('#app').innerHTML = `<div class="ph"><div class="k">研究夾</div><h1>你挑出來的組合</h1><p class="dek">研究夾存在這台裝置的瀏覽器裡，換裝置不會跟著走。可以一次匯出成 Markdown，貼進研究文件。</p></div>
   <section class="band saved">${L.length ? `<ul>${L.map(([c, b], i) => `<li><b class="num">${i + 1}</b><span><a href="${H.card(c, b)}">${esc(cityById[c].zh)} × ${esc(bizById[b].zh)}</a>　<span class="m sm">${R[c][b].s} 分・綜合指標在 100 城中第 ${gRank(c, b)} 名</span></span>${pinBtn(c, b)}</li>`).join('')}</ul>
     <p style="margin-top:18px"><button type="button" class="pri" id="cpAll">複製全部研究摘要（Markdown）</button></p>` : '<p class="m">還沒有東西。在任何一篇報導或矩陣的檢視器裡按「加入收藏」，就會出現在這裡。</p>'}</section>`;
  const b = $('#cpAll'); if (b) b.onclick = async e => { const parts = await Promise.all(L.map(async ([c, x]) => brief(c, x, (await cards(c))[x]))); copy(e.target, `# 研究夾（${L.length} 組）\n\n` + parts.join('\n')); };
}

// ---------- 方法 ----------
function method() {
  $('#app').innerHTML = `<div class="doc">${window.__PROTO || ''}<h2>關於需求週報</h2><p>需求週報每期挑一個世界正在發生的變化，用一篇逐句附來源的頭條報導，加上幾則資料快訊，說明需求正在往哪裡移動。週報只負責把訊息講清楚；想自己查城市或生意，請到地球探索。</p>${D.method || ''}<h3>分數衡量什麼、不衡量什麼</h3><p>分數衡量的是條件成熟度：所得、人口結構、法規品質、觀光與創業生態等條件越成熟，分數越高。它不衡量變化速度，所以新興市場正在打開的機會，在現行分數裡會被低估。第二版會新增變化動能指標，和條件成熟度並列。</p>
   <h3>「世界變化」分組</h3><p>首頁與專題用的 ${THEMES.length} 個世界變化，是把現有 100 種生意依它回應的變化歸類的編輯判斷，不是評分的一部分。</p></div>`;
}

// ---------- 路由 ----------
function route() {
  const h = decodeURIComponent(location.hash.slice(1)); let m;
  // 週報只讀：城市、生意、探索一律交給地球探索
  if ((m = h.match(/^(city-[a-z]{3}|biz-.+)$/))) { location.replace('explore.html#' + m[1]); return; }
  if (/^(explore|explore-list|cities|businesses|saved)$/.test(h)) { location.replace('explore.html' + (h === 'explore-list' ? '#list' : '')); return; }
  if ((m = h.match(/^card-([a-z]{3})-(.+)$/)) && cityById[m[1].toUpperCase()] && bizById[m[2]]) { nav('-'); card(m[1].toUpperCase(), m[2]); }
  else if ((m = h.match(/^theme-(.+)$/)) && THEMES.find(t => t.id === m[1])) { nav('themes'); theme(m[1]); }
  else if ((m = h.match(/^issue-(\d+)$/))) { nav(+m[1] === ISSUES[0]?.no ? '' : 'issues'); issue(+m[1]); }
  else if (h === 'issues') { nav(h); issuesIdx(); }
  else if (h === 'themes') { nav(h); themesIdx(); }
  else if (h === 'method') { nav(h); method(); }
  else { nav(''); issue(); }
  for (const cell of document.querySelectorAll(".stack td")){cell.dataset.l=cell.closest("table").rows[0].cells[cell.cellIndex]?.textContent||""} 
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
}
