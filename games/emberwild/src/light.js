const vert=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec3 rgb;
layout(location=3) in vec2 kind;
layout(location=4) in mat4 tr;
layout(location=8) in vec4 tint;
uniform vec3 center,eye,sun,side,up,forward;
uniform vec4 lens;
uniform float time;
out vec3 color,pos,N,shadow;
// IDs and flash are constant across an entire primitive. Interpolation can
// perturb even a constant on mobile GPUs and flicker between materials.
flat out highp int materialId;
flat out float flash;
out float haze;
void main(){
 vec3 w=(tr*vec4(p,1.)).xyz;
 int mat=int(round(kind.x));
 if(mat==3||mat==4){
  float wave=sin(w.x*1.4+w.z*.77+time*2.2)+.47*sin(w.z*2.9-time*3.);
  w.x+=wave*(mat==3?.078:.017)*clamp(p.y,0.,1.8);
  w.y+=wave*.025;
 }
 pos=w;
 N=normalize(mat3(tr)*n);
 color=rgb*tint.rgb*kind.y;
 materialId=mat;flash=tint.a;
 vec3 sf=w-center;
 vec3 sx=vec3(.6,0.,-.8),sy=cross(sun,sx);
 vec3 light=vec3(dot(sx,sf),dot(sy,sf),-.46*dot(sun,sf))/lens.w;
 shadow=light*.5+.5;
 #ifdef DEPTH
 gl_Position=vec4(light,1.);
 #else
 vec3 d=w-eye; float z=dot(d,forward);
 gl_Position=vec4(dot(d,side)*lens.x,dot(d,up)*lens.y,z*1.002-.2,z);
 haze=smoothstep(lens.z*.98,lens.z*2.38,z);
 #endif
}`
const frag=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform vec3 sun,eye,mist,water,flare;
uniform sampler2DShadow depth;
uniform sampler2D grain;
uniform float time,quality;
in vec3 color,pos,N,shadow;
flat in highp int materialId;
flat in float flash;
in float haze;
out vec4 outColor;
void main(){
 vec3 n=normalize(N);vec3 v=normalize(eye-pos);
 float nl=dot(n,sun);
 vec3 q=shadow;
 q.z-=.0015+.0014*(1.-nl);
 float lit=1.;
 if(quality>0.&&max(abs(q.x-.5),abs(q.y-.5))<.498){
  lit=texture(depth,q);
  if(quality>1.){
   vec3 e=vec3(.00081,-.00081,0.);
   lit=(lit+texture(depth,q+e.xyz)+texture(depth,q+e.yxz)+texture(depth,q+e.xxz)+texture(depth,q+e.yyz))*.2;
  }
 }
 int m=materialId;
 float f=pow(1.-max(0.,dot(n,v)),3.);
 float spec=max(0.,dot(n,normalize(v+sun)));
 vec3 base=color;
 vec2 uv=(pos.xz+pos.y*vec2(.47,.24));
 if(m==6){
   vec2 r=texture(grain,pos.xz*vec2(.019,.073)+time*.013).rg;
   float a=texture(grain,uv*vec2(.015,.069)+.048*r-time*.009).b;
   vec3 sea=water*(.48+.49*a+.24*r.x+lit*.12);
   float foam=smoothstep(.71,.83,a)*(.25+.57*r.y);
   sea+=vec3(.51,.88,1.)*(foam+.07*r.y+.089*pow(1.-abs(.5-r.x),9.));
   base=mix(sea,mist,f*.73);
 }else{
   float sunbeam=texture(grain,uv*.011+vec2(time*.002,0)).r;
   vec2 d=texture(grain,uv*.091).gb;
   if(m==5){
     base*=.82+d.y*.29+smoothstep(.61,.82,d.x)*.14;
     base*=vec3(.82,.91,1.)+.21*smoothstep(.37,.59,sunbeam);
   }
   float leaf=m==3||m==4?1.:0.;
   float facing=max(.0,nl*.72+.28);
   vec3 fill=vec3(.4,.45,.62)+max(n.y,0.)*vec3(.16,.16,.13);
   vec3 diffuse=fill+vec3(.67,.58,.375)*lit*facing;
   base=base*diffuse+(.06+.17*leaf)*vec3(1.,.84,.54)*f*max(.12,n.y+.18);
   base+=vec3(1.,.71,.39)*pow(spec,m==1?23.:11.)*lit*(m==1?.63:.053);
   if(m==2)base=color*1.1+vec3(.066);
   base+=vec3(1.,.31,.02)*.15/(.3+dot(pos-flare,pos-flare));
   if(m==5) base+=vec3(.1,.057,.016)*smoothstep(.54,.8,sunbeam);
   if(m==7)base=color;
   if(m==8||m==9){
     // A warm studio bounce keeps faces readable under the orchard canopy.
     float sunSide=smoothstep(-.48,.82,nl)*(.38+.62*lit);
     vec3 bounce=mix(vec3(.73,.64,.68),vec3(.77,.8,.95),n.y*.5+.5);
     vec3 wrap=bounce+sunSide*vec3(.37,.31,.18);
     vec3 edge=vec3(1.,.74,.45)*f*(.09+.15*max(0.,n.y));
     base=m==9?color*(.91+.11*sunSide):color*wrap+edge+pow(spec,22.)*lit*.044;
   }
 }
 base=mix(base,vec3(1.,.92,.68),max(0.,flash));
 outColor=vec4(mix(base,mist,haze*.917),min(1.,1.+flash));
}`
const vs=`#version 300 es
out vec2 uv;
void main(){uv=vec2(gl_VertexID<<1&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,.9999,1.);}`
const fs=`#version 300 es
precision highp float;
in vec2 uv;out vec4 o;
uniform vec3 mist;
void main(){o=vec4(mist*vec3(.79+.24*uv.y,.87+.15*uv.y,1.),1.);}`
const sun=[.492,Math.sqrt(1-.615*.615),.369]
export function rgb(hex){
 if(Array.isArray(hex))return hex
 let x=parseInt(hex,16);return [(x>>16)/255,(x>>8&255)/255,(x&255)/255]
}
export function matrix(x=0,y=0,z=0,a=0,s=1,b=0,c=0,sy=s,sz=s,parent){
 const A=Math.sin(a),B=Math.cos(a),C=Math.sin(b),D=Math.cos(b),E=Math.sin(c),F=Math.cos(c)
 const t=[s*(B*F+A*C*E),s*D*E,s*(B*C*E-A*F),0,sy*(A*C*F-B*E),sy*D*F,sy*(A*E+B*C*F),0,sz*A*D,-sz*C,sz*B*D,0,x,y,z,1]
 if(parent)for(let i=0;i<16;i+=4){
  const a=t[i],b=t[i+1],c=t[i+2]
  for(let j=0;j<3;j++)t[i+j]=a*parent[j]+b*parent[j+4]+c*parent[j+8]+(i===12?parent[j+12]:0)
 }
 return t
}
export function decode(name){
 const b=atob(window.files[name]),u=new Uint8Array(b.length)
 for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i)
 return u
}
export function engine(canvas){
 const g=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:false,powerPreference:'default'})
 if(!g)throw Error('WebGL 2 is required. Enable hardware graphics and reopen Emberwild.')
 const programs=[]
 function program(v,f){
  const a=g.createProgram()
  for(let [t,s]of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){
   const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h)
   if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h))
   g.attachShader(a,h)
  }
  g.linkProgram(a);if(!g.getProgramParameter(a,g.LINK_STATUS))throw Error(g.getProgramInfoLog(a))
  let u={program:a}
  for(const k of 'center eye sun side up forward lens time quality mist water flare depth grain'.split(' '))u[k]=g.getUniformLocation(a,k)
  programs.push(a);return u
 }
 const paint=program(vert,frag),cast=program(vert.replace('\n','\n#define DEPTH\n'),'#version 300 es\nprecision highp float;void main(){}'),sky=program(vs,fs)
 const shadow=g.createTexture(),frame=g.createFramebuffer()
 g.bindTexture(g.TEXTURE_2D,shadow)
 g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,1024,1024)
 for(const [p,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,p,v)
 g.bindFramebuffer(g.FRAMEBUFFER,frame)
 g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,shadow,0)
 g.drawBuffers([g.NONE]);g.readBuffer(g.NONE)
 const canCast=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE
 g.bindFramebuffer(g.FRAMEBUFFER,null)
 const tex=g.createTexture(),noise=new Uint8Array(256*256*4)
 let r=34659;const rand=()=>(r=r*16807%2147483647)/2147483647
 for(let j=0;j<3;j++){
  const buf=new Float32Array(65536)
  for(let k=0;k<5;k++){
   const n=1<<k+3,field=Float32Array.from({length:n*n},rand)
   for(let i=0;i<65536;i++){
    const x=(i%256)*n/256,y=(i>>8)*n/256,fx=x%1,fy=y%1
    const a=(x|0),b=(y|0),c=(a+1)%n,d=(b+1)%n
    buf[i]+=((1-fy)*((1-fx)*field[a+n*b]+fx*field[c+n*b])+fy*((1-fx)*field[a+n*d]+fx*field[c+n*d]))*[.46,.25,.15,.08,.06][k]
   }
  }
  for(let i=0;i<65536;i++)noise[i*4+j]=Math.min(255,Math.max(0,Math.round((buf[i]-.5)*399+128)))
 }
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tex)
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,256,256,0,g.RGBA,g.UNSIGNED_BYTE,noise);g.generateMipmap(g.TEXTURE_2D)
 const lib={},instance=g.createBuffer(),ident=matrix(),white=[1,1,1]
 const queue=[],alpha=[]
 function mesh(name,verts,ind,p=[0,0,0],transparent=false,flat=false){
  if(lib[name]){
   let o=lib[name];g.deleteBuffer(o.v);g.deleteBuffer(o.i);g.deleteVertexArray(o.va)
  }
  const va=g.createVertexArray();g.bindVertexArray(va)
  const v=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,new Float32Array(verts),g.STATIC_DRAW)
  const i=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,i);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(ind),g.STATIC_DRAW)
  function slot(i,n,st,d){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,st,d)}
  slot(0,3,44,0);slot(1,3,44,12);slot(2,3,44,24);slot(3,2,44,36)
  g.bindBuffer(g.ARRAY_BUFFER,instance)
  for(let j=4;j<=8;j++){slot(j,4,80,(j-4)*16);g.vertexAttribDivisor(j,1)}
  g.bindVertexArray(null)
  lib[name]={name,va,v,i,len:ind.length,p,transparent,flat,count:0,buf:new Float32Array(80)}
 }
 const bytes=decode('garden.bin'),dv=new DataView(bytes.buffer)
 const jump=dv.getUint32(0,true)+4,meta=JSON.parse(new TextDecoder().decode(bytes.subarray(4,jump)))
 for(let [name,[offset,n,k,p]] of Object.entries(meta)){
  const v=[],idx=[];let a=offset+jump
  for(let i=0;i<n;i++,a+=14){
   for(let j=0;j<6;j+=2)v.push(dv.getInt16(a+j,true)/1800)
   for(let j=6;j<9;j++)v.push(dv.getInt8(a+j)/126)
   for(let j=9;j<14;j++)v.push(bytes[a+j]/(j===12?1:255))
  }
  for(let i=0;i<k;i++,a+=2)idx.push(dv.getUint16(a,true))
  mesh(name,v,idx,p,false,['pebble','flower','bloom','fern','weed','lily','reed','reedmat','gem','moss','kite'].includes(name))
 }
 let lens,center,eye,up,side,forward
 function view(x,y,z,dist,yaw,pitch,fov=1.9){
  center=[x,y,z]
  let s=Math.sin(yaw),c=Math.cos(yaw),a=Math.sin(pitch),b=Math.cos(pitch)
  side=[c,0,-s];forward=[-s*b,-a,-c*b];up=[-s*a,b,-a*c]
  eye=center.map((v,i)=>v-forward[i]*dist);lens=[fov*canvas.height/canvas.width,fov,dist,Math.min(23,dist*.88)]
 }
 function project(x,y,z){
  x-=eye[0];y-=eye[1];z-=eye[2]
  const d=x*forward[0]+y*forward[1]+z*forward[2]
  return [.5+.5*lens[0]*(x*side[0]+z*side[2])/d,.5-.5*lens[1]*(x*up[0]+y*up[1]+z*up[2])/d,d]
 }
 function put(name,t=ident,color=white,fade=0){
  const o=lib[name]
  if(!o)throw Error('Unknown mesh '+name)
  if(!o.count)(o.transparent?alpha:queue).push(o)
  const a=o.count++*20
  if(a>=o.buf.length){let b=new Float32Array(a*2);b.set(o.buf);o.buf=b}
  o.buf.set(t,a);o.buf.set(color,a+16);o.buf[a+19]=fade
  return t
 }
 function joint(name,parent,a=0,b=0,c=0,s=1,h=s,l=s,color=white,flash=0){
  return put(name,matrix(...lib[name].p,a,s,b,c,h,l,parent),color,flash)
 }
 let data=new Float32Array(327680)
 function draw(time,quality,mist,water,flare){
  let k=0,calls=0,tris=0
  for(const items of [queue,alpha])for(const m of items){
   if(k+m.count*20>data.length){let d=new Float32Array(data.length*2+m.count*20);d.set(data);data=d}
   m.offset=k*4;data.set(m.buf.subarray(0,20*m.count),k);k+=20*m.count
  }
  g.bindBuffer(g.ARRAY_BUFFER,instance)
  g.bufferData(g.ARRAY_BUFFER,data.subarray(0,k),g.STREAM_DRAW)
  for(const list of [queue,alpha])for(const m of list){
   g.bindVertexArray(m.va)
   for(let j=4;j<=8;j++)g.vertexAttribPointer(j,4,g.FLOAT,false,80,m.offset+(j-4)*16)
  }
  function setup(u){
   g.useProgram(u.program)
   for(let [key,value] of Object.entries({eye,side,up,forward,sun,center,mist,water,flare}))g.uniform3fv(u[key],value)
   g.uniform4fv(u.lens,lens);g.uniform1f(u.time,time);g.uniform1f(u.quality,canCast?quality:0)
   g.uniform1i(u.grain,1);g.uniform1i(u.depth,0)
  }
  function pass(list,depth){
   for(const m of list){
    if(depth&&m.flat)continue
    g.bindVertexArray(m.va)
    g.drawElementsInstanced(g.TRIANGLES,m.len,g.UNSIGNED_INT,0,m.count)
    calls++;tris+=m.count*m.len/3
   }
  }
  g.enable(g.DEPTH_TEST);g.activeTexture(g.TEXTURE0)
  if(quality&&canCast){
   g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,frame)
   g.viewport(0,0,1024,1024);g.clear(g.DEPTH_BUFFER_BIT);setup(cast);pass(queue,true)
  }
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,shadow)
  g.viewport(0,0,canvas.width,canvas.height);g.clear(g.DEPTH_BUFFER_BIT)
  g.bindVertexArray(null);setup(sky);g.drawArrays(g.TRIANGLES,0,3)
  setup(paint);pass(queue,false)
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false)
  pass(alpha,false);g.disable(g.BLEND);g.depthMask(true)
  for(const list of [queue,alpha]){for(const m of list)m.count=0;list.length=0}
  return {tris,calls,bytes:k*4}
 }
 return {lib,put,joint,mesh,view,draw,project,g,get eye(){return eye}}
}
