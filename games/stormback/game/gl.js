import {PI,sin,cos,abs,sqrt,clamp,mix} from './surf.js'
import {rigRenderer} from "./rig.js"
export const tau=2*PI
export const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export function unit(a){const d=1/(sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1);return [a[0]*d,a[1]*d,a[2]*d]}
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const white=0xfff6ce,ink=0x101533,gold=0xffb536
export function blend(a,b,t){return (mix(a>>16,b>>16,t)<<16)|(mix(a>>8&255,b>>8&255,t)<<8)|(mix(a&255,b&255,t)|0)}
export function frame(p,yaw=0,pitch=0,roll=0,k=1){
 const y=cos(yaw),s=sin(yaw),c=cos(pitch),u=sin(pitch),r=cos(roll),t=sin(roll)
 return (a,b,d)=>{
   const x=a*r-b*t,h=b*r+a*t,z=d*c-h*u
   return [p[0]+k*(x*y+z*s),p[1]+k*(h*c+d*u),p[2]+k*(z*y-x*s)]
 }
}
export const rgb=c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255]
const Y=[0,1,0],Z=[0,0,1]
const circles=[]
export function circle(n){
 return circles[n]??=Array.from({length:n},(_,i)=>[sin(tau*i/n),cos(tau*i/n)])
}
// One reusable stream for solid meshes, one for additive glow.
// Materials: 0 enamel, 1 emissive, 2 scales, 3 halo, 4 spray, 5 dark inlay, 6 unlit.
export class Mesh{
 constructor(cap=65536){this.n=0;this.allocate(cap)}
 allocate(cap){let f=new Float32Array(cap*9);if(this.a)f.set(this.a);this.a=f;this.u=new Uint32Array(f.buffer)}
 v(p,c,m,n=Y,x=0,y=0){
   if(this.n===this.a.length)this.allocate(this.n*2/9)
   const a=this.a,i=this.n
   a[i]=p[0];a[i+1]=p[1];a[i+2]=p[2];a[i+3]=n[0];a[i+4]=n[1];a[i+5]=n[2]
   this.u[i+6]=((c&255)<<16)|(c&65280)|(c>>16)|(m<<24);a[i+7]=x;a[i+8]=y;this.n=i+9
 }
 tri(p,q,r,c,m=0,b=c,d=c){
   const n=m?Y:unit(cross(sub(q,p),sub(r,p)))
   this.v(p,c,m,n);this.v(q,b,m,n);this.v(r,d,m,n)
 }
 quad(p,q,r,s,c,m=0,b=c,d=b,e=d){
   const n=m?Y:unit(cross(sub(q,p),sub(s,p)))
   this.v(p,c,m,n,-1,-1);this.v(q,b,m,n,1,-1);this.v(r,d,m,n,1,1)
   this.v(p,c,m,n,-1,-1);this.v(r,d,m,n,1,1);this.v(s,e,m,n,-1,1)
 }
 strip(p,q,c,m=0,end=c){
   for(let i=0;i<p.length;i++){
     const j=(i+1)%p.length
     this.quad(p[i],p[j],q[j],q[i],c,m,c,end,end)
   }
 }
 rod(a,b,w,h,c,res=7,m=0,e=c){
   const d=unit(sub(b,a)),x=unit(cross(d,abs(d[1])>.93?Z:Y)),y=cross(x,d),p=[],q=[]
   for(const [u,v] of circle(res)){
     const n=[x[0]*u+y[0]*v,x[1]*u+y[1]*v,x[2]*u+y[2]*v]
     p.push(add(a,n,w));q.push(add(b,n,h))
   }
   this.strip(p,q,c,m,e)
 }
 chain(points,radii,c,n=7,m=0){
   let last
   for(let i=0;i<points.length;i++){
     const d=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]))
     const x=unit(cross(d,abs(d[1])>.97?Z:Y)),y=cross(x,d)
     const ring=circle(n).map(([u,v])=>add(add(points[i],x,u*radii[i]),y,v*radii[i]))
     if(i)this.strip(last,ring,Array.isArray(c)?c[i-1]:c,m,Array.isArray(c)?c[i]:c)
     last=ring
   }
 }
 ball(o,w,h,d,c,n=10,l=6,m=0,tf){
   let prev
   for(let j=0;j<=l;j++){
     const y=-cos(PI*j/l),z=sin(PI*j/l)
     const row=circle(n).map(([vx,vz])=>{
       const x=o[0]+vx*z*w,b=o[1]+y*h,f=o[2]+vz*z*d
       return tf?tf(x,b,f):[x,b,f]
     })
     if(j)this.strip(prev,row,c,m)
     prev=row
   }
 }
 glow(cam,o,w,h,c){
   const a=add(o,cam.r,-w),b=add(o,cam.r,w)
   this.quad(add(a,cam.u,-h),add(b,cam.u,-h),add(b,cam.u,h),add(a,cam.u,h),c,3)
 }
}
const vertex=`
attribute vec3 pos,norm;
attribute vec4 color;
attribute vec2 uv;
uniform vec3 eye,right,up,fwd;
uniform vec2 lens;
uniform vec4 atmosphere;
varying vec3 pigment;
varying vec4 data;
void main(){
 vec3 p=pos-eye;
 float z=dot(p,fwd);
 gl_Position=vec4(lens.x*dot(p,right),lens.y*dot(p,up),1.001*z-.32,z);
 float m=floor(color.w*255.+.5);
 vec3 N=norm*sign(dot(norm,-p)+.00001);
 vec3 v=normalize(-p);
 float day=dot(N,vec3(.58,.67,.46));
 float fill=clamp(.52+.38*N.y+.4*day,0.,1.);
 vec3 shade=mix(vec3(.45,.45,.76),vec3(1.16,1.05,.95),fill);
 float rim=1.-max(0.,dot(N,v));
 float shine=pow(max(0.,dot(N,normalize(v+vec3(.58,.67,.46)))),22.);
 vec3 clr=color.rgb*shade+vec3(.99,.48,.21)*(rim*rim*.6*max(0.,day+.22)+.23*shine)
    +vec3(.28,.7,.92)*rim*rim*.28*max(.0,-N.x);
 clr+=atmosphere.w*vec3(.24,.48,.75)*(.5+N.y*.5);
 if(m>0.5&&abs(m-2.)>.1)clr=color.rgb;
 float fog=smoothstep(27.,270.,z);
 pigment=mix(clr,atmosphere.rgb,.9*fog);
 data=vec4(uv,m,fog);
}`
const fragment=`
precision mediump float;
varying vec3 pigment;
varying vec4 data;
void main(){
 vec3 c=pigment;
 if(abs(data.z-2.)<.2){
   vec2 p=data.xy;
   float side=abs(p.x-12.);
   float spine=min(p.x,24.-p.x);
   float flow=sin(2.1*p.y+spine*.24);
   p.y+=.21*cos(spine*1.7)+.042*flow;
   float layer=floor(p.y);
   float x=abs(fract(p.x+.28*mod(layer,2.))-.5);
   float y=fract(p.y);
   float edge=x*(.46+x*1.3);
   if(y<edge){x=.5-x;y+=1.;}
   float v=clamp(y-x*(.46+x*1.3),0.,1.);
   float lip=1.-smoothstep(.017,.07,v);
   float gold=1.-smoothstep(.004,.025,v);
   float fleck=fract(sin(layer*2.8+floor(spine)*5.64)*37.);
   float tone=.97-.23*v+.19*fleck-.37*x;
   vec3 scale=c*tone+vec3(.09,.13,.18)*(lip+.3*flow)-vec3(.12,.23,.21)*gold;
   float seam=abs(spine-.42-.15*cos(p.y*3.14159));
   float crest=1.-smoothstep(.026,.055,seam);
   float dotline=max(0.,1.-length(vec2(spine*.75,fract(p.y*.5)-.5))*4.);
   scale+=vec3(.39,.28,.10)*crest+vec3(.18,.46,.41)*dotline;
   c=mix(c,scale,1.-smoothstep(.04,.45,data.w));
 }else if(data.z>7.5){
   float x=abs(data.x),z=data.y;
   float mid=abs(fract(z)-.5);
   float joint=smoothstep(.445,.494,mid);
   float board=abs(fract(4.*x)-.5);
   float seam=smoothstep(.46,.5,board);
   float trim=1.-smoothstep(.009,.018,abs(x-.796));
   float inlay=abs(fract(.25*z+.25)-.5)*.68;
   float mark=1.-smoothstep(.012,.022,abs(x-inlay));
   float gloss=.087*cos(z*3.14+x*32.)+.04*sin(71.*x+z*7.);
   vec3 alloy=vec3(1.,.69,.22);
   if(abs(data.z-11.)<.2){
     float heat=abs(fract(3.*x+.21*sin(z*3.14+x*6.))-.5);
     c=c*.69+vec3(1.,.29,.03)*(.4*heat+smoothstep(.46,.5,heat));
   }else if(abs(data.z-12.)<.2||abs(data.z-13.)<.2){
     gloss=.18*sin(z*3.1+x*17.)*cos(24.*x-z*2.08);
     alloy=vec3(.68,.93,1.);
     seam*=.41;
   }
   vec3 wood=c*(1.+gloss-.39*joint-.36*seam);
   wood+=alloy*(.63*trim+.32*mark+.074*smoothstep(.61,.86,x));
   c=mix(c,wood,1.-smoothstep(.06,.61,data.w));
 }else if(abs(data.z-3.)<.2){
   float r=max(0.,1.-length(data.xy));
   c*=r*r*.72*(1.-data.w);
 }else if(abs(data.z-4.)<.2)c*=1.-abs(data.x);
 gl_FragColor=vec4(c,1.);
}`
const skyV=`attribute vec2 p;varying vec2 uv;void main(){uv=p;gl_Position=vec4(p,1.,1.);}`
const skyF=`
precision mediump float;
varying vec2 uv;
uniform sampler2D sky;
uniform vec4 pan;
uniform vec4 atmosphere;
uniform float ready,aspect;
uniform vec4 season;
uniform vec3 dusk;
void main(){
 vec2 v=vec2(uv.x,-uv.y)*pan.xy+pan.zw;
 vec3 c=texture2D(sky,v).rgb;
 c=mix(mix(vec3(.96,.42,.38),vec3(.22,.09,.45),abs(v.y-.47)*2.),c,ready);
 float zone=season.x;
 vec2 q=uv*vec2(aspect,1.);
 float r=dot(uv,uv);
 float lum=dot(c,vec3(.26,.65,.09));
 vec3 mist=atmosphere.rgb;
 if(zone==1.){
   c=mix(c,vec3(c.b*.79,c.r*.93,c.g*1.02),.55);
   c+=vec3(.22,.17,.1)*smoothstep(-.55,.63,uv.y);
 }else if(zone==2.){
   c=c*vec3(.79,.93,1.01)+vec3(.12,.36,.44)*(.71+.24*uv.y);
   float streak=sin(uv.x*42.+season.y+uv.y*27.)*.5+.5;
   c+=.069*pow(streak,5.)*smoothstep(.43,1.,abs(uv.y));
 }else if(zone==3.){
   float hot=clamp(.43-uv.y,0.,1.);
   c=c*vec3(1.,.74,.83)+vec3(.27,.067,.008)*hot;
 }else if(zone==4.){
   float wave=uv.y-.53+.24*sin(uv.x*3.1+season.y*.32)+.12*sin(4.3*uv.x+season.y*.6);
   c+=vec3(.035,.32,.26)*(.5+.5*sin(uv.x*12.+season.y*.44))*max(0.,1.-abs(wave)*2.6);
 }else if(zone==5.){
   c=mix(vec3(.025,.16,.35),vec3(.46,.97,1.),lum)+vec3(.0,.05,.13)*uv.y;
   c+=vec3(.3,.54,.68)*pow(max(0.,sin(9.*uv.x+uv.y*4.+season.y*.48)),4.)*.18;
 }else if(zone==6.||zone==7.){
   vec2 sun=q-vec2(.24+.13*sin(season.y*.08),.39-.05*season.z);
   float x=length(sun);
   float radius=zone==6.?.183:.234;
   float corona=1.-smoothstep(0.,.47,abs(x-radius));
   vec3 l=zone==6.?vec3(.74,.49,1.):vec3(1.,.56,.08);
   c=mix(c,zone==6.?vec3(.058,.027,.18):vec3(.21,.052,.18),.34);
   c+=l*corona*corona*.8;
   c=mix(c,vec3(.085,.029,.154),.94*(1.-smoothstep(radius-.006,radius,x))*(1.-season.w));
   c+=vec3(1.,.91,.46)*max(0.,1.-abs(x-radius)*126.);
 }
 c=mix(c,dusk,season.z*.24);
 c=mix(c,mist,.09*(1.-uv.y));
 c+=vec3(.34,.23,.11)*season.w;
 c*=1.04-.135*r;
 c+=vec3(.41,.60,.85)*atmosphere.w;
 gl_FragColor=vec4(c,1.);
}`
export function renderer(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
 if(!gl)throw Error('Enable WebGL in your browser to ride.')
 function program(v,f){
   const p=gl.createProgram()
   for(const [kind,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
     const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s)
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
     gl.attachShader(p,s);gl.deleteShader(s)
   }
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   const u={},a={}
   for(const name of ['eye','right','up','fwd','lens','pan','atmosphere','ready','season','dusk','aspect'])u[name]=gl.getUniformLocation(p,name)
   for(const name of ['p','pos','color','norm','uv'])a[name]=gl.getAttribLocation(p,name)
   return {p,u,a}
 }
 const models=rigRenderer(gl,program)
 const solid=program(vertex,fragment),sky=program(skyV,skyF)
 const buf=gl.createBuffer(),bg=gl.createBuffer(),tex=gl.createTexture()
 gl.bindBuffer(gl.ARRAY_BUFFER,bg);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([30,35,105]))
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 for(const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,side,gl.CLAMP_TO_EDGE)
 let current='',loaded=0
 const base=new Mesh(110000),fx=new Mesh(16000)
 base.models=[]
 const skin=base.skin=new Mesh(8192),elements=gl.createBuffer()
 skin.indices=new Uint16Array(48000)
 skin.count=0
 function attribute(i,n,d,b=false){
   gl.enableVertexAttribArray(i)
   gl.vertexAttribPointer(i,n,b?gl.UNSIGNED_BYTE:gl.FLOAT,b,36,d)
 }
 function draw(mesh){
   gl.bufferData(gl.ARRAY_BUFFER,mesh.a.subarray(0,mesh.n),gl.STREAM_DRAW)
   gl.drawArrays(gl.TRIANGLES,0,mesh.n/9)
   mesh.n=0
 }
 function render(cam,g,flash){
   const {b}=g.path
   if(current!==b.sky){
     current=b.sky;const img=new Image(),url=current
     img.onload=()=>{if(current===url){gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);loaded=1}}
     img.src=current
   }
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.clear(gl.DEPTH_BUFFER_BIT)
   gl.disable(gl.DEPTH_TEST)
   gl.useProgram(sky.p)
   gl.bindBuffer(gl.ARRAY_BUFFER,bg)
   gl.enableVertexAttribArray(sky.a.p);gl.vertexAttribPointer(sky.a.p,2,gl.FLOAT,false,0,0)
   const h=Math.min(.47,.365/cam.fy*1.72),w=Math.min(.47,h*cam.aspect*.56)
   gl.uniform4f(sky.u.pan,w,h,clamp(.53+cam.f[0]*.26+.016*sin(g.t*.4),w,1-w),clamp(.492-cam.f[1]*.37,h,1-h))
   gl.uniform1f(sky.u.aspect,cam.aspect)
   gl.uniform1f(sky.u.ready,loaded)
   const light=[...rgb([0xffacac,0xffb7ba,0x89b3f4,0xff8560,0x7178ca,0x8dd3eb,0xb189ee,0xffaf6a][g.path.zone??[0,4,3][g.path.level]]),flash]
   const zone=g.path.zone??[0,4,3][g.path.level]
   const day=.5-.5*cos(g.s*.00132+((g.path.id||0)%8)*.74)
   gl.uniform4f(sky.u.season,zone,g.t,day,g.result==='crown'?clamp((g.outro||0)*.67):0)
   gl.uniform3fv(sky.u.dusk,rgb([0x5b3b96,0xff6891,0x154198,0x370462,0x1f3187,0x005397,0x300e59,0x9f2704][zone]))
   gl.uniform4fv(sky.u.atmosphere,light)
   gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(sky.a.p)
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
   const {a,u,p}=solid
   gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
   gl.uniform3fv(u.eye,cam.eye);gl.uniform3fv(u.right,cam.r);gl.uniform3fv(u.up,cam.u);gl.uniform3fv(u.fwd,cam.f)
   gl.uniform2f(u.lens,cam.fy/cam.aspect,cam.fy);gl.uniform4fv(u.atmosphere,light)
   attribute(a.pos,3,0);attribute(a.norm,3,12);attribute(a.color,4,24,true);attribute(a.uv,2,28)
   if(skin.n){
     gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements)
     gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,skin.indices.subarray(0,skin.count),gl.STREAM_DRAW)
     gl.bufferData(gl.ARRAY_BUFFER,skin.a.subarray(0,skin.n),gl.STREAM_DRAW)
     gl.drawElements(gl.TRIANGLES,skin.count,gl.UNSIGNED_SHORT,0)
     skin.n=skin.count=0
   }
   draw(base)
   models(base.models,cam,g,light)
   gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
   attribute(a.pos,3,0);attribute(a.norm,3,12);attribute(a.color,4,24,true);attribute(a.uv,2,28)
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);draw(fx)
   gl.depthMask(true);gl.disable(gl.BLEND)
 }
 return {base,fx,render}
}
