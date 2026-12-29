// Column-major affine math. Blender coordinates arrive local to each joint.
export const {sin,cos,PI,sqrt,abs,min,max,hypot}=Math, TAU=PI*2
export const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,f)=>a+(b-a)*f
export function rgb(hex){return typeof hex==='string'?[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255):hex}
export function mul(a,b){
 const m=new Float32Array(16)
 for(let i=0;i<16;i+=4)for(let k=0;k<4;k++)m[i+k]=a[k]*b[i]+a[k+4]*b[i+1]+a[k+8]*b[i+2]+a[k+12]*b[i+3]
 return m
}
export function pose(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1,v=s,w=s){
 const a=sin(rx),b=cos(rx),c=sin(ry),d=cos(ry),e=sin(rz),f=cos(rz)
 return [(d*f+c*a*e)*s,b*e*s,(-c*f+d*a*e)*s,0,(-d*e+c*a*f)*v,b*f*v,(c*e+d*a*f)*v,0,c*b*w,-a*w,d*b*w,0,x,y,z,1]
}
export function project(m,x,y,z){
 const v=m[3]*x+m[7]*y+m[11]*z+m[15]
 return [(.5+.5*(m[0]*x+m[4]*y+m[8]*z+m[12])/v),(.5-.5*(m[1]*x+m[5]*y+m[9]*z+m[13])/v),v]
}
export function camera(eye,at,aspect,fov,off=0){
 const [x,y,z]=eye,dx=x-at[0],dy=y-at[1],dz=z-at[2]
 const r=hypot(dx,dz),v=hypot(dx,dy,dz),h=1/Math.tan(fov*.5)
 const a=dx/r,b=dz/r,c=dy/v,d=r/v
 const view=[b,-a*c,a*d,0,0,d,c,0,-a,-b*c,b*d,0,a*z-b*x,(a*x+b*z)*c-y*d,-(a*x+b*z)*d-y*c,1]
 const vp=mul([h/aspect,0,0,0,0,h,0,0,off,0,-1.003,-1,0,0,-.27,0],view)
 return {eye,vp,right:[b,0,-a],up:[-a*c,d,-b*c],f:h}
}
const header='#version 300 es\nprecision highp float;precision highp int;\n'
function program(g,v,f){
 const p=g.createProgram()
 for(const [type,source] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){
  const s=g.createShader(type)
  g.shaderSource(s,header+source);g.compileShader(s)
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s))
  g.attachShader(p,s);g.deleteShader(s)
 }
 g.linkProgram(p)
 if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))
 const loc={}
 return {p,u:k=>loc[k]??=g.getUniformLocation(p,k)}
}
const meshVS=`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec2 binding;
uniform mat4 vp,skin[18];
uniform vec3 eye,kit[4],fog;
uniform float echo;
out vec3 tint;
void main(){
 mat4 bone=skin[int(binding.y)];
 vec3 P=(bone*vec4(pos/1024.,1)).xyz;
 vec3 N=normalize(mat3(bone)*normal);
 vec3 V=normalize(eye-P);
 vec3 L=normalize(vec3(-.54,.82,.38));
 vec3 H=normalize(V+L);
 int kind=int(binding.x);
 vec3 albedo=kind>=3&&kind<=6?kit[clamp(kind-3,0,3)]:color;
 float sun=smoothstep(-.34,.91,dot(L,N));
 float edge=pow(1.-clamp(dot(V,N),0.,1.),3.);
 float spec=pow(max(0.,dot(N,H)),kind==2?39.:24.);
 float back=pow(max(0.,dot(N,normalize(vec3(.44,.64,-.6)))),3.);
 vec3 c=albedo*mix(vec3(.53,.48,.7),vec3(1.22,1.15,1.07),sun);
 c+=vec3(.04,.08,.15)*max(0.,-N.y)+vec3(.42,.94,1.)*edge*.34;
 c+=spec*(kind==2?.62:.13)+vec3(1.,.65,.28)*back*.52;
 if(kind==1||kind==6)c=albedo;
 // Match the two-piece muzzle across its curved seam in every team palette.
 if(kind==7){
   float ramp=smoothstep(.012,.383,pos.y/1024.);
   c=albedo*mix(vec3(.67,.58,.69),vec3(1.02,.995,1.01),ramp);
 }
 if(echo>.5&&(kind<=2||kind==7))c=mix(c,vec3(dot(c,vec3(.42,.46,.12)))*vec3(.92,.65,1.29)+vec3(.13,.012,.16)+edge*.39,.88);
 gl_Position=vp*vec4(P,1);
 tint=mix(c,fog,smoothstep(22.,65.,gl_Position.w)*.79);
}`
const meshFS=`
in vec3 tint;
out vec4 outColor;
void main(){outColor=vec4(tint,1);}`
const batchVS=`
layout(location=0) in vec3 pos;
layout(location=1) in vec4 color;
layout(location=2) in vec2 coords;
uniform mat4 vp;
uniform int mode;
out vec4 tint;out vec2 uv;
void main(){gl_Position=mode==2?vec4(pos,1):vp*vec4(pos,1);uv=coords;tint=color;}`
const batchFS=`
in vec4 tint;in vec2 uv;
uniform sampler2D tex;uniform int mode;
out vec4 outColor;
void main(){
 outColor=tint;
 if(mode==1||mode==2)outColor*=texture(tex,uv);
 if(mode==3)outColor.a*=pow(max(0.,1.-dot(uv,uv)),3.);
}`
export const decode=b64=>Uint8Array.from(atob(b64),s=>s.charCodeAt(0))
export async function unpack(){
 const buf=await new Response(new Blob([decode(window.disc.league)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const n=new DataView(buf).getUint32(0,true)
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)))
 return {meta,buf,start:4+n}
}
export class GPU{
 constructor(g,assets){
  this.g=g
  this.shader=program(g,meshVS,meshFS)
  this.flat=program(g,batchVS,batchFS)
  this.meshes={};this.bones=new Float32Array(16*18)
  const {buf,start,meta}=assets
  const attribute=(i,count,type,normalized,stride,offset)=>{
   g.vertexAttribPointer(i,count,type,normalized,stride,offset);g.enableVertexAttribArray(i)
  }
  const pack=g.createBuffer(),ib=g.createBuffer()
  g.bindBuffer(g.ARRAY_BUFFER,pack);g.bufferData(g.ARRAY_BUFFER,new Uint8Array(buf,start),g.STATIC_DRAW)
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint8Array(buf,start),g.STATIC_DRAW)
  for(const [name,[off,n,count,rig]] of Object.entries(meta)){
   const vao=g.createVertexArray()
   g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,pack);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib)
   attribute(0,3,g.SHORT,false,16,off)
   attribute(1,3,g.BYTE,true,16,off+6)
   attribute(2,3,g.UNSIGNED_BYTE,true,16,off+9)
   attribute(3,2,g.UNSIGNED_BYTE,false,16,off+12)
   this.meshes[name]={vao,count,rig,off:off+16*n}
  }
  this.vao=g.createVertexArray();g.bindVertexArray(this.vao)
  this.buffer=g.createBuffer()
  this.data=new Float32Array(9*60000);this.i=0
  g.bindBuffer(g.ARRAY_BUFFER,this.buffer);g.bufferData(g.ARRAY_BUFFER,this.data.byteLength,g.STREAM_DRAW)
  attribute(0,3,g.FLOAT,false,36,0);attribute(1,4,g.FLOAT,false,36,12);attribute(2,2,g.FLOAT,false,36,28)
  g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL)
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)
 }
 texture(canvas,old){
  const g=this.g,t=old||g.createTexture()
  g.bindTexture(g.TEXTURE_2D,t)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,canvas)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
  g.generateMipmap(g.TEXTURE_2D)
  return t
 }
 begin(camera,fog){
  const g=this.g
  g.viewport(0,0,g.drawingBufferWidth,g.drawingBufferHeight)
  this.cam=camera;this.fog=rgb(fog);this.tris=this.calls=this.bytes=0
  g.clear(g.DEPTH_BUFFER_BIT|g.COLOR_BUFFER_BIT)
  const {p,u}=this.shader
  g.useProgram(p);g.uniformMatrix4fv(u('vp'),false,camera.vp);g.uniform3fv(u('eye'),camera.eye);g.uniform3fv(u('fog'),this.fog)
 }
 kit(colors,echo=false){
  const {p,u}=this.shader,g=this.g
  g.useProgram(p)
  g.uniform3fv(u('kit[0]'),colors);g.uniform1f(u('echo'),echo?1:0)
 }
 rig(name,base,actions={}){
  const {rig}=this.meshes[name],m=[]
  for(let j=0;j<rig.length;j++){
   const [,parent,x,y,z]=rig[j],r=parent<0?[0,0,0,0,0]:rig[parent]
   const v=actions[j]||[]
   const L=pose(x-r[2]+(v[6]||0),y-r[3]+(v[7]||0),z-r[4]+(v[8]||0),...v.slice(0,6))
   m[j]=mul(parent<0?base:m[parent],L)
   this.bones.set(m[j],j*16)
  }
  this.g.uniformMatrix4fv(this.shader.u('skin[0]'),false,this.bones,0,rig.length*16)
 }
 mesh(name,base=null,actions){
  if(base)this.rig(name,base,actions)
  const {vao,count,off}=this.meshes[name],g=this.g
  g.bindVertexArray(vao);g.drawElements(g.TRIANGLES,count,g.UNSIGNED_SHORT,off)
  this.calls++;this.tris+=count/3
 }
 vertex(p,c,a=1,u=0,v=0){
  let i=this.i,d=this.data
  d[i++]=p[0];d[i++]=p[1];d[i++]=p[2];d[i++]=c[0];d[i++]=c[1];d[i++]=c[2];d[i++]=a;d[i++]=u;d[i++]=v;this.i=i
 }
 quad(a,b,c,d,k,alpha=1,u=0,v=0,w=1,h=1){
  const col=rgb(k)
  this.vertex(a,col,alpha,u,v);this.vertex(b,col,alpha,w,v);this.vertex(c,col,alpha,w,h)
  this.vertex(a,col,alpha,u,v);this.vertex(c,col,alpha,w,h);this.vertex(d,col,alpha,u,h)
 }
 billboard(x,y,z,w,h,c,alpha=1){
  const R=this.cam.right,U=this.cam.up
  const p=(a,b)=>[x+R[0]*a+U[0]*b,y+U[1]*b,z+R[2]*a+U[2]*b]
  this.quad(p(-w,h),p(w,h),p(w,-h),p(-w,-h),c,alpha,-1,-1)
 }
 ring(x,y,z,r,k,w=.06,alpha=1,from=0,length=TAU,n=32){
  let l,rp
  for(let i=0;i<=n;i++){
   const t=from+length*i/n,s=sin(t),c=cos(t)
   const a=[x+r*s,y,z+r*c],b=[x+(r+w)*s,y,z+(r+w)*c]
   if(i)this.quad(l,rp,b,a,k,alpha)
   l=a;rp=b
  }
 }
 flush(mode=0,tex=null,depth=true,add=false){
  if(!this.i)return
  if(this.i>this.data.length)throw Error('Batch overflow')
  const g=this.g,{p,u}=this.flat
  g.useProgram(p);g.bindVertexArray(this.vao);g.bindBuffer(g.ARRAY_BUFFER,this.buffer)
  g.bufferSubData(g.ARRAY_BUFFER,0,this.data,0,this.i)
  g.uniformMatrix4fv(u('vp'),false,this.cam.vp);g.uniform1i(u('mode'),mode)
  if(tex)g.bindTexture(g.TEXTURE_2D,tex)
  g.depthMask(depth)
  if(add)g.blendFunc(g.SRC_ALPHA,g.ONE)
  g.drawArrays(g.TRIANGLES,0,this.i/9)
  this.calls++;this.tris+=this.i/27;this.bytes+=this.i*4;this.i=0
  if(add)g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)
  g.depthMask(true)
 }
}
export const palette=(...a)=>a.flatMap(rgb)
