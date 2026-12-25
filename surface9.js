// Software globe. The terrain atlas, lighting direction and marker basis match mesh9.
window.AtlasSurface=function(photo,muted=false){
 const table=new Float32Array(4097),lat=new Int32Array(8193)
 for(let i=0;i<=4096;i++)table[i]=Math.atan(i/4096)*1024/Math.PI;
 for(let i=0;i<=8192;i++)lat[i]=Math.min(1023,Math.max(0,512-Math.asin((i-4096)/4096)*1024/Math.PI))<<11;
 const scratch=document.createElement('canvas');scratch.width=2048;scratch.height=1024;
 const tx=scratch.getContext('2d',{willReadFrequently:true});tx.drawImage(photo,0,0,2048,1024)
 const map=tx.getImageData(0,0,2048,1024).data;
 scratch.width=scratch.height=1;
 const small=document.createElement('canvas');small.width=1024;small.height=512;
 const ctxMini=small.getContext('2d',{willReadFrequently:true});
 ctxMini.drawImage(photo,0,0,1024,512);const mini=ctxMini.getImageData(0,0,1024,512).data;small.width=small.height=1;
 const cache=new Map()
 function bake(size){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'),raw=ctx.createImageData(size,size);
  const depth=new Float32Array(size*size),light=new Uint8ClampedArray(size*size*4);
  for(let j=0;j<size;j++){
   const y=1-(2*j+1)/size;
   for(let i=0;i<size;i++){
    const x=(2*i+1)/size-1,k=j*size+i,rr=1-x*x-y*y;
    if(rr<=0)continue;
    const z=depth[k]=Math.sqrt(rr),l=(-.54*x+.72*y+.56*z)*.94
    const t=Math.min(1,Math.max(0,(l+.82)/1.72)),soft=t*t*(3-2*t)
    const rim=(1-z)**3,shine=Math.max(0,-.44*x+.49*y+.75*z)**18
    light[4*k]=137+118*soft-50*rim
    light[4*k+1]=2+18*shine+61*rim
    light[4*k+2]=4+26*shine+78*rim
    light[4*k+3]=8+27*shine+85*rim
    raw.data[k*4+3]=Math.min(255,rr*size*72)
   }
  }
  const entry={canvas,ctx,raw,depth,light,uv:new Int32Array(size*size),pitch:null};cache.set(size,entry);if(cache.size>3)cache.delete(cache.keys().next().value);return entry
 }
 return function(X,cx,cy,R,a,b,c,d,fast){
  const s=fast?(R>340?290:228):Math.min(760,Math.round(R)*2);
  const entry=cache.get(s)||bake(s);
  const {canvas,ctx,raw,depth,light,uv}=entry;const pixels=fast?mini:map;
  const pitchChanged=entry.pitch!==d;entry.pitch=d;
  const out=raw.data,u0=1024-Math.atan2(b,a)*1024/Math.PI;
  for(let j=0;j<s;j++){
   const y=1-(2*j+1)/s;
   for(let i=0;i<s;i++){
    const k=j*s+i,z=depth[k];if(z===0)continue;
    if(pitchChanged && i<s/2){
      const x=(2*i+1)/s-1,p=z*c-y*d,ax=Math.abs(x),ap=Math.abs(p);
      let u=ax>ap?512-table[(ap/ax*4096)|0]:table[(ax/ap*4096)|0];
      if(p<0)u=1024-u;
      const v=lat[(4096+(y*c+z*d)*4096+.5)|0];
      uv[k]=(v<<1)|((2048-u)&2047);
      uv[j*s+s-1-i]=(v<<1)|((2048+u)&2047);
    }
    const entryUV=uv[k],sx=(entryUV+u0)&2047;
    const pos=fast?(((entryUV>>>13)<<10)+(sx>>1))<<2:(((entryUV>>>12)<<11)+sx)<<2,t=k<<2;
    const l=light[t];
    if(muted&&pixels[pos]<110){
      out[t]=((l*154)>>8)+light[t+1]
      out[t+1]=((l*173)>>8)+light[t+2]
      out[t+2]=((l*186)>>8)+light[t+3];continue
    }
    out[t]=((pixels[pos]*l)>>8)+light[t+1];
    out[t+1]=((pixels[pos+1]*l)>>8)+light[t+2];
    out[t+2]=((pixels[pos+2]*l)>>8)+light[t+3]
   }
  }
  ctx.putImageData(raw,0,0);X.drawImage(canvas,cx-R,cy-R,2*R,2*R)
 }
}
