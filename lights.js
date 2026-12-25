// A single 2D overlay for the city lights. Layout never reads the DOM during a drag.
window.cityLights=(canvas,cities)=>{
 const ctx=canvas.getContext('2d'),rad=Math.PI/180
 if(!ctx)return ()=>{}
 const points=cities.map(p=>[p.id,p.zh,p.lon,Math.sin(p.lat*rad),Math.cos(p.lat*rad)])
 let transparent=true
 const clamp=t=>Math.min(1,Math.max(0,t))
 return (cam,u,w,h,dpr)=>{
  if(u<.67||u>=2.015){if(!transparent){ctx.clearRect(0,0,w,h);transparent=true}return}
  const {cx,cy,r,lat,lon}=cam,d=Math.min(1.6,dpr),p=lat*rad,c=Math.cos(p),s=Math.sin(p)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)
  }
  transparent=false;ctx.clearRect(0,0,w,h)
  const phase=clamp((u-.67)/.22)*clamp((2.015-u)/.18)
  const minor=phase*clamp((1.48-u)/.23)
  const ring=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI)}
  const hits=[],used=[]
  for(const [id,title,l,a,b] of points){
   const key=id==='TPE'||id==='TYO'
   if(!key&&!minor)continue
   const ang=(l-lon)*rad,z=b*Math.cos(ang),depth=c*z+s*a
   if(depth<.13)continue
   const x=cx+r*b*Math.sin(ang),y=cy-r*(c*a-s*z)
   if(x<6||y<6||x>w-6||y>h-6)continue
   if(key){hits.push([id,title,x,y]);continue}
   if(used.some(([i,j])=>(x-i)**2+(y-j)**2<70))continue
   used.push([x,y]);ctx.globalAlpha=.89*minor*clamp((depth-.13)*4)
   ring(x,y,2.3);ctx.fillStyle='#74efef';ctx.fill();ctx.strokeStyle='#0d374a';ctx.lineWidth=.95;ctx.stroke()
  }
  for(const [id,title,x,y] of hits){
   const taipei=id==='TPE',alpha=phase*(taipei?1:clamp((1.57-u)/.26))
   if(!alpha)continue
   ctx.globalAlpha=alpha*.3;ctx.fillStyle='#ffb280';ring(x,y,12);ctx.fill()
   ctx.globalAlpha=alpha;ctx.fillStyle='#ff865e';ring(x,y,5);ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
   const tx=Math.min(w-33,Math.max(33,x+(taipei?-20:24))),ty=y+(taipei?31:-30)
   ctx.beginPath();ctx.roundRect(tx-26,ty-14,52,28,15)
   ctx.fillStyle='#030917e8';ctx.fill();ctx.strokeStyle='#ffffff45';ctx.lineWidth=1;ctx.stroke()
   ctx.font='500 14px "PingFang TC","Noto Sans TC",sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText(title,tx,ty)
  }
  ctx.globalAlpha=1
 }
}
