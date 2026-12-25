/* AiTOM City Atlas: canonical navigation + footer. All pages use these elements. */
(()=>{
'use strict';
const routes=[
 ['home','智慧搜尋','index.html'],
 ['cities','找城市','cities.html'],
 ['map','找需求','explore.html?view=map'],
 ['weekly','需求週報','weekly.html'],
 ['radar','需求雷達','radar.html'],
 ['decision','驗證案例','decision.html'],
 ['method','研究方法','method.html'],
 ['story','計畫介紹','story.html?intro=1']
];
const extras=[
 ['world','城市總覽','world.html'],
 ['globe','探索地球','explore.html?view=globe'],
 ['list','篩選比較','explore.html#list'],
 ['saved','我的收藏','index.html?saved=1']
];
const cinema=document.documentElement.dataset.shell==='cinema';
const brand='<img src="'+(cinema?'aitom-night.svg':'aitom-gradient.svg')+'" alt="AiTOM" width="110" height="22"><span>城市生意 <em style="font:600 12px system-ui;letter-spacing:0;color:#036598;background:#e0f4ff;border-radius:5px;padding:3px 5px;white-space:nowrap">模擬測試</em></span>';
const css=`
 :host{font:15px/1.5 -apple-system,BlinkMacSystemFont,"Helvetica Neue","PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;color:#fff;display:block}
 *,*::before,*::after{box-sizing:border-box}
 a,button{font:inherit;color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
 button{cursor:pointer;background:none;border:0}
 a:focus-visible,button:focus-visible{outline:2px solid #82c4ff;outline-offset:3px;border-radius:5px}
 a:hover{color:#c3dcff} [hidden]{display:none!important}
 .brand{display:inline-flex;align-items:center;white-space:nowrap;gap:13px;flex:none;min-height:44px}
 .brand img{width:106px;height:auto;display:block}
 .brand span{border-left:1px solid #61718a;padding-left:13px;font-weight:650;letter-spacing:.045em;font-size:15px}
 .row{display:flex;align-items:center;justify-content:space-between;gap:20px;width:min(100%,1720px);margin:auto;padding:0 clamp(18px,3.4vw,68px);height:var(--site-header-height,72px)}
 .banner{position:relative;background:#080f1c;border-bottom:1px solid #243043}
 .primary{display:flex;align-items:center;gap:clamp(11px,1.2vw,25px);height:100%;margin-inline:auto}
 .primary a{display:flex;align-items:center;position:relative;height:100%;font-size:15px;white-space:nowrap;color:#c6cfdd;font-weight:550}
 .primary a:hover,.primary a[aria-current]{color:#fff}
 .primary a[aria-current]::after{content:"";position:absolute;height:2px;background:#89b9ff;bottom:0;left:0;right:0}
 .primary a.project{height:auto;min-height:40px;padding:0 14px;border:1px solid #53677f;border-radius:7px;color:#fff}
 .primary a.project[aria-current]{background:#1c3457;border-color:#7eabf3}
 .primary a.project[aria-current]::after{display:none}
 .actions{display:flex;align-items:center;gap:9px;flex:none}
 .mobileproject{display:none;white-space:nowrap}
 .toggle{width:44px;height:44px;display:grid;place-items:center;border:1px solid #43536a;border-radius:10px;flex:none}
 .toggle svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}
 .drawer{position:absolute;z-index:10;right:clamp(12px,3.4vw,68px);top:calc(100% + 8px);width:min(340px,calc(100vw - 24px));max-height:calc(100dvh - var(--site-header-height,72px) - 24px);overflow:auto;overscroll-behavior:contain;padding:14px;background:#101c2e;border:1px solid #354660;border-radius:14px;box-shadow:0 16px 44px #0007}
 .drawer a{display:flex;align-items:center;min-height:44px;padding:8px 13px;border-radius:7px;font-size:15px}
 .drawer a[aria-current],.drawer a:hover{background:#24344c;color:white}
 .drawer .fullnav{display:none}
 .drawer-label{margin:12px 13px 5px;font-size:12px;color:#a8bdd8;font-weight:600}
 .drawer .fullnav+.drawer-label{border-top:1px solid #3a4b60;padding-top:13px}
 .drawer .site-info{border-top:1px solid #3a4b60;margin-top:7px;border-radius:0}
 @media(max-width:1220px){
  .primary{display:none}.row{gap:8px}
  .mobileproject{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;border:1px solid #53677f;border-radius:8px;font-size:14px}
  .mobileproject[aria-current]{background:#1c3457;border-color:#7eabf3}
  .drawer .fullnav{display:block}
 }
 @media(max-width:480px){.toggle{width:44px}.row{padding:0 12px}.brand{gap:8px}.brand img{width:84px}.brand span{padding-left:8px;font-size:13px}.actions{gap:6px}.mobileproject{padding:0 9px;font-size:13px}.toggle{width:44px}}
 @media(max-width:345px){.brand img{width:73px}.brand span{font-size:12px}.row{padding:0 8px}.mobileproject{padding:0 8px}.actions{gap:5px}}
 .foot{background:linear-gradient(145deg,#0d1b2c,#08111e 80%);color:#dce7f5;border-top:1px solid #263b54}
 .container{max-width:1440px;margin:auto;padding:clamp(42px,5vw,84px) clamp(22px,5vw,76px) 26px}
 .lead{display:flex;align-items:flex-end;justify-content:space-between;gap:32px;padding-bottom:38px;border-bottom:1px solid #304059}
 .lead .brand{margin-bottom:20px}
 .lead h2{font-size:clamp(23px,3vw,38px);font-weight:650;line-height:1.25;letter-spacing:-.015em;margin:0 0 11px;color:white}
 .lead p{font-size:15px;line-height:1.8;max-width:620px;margin:0;color:#b9c9dd}
 .cta{display:flex;flex-wrap:wrap;gap:10px;flex:none}
 .cta a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;border:1px solid #657a96;padding:10px 17px;border-radius:8px;white-space:nowrap;font-size:14px;font-weight:600}
 .cta a:first-child{background:#e8f2ff;color:#10233e;border-color:#e8f2ff}
 .cta a:hover{border-color:#9bc8ff}
 .columns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px;padding:39px 0}
 .group h3{font-size:15px;color:white;font-weight:650;margin:0 0 15px}
 .group a{display:flex;align-items:center;min-height:35px;color:#b5c5da;font-size:14px;line-height:1.5;overflow-wrap:anywhere;width:fit-content}
 .group a:hover{color:#fff;text-decoration:underline;text-underline-offset:4px}
 .legal{border-top:1px solid #304059;padding-top:20px;display:flex;align-items:flex-start;justify-content:space-between;gap:24px}
 .legal p{color:#9db0c9;font-size:13px;line-height:1.75;margin:0 0 8px;max-width:850px;overflow-wrap:anywhere}
 .legal p:last-child{color:#c8d6e6}
 .back{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:108px;border:1px solid #506782;border-radius:8px;font-size:13px;white-space:nowrap;padding:0 12px}
 @media(max-width:890px){.lead{align-items:flex-start;flex-direction:column;gap:21px}.columns{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 18px}.legal{flex-wrap:wrap;gap:12px}}
 @media(max-width:890px){.group a{min-height:44px;min-width:44px}}
 @media(max-width:480px){.container{padding:36px 20px 22px}.lead{padding-bottom:28px}.lead .brand{margin-bottom:16px}.columns{padding:28px 0;gap:22px 10px}.group a{min-height:44px;min-width:44px;font-size:14px}.cta{width:100%;gap:8px}.cta a{flex:1;padding:10px}.legal p{font-size:12px}}
`;
const lightPalette=`
 :host{color:#10243b}
 a:hover{color:#104ede}
 a:focus-visible,button:focus-visible{outline-color:#1756e5}
 .brand span{border-color:#cad0da}
 .banner{background:#fff;border-color:#e1e7ef}
 .primary a{color:#445569}
 .primary a:hover,.primary a[aria-current],.primary a.project{color:#0a1b31}
 .primary a[aria-current]::after{background:#1756e5}
 .primary a.project,.mobileproject,.toggle,.back,.cta a{border-color:#c6d1df}
 .drawer{background:#fff;border-color:#d9e0ea;box-shadow:0 16px 44px #1a355522}
 .drawer-label{color:#576a80}
 .drawer .fullnav+.drawer-label,.drawer .site-info,.lead,.legal{border-color:#d8e0e9}
 .drawer a[aria-current],.drawer a:hover,.primary a.project:hover,.mobileproject:hover,.toggle:hover,.back:hover{background:#edf4ff;color:#104ede}
 .foot{background:#f5f7fa;color:#10243b;border-color:#dce4ee}
 .lead h2,.group h3,.legal p:last-child{color:#10243b}
 .lead p,.group a,.legal p{color:#4c5f76}
 .group a:hover{color:#104ede}
 .cta a:first-child{background:#fff;color:#104ede;border-color:#b8c9df}
 .cta a:hover{border-color:#1756e5}
`;
const style='<style>'+css+'@media(max-width:1330px){.primary{display:none}.fullnav{display:grid!important}.toggle{display:flex}}@media(max-width:400px){.brand span{font-size:12px}.brand img{width:76px}}' +(cinema?'':lightPalette)+'</style>';
const path=()=>location.pathname.split('/').pop()||'index.html';
const dbPage=()=>['index.html','search.html','atlas.html'].includes(path());
function active(){
 const p=path().replace('.html','');
 if(dbPage())return document.body.classList.contains('saved')?'saved':'home';
 if(p==='explore')return document.body.classList.contains('list')||location.hash==='#list'?'list':document.body.classList.contains('mm-on')||new URLSearchParams(location.search).get('view')==='map'?'map':'globe';
 return p;
}
function link([key,label,href], cls=''){return '<a data-route="'+key+'" class="'+cls+'" href="'+href.replaceAll('&','&amp;')+'">'+label+'</a>'}
function group(title,items){return '<div class="group"><h3>'+title+'</h3>'+items.map(linkItem=>link(linkItem)).join('')+'</div>'}
function anchor(label,url){return ['info',label,url]}
class AtlasHeader extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=style+'<div class="banner" role="banner"><div class="row"><a class="brand" aria-label="返回城市生意資料庫首頁" href="index.html" data-route="home">'+brand+'</a><div class="primary" role="navigation" aria-label="主要選單">'+routes.map((it,i)=>link(it,'')).join('')+'</div><div class="actions"><button class="toggle" aria-label="更多功能與主選單" aria-controls="site-drawer" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg></button></div></div><div class="drawer" id="site-drawer" role="navigation" aria-label="其他功能與行動版導覽" hidden><div class="fullnav">'+routes.map(it=>link(it)).join('')+'</div><div class="drawer-label">資料庫工具</div>'+extras.map(it=>link(it)).join('')+'<a class="site-info" href="#site-footer">網站資訊 ↓</a></div></div>';
  const toggle=root.querySelector('.toggle'), drawer=root.querySelector('.drawer');
  const open=v=>{drawer.hidden=!v;toggle.setAttribute('aria-expanded',String(v))};
  toggle.onclick=()=>open(drawer.hidden);
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.hidden){e.preventDefault();open(false);toggle.focus()}else if(e.key==='ArrowDown'&&e.target===toggle){e.preventDefault();open(true);[...drawer.querySelectorAll('a')].find(a=>a.getClientRects().length)?.focus()}});
  document.addEventListener('click',e=>{if(!e.composedPath().includes(this))open(false)});
  document.addEventListener('focusin',e=>{if(!e.composedPath().includes(this))open(false)});
  matchMedia('(max-width:1220px)').addEventListener('change',()=>open(false));
  const update=()=>{
   let current=active();
   for(const a of root.querySelectorAll('[data-route]')){
    if(a.classList.contains('brand'))continue;
    if(a.dataset.route===current||(a.closest('.primary,.fullnav')&&((current==='saved'&&a.dataset.route==='home')||(['list','globe','world'].includes(current)&&a.dataset.route==='cities'))))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    if(path()==='explore.html'){
     const h=location.hash,m=h.match(/^#(city|card)-([a-z]{3})-(.+)$/);
     if(a.dataset.route==='cities')a.href='cities.html'+(h.match(/^#(?:city|card)-([a-z]{3})/)?.[1]?'#city-'+h.split('-')[1]:'');
     if(['map','globe'].includes(a.dataset.route))a.href='explore.html?view='+a.dataset.route+(m?h.replace('#card-','#city-'):(/^#(biz|city)-/.test(h)?h:''));
     if(a.dataset.route==='weekly')a.href='weekly.html'+(m?h.replace('#city-','#card-'):'');
    }
   }
  };
  update();window.addEventListener('hashchange',update);
  new MutationObserver(update).observe(document.body,{attributes:true,attributeFilter:['class']});
  root.addEventListener('click',e=>{
   const a=e.target.closest('a');if(!a)return;
   open(false);
   if(a.classList.contains('site-info')){e.preventDefault();document.getElementById('site-footer')?.scrollIntoView({block:'start'});return}
   if(dbPage()&&['home','saved'].includes(a.dataset.route)&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
    const event=new CustomEvent('atlas:navigate',{detail:a.dataset.route,cancelable:true});
    document.dispatchEvent(event);
    if(event.defaultPrevented)e.preventDefault();
   }
  });
 }
}
class AtlasFooter extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return;
  this.id='site-footer';
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=style+'<div class="foot" role="contentinfo" aria-label="網站資訊"><div class="container"><div class="lead"><div><a class="brand" href="index.html" aria-label="返回資料庫首頁">'+brand+'</a><h2>理解城市，找到值得研究的機會。</h2><p>100 × 100 城市生意是一座以全球城市、在地需求與商業案例為核心的研究資料庫。以可追溯的資料，協助企業與創業者探索市場、比較條件、提出更好的決策問題。</p></div><div class="cta"><a href="index.html">開始研究 ↗</a><a href="story.html?intro=1">認識本計畫</a></div></div><div class="columns">'+
 group('探索資料庫',[routes[0],routes[1],routes[2],extras[0],extras[1],extras[2],extras[3]])+
 group('全球需求研究',[routes[3],routes[4],routes[5],routes[6],anchor('成熟度資料說明','weekly.html#method')])+
 group('計畫與方法',[routes[7],anchor('為什麼做城市生意','story.html#why'),anchor('研究引擎與流程','story.html#approach'),anchor('應用價值','story.html#value'),anchor('未來發展','story.html#vision'),anchor('功能導覽','story.html#guide')])+
 group('品牌與資料說明',[anchor('模擬資料說明','sample.html'),anchor('關於源點 AiTOM','https://aitom.tw'),anchor('研究方法與資料限制','method.html'),anchor('城市影像來源與授權','cities.html?credits=all')])+
 '</div><div class="legal"><div><p>模擬測試｜案例與評分均為虛構，請勿引用。僅供測試介面，非獲利預測或投資建議；驗證案例不提供實際照顧媒合。資料可能更新，決策前請查閱原始來源與適用範圍。</p><p>© '+new Date().getFullYear()+' 源點人工智慧科技股份有限公司 AiTOM · City Atlas</p></div><button class="back" aria-label="回到頁首">回到頁首 ↑</button></div></div></div>';
  root.querySelector('.back').onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
}
customElements.define('aitom-header',AtlasHeader);
customElements.define('aitom-footer',AtlasFooter);
})();
