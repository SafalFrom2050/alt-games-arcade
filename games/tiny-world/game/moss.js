import {skin,vertexCount,indexCount,lightCount} from './moss-data.js'
import {rows} from './moss-pose.js'
import {rgb} from './mesh.js'
import {clamp,abs} from './yard.js'

export const hats=[0xff3924,0x53be3c,0x9852fc,0x1dbbe8,0xffb21b]
const stride=14
// Unpack once at context creation. No geometry or skinning allocations
// per frame. Both the explorer and conditional equipment use this draw.
export function unpackCourier(){
  const bytes=atob(skin)
  const data=new Float32Array(vertexCount*stride),indices=new Uint16Array(indexCount)
  const light=new Uint16Array(lightCount)
  let pos=0,v=0,f=0,l=0
  const byte=()=>bytes.charCodeAt(pos++)
  const signed=x=>x>127?x-256:x
  const word=()=>((byte()|(byte()<<8))<<16>>16)*.0001
  const code=()=>{
    let x=0
    for(let n=0;n<28;n+=7){
      const b=byte()
      x|=(b&127)<<n
      if(b<128)return x
    }
    throw Error('Bad index')
  }
  function triangles(out,offset,count){
    let acc=0
    for(let i=0;i<count*3;i++){
      const n=code()
      acc+=n&1?-(n+1)/2:n/2
      out[offset++]=v+acc
    }
    return offset
  }
  while(pos<bytes.length){
    const r=byte()/255,g=byte()/255,b=byte()/255,kind=byte()
    const a=byte()*3,k=byte()*3,count=code(),faces=code(),lite=code()
    for(let i=0;i<count;i++){
      let j=(i+v)*stride
      data[j++]=word();data[j++]=word();data[j++]=word()
      const x=signed(byte())/127,y=signed(byte())/127
      const z=1-abs(x)-abs(y)
      const nx=z<0?(1-abs(y))*(x<0?-1:1):x,ny=z<0?(1-abs(x))*(y<0?-1:1):y
      const l=1/Math.hypot(nx,ny,z)
      data[j++]=nx*l;data[j++]=ny*l;data[j++]=z*l
      data[j++]=r;data[j++]=g;data[j++]=b;data[j++]=kind
      data[j++]=a;data[j++]=k;data[j++]=byte()/255;data[j++]=a===k?0:byte()/255
    }
    f=triangles(indices,f,faces)
    l=triangles(light,l,lite)
    v+=count
  }
  if(f!==indices.length||l!==light.length||v!==vertexCount)throw Error('Incomplete explorer mesh')
  return {data,indices,light}
}

const vertex=`
precision highp float;
attribute vec3 point,normal;
attribute vec4 color,links;
uniform vec4 pose[${rows}];
uniform vec3 eye,side,front,up;
uniform vec2 zoom,offset;
uniform vec4 expression;
varying vec3 N,view,local;
varying vec4 paint;
varying float ao;
void main(){
  vec3 p=point;
  // Shape keys in rest space. The last term keeps the smile and eyes
  // tangent to the curved face when moving off their original centres.
  float joy=expression.y,focus=expression.z,hurt=expression.w;
  if(abs(color.w-3.)<.1){
    float x=clamp((abs(p.x)-.127)/.059,-1.,1.);
    float dy=-(p.y-1.373)*expression.x+(.012-.031*x*x)*joy+
      (.023*x-.012)*focus-(.017*x+.006)*hurt;
    p.y+=dy;
    p.z+=.2*dy-.004*expression.x;
    if(color.r<.81||color.b>.65)p.z+=.059*smoothstep(.58,.88,expression.x);
  }else if(abs(color.w-8.)<.1){
    float u=clamp(p.x/.058,-1.,1.);
    float dx=p.x*(.31*joy-.18*focus-.08*hurt);
    float dy=(.005+.009*u*u)*joy+(.01-.021*u*u)*focus+(.017-.04*u*u)*hurt;
    p.xy+=vec2(dx,dy);
    p.z+=.13*u*dx-.28*dy-.0015*(joy+focus+hurt);
  }
  int a=int(links.x), b=int(links.y);
  vec4 X=mix(pose[a],pose[b],links.w);
  vec4 Y=mix(pose[a+1],pose[b+1],links.w);
  vec4 Z=mix(pose[a+2],pose[b+2],links.w);
  vec4 v=vec4(p,1.);
  vec3 pos=vec3(dot(X,v),dot(Y,v),dot(Z,v));
  N=vec3(dot(normal,X.xyz),dot(normal,Y.xyz),dot(normal,Z.xyz));
  view=eye-pos;
  float d=-dot(front,view);
  gl_Position=vec4(-dot(side,view)*zoom.x,-dot(up,view)*zoom.y,d*1.0018-.16,d);
  gl_Position.xy+=offset*d;
  paint=color;ao=links.z;local=point;
}`
const fragment=`
precision highp float;
uniform sampler2D tex;
uniform vec3 cap,scarf;
uniform vec4 light;
varying vec3 N,view,local;
varying vec4 paint;
varying float ao;
void main(){
  float m=paint.w;
  float night=light.x,rain=light.y,underground=light.z;
  vec3 n=normalize(N),v=normalize(view);
  vec3 l=normalize(vec3(-.56,.9,.46)+.44*v);
  vec3 h=normalize(v+l);
  float lambert=dot(n,l);
  float soft=smoothstep(-.46,1.,lambert);
  float fresnel=pow(1.-max(0.,dot(n,v)),3.);
  float hi=max(dot(n,h),0.);
  float brass=1.-step(.1,abs(m-2.));
  float wet=1.-step(.1,abs(m-6.));
  float leaf=1.-step(.1,abs(m-7.));
  float leather=1.-step(.1,abs(m-1.));
  vec3 base=paint.rgb;
  if(abs(m-4.)<.1){
    base=cap*mix(vec3(.86,.64,.67),vec3(1.12,1.36,1.13),smoothstep(1.26,1.92,local.y));
  }else if(abs(m-5.)<.1)base=scarf;
  float fleck=texture2D(tex,local.xy*1.13+local.z*vec2(.37,-.91)).b;
  base*=.964+.072*fleck;
  float shadow=.54+.46*ao;
  vec3 key=mix(vec3(.61,.52,.52),vec3(1.24,1.13,.99),soft);
  key+=vec3(.03,.07,.13)*max(n.y,0.);
  key=mix(key,key*vec3(.67,.76,1.04)+vec3(.018,.051,.094),night*.82);
  key=mix(key,key*vec3(.89,.94,1.03),rain);
  key=mix(key,key*vec3(1.,.79,.72)+vec3(.039,.078,.19),underground);
  vec3 c=base*key*shadow;
  c+=base*vec3(.12,.058,.025)*max(-n.y,0.);
  float edge=.06+.49*smoothstep(-.63,.54,n.y-.6*n.x);
  c+=vec3(1.,.84,.48)*fresnel*edge*shadow;
  c+=vec3(1.,.84,.61)*(.033+.068*leather+.077*brass+.029*leaf)*pow(hi,12.);
  c+=vec3(1.,.93,.72)*(.73*brass+.83*wet+.11*rain)*pow(hi,59.);
  c+=base*(.48*wet+.12*brass+.13*leaf);
  if(abs(m-3.)<.1){
    float d=abs(local.y-1.373);
    c=paint.rgb*mix(1.12,.91,smoothstep(.017,.078,d));
    if(paint.b>.65)c=vec3(1.,.998,.89);
  }else if(abs(m-8.)<.1){
    c=paint.rgb;
  }
  c=mix(c,vec3(1.,.64,.49),light.w);
  gl_FragColor=vec4(c,1.);
}`
export function courier(gl){
  const program=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const part=gl.createShader(type)
    gl.shaderSource(part,source);gl.compileShader(part)
    if(!gl.getShaderParameter(part,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(part))
    gl.attachShader(program,part);gl.deleteShader(part)
  }
  const names=['point','normal','color','links']
  names.forEach((name,i)=>gl.bindAttribLocation(program,i,name))
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  const u={}
  for(const name of ['pose[0]','eye','side','front','up','zoom','offset','expression','cap','scarf','light','tex'])u[name]=gl.getUniformLocation(program,name)
  const {data,indices,light}=unpackCourier()
  const v=gl.createBuffer()
  const elements=bytes=>{
    const buf=gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,bytes,gl.STATIC_DRAW)
    return buf
  }
  const full=elements(indices),low=elements(light)
  gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  return function draw(cam,g,t,lite=false){
    gl.useProgram(program)
    gl.uniform4fv(u['pose[0]'],cam.skeleton)
    for(const name of ['eye','front','side','up'])gl.uniform3fv(u[name],cam[name])
    gl.uniform2fv(u.zoom,cam.zoom)
    gl.uniform2f(u.offset,cam.offset?.[0]||0,cam.offset?.[1]||0)
    gl.uniform1i(u.tex,0)
    gl.uniform3fv(u.cap,rgb(hats[g.hat]??hats[0]))
    gl.uniform3fv(u.scarf,rgb(g.stamps===7?0x7afee5:0xffbd16))
    gl.uniform4f(u.light,g.dark,g.rain,+g.under,clamp((g.hurt-1.05)*3))
    gl.uniform4fv(u.expression,cam.expression)
    gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,lite?low:full)
    gl.enableVertexAttribArray(3)
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,stride*4,0)
    gl.vertexAttribPointer(1,3,gl.FLOAT,false,stride*4,12)
    gl.vertexAttribPointer(2,4,gl.FLOAT,false,stride*4,24)
    gl.vertexAttribPointer(3,4,gl.FLOAT,false,stride*4,40)
    gl.drawElements(gl.TRIANGLES,lite?lightCount:indexCount,gl.UNSIGNED_SHORT,0)
    gl.disableVertexAttribArray(3)
  }
}
