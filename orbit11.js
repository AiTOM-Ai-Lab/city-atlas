// Orthographic sphere, camera and HTML hotspots share the same angular basis.
window.Dawn={
 vertex:`#version 300 es
 void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(2.*p-1.,0.,1.);
 }`,
 fragment:`#version 300 es
 precision highp float;
 uniform vec4 frame;
 uniform vec4 view;
 uniform sampler2D atlas;
 out vec4 outColor;
 float hash(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
 }
 void main(){
 vec2 xy=(gl_FragCoord.xy-frame.xy)/frame.z;
 float dist=length(xy);
 float arc=mix(.155,.365,smoothstep(.24,.565,frame.x/frame.z));
 float sun=length(xy-vec2(arc,sqrt(1.-arc*arc)));
 float day=view.w;
 float gain=.24+.73*max(0.,dot(normalize(xy+vec2(.0001)),vec2(arc,sqrt(1.-arc*arc))));
 vec3 sky=vec3(.008,.02,.048)+vec3(.019,.045,.091)*exp(-abs(dist-1.)*5.);
 vec3 color=sky;
 if(dist>1.0){
  vec2 st=gl_FragCoord.xy/max(1.,frame.w);
  float star=hash(floor(st/4.));
  color+=vec3(.76,.85,1.)*step(.992,star)*(.07+pow(star,198.)*.46)*exp(-3.*length(fract(st/4.)-.5));
  float z=dist-1.;
  color+=gain*(vec3(.035,.18,.43)*exp(-z*19.)+vec3(.11,.45,.88)*exp(-z*114.)+vec3(.84,.95,1.)*exp(-z*620.));
 }else{
  float z=sqrt(max(0.,1.-dist*dist));
  vec3 normal=vec3(xy,z);
  float north=xy.y*view.y+z*view.z;
  vec2 uv=vec2(.5+view.x+atan(xy.x,z*view.y-xy.y*view.z)/6.2831853,.5-asin(clamp(north,-1.,1.))/3.14159265);
  vec3 tx=textureLod(atlas,uv,clamp(log2(555./frame.z/max(z,.25)),0.,3.)).rgb;
  float land=smoothstep(.39,.54,tx.r);
  float incidence=dot(normal,normalize(vec3(.35,.86,-.58+day*.97)));
  float lit=smoothstep(-.26,.78,incidence);
  vec3 sea=vec3(.009,.038,.095)+vec3(.046,.18,.31)*tx.r;
  vec3 rock=vec3(.029,.062,.091)+vec3(.15,.192,.217)*max(.0,tx.r-.44);
  color=mix(sea,rock,land)*(.55+lit*2.44);
  color+=vec3(.032,.084,.139)*lit;
  float shine=max(.0,dot(normal,normalize(vec3(arc,.91,.325))));
  color+=vec3(.395,.46,.5)*pow(shine,56.)*(1.-land*.95);
  float lights=smoothstep(.035,.9,tx.g);
  color+=vec3(1.82,1.02,.36)*lights*(1.-lit*.91);
  color=mix(color,vec3(.18,.26,.36)+lit*vec3(.74,.73,.7),pow(max(0.,tx.b-.05),1.6)*(.48+lit*.49));
  color=mix(color,vec3(.077,.32,.67),gain*pow(1.-z,3.1));
  color+=gain*vec3(.58,.77,1.)*exp(-z*14.);
 }
 color+=(1.-.74*day)*vec3(1.,.75,.53)*(.14*exp(-sun*5.)+.49*exp(-sun*20.)+1.4*exp(-sun*84.));
 color+=(hash(gl_FragCoord.xy)-.5)/255.;
 outColor=vec4(color,1.);
 }`,
 camera(w,h,t,phase){
  const phone=w/h<.97,rad=Math.PI/180
  const ease=(a,b)=>{let x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*x*(x*(x*6-15)+10)}
  const a=ease(.045,1.035),b=ease(1.24,2.17)
  const r0=Math.max(w*.84,h*.90),r1=phone?Math.min(w*.425,h*.247):Math.min(w*.256,h*.37)
  const r=Math.exp((1-a)*Math.log(r0)+a*Math.log(r1)+b*Math.log(Math.max(w,h)*1.46/r1))
  const cx=w*(.5+(phone?0:.203)*a*(1-b))
  const cy=r0**(1-a)*r1**a+h*(phone?.5:.508)+(h*(phone?.333:.515)-r1-h*(phone?.5:.508))*a
  // Dolly into Taipei. Reduce residual pan in inverse proportion to magnification.
  const focus=1-(1-b)*Math.min(1,r1/r)
  const lon=114-12*a+19.56*focus+phase*(1-focus),lat=-27+46*a+6.03*focus
  return {cx,cy:cy*(1-b)+h*.48*b,r,lon,lat,day:a,b,rad}
 },
 renderer(canvas,photo){
  const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,powerPreference:'low-power'})
  if(!gl)return null
  const pg=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,this.vertex],[gl.FRAGMENT_SHADER,this.fragment]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
   gl.attachShader(pg,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error('shader link')
  gl.useProgram(pg)
  const tex=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.generateMipmap(gl.TEXTURE_2D)
  if(gl.getError()!==gl.NO_ERROR)throw Error('texture')
  const f=gl.getUniformLocation(pg,'frame'),v=gl.getUniformLocation(pg,'view')
  return function(cam,w,h,dpr){
   const W=Math.round(w*dpr),H=Math.round(h*dpr)
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;gl.viewport(0,0,W,H)}
   const {cx,cy,r,lon,lat,day,rad}=cam
   gl.uniform4f(f,cx*dpr,H-cy*dpr,r*dpr,dpr)
   gl.uniform4f(v,lon/360,Math.cos(lat*rad),Math.sin(lat*rad),day)
   gl.drawArrays(gl.TRIANGLES,0,3)
  }
 }
}
