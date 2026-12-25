// Indexed spherical mesh. Positive Z faces the viewer; shared basis with city projection.
window.AtlasMesh=function(segments=192,rows=96){
 const positions=new Float32Array((segments+1)*(rows+1)*5)
 const faces=new Uint16Array(segments*rows*6)
 let i=0,j=0
 for(let y=0;y<=rows;y++){
  const ph=Math.PI*(y/rows-.5),p=Math.cos(ph),q=Math.sin(ph)
  for(let x=0;x<=segments;x++){
   const l=Math.PI*(2*x/segments-1)
   positions[i++]=p*Math.sin(l);positions[i++]=q;positions[i++]=p*Math.cos(l)
   positions[i++]=x/segments;positions[i++]=1-y/rows
   if(y===rows||x===segments)continue
   const a=y*(segments+1)+x,b=a+segments+1
   faces[j++]=a;faces[j++]=a+1;faces[j++]=b
   faces[j++]=a+1;faces[j++]=b+1;faces[j++]=b
  }
 }
 return {positions,faces}
}
window.buildOrbGPU=function(cv,W,hero,lost){
 const layer=document.createElement('canvas')
 const gl=layer.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:true,depth:false,powerPreference:'low-power'})
 if(!gl)return null
 const shared='#version 300 es\nprecision highp float;\nuniform vec4 basis;uniform vec3 frame;uniform sampler2D terrain;uniform bool indexView;\n'
 const vertex=shared+`
 layout(location=0) in vec3 point;
 layout(location=1) in vec2 uv;
 out vec2 atlasUV;
 out vec3 normal;
 void main(){
   float z=point.z*basis.x-point.x*basis.y;
   normal=vec3(point.x*basis.x+point.z*basis.y,point.y*basis.z-z*basis.w,point.y*basis.w+z*basis.z);
   vec3 surface=textureLod(terrain,uv,3.).rgb;
   float land=smoothstep(.21,.74,surface.r);
   float radius=1.+land*(.003+.006*surface.r);
   atlasUV=uv;
   gl_Position=vec4(normal.xy*(frame.z*2.*radius)/frame.xy,-normal.z*.95,1.);
 }`
 const fragment=shared+`
 in vec2 atlasUV;
 in vec3 normal;
 out vec4 pixel;
 void main(){
   vec3 n=normalize(normal);
   vec3 tex=texture(terrain,atlasUV).rgb;
   float stone=smoothstep(.25,.69,tex.r);
   float light=dot(n,normalize(vec3(-.54,.72,.56)));
   float soft=smoothstep(-.82,.9,light);
   float glow=pow(1.-max(n.z,0.),3.);
   float reflection=pow(max(0.,dot(n,normalize(vec3(-.44,.49,.78)))),18.);
   vec3 sea=tex*(.54+.54*soft)+vec3(.012,.043,.085)*soft;
   sea+=reflection*vec3(.12,.215,.215);
   vec3 rock=tex*(.52+.58*soft)+vec3(.004,.017,.033);
   rock+=vec3(.015,.026,.04)*(1.-soft);
   vec3 color=mix(sea,rock,stone);
   if(indexView){
     vec3 water=vec3(.47,.54,.61)*(.7+.53*soft)+tex.g*.12;
     color=mix(water,rock,stone);
   }
   color=mix(color,vec3(.63,.82,.91),.42*glow);
   pixel=vec4(color,1.);
 }`
 const program=gl.createProgram()
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(kind)
   gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const uni=k=>gl.getUniformLocation(program,k),frame=uni('frame'),basis=uni('basis')
 gl.uniform1i(uni('terrain'),0);gl.uniform1i(uni('indexView'),hero?0:1)
 const {positions,faces}=window.AtlasMesh()
 const buffer=(t,a)=>{gl.bindBuffer(t,gl.createBuffer());gl.bufferData(t,a,gl.STATIC_DRAW)}
 buffer(gl.ARRAY_BUFFER,positions);buffer(gl.ELEMENT_ARRAY_BUFFER,faces)
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0)
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12)
 gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.clearColor(0,0,0,0)
 const texture=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,texture)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 let loaded=false
 layer.className='orb-core';layer.setAttribute('aria-hidden','true')
 layer.style.cssText='position:absolute;pointer-events:none;inset:0;width:100%;height:100%;'
 layer.addEventListener('webglcontextlost',e=>{e.preventDefault();layer.remove();lost()},{once:true})
 cv.before(layer)
 return {name:'WebGL2-Mesh',layer,
  upload(photo){
   gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo)
   gl.generateMipmap(gl.TEXTURE_2D)
   loaded=gl.getError()===gl.NO_ERROR
   return loaded
  },
  resize(){
   if(!hero)layer.style.cssText='position:absolute;pointer-events:none;left:'+cv.offsetLeft+'px;top:'+cv.offsetTop+'px;width:'+cv.clientWidth+'px;height:'+cv.clientHeight+'px'
   layer.width=cv.width;layer.height=cv.height;gl.viewport(0,0,layer.width,layer.height)
  },
  draw(a,b,c,d,R){
   gl.clear(gl.COLOR_BUFFER_BIT)
   if(!loaded)return
   gl.uniform3f(frame,layer.width,layer.height,R)
   gl.uniform4f(basis,a,b,c,d)
   gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0)
  }}
}
