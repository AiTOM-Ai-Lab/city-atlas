// 世界需求心智圖：地球探索頁裡的第二種閱覽模式（地球仍是主體）。
// 中心「世界需求」→ 11 個世界變化主題＋日常生活 → 100 種生意 → 條件最成熟的城市（點色＝地區）。
// 與地球共用下方瀏覽區與網址：點生意、城市就改 location.hash，由 explore.js 的 route() 處理面板；
// 網址變了（搜尋、地球上點城市）這裡也跟著聚焦。主題沒有網址，改在畫面圖下方顯示主題卡。
// 需要 data.js（window.__D）與 themes.js（window.__T）。零外部函式庫。
"use strict";
{
const D = window.__D, T = window.__T, $ = s => document.querySelector(s);
const stage = $('#stage');
if (D && T && stage && new URLSearchParams(location.search).get('view')==='map') {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SNAP = /[?&]snap/.test(location.search); // 截圖測試用：跳過鏡頭動畫

// ---------- 資料 ----------
const REG = ['東亞', '東南亞', '南亞', '中東與中亞', '歐洲', '非洲', '北美', '拉丁美洲', '大洋洲'];
const RCOL = ['#ef6745','#c44d32','#a5402c','#092740','#28547b','#047767','#008979','#30aa97','#567689'];
const cities = D.cities.map((c, i) => ({ ...c, i, r: REG.indexOf(c.region) }));
const cityById = Object.fromEntries(cities.map(c => [c.id, c]));
const bizById = Object.fromEntries(D.businesses.map(b => [b.id, b]));
const PICKS = new Set(['TPE|home-elder-care','SZX|cross-border-dtc','LOS|fintech-payments',...cities.slice(12,19).map((c,i)=>c.id+'|'+D.businesses[2*i].id)]); let study=true; const byBiz = {};
for (const cid in D.scores) for (const r of D.scores[cid]) if (r[1] >= 4 || PICKS.has(cid+"|"+r[0])) (byBiz[r[0]] = byBiz[r[0]] || []).push({ c: cityById[cid], s: r[1], p: r[2] });
const used = new Set(); T.themes.forEach(t => t.biz.forEach(b => used.add(b)));
const hubsDef = T.themes.map(t => ({ id: t.id, zh: t.zh, q: t.q, biz: t.biz.filter(b => bizById[b]) }));
hubsDef.push({ id: 'everyday', zh: '日常生活需求', q: '不靠單一世界變化推動、但每座城市都需要的生意：吃、住、美、玩、創作。', biz: D.businesses.filter(b => !used.has(b.id)).map(b => b.id), quiet: true });

// ---------- 3D 佈局 ----------
const nodes = [];
const V = (x, y, z) => ({ x, y, z });
const norm = v => { const l = Math.hypot(v.x, v.y, v.z) || 1; return V(v.x / l, v.y / l, v.z / l); };
const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
const add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k);
const basis = d => { const u = norm(cross(d, Math.abs(d.y) > .9 ? V(1, 0, 0) : V(0, 1, 0))); return [u, cross(d, u)]; };
const core = { k: 'core', ...V(0, 0, 0), zh: '世界需求' }; nodes.push(core);
const N = hubsDef.length, GA = Math.PI * (3 - Math.sqrt(5));
const tones={ageing:'#db593b',talent:'#db593b','ai-work':'#224d70',compute:'#224d70',energy:'#078877',trade:'#224d70',fintech:'#224d70',state:'#224d70',housing:'#db593b',macro:'#224d70',circular:'#078877',everyday:'#db593b'};
const hubs = hubsDef.map((h, i) => {
  const y = 1 - (i + .5) / N * 2, r = Math.sqrt(1 - y * y), th = i * GA;
  const dn = norm(V(Math.cos(th) * r, y * .9, Math.sin(th) * r));
  const n = { k: 'hub', ink:tones[h.id], ...add(V(0, 0, 0), dn, 250), d: dn, ...h, kids: [] };
  nodes.push(n); return n;
});
const bizNodes = {};
hubs.forEach(h => {
  const [u, v] = basis(h.d), n = h.biz.length, ring = 60 + n * 9;
  h.biz.forEach((bid, j) => {
    const a = j / n * Math.PI * 2 + h.d.x;
    let p = add(V(0, 0, 0), h.d, 470);
    p = add(p, u, Math.cos(a) * ring); p = add(p, v, Math.sin(a) * ring);
    const b = { k: 'biz', ...p, d: norm(p), hub: h, id: bid, zh: bizById[bid].zh, leaves: [] };
    nodes.push(b); h.kids.push(b); bizNodes[bid] = b;
    // 5 分在花心、4 分在外圈；同地區相鄰，顏色才會成團
    const L = (byBiz[bid] || []).slice().sort((x, y) => y.s - x.s || x.c.r - y.c.r || y.p - x.p);
    const [bu, bv] = basis(b.d);
    let k5 = 0, k4 = 0;
    L.forEach(e => {
      const k = e.s === 5 ? k5++ : 11 + k4++;
      const rr = 9.5 * Math.sqrt(k + .6), th = k * GA;
      let q = add(b, b.d, 46 + k * .9);
      q = add(q, bu, Math.cos(th) * rr); q = add(q, bv, Math.sin(th) * rr);
      const lf = { k: 'leaf', ...q, biz: b, c: e.c, s: e.s, study: PICKS.has(e.c.id+'|'+b.id) };
      nodes.push(lf); b.leaves.push(lf);
    });
  });
});

// ---------- 介面元件（插在地球的 #stage 裡） ----------
const cv = document.createElement('canvas'); cv.id = 'mm'; cv.hidden = true;
cv.setAttribute('aria-label', '立體世界需求心智圖：中心是世界需求，第一圈是世界變化主題，第二圈是生意，最外圈顯示研究選題或依成熟度篩選的城市。點生意或城市，下方瀏覽區會顯示內容。');
stage.prepend(cv);
const ui = document.createElement('div'); ui.className = 'mm-ui'; ui.hidden = true;
ui.innerHTML = `<div class="mm-card" id="mmCard" hidden></div><div class="mm-legend" id="mmLegend"></div><div class="mm-tip" id="mmTip"></div>`;
stage.append(ui);
const space = document.createElement('div'), tools = document.createElement('div')
space.className='mapSpace'; tools.className='mapToolbar'
tools.innerHTML='<div><h1>需求心智圖</h1><span id="mapHelp"></span></div><div><button id="mapReset" type="button">回全圖</button><button id="layoutSwitch" type="button">立體檢視</button><button id="seeMore" type="button">看案例</button></div>'
const tree = document.createElement('div')
tree.id='tree';tree.setAttribute('role','group');tree.setAttribute('aria-label','選擇需求或生意')
stage.prepend(tools,space);space.append(cv,tree,$('#mmTip'))
document.title='找需求｜AiTOM 城市生意'
let flat=true
const returnToMap=document.createElement('button')
returnToMap.id='mmReturn';returnToMap.textContent='回心智圖'
function reveal(el){el.scrollIntoView({block:'start',behavior:still?'auto':'smooth'})}
returnToMap.onclick=()=>reveal(stage)
$('#seeMore').onclick=()=>reveal($('#panel'))
$('#layoutSwitch').onclick=()=>{flat=!flat;displayMap();if(!flat){resize();frame()}}
$('#mapReset').onclick=()=>{region=-1;legend();open(core);tg.yaw=.6;dirty=true;kick()}
function displayMap(){
  const group=selHub(), biz=selBizN()
  const showFlat=flat&&!cityFocus&&sel?.k!=="leaf"
  tree.hidden=!showFlat;cv.hidden=showFlat
  $('#mapReset').hidden=!sel&&!cityFocus&&showFlat&&region<0
  $('#layoutSwitch').hidden=!!cityFocus||sel?.k==='leaf'
  $('#layoutSwitch').textContent=showFlat?'立體檢視':'平面檢視'
  $('#seeMore').textContent=cityFocus||sel?.k==='leaf'?'看詳情':biz?'比較城市':'看案例'
  $('#mapHelp').textContent=showFlat?(group?group.q:'選擇主題，展開相關生意。'):'左右拖曳旋轉，點選節點查看內容。'
  if(!$('#mmReturn'))$('#panel').prepend(returnToMap)
  if(!showFlat){space.style.removeProperty('min-height');resize();return}
  drawTree()
}
new MutationObserver(()=>{if(!$('#mmReturn'))$('#panel').prepend(returnToMap)}).observe($('#panel'),{childList:true})
const branches=new ResizeObserver(()=>{if(!tree.hidden&&on)drawTree()})
branches.observe(space)
function drawTree(){
 const group=selHub(), items=group?group.kids:hubs, half=Math.ceil(items.length/2)
 const width=space.clientWidth, small=width<=720
 if(!width)return
 space.style.minHeight=(half*(small?64:66)+(small?84:36))+'px'
 const height=space.clientHeight,cx=width/2,cy=height/2
 let links='', buttons='', color=group?.ink||'#0c568c'
 const path=(x,y,xx,yy,c,w,a)=>'<path d="M'+x+','+y+' C'+(x+(xx-x)*.48)+','+y+' '+(x+(xx-x)*.52)+','+yy+' '+xx+','+yy+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'"/>'
 function make(n,x,y,c,cl='',note=''){
 const label=n.zh
 const data=n===core||n===group?'data-home="1"':n.k==='hub'?'data-topic="'+n.id+'"':'data-service="'+n.id+'"'
 buttons+='<button type="button" class="'+cl+'" '+data+(n===sel?' aria-pressed="true"':'')+' style="left:'+x+'px;top:'+y+'px;--spot:'+c+'" aria-label="'+esc(n===group?'回到所有主題':label)+'">'+(cl.includes('tiny')?'':esc(label)+(note!==''?'<small>'+note+'</small>':''))+'</button>'
 }
 items.forEach((n,i)=>{
  const left=i<half, side=left?-1:1, count=left?half:items.length-half
  const j=left?i:i-half, t=(j+.5)/count, d=(t-.5)*2
  let x=cx+side*(small ? .245 : group ? .293 : .283-.092*d*d)*width
  const topRows=Math.ceil(count/2), above=j<topRows
  const y=small?(above?(j+.5)*(cy-37)/topRows:cy+37+(j-topRows+.5)*(cy-37)/(count-topRows)):24+(height-48)*t
  const c=n.ink||color
  links+=path(cx,cy,x,y,c,small?1.25:1.8,.57)
  const leaves=group?live(n):n.kids
  if(width>=970&&leaves.length){
   const band=(height-48)/count, span=Math.min(band*.83,Math.max(0,(leaves.length-1)*17))
   leaves.forEach((b,k)=>{
    const u=leaves.length===1?0:k/(leaves.length-1)-.5
    const xx=x+side*(width*((group ? .10 : .125)+.042*Math.cos(u*4)+.02*Math.abs(d))+(k%3)*8)
    const yy=y+span*u
    const col=group?RCOL[b.c.r]:c
    links+=path(x,y,xx,yy,col,1,.35)
    if(!group&&leaves.length<=12&&span/Math.max(1,leaves.length-1)>7)make(b,xx,yy,col,'tiny '+(left?'left':'right'))
    else links+='<circle cx="'+xx+'" cy="'+yy+'" r="3" fill="'+col+'"/>'
   })
  }
  make(n,x,y,c,group&&!leaves.length?'dim':'',group?leaves.length:'')
 })
 make(group||core,cx,cy,color,'core')
 tree.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+width+' '+height+'">'+links+'</svg>'+buttons
}
tree.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const node=b.dataset.service?bizNodes[b.dataset.service]:b.dataset.topic?hubs.find(h=>h.id===b.dataset.topic):core
 if(node===sel&&node?.k==='biz')reveal($('#panel'));else if(node)open(node)
}

const sw = document.createElement('div'); sw.className = 'mm-switch'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', '閱覽模式');
sw.innerHTML = `<button type="button" data-mode="globe">地球</button><button type="button" data-mode="map">需求心智圖</button>`;
stage.append(sw);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

// ---------- 狀態 ----------
const st = { yaw: .6, pitch: -.25, dist: 1750, cx: 0, cy: 0, cz: 0 }, tg = { ...st };
let on = false, min4 = false, region = -1, cityFocus = null, sel = null, hover = null, dirty = true, idle = 0, raf = 0;
let INK = '#0d0d0d', PANEL = '#fff', LINE = '#e8e8e8', ORB = '#1063fe', BG = '#f8f7f3';
const readCols = () => { INK = css('--ink') || INK; PANEL = css('--panel') || PANEL; LINE = css('--line') || LINE; ORB = css('--orb') || ORB; BG = css('--paper') || BG; dirty = true; };
readCols();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readCols);
new MutationObserver(readCols).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// ---------- 畫布 ----------
const ctx = cv.getContext('2d');
let W = 0, H = 0, F = 1000, OX = 0, OY = 0;
function resize() {
  const r = {width:cv.clientWidth,height:cv.clientHeight}, dpr = Math.min(2, devicePixelRatio || 1);
  if (!r.width||!r.height||(r.width===W&&r.height===H&&cv.width===Math.floor(W*dpr))) return;
  W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  F = Math.min(W, H) * 1.12; place(); dirty = true; kick();
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){dirty=true;kick()}});
const ro = new ResizeObserver(resize); ro.observe(cv);

// 主題卡在圖下方，所有尺寸都以畫布中心為準。
function place() {

  OX=W/2; OY=H/2;
}
function project(n) {
  const x = n.x - st.cx, y = n.y - st.cy, z = n.z - st.cz;
  const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
  const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
  const y2 = y * cp - z1 * sp, zz = y * sp + z1 * cp + st.dist, s = F / Math.max(60, zz);
  n.sx = OX + x1 * s; n.sy = OY + y2 * s; n.sc = Math.min(s, 3.2); n.zz = zz; n.vis = zz > 110;
}
const selHub = () => sel && (sel.k === 'hub' ? sel : sel.k === 'biz' ? sel.hub : sel.k === 'leaf' ? sel.biz.hub : null);
const selBizN = () => sel && (sel.k === 'biz' ? sel : sel.k === 'leaf' ? sel.biz : null);
const shown = l => study ? l.study : (l.s === 5 || (min4 && l.s === 4));
// 每顆點的亮度：依聚焦、地區、城市
function weight(n) {
  const hb = selHub(), bz = selBizN();
  if (n.k === 'leaf') {
    if (!shown(n)) return 0;
    let w = 1;
    if (region >= 0 && n.c.r !== region) w = .05;
    if (cityFocus) w = n.c === cityFocus ? 1 : .04;
    if (sel && sel.k === 'leaf') w *= n.biz === sel.biz ? 1 : .05;
    else if (bz) w *= n.biz === bz ? 1 : n.biz.hub === hb ? .12 : .05;
    else if (hb) w *= n.biz.hub === hb ? 1 : .08;
    return w;
  }
  if (n.k === 'biz') {
    let w = 1;
    if (cityFocus) w = n.leaves.some(l => l.c === cityFocus && shown(l)) ? 1 : .31;
    else if (region >= 0) w = n.leaves.some(l => l.c.r === region && shown(l)) ? 1 : .15;
    if (bz) w *= n === bz ? 1 : n.hub === hb ? .35 : .08; else if (hb) w *= n.hub === hb ? 1 : .1;
    return w;
  }
  if (n.k === 'hub') {
    let w = 1;
    if (cityFocus) w = n.kids.some(b => b.leaves.some(l => l.c === cityFocus && shown(l))) ? 1 : .46;
    if (hb) w *= n === hb ? 1 : .14;
    return w;
  }
  return sel && sel.k !== 'hub' ? .3 : 1;
}
function pill(x, y, text, size, wt, alpha, dark) {
  ctx.font = `${wt} ${size}px "Noto Sans TC","PingFang TC",sans-serif`;
  const w = ctx.measureText(text).width, ph = size + 10, pw = w + 18;
  ctx.globalAlpha = alpha; ctx.fillStyle = dark ? INK : PANEL;
  ctx.beginPath(); ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2); ctx.fill();
  if (!dark) { ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.fillStyle = dark ? BG : INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + .5);
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  for (const n of nodes) { project(n); n.w = weight(n); }
  const fog = n => Math.max(.28, Math.min(1, 1.25 - (n.zz - st.dist) / 900)) * Math.max(0, Math.min(1, (n.zz - 110) / 220));
  ctx.lineCap = 'round';
  const line = (a, b, col, a0, lw) => {
    const al = a0 * Math.min(a.w, b.w) * fog(b); if (al < .01 || !a.vis || !b.vis) return;
    ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = lw;
    const mx = (a.sx + b.sx) / 2, my = (a.sy + b.sy) / 2;
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.quadraticCurveTo(mx + (b.sy - a.sy) * .08, my - (b.sx - a.sx) * .08, b.sx, b.sy); ctx.stroke();
  };
  for (const h of hubs) {
    line(core, h, h.ink, .72, 1.55);
    for (const b of h.kids) { line(h, b, h.ink, .61, 1.15); for (const l of b.leaves) if (l.w > 0) line(b, l, RCOL[l.c.r], .45, .8); }
  }
  const vis = nodes.filter(n => n.vis && n.w > 0).sort((a, b) => b.zz - a.zz);
  for (const n of vis) {
    const a = n.w * fog(n), s = n.sc, hi = sel === n || hover === n;
    ctx.globalAlpha = a;
    if (n.k === 'core') {
      const r = 22 * s, g = ctx.createRadialGradient(n.sx, n.sy, r * .2, n.sx, n.sy, r * 3.2);
      g.addColorStop(0, ORB + '55'); g.addColorStop(1, ORB + '00'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(n.sx, n.sy, r * 3.2, 0, 7); ctx.fill();
      ctx.fillStyle = ORB; ctx.beginPath(); ctx.arc(n.sx, n.sy, r, 0, 7); ctx.fill();
    } else if (n.k === 'hub') {
      const r = 11 * s;
      ctx.fillStyle = n.ink; ctx.strokeStyle = n.ink; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(n.sx, n.sy, r, 0, 7); ctx.fill(); if (n.quiet) ctx.stroke();
      if (hi) { ctx.globalAlpha = a * .35; ctx.beginPath(); ctx.arc(n.sx, n.sy, r + 7, 0, 7); ctx.stroke(); }
    } else if (n.k === 'biz') {
      const r = 5.2 * s;
      ctx.fillStyle = n.hub.ink; ctx.strokeStyle = PANEL; ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.arc(n.sx, n.sy, r, 0, 7); ctx.fill(); ctx.stroke();
      if (hi) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(n.sx, n.sy, r * .5, 0, 7); ctx.fill(); }
    } else {
      const big = hi || (cityFocus && n.c === cityFocus), r = (n.s === 5 ? 3.4 : 2.4) * s * (big ? 1.6 : 1);
      ctx.fillStyle = RCOL[n.c.r]; ctx.beginPath(); ctx.arc(n.sx, n.sy, Math.max(1.1, r), 0, 7); ctx.fill();
      if (big) { ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); }
    }
  }
  // 標籤：依重要度先放，重疊就跳過
  const labels = [], fh = selHub(), fb = selBizN();
  for (const n of vis) {
    if (n.w < .3) continue;
    if (n.k === 'core') labels.push([n, n.zh, 14, 700, true, 1, 30 * n.sc + 14]);
    else if (n.k === 'hub') labels.push([n, n.zh, 13, 700, sel === n || hover === n, 3, 11 * n.sc + 16]);
    else if (n.k === 'biz' && n.w > .5 && (n.hub === fh || hover === n || (cityFocus || region >= 0) && n.w > .9 && n.zz < st.dist + 150)) labels.push([n, n.zh, 12, 500, hover === n || sel === n, 2, 5 * n.sc + 13]);
    else if (n.k === 'leaf' && (n.biz === fb && (!sel || sel.k !== 'leaf' || sel === n) || hover === n)) labels.push([n, n.c.zh, 11, 500, hover === n || sel === n, 4, 4 * n.sc + 10]);
  }
  labels.sort((a, b) => a[5] - b[5] || a[0].zz - b[0].zz);
  const boxes = [];
  for (const [n, t, size, wt, dark, , off] of labels) {
    const w = t.length * size + 18, h = size + 10, x=Math.max(w/2+4,Math.min(W-w/2-4,n.sx)),y=Math.max(h/2+4,n.sy-off), bx = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    if(n.sx<0||n.sy<0||n.sx>W||n.sy>H)continue;
    if (boxes.some(o => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1])) continue;
    boxes.push(bx); pill(x, y, t, size, wt, Math.min(1, n.w * fog(n) + .15), dark);
  }
  ctx.globalAlpha = 1;
}
function loop() {
  raf = 0; if (!on||cv.hidden||document.hidden||document.body.classList.contains('list')) return;
  const k = still || SNAP ? 1 : .18; let moving = false;
  for (const key in tg) {
    const d = tg[key] - st[key];
    if (Math.abs(d) > (key === 'yaw' || key === 'pitch' ? 1e-4 : .1)) { st[key] += d * k; moving = true; } else st[key] = tg[key];
  }
  
  if (moving || dirty) { draw(); dirty = false; }
  if(moving)raf=requestAnimationFrame(loop);
}
const kick = () => { if (on && !raf) raf = requestAnimationFrame(loop); };

// ---------- 鏡頭 ----------
function aim(n, dist, center, side) {
  const r = Math.hypot(n.x, n.z);
  let yaw = Math.atan2(n.x, -n.z);
  while (yaw - st.yaw > Math.PI) yaw -= 2 * Math.PI; while (yaw - st.yaw < -Math.PI) yaw += 2 * Math.PI;
  tg.yaw = yaw + side; tg.pitch = Math.max(-1.52, Math.min(1.52, Math.atan2(-n.y, r) - side * .35));
  tg.cx = n.x * center; tg.cy = n.y * center; tg.cz = n.z * center; tg.dist = dist;
}
function home(dist = 1750) { tg.cx = tg.cy = tg.cz = 0; tg.dist = dist; tg.pitch = -.25; }
function frame() {
  if (sel && sel.k === 'hub') aim(sel, 760, .85, .35);
  else if (sel && sel.k === 'biz') aim(sel, 320, 1, .6);
  else if (sel) aim(sel.biz, 280, 1, .6);
  else home(cityFocus ? 1450 : (W<640?1900:2110));
  idle = 0; dirty = true; card(); place(); kick();
}

// ---------- 與網址同步（explore.js 的路由：#city-xxx、#city-xxx-<生意>、#biz-<生意>） ----------
let hubPick = null; // 主題沒有網址，記在這裡
function sync() {
  const h = decodeURIComponent(location.hash.slice(1)); let m;
  cityFocus = null; sel = hubPick;
  if ((m = h.match(/^city-([a-z]{3})-(.+)$/)) && cityById[m[1].toUpperCase()] && bizNodes[m[2]]) {
    const c = cityById[m[1].toUpperCase()], b = bizNodes[m[2]], lf = b.leaves.find(l => l.c === c);
    if (lf && !shown(lf)) {study=lf.study; min4=!study&&lf.s===4;legend()}
    sel = lf || b; if (!lf) cityFocus = c; hubPick = null;
  } else if ((m = h.match(/^city-([a-z]{3})$/)) && cityById[m[1].toUpperCase()]) { cityFocus = cityById[m[1].toUpperCase()]; sel = null; hubPick = null; }
  else if ((m = h.match(/^biz-(.+)$/)) && bizNodes[m[1]]) { sel = bizNodes[m[1]]; hubPick = null; }
  if (on) frame();
  if(on&&/^biz-/.test(h)&&sel?.k==='biz')requestAnimationFrame(()=>reveal($('#panel')))
  else if(on&&/^city-[a-z]{3}$/.test(h))requestAnimationFrame(()=>reveal($('#panel')))
}
window.addEventListener('hashchange', sync);
const route = h => { if (location.hash.slice(1) === h) sync(); else location.hash = h; };
function open(n) {
  if (n.k === 'core') { hubPick = null; route(''); }
  else if (n.k === 'hub') { hubPick = n; if (location.hash.length > 1) route(''); else sync(); }
  else if (n.k === 'biz') route('biz-' + n.id);
  else route('city-' + n.c.id.toLowerCase() + '-' + n.biz.id);
}
function back() {
  if (sel && sel.k === 'leaf') open(sel.biz);
  else if (sel && sel.k === 'biz') { hubPick = sel.hub; route(''); }
  else if (sel || cityFocus) open(core);
}

// ---------- 圖下主題卡與地區篩選 ----------
const live = b => b.leaves.filter(l => shown(l) && (region < 0 || l.c.r === region));
function regionBar(list) {
  const cnt = REG.map(() => 0); list.forEach(l => cnt[l.c.r]++); const tot = list.length || 1;
  return `<div class="mm-bar">${cnt.map((n, i) => n ? `<i style="width:${n / tot * 100}%;background:${RCOL[i]}"></i>` : '').join('')}</div>
    <div class="mm-key">${cnt.map((n, i) => n ? `<span><i style="background:${RCOL[i]}"></i>${REG[i]} ${n}</span>` : '').join('')}</div>`;
}
function card() {
  const C = $('#mmCard'), hb = selHub(); displayMap();
  if (!hb || cityFocus) {
    C.hidden = !!(sel || cityFocus);
    C.innerHTML = `<b class="mm-k">瀏覽主題</b><h3>${study?'從哪個問題開始？':'條件成熟度'}</h3>${study?'<div class="picks"><a href="decision.html">臺北長照</a><a href="#city-szx-cross-border-dtc">深圳電商</a><a href="#city-los-fintech-payments">拉哥斯金流</a></div>':''}<p>${study?'選擇主題，查看相關生意。10 組案例皆為模擬。':'選主題，再看哪些城市具備條件。切換分數可放寬範圍。'}</p>
      <div class="mm-hubs">${hubs.map(h => `<button type="button" data-hub="${h.id}" style="--spot:${h.ink}">${esc(h.zh)}</button>`).join('')}</div>`;
    return;
  }
  const L = hb.kids.flatMap(live);
  C.hidden = false;
  C.innerHTML = `<b class="mm-k">世界變化</b><h3>${esc(hb.zh)}</h3><p>${esc(hb.q)}</p>${regionBar(L)}
    <p class="mm-sm">${L.length} 個城市×生意組合${study?'（研究選題）':min4?'（含 4 分）':'拿到 5 分'}。選一門生意，查看符合條件的城市。</p>
    <div class="mm-hubs">${hb.kids.map(b => `<button type="button" data-biz="${b.id}" ${sel === b || (sel && sel.biz === b) ? 'aria-pressed="true"' : ''}>${esc(b.zh)} <small>${live(b).length}</small></button>`).join('')}</div>
    <button type="button" class="mm-up" data-hub="">所有主題</button>`;
}
function legend() {
  $('#mmLegend').innerHTML = `<button type="button" class="mm-chip research" aria-pressed="${study}">研究案例</button><button type="button" class="mm-chip normal" aria-pressed="${!study&&!min4}">5 分</button><button type="button" class="mm-chip mm-4" aria-pressed="${min4}">4 分以上</button><span class="mm-lab">城市所在地區</span>` + REG.map((r, i) =>
    `<button type="button" class="mm-chip ${region >= 0 && region !== i ? 'off' : ''}" data-r="${i}" aria-pressed="${region === i}"><i style="background:${RCOL[i]}"></i>${r}</button>`).join('');
}
function setMin(v, quiet) { min4 = v; legend(); if (!quiet) { dirty = true; card(); kick(); } }
ui.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.r !== undefined) { const r = +t.dataset.r; region = region === r ? -1 : r; legend(); card(); dirty = true; kick(); }
  else if(t.matches(".mm-4,.research,.normal")){study=t.matches(".research");min4=t.matches(".mm-4");region=-1;legend();open(core);frame()}
  else if (t.dataset.hub !== undefined) { const h = hubs.find(x => x.id === t.dataset.hub); h ? open(h) : open(core);reveal(stage); }
  else if (t.dataset.biz) open(bizNodes[t.dataset.biz]);
});

// ---------- 指標操作 ----------
let drag = null; const pts = new Map(); let pinch = 0;
function pick(mx, my) {
  let best = null, bd = 1e9;
  for (const n of nodes) {
    if (!n.vis || n.w < .25) continue;
    const r = n.k === 'core' ? 22 * n.sc : n.k === 'hub' ? 11 * n.sc + 6 : n.k === 'biz' ? 5.2 * n.sc + 6 : 3.4 * n.sc + 5;
    const d = Math.hypot(n.sx - mx, n.sy - my) - n.zz / 1e4;
    if (d < r && d < bd) { bd = d; best = n; }
  }
  return best;
}
function tip(n) {
  const t = $('#mmTip');
  if (!n) { t.classList.remove('on'); return; }
  t.textContent = n.k === 'leaf' ? `${n.c.zh}・${n.biz.zh}　${n.s} 分` : n.k === 'biz' ? `${n.zh}・${n.hub.zh}` : n.k === 'hub' ? `${n.zh}・${n.kids.length} 種生意` : '回到全景';
  t.style.left = n.sx + 'px'; t.style.top = n.sy + 'px'; t.classList.add('on');
}
cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, e); drag = { x: e.clientX, y: e.clientY, moved: 0, axis:e.pointerType==='touch'?'pending':'free' }; if(e.pointerType!=='touch')cv.setPointerCapture(e.pointerId); idle = 0; });
cv.addEventListener('pointermove', e => {
  if (pts.has(e.pointerId)) pts.set(e.pointerId, e);
  if (pts.size === 2) {
    const [a, b] = [...pts.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    if(e.pointerType==='touch'){if(drag)drag.moved=99;return}
    if (pinch) tg.dist = Math.max(280, Math.min(3200, tg.dist * pinch / d)); pinch = d; if (drag) drag.moved = 99; kick(); return;
  }
  const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.axis==='pending'){
      if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
      drag.axis=Math.abs(dx)>Math.abs(dy)*1.15?'map':'page';
      drag.moved=8;
    }
    if(drag.axis==='page')return;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    drag.x = e.clientX; drag.y = e.clientY;
    tg.yaw += dx * .006; st.yaw += dx * .006; tg.pitch = st.pitch = Math.max(-1.52, Math.min(1.52, st.pitch + dy * .006));
    cv.classList.toggle('drag', drag.moved > 4); dirty = true; kick(); return;
  }
  const h = pick(mx, my);
  if (h !== hover) { hover = h; dirty = true; cv.classList.toggle('hot', !!h); tip(h); kick(); }
});
cv.addEventListener('pointerup', e => {
  pts.delete(e.pointerId); pinch = 0;
  const wasDrag = !drag || drag.moved > 6 || drag.axis==='pending' && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6; drag = null; cv.classList.remove('drag');
  if (wasDrag || pts.size) return;
  const r = cv.getBoundingClientRect(), h = pick(e.clientX - r.left, e.clientY - r.top);
  if (h) open(h); else if (sel || cityFocus) back();
});
cv.addEventListener('pointercancel', e => { pts.delete(e.pointerId); pinch = 0; drag = null; cv.classList.remove('drag'); });
cv.addEventListener('pointerleave', () => { if (hover) { hover = null; tip(null); dirty = true; kick(); } });
cv.addEventListener('wheel', e => { if(!e.shiftKey)return; e.preventDefault(); tg.dist = Math.max(280, Math.min(3200, tg.dist * Math.exp((e.deltaY||e.deltaX) * .0012))); idle = 0; kick(); }, { passive: false });
cv.tabIndex = 0;
cv.addEventListener('keydown', e => {
  if (e.key === 'Escape') back();
  const step = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key];
  if (step) { tg.yaw += step[0]; tg.pitch = Math.max(-1.52, Math.min(1.52, tg.pitch + step[1])); idle = 0; e.preventDefault(); kick(); }
  if (e.key === '+' || e.key === '=') { tg.dist = Math.max(280, tg.dist * .85); kick(); }
  if (e.key === '-') { tg.dist = Math.min(3200, tg.dist / .85); kick(); }
});

// ---------- 地球／心智圖切換（記在這台裝置） ----------
function mode(m, save) {
  on = m === 'map';
  document.body.classList.toggle('mm-on', on);
  cv.hidden = ui.hidden = !on;
  sw.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  if (save) try { localStorage.setItem('citytest.view100', m); } catch (e) {}
  if (on) { sync(); kick(); }
}
sw.addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) mode(b.dataset.mode, true); });
let saved = null; try { saved = localStorage.getItem('citytest.view100'); } catch (e) {}
legend();
mode(/[?&]view=map/.test(location.search) ? 'map' : /[?&]view=globe/.test(location.search) ? 'globe' : saved === 'map' ? 'map' : 'globe');
}
}
