import hero from './kite.js'
import scenery from './transit.js'
import boroughs from './boroughs.js'
import roofs from './roofkit.js'
import skySource from './cumulus.jpg'
export const {PI,sin,cos,abs,sqrt,min,max,hypot}=Math, tau=2*PI
export const clamp=(u,a=0,b=1)=>min(b,max(a,u)), mix=(a,b,t)=>a+(b-a)*t
export const unit=([x,y,z],d=hypot(x,y,z)||1)=>[x/d,y/d,z/d]
export const mul=([x,y,z],k)=>[x*k,y*k,z*k]
export const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]]
export const sub=(a,b)=>add(a,b,-1)
export const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const V=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
export const tint=n=>[n>>16&255,n>>8&255,n&255].map(x=>x/255)
const zero=[0,0,0],up=[0,1,0],one=[1,1,1]
export function tf(p=zero,rot=zero,s=1){
 const [x,y,z]=rot,u=cos(x),v=sin(x),c=cos(y),d=sin(y),a=cos(z),b=sin(z)
 const m=[[a*c+b*v*d,b*u,-a*d+b*v*c],[a*v*d-b*c,a*u,b*d+a*v*c],[u*d,-v,u*c],p]
 if(s!==1)for(let j=0;j<3;j++)m[j]=mul(m[j],s[j]??s)
 return m
}
export function dir(m,p){return add(add(mul(m[0],p[0]),m[1],p[1]),m[2],p[2])}
export function point(m,p){return add(m[3],dir(m,p))}
export function link(parent,local){return [dir(parent,local[0]),dir(parent,local[1]),dir(parent,local[2]),point(parent,local[3])]}
export function camera(eye,at,fov,aspect,roll=0){
 const f=unit(sub(at,eye)),right=unit(cross(up,f)),r=unit(add(right,cross(f,right),roll)),u=cross(f,r)
 const h=1/Math.tan(fov*.5),w=h/aspect
 const project=p=>{let v=sub(p,eye),z=dot(v,f);return [.5+.5*w*dot(v,r)/z,.5-.5*h*dot(v,u)/z,z]}
 return {eye,f,r,u,h,w,project}
}
const common=`
precision highp float;
uniform vec3 eye,right,topV,front,city,neon,haze,grade,gear;
uniform vec2 view;
uniform float night,clock;
vec4 project(vec3 p){
 vec3 v=p-eye;float z=dot(v,front);
 return vec4(dot(right,v)*view.x,dot(topV,v)*view.y,1.00063*z-.20006,z);
}`
const vs=common+`
attribute vec3 pos,nrm,xAxis,yAxis,zAxis,offset;
attribute vec4 color,custom;
varying vec4 col;
varying vec3 world,local;
varying vec2 info;
void main(){
 vec3 p=pos.x*xAxis+pos.y*yAxis+pos.z*zAxis+offset;
 vec3 n=normalize(nrm.x*xAxis/dot(xAxis,xAxis)+nrm.y*yAxis/dot(yAxis,yAxis)+nrm.z*zAxis/dot(zAxis,zAxis));
 gl_Position=project(p);world=p;local=pos;
 vec3 c=color.rgb;
 float m=floor(color.a+.5),variant=floor(custom.w+.5),light=max(dot(n,vec3(.46,.72,.52)),0.);
 vec3 v=normalize(eye-p);
 float edge=1.-abs(dot(n,v));
 float rim=edge*edge*edge;
 if(m==4.)c=gear;
 if(m==7.)c=variant==4.?custom.rgb:city;
 if(m==8.)c=neon;
 if(variant==1.)c=custom.rgb;
 vec3 sun=vec3(1.,.84,.67);
 vec3 shade=mix(vec3(.44,.39,.72),vec3(.89,.98,1.07),n.y*.5+.5);
 vec3 base=c*(shade+light*sun*.46)+vec3(.023,.007,.048);
 if(m==1.||m==3.||m==6.||m==5.){
    vec3 refl=reflect(-v,n);
    float a=smoothstep(-.33,.5,refl.y);
    base+=mix(vec3(.0,.0,.06),vec3(.11,.22,.29),a);
    base+=.26*sun*pow(max(0.,dot(v,reflect(-vec3(.43,.65,.62),n))),12.);
    if(m==3.)base+=mix(vec3(.36,.01,.21),vec3(.05,.54,.65),a)*(.36+rim*.64);
 }
 base+=rim*sun*(.06+light*.36);
 base*=mix(vec3(1.),grade,clamp(length(p-eye)*.075,.25,1.));
 if(m==2.||m==8.)base=c*1.13+vec3(.04);
 if(variant==2.)base=custom.rgb*(.57+.28*light)+rim*.51;
 if(variant==3.)base=custom.rgb;
 if(m==6.)base=mix(base,city,.07);
 col=vec4(base,m);
 float dist=length(p-eye);
 info=vec2(clamp((dist-16.)/242.,0.,1.),dist);
}`
const fs=common+`
varying vec4 col;
varying vec3 world,local;
varying vec2 info;
void main(){
 vec3 c=col.rgb;
 float bands=fract((world.y+22.)*.067);
 // WebGL 1 interpolates material tags even when all three corners
 // agree. Quantise before branching to avoid speckle on mobile GPUs.
 float m=floor(col.a+.5);
 if(info.y>8.&&m!=2.&&m!=8.)c*=.81+.19*smoothstep(0.,.24,bands);
 if(m==6.||m==5.){
   vec2 q=vec2(local.x+local.z,local.y);
   vec2 uv=q*vec2(.48,.33);
   if(m==5.)uv*=1.7;
   vec2 b=fract(uv);
   float panes=step(.075,b.x)*step(.23,b.y);
   float code=fract((floor(uv.x)*.36+floor(uv.y)*.73)*9.713);
   c*=.49+.49*panes;
   if(m==6.){
     c+=vec3(.15,.11,.16)*step(.29,code)*panes;
     c=mix(c,mix(neon,vec3(1.,.82,.49),.69),panes*step(.78-night*.13,code)*step(b.y,.8));
   }
 }
 if(m==9.){
    vec2 b=abs(fract(local.xz*vec2(.5,.25))-.5);
    c+=vec3(.09,.12,.14)*(.6+.4*step(2.,abs(local.x)));
    c*=.75+.25*step(max(b.x,b.y),.492);
    c+=vec3(.13,.11,.12)*step(.46,b.y)*step(.4,b.x);
 }
 if(m==10.)c+=.05*step(.5,fract((local.x+local.y)*24.));
 if(m==11.)c=mix(vec3(.15,.06,.19),vec3(1.,.26,.26),step(.49,fract(local.x*.64+local.y*.31)));
 float k=info.x;
 vec3 fog=mix(haze,vec3(.47,.42,.71)*grade,clamp((-world.y-6.)*.013,0.,.87));
 float below=clamp((-world.y-14.)*.026,0.,1.);
 c=mix(c,fog,clamp(k*(1.29-.38*k)+below*.81,0.,.987));
 gl_FragColor=vec4(c,1.);
}`
const skyVS=common+`
attribute vec2 pos;varying vec3 ray;
void main(){ray=front+right*(pos.x/view.x)+topV*(pos.y/view.y);gl_Position=vec4(pos,.99999,1.);}`
const skyFS=common+`
uniform sampler2D sky;varying vec3 ray;
void main(){
 vec3 d=normalize(ray);
 vec2 uv=vec2(.415+.38*atan(d.x,d.z),.493-.612*asin(d.y));
 vec3 c=texture2D(sky,uv).rgb;
 float lum=dot(c,vec3(.28,.52,.2));
 vec3 noct=mix(vec3(.065,.058,.221),haze,pow(lum,2.2))+.16*c.bgr;
 c=mix(c*grade,noct,night);
 gl_FragColor=vec4(c,1.);
}`
const fxVS=common+`
attribute vec3 pos,tex;attribute vec4 color;
varying vec4 col;varying vec3 uv;
void main(){gl_Position=project(pos);col=color;uv=tex;}`
const fxFS=`precision mediump float;
varying vec4 col;varying vec3 uv;
void main(){
 float t=clamp(1.-dot(uv.xy,uv.xy),0.,1.);
 gl_FragColor=vec4(col.rgb,col.a*(uv.z>.5?t*t:1.));
}`
function decode(asset){
 const raw=Uint8Array.from(atob(asset.d),c=>c.charCodeAt(0)),view=new DataView(raw.buffer),n=asset.n
 const verts=new Float32Array(n*10)
 for(let i=0;i<n;i++){
   for(let j=0;j<3;j++){
     verts[i*10+j]=asset.s*view.getInt16(i*13+j*2,true)
     verts[i*10+j+3]=view.getInt8(i*13+6+j)/127
     verts[i*10+j+6]=raw[i*13+j+9]/255
   }
   verts[i*10+9]=raw[i*13+12]
 }
 return {verts,idx:new Uint16Array(raw.buffer.slice(n*13))}
}
export {hero}
export class Engine{
 constructor(canvas){
  this.canvas=canvas
  this.assets={...hero,...roofs,...boroughs,...scenery}
  this.data=new Float32Array(131072)
  this.sky=new Image()
  this.init()
  this.sky.onload=()=>this.texture()
  this.sky.src=skySource
 }
 init(){
  const gl=this.gl=this.canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'})
  if(!gl)throw Error('WebGL is unavailable')
  const ext=this.ext=gl.getExtension('ANGLE_instanced_arrays')
  const program=(v,f,attribs)=>{
    const p=gl.createProgram()
    for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      let shader=gl.createShader(type)
      gl.shaderSource(shader,src);gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(p,shader);gl.deleteShader(shader)
    }
    attribs.forEach((a,i)=>gl.bindAttribLocation(p,i,a))
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
    const uniforms={}
    for(const name of 'eye right topV front city neon haze grade gear view night clock'.split(' '))uniforms[name]=gl.getUniformLocation(p,name)
    return {p,uniforms}
  }
  this.main=program(vs,fs,['pos','nrm','color','xAxis','yAxis','zAxis','offset','custom'])
  this.back=program(skyVS,skyFS,['pos'])
  this.fx=program(fxVS,fxFS,['pos','tex','color'])
  function upload(arr,target=gl.ARRAY_BUFFER){
    let b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,arr,gl.STATIC_DRAW);return b
  }
  this.batches={}
  for(const [key,a] of Object.entries(this.assets)){
    const {verts,idx}=decode(a)
    this.batches[key]={v:upload(verts),i:upload(idx,gl.ELEMENT_ARRAY_BUFFER),n:idx.length,buf:new Float32Array(2048),size:0}
  }
  this.quad=upload(new Float32Array([-1,-1,3,-1,-1,3]))
  this.dynamic=gl.createBuffer()
  this.tex=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,this.tex)
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([255,190,143]))
  if(this.sky.naturalWidth)this.texture()
 }
 texture(){
  const gl=this.gl
  gl.bindTexture(gl.TEXTURE_2D,this.tex)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,this.sky)
 }
 begin(cam,palette,t,gear){
  this.cam=cam;this.palette=palette;this.t=t;this.gear=gear
  this.count=0;this.tris=0;this.calls=0
  for(const b of Object.values(this.batches))b.size=0
 }
 draw(key,m,c=zero,mode=0){
  let b=this.batches[key],j=b.size*16
  if(j>=b.buf.length){const f=new Float32Array(b.buf.length*2);f.set(b.buf);b.buf=f}
  for(let k=0;k<4;k++)b.buf.set(m[k],j+k*3)
  b.buf.set(c,j+12);b.buf[j+15]=mode;b.size++
  return m
 }
 put(key,p,r,s,c,mode){return this.draw(key,tf(p,r,s),c,mode)}
 vertex(p,c,a,u=0,v=0,g=0){
   let j=this.count,d=this.data
   if(j+10>d.length){this.data=new Float32Array(d.length*2);this.data.set(d);d=this.data}
   d[j]=p[0];d[j+1]=p[1];d[j+2]=p[2];d[j+3]=u;d[j+4]=v;d[j+5]=g
   d[j+6]=c[0];d[j+7]=c[1];d[j+8]=c[2];d[j+9]=a
   this.count+=10
 }
 patch(p,q,r,s,c,a,b=a,soft=0){
   this.vertex(p,c,a,-1,-1,soft);this.vertex(q,c,a,1,-1,soft);this.vertex(r,c,b,1,1,soft)
   this.vertex(p,c,a,-1,-1,soft);this.vertex(r,c,b,1,1,soft);this.vertex(s,c,b,-1,1,soft)
 }
 line(p,q,w,c,a=1,b=a){
   const n=mul(unit(cross(sub(p,q),this.cam.f)),w*.5)
   this.patch(add(p,n),sub(p,n),sub(q,n),add(q,n),c,a,b)
 }
 halo(p,w,c,a=.35,y=w,horizontal=false){
   const u=mul(horizontal?[1,0,0]:this.cam.r,w),v=mul(horizontal?[0,0,1]:this.cam.u,y)
   this.patch(sub(sub(p,u),v),sub(add(p,u),v),add(add(p,u),v),add(sub(p,u),v),c,a,a,1)
 }
 show(){
   const {gl:g,ext,cam,palette:p}=this
   const use=({p:prog,uniforms:l})=>{
      g.useProgram(prog)
      g.uniform3fv(l.eye,cam.eye);g.uniform3fv(l.right,cam.r);g.uniform3fv(l.topV,cam.u);g.uniform3fv(l.front,cam.f)
      g.uniform2f(l.view,cam.w,cam.h)
      for(const name of ['city','neon','grade','haze'])g.uniform3fv(l[name],p[name])
      g.uniform3fv(l.gear,this.gear);g.uniform1f(l.clock,this.t);g.uniform1f(l.night,p.night)
   }
   const attr=(i,n,stride,offset=0)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,stride,offset)}
   g.viewport(0,0,g.drawingBufferWidth,g.drawingBufferHeight)
   g.clear(g.DEPTH_BUFFER_BIT)
   g.disable(g.DEPTH_TEST);g.disable(g.BLEND)
   use(this.back);g.bindBuffer(g.ARRAY_BUFFER,this.quad);attr(0,2,8)
   g.drawArrays(g.TRIANGLES,0,3)
   use(this.main);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL)
   for(const b of Object.values(this.batches)){
     if(!b.size)continue
     g.bindBuffer(g.ARRAY_BUFFER,b.v);attr(0,3,40);attr(1,3,40,12);attr(2,4,40,24)
     g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b.i)
     this.tris+=b.size*b.n/3
     this.calls++
     if(ext){
       g.bindBuffer(g.ARRAY_BUFFER,this.dynamic);g.bufferData(g.ARRAY_BUFFER,b.buf.subarray(0,b.size*16),g.STREAM_DRAW)
       for(let i=0;i<5;i++){attr(3+i,i===4?4:3,64,12*i);ext.vertexAttribDivisorANGLE(3+i,1)}
       ext.drawElementsInstancedANGLE(g.TRIANGLES,b.n,g.UNSIGNED_SHORT,0,b.size)
     }else for(let k=0;k<b.size;k++){
       for(let i=0;i<5;i++){
         const j=k*16+i*3
         g.vertexAttrib4f(3+i,b.buf[j],b.buf[j+1],b.buf[j+2],b.buf[j+3]||0)
       }
       g.drawElements(g.TRIANGLES,b.n,g.UNSIGNED_SHORT,0)
     }
   }
   if(ext)for(let i=3;i<8;i++){g.disableVertexAttribArray(i);ext.vertexAttribDivisorANGLE(i,0)}
   if(this.count){
     use(this.fx);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)
     g.depthMask(false);g.bindBuffer(g.ARRAY_BUFFER,this.dynamic);g.bufferData(g.ARRAY_BUFFER,this.data.subarray(0,this.count),g.STREAM_DRAW)
     attr(0,3,40);attr(1,3,40,12);attr(2,4,40,24)
     g.drawArrays(g.TRIANGLES,0,this.count/10)
     g.depthMask(true)
   }
   g.disableVertexAttribArray(1);g.disableVertexAttribArray(2)
 }
}
