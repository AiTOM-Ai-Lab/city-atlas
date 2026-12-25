// 點陣地球：landing 與 explore 共用。顏色一律從 CSS 變數讀（canvas 不能用 var()）。
"use strict";
window.makeGlobe = function (cv, opt) {
  const W = window.__W || [], rad = Math.PI / 180;
  let gpu=null,surface=null,asset=null;
  try{gpu=window.buildOrbGPU?.(cv,W,opt.hero,()=>{gpu=null;cv.dataset.engine='2D';if(asset)surface=window.AtlasSurface(asset,!opt.hero);bake();draw()})}catch(e){console.warn('Canvas fallback',e)}
  if(cv.dataset)cv.dataset.engine=gpu?.name||'2D';
  const ctx=cv.getContext('2d',{willReadFrequently:!gpu});
  const css = v => getComputedStyle(cv).getPropertyValue(v).trim() || '#888';

  let compact=false, R = 1, cx = 0, cy = 0, dpr = 1, rot = opt.rot?.slice() || [-121, -20], pts = [], anim = null, drag = null, moved = false, sel = null;
  const g = {};
  let track=false,zoom=1,subject='TPE',shot=null,paused=false;
  function lens(v){
    if(Math.abs(zoom-v)<.00001&&v!==1)return;
    zoom=v;cv.parentElement.style?.setProperty('--lens',v);
    const value=Math.abs(v-1)<.0001?'':'scale('+v+')';
    cv.style.transform=value;if(gpu)gpu.layer.style.transform=value
  }
  let palette={},dirty=false,eco=false,slow=0,adaptive=false;
  try{eco=localStorage.getItem('citytest.atlas-eco')==='1'}catch{}
  function quality(){
    cv.dataset.quality=eco?'eco':adaptive?'balanced':'full';
    cv.parentElement.classList.toggle('eco',eco);
    opt.power?.(eco,adaptive)
  }
  g.economy=value=>{
    eco=value;slow=0;adaptive=false;
    try{localStorage.setItem('citytest.atlas-eco',value?'1':'0')}catch{}
    quality();size();schedule()
  };
  quality();
  function size() {
    dpr = Math.min(eco?1:adaptive?1.22:gpu?1.85:1.6, window.devicePixelRatio || 1, 1500/Math.max(1,cv.clientWidth));
    const r = {width:cv.clientWidth,height:cv.clientHeight};compact=r.width<500;
    if((frame||gpu?.layer.width===cv.width&&R>10)&&Math.floor(r.width*dpr)===cv.width&&Math.floor(r.height*dpr)===cv.height)return;
    cv.width = Math.max(1, r.width * dpr); cv.height = Math.max(1, r.height * dpr);
    cx = cv.width / 2; cy = cv.height / 2; R = Math.min(cv.width, cv.height) * (opt.scale || 0.44);
    if(R<10)return; if(gpu)gpu.resize();else bake(); draw(); if(cv.dataset)cv.dataset.ready='';
  }
  function proj(lon, lat) {
    const l = (lon + rot[0]) * rad, p = lat * rad, p0 = -rot[1] * rad;
    const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
    const x = Math.cos(p) * Math.sin(l), y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l);
    return [cx + R * x, cy - R * y, cosc > 0];
  }
  // Precompute the shaded ocean, rim light and coverage kernels once per size.
  const X=ctx,h=opt.hero,tau=2*Math.PI;
  let back,frame,stride,brushes,labels=[];
  const labelsFor={TPE:[.61,.07],TYO:[.31,-.35],SIN:[-.47,.24],DXB:[-.19,-.27],LON:[-.22,-.25],NYC:[.25,.07],SYD:[.25,-.08],LOS:[-.21,.16],SAO:[.24,.2],MEX:[-.2,.18],SFO:[-.25,-.18],CPT:[-.2,.21]};
  function circle(x,y,r,f,b,w=1){
    X.beginPath();X.arc(x,y,r,0,tau);
    if(f){X.fillStyle=f;X.fill()}
    if(b){X.strokeStyle=b;X.lineWidth=w*dpr;X.stroke()}
  }
  function bake(){
    const s=dpr;stride=cv.width;X.clearRect(0,0,cv.width,cv.height);
    if(h){
      circle(cx,cy,R*1.085,null,'#215ffd29',.8);
      X.setLineDash([2*s,5*s]);circle(cx,cy,R*1.17,null,'#215ffd50',.9);X.setLineDash([]);
      for(let a of [.46,2.62,-1.91])circle(cx+R*1.085*Math.cos(a),cy+R*1.085*Math.sin(a),3*s,'#487bff','#fff',1.5);
    }
    const gr=X.createRadialGradient(cx-R*.41,cy-R*.55,0,cx,cy,R);
    const pal=h?['#2777f6','#175bef','#0836bb','#06278f','#001c6c','#0571f8','#c3f6ff']:['#f2f4f6','#e7eaed','#d5d9df','#bcc2ca','#a1a9b6','#d3dce1','#f6f8fa'];
    pal.forEach((v,i)=>gr.addColorStop([0,.34,.63,.84,.958,.991,1][i],v));
    circle(cx,cy,R,gr,'#fff',1.6);
    const glare=X.createRadialGradient(cx-R*.38,cy-R*.78,0,cx-R*.38,cy-R*.78,R*1.24);
    glare.addColorStop(0,h?'#98eaff85':'#ffffff66');glare.addColorStop(.5,h?'#419bff30':'#eef2f630');glare.addColorStop(1,'#539cff00');circle(cx,cy,R,glare);
    frame=X.getImageData(0,0,stride,cv.height);back=frame.data.slice();
    // Sixteen subpixel positions and four depth levels eliminate per-dot canvas calls.
    brushes=[];
    for(let j=0;j<64;j++){
      const rr=R*.00428*(.58+.14*(j>>4)),brush=[];
      for(let v=-Math.ceil(rr);v<=Math.ceil(rr)+1;v++)for(let u=-Math.ceil(rr);u<=Math.ceil(rr)+1;u++){
        let opacity=Math.min(1,rr+.5-Math.hypot(u+.375-(j&3)*.25,v+.375-((j>>2)&3)*.25));
        if(opacity>0)brush.push(4*(u+v*stride),Math.round(opacity*245))
      }
      brushes.push(Int32Array.from(brush))
    }
  }
  const grid=[];
  for(let k=-180;k<180;k+=20)for(const parallel of [true,false]){
    if(parallel&&Math.abs(k)>=90)continue;
    const line=[],limit=parallel?180:90;
    for(let i=-limit;i<=limit;i+=6){
      const lon=(parallel?i:k)*rad,lat=(parallel?k:i)*rad;
      line.push(Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon))
    }
    grid.push(new Float32Array(line))
  }
  let refineId,coarse=false;
  const widths=new Map(),coords=new WeakMap();
  document.fonts?.ready.then(()=>{widths.clear();schedule()});
  let keys=false,keyEnd=0;
  function draw() {
    const measure=cv.dataset.profile==='on',start=measure?performance.now():0;
    const kinetic=!!(keys||drag&&moved||shot&&!paused||anim||velocity||motion);
    if(!gpu&&surface&&kinetic){clearTimeout(refineId);coarse=true}
    else if(!gpu&&surface&&coarse&&!drag){
      clearTimeout(refineId);
      refineId=setTimeout(()=>{if(!drag&&!velocity&&!anim&&!(shot&&!paused)){coarse=false;schedule()}},105)
    }
    const fast=kinetic||coarse;

    if(R<10||(!gpu&&!frame))return;
    if(gpu&&!surface)return;
    const s=dpr,a=Math.cos(rot[0]*rad),b=Math.sin(rot[0]*rad),c=Math.cos(-rot[1]*rad),d=Math.sin(-rot[1]*rad);
    if(surface&&!gpu){X.clearRect(0,0,cv.width,cv.height);surface(X,cx,cy,R,a,b,c,d,fast)}else if(gpu){X.clearRect(0,0,cv.width,cv.height);gpu.draw(a,b,c,d,R)}else{
    const out=frame.data;out.set(back);
    for(let i=0;i<W.length;i+=fast&&!motion?6:3){
      const lx=W[i],ly=W[i+1],lz=W[i+2],z=lz*a-lx*b,v=ly*d+z*c;
      if(v<=0)continue;
      const nx=lx*a+lz*b,ny=z*d-ly*c;
      const x=((cx+R*nx)*4)|0,y=((cy+R*ny)*4)|0,addr=4*((x>>2)+stride*(y>>2));
      const brush=brushes[((v*3.999|0)<<4)+((y&3)<<2)+(x&3)];
      const light=.52*v-.29*nx-.48*ny;
      const red=h?115+light*144:67+light*68, green=h?176+light*83:74+light*68;
      if(fast){
        const k=addr;
        out[k]=red;out[k+1]=green;out[k+2]=h?255:83+light*68;
        if(R>=180){out[k+4]=red;out[k+5]=green;out[k+6]=h?255:83+light*68}
        if(R>=275){const l=k+4*stride;out[l]=red;out[l+1]=green;out[l+2]=h?255:83+light*68}
        continue
      }
      for(let j=0;j<brush.length;j+=2){
        const k=addr+brush[j],w=brush[j+1];
        out[k]+=((red-out[k])*w)>>8;out[k+1]+=((green-out[k+1])*w)>>8;out[k+2]+=(((h?255:83+light*68)-out[k+2])*w)>>8;
      }
    }
    X.putImageData(frame,0,0);}
    X.beginPath();
    if(!surface&&(!fast||motion))for(const line of grid){
      let prev=false;
      for(let i=0;i<line.length;i+=3){
        const u=line[i],v=line[i+1],w=line[i+2],z=w*a-u*b;
        if(v*d+z*c<=0){prev=false;continue}
        const x=cx+R*(u*a+w*b),y=cy+R*(z*d-v*c);
        if(prev)X.lineTo(x,y);else X.moveTo(x,y);prev=true
      }
    }
    X.lineWidth=.76*s;X.strokeStyle=h?'#cceeff36':'#535c6826';X.stroke();
    pts=[];labels=[];
    const cols=palette;
    for(const city of opt.cities()){
      let p=coords.get(city);
      if(!p){const lon=city.lon*rad,lat=city.lat*rad;p=[Math.sin(lon)*Math.cos(lat),Math.sin(lat),Math.cos(lon)*Math.cos(lat)];coords.set(city,p)}
      const z=p[2]*a-p[0]*b;if(p[1]*d+z*c<=0)continue;
      const x=cx+R*(p[0]*a+p[2]*b),y=cy+R*(z*d-p[1]*c);
      const st=opt.dot(city),r=st.r*s;
      if(h&&!labelsFor[city.id]&&Math.hypot(x-cx,y-cy)<R*.969){
        if(!pts.some(p=>(p[0]-x)**2+(p[1]-y)**2<96*s*s)){
          circle(x,y,2.15*s,'#19ae9b','#fcfaf2',.85)
        }
      }else if(!h){
        X.globalAlpha=sel&&city.id!==sel?.58:1;
        circle(x,y,r,cols[st.color] ||= css(st.color),'white',1.45);X.globalAlpha=1;
      }
      pts.push([x,y,r,city,st]);
    }
    if(!h&&!sel)return;
    const visible=pts.filter(p=>h?labelsFor[p[3].id]:p[3].id===sel);
    const first=visible.findIndex(p=>p[3].id===subject);
    if(first>0)visible.unshift(...visible.splice(first,1));
    for (const [x,y,r,city,st] of visible){
      const id=city.id,active=h?id===subject:id===sel;
      if(h?!labelsFor[id]:!active)continue;
      if(h&&Math.hypot(x-cx,y-cy)>R*(active?.995:.956))continue;
      const [dx,dy]=h?labelsFor[id]:[.22,-.16], small=R/s<195;
      if(h&&!active&&((compact&&labels.length>=4)||(!compact&&labels.length>=5)))continue;
      if(small&&h&&!active&&id==='DXB'&&Math.abs(x-cx)>R*.6)continue;
      const fs=(small?(active?13:12):(active?15:13))*s;X.font='bold '+fs+'px Arial,"Noto Sans TC",sans-serif';
      const txt=city.zh,key=txt+'|'+fs;
      if(!widths.has(key))widths.set(key,X.measureText(txt).width);
      const tw=widths.get(key),ph=(small?active?30:26:active?36:30)*s,pw=tw+(small?active?22:19:active?30:24)*s;
      // Keep labels within the visible viewport after the camera has dolly-zoomed.
      const bleed=Math.max(0,1-1/zoom),padX=s*(compact?16:15)+cx*bleed;
      const padY=s*(compact?17:12)+cy*bleed*1.42;
      const ex=Math.min(cv.width-pw/2-padX,Math.max(padX+pw/2,x+dx*R));
      const ey=Math.min(cv.height-ph/2-(h&&!compact?76*s:padY),Math.max(ph/2+padY,y+dy*R));
      const left=ex-pw/2,top=ey-ph/2;
      if(labels.some(([l,t,w,g])=>left<l+w+5*s&&left+pw>l-5*s&&top<t+g+5*s&&top+ph>t-5*s))continue;
      X.lineWidth=s;X.strokeStyle=h?(Math.hypot(cx-ex,cy-ey)>R?'#45607c':'#669993'):'#0c857b';X.beginPath();X.moveTo(x,y);X.lineTo((x+ex)*.5,ey);X.lineTo(ex,ey);X.stroke();
      const rr=h?(active?6:4.5)*s:r;
      circle(x,y,rr+5*s,h?active?'#ff704339':'#40c3b137':'#1e5cff30',h?'#ffffffbd':'#1e5cff66',.8);circle(x,y,rr,h?(active?'#ff653f':'#079881'):css(st.color),'white',2);
      X.save();if(!eco&&!fast&&!drag&&!anim&&!shot&&!velocity){X.shadowColor='#14377035';X.shadowBlur=8*s;X.shadowOffsetY=2*s;}
      X.fillStyle=active?'#122941':'#fffef8f7';X.beginPath();X.roundRect(left,top,pw,ph,ph*.5);X.fill();X.restore();
      X.textBaseline='middle';X.fillStyle=active?'#fff':'#0a204b';X.fillText(txt,ex-tw/2,ey+s*.8);
      labels.push([left,top,pw,ph,city])
    }
    opt.paint?.(!!shot);
    if(measure)cv.dataset.lastPaint=performance.now()-start
  }
  function hit(e) {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left)*cv.width/r.width, y = (e.clientY - r.top)*cv.height/r.height;
    for(const [l,t,w,h,c] of labels) if(x>=l&&x<=l+w&&y>=t&&y<=t+h)return c; let best = null, bd = 1e9;
    for (const [px, py, pr, c] of pts) { const d = Math.hypot(px - x, py - y); if (d < pr + 8 * dpr && d < bd) { bd = d; best = c; } }
    return best;
  }
  let active=true,motion=false,last=0,pending=0,velocity=0,elapsed=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Keep a delayed animation callback from holding the latest gesture indefinitely.
  let deadline=0;
  function cancelPending(){clearTimeout(deadline);deadline=0;cancelAnimationFrame(pending);pending=0}
  function schedule(){
    if(!active||document.hidden||scrolling&&!drag){dirty=true;return}
    if(!pending){
      pending=requestAnimationFrame(update);
      if(h&&(drag||shot?.manual||velocity)&&typeof window.setTimeout==='function'){
        const ticket=pending;
        deadline=window.setTimeout(()=>{
          if(pending!==ticket||document.hidden||!active)return;
          cancelPending();update(performance.now())
        },45)
      }
    }
  }
  let lastDirect=-Infinity;
  function respond(){
    const now=performance.now();
    // On an idle or throttled page, do not wait for another cycle to acknowledge input.
    if(h&&active&&!document.hidden&&now-lastDirect>32&&now-last>30){
      lastDirect=now;
      if(pending)cancelPending();
      update(now)
    }else schedule()
  }
  // Spherical interpolation in world space. The lens pulls back before the move.
  const vec=(x,y)=>[Math.sin(x*rad)*Math.cos(y*rad),Math.sin(y*rad),Math.cos(x*rad)*Math.cos(y*rad)];
  const smoother=t=>t*t*t*(10+t*(6*t-15));
  function fly(dt){
    const f=shot,k=Math.min(1,(f.t+=dt)/f.ms);
    // A finger request takes effect on the first frame. The guided tour keeps its slow lens.
    const t=f.manual?1-(1-k)**2.35:smoother(k);
    const u=Math.sin((1-t)*f.angle),v=Math.sin(t*f.angle);
    const x=f.a[0]*u+f.b[0]*v,y=f.a[1]*u+f.b[1]*v,z=f.a[2]*u+f.b[2]*v;
    const arc=Math.sin(Math.PI*t);
    rot=f.angle<.0001||f.angle>3.1415?[f.x+f.dx*t,f.y+f.dy*t]:
      [Math.atan2(x,z)/rad,Math.max(-84,Math.min(84,Math.atan2(y,Math.hypot(x,z))/rad-arc*Math.min(7,4*f.angle)))];
    if(!f.intro)lens(f.start+(f.end-f.start)*t-arc*f.pull);
    if(k===1){shot=null;rot=[f.x+f.dx,f.y+f.dy];lens(f.end);f.done?.()}
  }
  g.fly=(id,done,home=false,manual=false)=>{
    drag=null;track=false;anim=null;velocity=0;motion=false;last=0;paused=false;subject=id;
    const city=opt.cities().find(c=>c.id===id);
    const [x,y]=rot,[X,Y]=home?opt.rot:[-city.lon+6,-city.lat+2];
    const a=vec(x,y),b=vec(X,Y),angle=Math.acos(Math.min(1,Math.max(-1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])));
    const dx=((X-x)%360+540)%360-180,dy=Y-y;
    shot={a,b,x,y,dx,dy,angle,manual,t:0,start:zoom,end:home?1:1.102,pull:home?.018:manual?.024+.031*angle:.082+.04*angle,ms:manual?Math.min(430,205+105*angle):home?580:1610+angle*520,done};
    if(eco||reduced.matches)fly(1e5);
    if(manual&&typeof window.setTimeout==='function')respond();else schedule()
  };
  g.enter=()=>{
    if(eco||reduced.matches||!h)return;
    rot=[-104,-19];g.fly('TPE',null,true);shot.ms=1700;shot.pull=0;shot.intro=true
  };
  g.pause=v=>{paused=v;last=0;if(shot)schedule()};
  g.cancel=()=>{shot=null;paused=false;opt.interrupt?.()};
  // One discrete handover at inertia end. Never move the camera to reselect.
  function syncSubject(){
    if(!h||!opt.arrived)return;
    let best=null,margin=-1;
    const center=vec(-rot[0],-rot[1]);
    for(const city of opt.cities()){
      if(!opt.stations.includes(city.id))continue;
      const axis=vec(city.lon,city.lat),distance=axis[0]*center[0]+axis[1]*center[1]+axis[2]*center[2];
      if(distance>margin){best=city.id;margin=distance}
    }
    if(best&&margin>0){subject=best;opt.arrived(best)}
  }
  let scrolling=false,restTimer;
  // Page scrolling owns the screen. Resume a guided flight from its existing pose.
  window.addEventListener?.('scroll',()=>{
    if(!active)return;
    if(!scrolling){
      scrolling=true;
      if(shot?.intro)shot=null;
      if(!drag){velocity=0;track=false}
      if(pending){cancelPending();dirty=true}
      cv.parentElement.classList.toggle('page-moving',true);
    }
    clearTimeout(restTimer);
    restTimer=setTimeout(()=>{
      scrolling=false;last=0;
      cv.parentElement.classList.toggle('page-moving',false);sync()
    },140)
  },{passive:true});
  function update(now){
    clearTimeout(deadline);deadline=0;pending=0;dirty=false;
    if(now<=last)now=performance.now();
    const gap=now-last;
    if(last&&(drag||shot||velocity)&&gap>0)opt.sample?.(gap);
    const dt=last?Math.min(shot?.manual?500:shot?110:50,gap):16;
    if(!drag&&eco&&last&&gap<31&&(shot&&!paused||motion||velocity)){schedule();return}
    if(!eco&&!adaptive&&last&&gap<180&&(drag||shot||anim||velocity)){
      slow=gap>28?slow+1:Math.max(0,slow-1);
      if(slow>=7){adaptive=true;quality()}
    }
    if(last&&!drag&&!anim&&!velocity&&motion&&dt<31){schedule();return}
    last=now;
    if(shot&&!paused)fly(dt);else if(anim){
      elapsed+=dt;
      const k=Math.min(1,elapsed/anim.duration), t=1-(1-k)**3;
      rot=[anim.x+t*anim.dx,anim.y+t*anim.dy];if(k===1)anim=null
    }else if(!drag&&Math.abs(velocity)>.001){rot[0]+=velocity*dt;velocity*=Math.exp(-dt/98)}
    else if(motion)rot[0]+=dt*.0026;
    if(Math.abs(velocity)<=.004)velocity=0;
    if(track&&!drag&&!velocity&&!shot){track=false;syncSubject()}
    draw();
    if((shot&&!paused)||anim||motion||(!drag&&Math.abs(velocity)>.001))schedule();
    else if(adaptive&&dpr>1.22&&!drag&&!shot)scheduleResize()
  }
  let resizeId;
  function scheduleResize(){
    clearTimeout(resizeId);
    resizeId=setTimeout(()=>{if(adaptive&&!drag&&!shot&&!velocity&&!motion&&!anim&&active&&!document.hidden)size()},210)
  }
  function glide(x,y){
    velocity=0;elapsed=0;
    if(reduced.matches){rot=[x,y];draw();return}
    anim={x:rot[0],y:rot[1],dx:((x-rot[0])%360+540)%360-180,dy:y-rot[1],duration:320};schedule();
  }
  g.focus=id=>{const c=opt.cities().find(c=>c.id===id);if(c)glide(-c.lon,Math.max(-70,Math.min(70,-c.lat)))};
  g.select=id=>{sel=id;schedule()};
  g.draw=()=>{palette={};schedule()};
  g.startSpin=()=>{anim=null;velocity=0;motion=true;last=0;schedule()};
  g.stopSpin=()=>{motion=false;velocity=0;schedule()};
  g.reset=()=>{g.stopSpin();glide(...(opt.rot||[-121,-20]))};
  cv.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    const touch=e.pointerType==='touch';
    const touched=hit(e);track=false;
    g.cancel();anim=null;last=0;motion=false;velocity=0;moved=false;
    drag={touch,axis:touch?'pending':'free',touched,x:e.clientX,y:e.clientY,a:rot[0],b:rot[1],t:e.timeStamp,px:e.clientX,id:e.pointerId};
    if(!touch&&e.isTrusted)try{cv.setPointerCapture(e.pointerId)}catch{}
  });
  cv.addEventListener('pointermove',e=>{
    if(drag){
      if(e.pointerId!==drag.id)return;
      const batch=e.getCoalescedEvents?.();if(batch?.length)e=batch[batch.length-1];
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(drag.axis==='pending'){
        if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
        if(Math.abs(dy)>=Math.abs(dx)*.85){
          drag.axis='page';moved=true;velocity=0;return
        }
        drag.axis='globe';moved=true;
        if(e.isTrusted)try{cv.setPointerCapture(e.pointerId)}catch{}
      }
      if(drag.axis==='page')return;
      if(!drag.touch&&dx*dx+dy*dy>9)moved=true;
      const scale=65*dpr/zoom/Math.max(100,R),speed=(e.clientX-drag.px)*scale/Math.max(5,e.timeStamp-drag.t);
      velocity=Math.min(.125,Math.max(-.125,.65*velocity+.35*speed));drag.t=e.timeStamp;drag.px=e.clientX;
      if(moved){opt.move?.(e);track=true;rot=[drag.a+dx*scale,Math.min(82,Math.max(-82,drag.b-(drag.touch?Math.sign(dy)*Math.max(0,Math.abs(dy)-14)*.53:dy)*scale))];if(typeof window.setTimeout==='function')respond();else schedule()}
      return
    }
    if(e.pointerType==='touch')return;
    const city=hit(e);cv.style.cursor=city?'pointer':'grab';opt.hover?.(city,e);
  },{passive:true});
  cv.addEventListener('pointerleave',()=>opt.hover?.(null));
  cv.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){const city=drag.touched||hit(e);if(city)opt.pick?.(city.id)}
    if(!moved||eco||drag.axis==='page'||reduced.matches||e.timeStamp-drag.t>48)velocity=0;
    else if(drag.touch)velocity=Math.min(.06,Math.max(-.06,velocity*.55));
    drag=null;schedule()
  });
  const release=e=>{if(drag&&drag.id===e.pointerId){drag=null;velocity=0;track=false;schedule()}};
  for(const event of ['pointercancel','lostpointercapture'])cv.addEventListener(event,release);
  cv.addEventListener('keydown',e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();g.cancel();anim=null;velocity=0;
    keys=true;clearTimeout(keyEnd);keyEnd=setTimeout(()=>{keys=false;track=true;schedule()},130);
    rot[0]+=e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0;
    rot[1]=Math.min(80,Math.max(-80,rot[1]+(e.key==='ArrowUp'?8:e.key==='ArrowDown'?-8:0)));draw();
  });
  function sync(){
    if(!active||document.hidden){dirty=dirty||!!pending;cancelPending();last=0}
    else if(dirty||(shot&&!paused)||motion||anim||velocity)schedule();
    cv.parentElement.classList.toggle('asleep',!active||document.hidden);
  }
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;sync()}).observe(cv);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener?.('change',()=>{
    if(reduced.matches){velocity=0;motion=false;if(shot)fly(1e5);if(anim){rot=[anim.x+anim.dx,anim.y+anim.dy];anim=null}schedule()}
  });
  const ro=new ResizeObserver(size);ro.observe(cv);
  size();
  if(window.AtlasSurface){
    const photo=new Image();
    photo.onload=()=>{asset=photo;
      if(gpu&&gpu.upload(photo))surface=true;
      else {if(gpu){gpu.layer.remove();gpu=null;cv.dataset.engine='2D';bake()}surface=window.AtlasSurface(photo,!h)}
      if(active&&!document.hidden)draw();else dirty=true;cv.dataset.surface='ready'};
    photo.onerror=()=>{if(gpu){gpu.layer.remove();gpu=null;cv.dataset.engine='2D'}bake();draw()};
    photo.src='atlas-relief.webp';
  }
  return g;
};
