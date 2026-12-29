// Unit meshes and a small affine instance writer shared by the city and actors.
// Each instance takes four vec4 attributes. The stack is row-major, Y up.
import {tau} from './world.js'
export const BOX=0, BALL=1, GEM=2, CAN=3, CONE=4, SOFT=5, ROOF=6, RING=7, TILE=8, STAR=9, BLOB=10, HOOP=11, EGG=12
export const BAND=13,TUSK=14,SAIL=15,BLOCK=16,SHARD=17,PEAK=18,SILK=19,GUST=20,CAPE=21
const {sin,cos,pow,abs,sign,hypot}=Math
function shape(kind){
  const a=[]
  function pt(p,n){a.push(...p,...n)}
  function tri(p,q,r){
    const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],u=r[0]-p[0],v=r[1]-p[1],w=r[2]-p[2]
    const n=[y*w-z*v,z*u-x*w,x*v-y*u]
    const len=hypot(...n)
    if(len<1e-6)return
    for(let i=0;i<3;i++)n[i]/=len
    pt(p,n);pt(q,n);pt(r,n)
  }
  function quad(p,q,r,s){tri(p,q,r);tri(p,r,s)}
  if(kind===BOX||kind===TILE||kind===BLOB){
    for(let i=0;i<3;i++)for(let s of [-.5,.5]){
      if(kind!==BOX&&(i!==1||s<0))continue
      function xyz(u,v){
        const p=[0,0,0]
        p[i]=kind===BOX?s:0;p[(i+1)%3]=u;p[(i+2)%3]=v
        return p
      }
      quad(xyz(-s,-.5),xyz(s,-.5),xyz(s,.5),xyz(-s,.5))
    }
  }else if(kind===CAPE){
    function point(i,j){
      const u=i/16-.5,v=j/14
      const fold=Math.cos(15*u+2.6*v)
      return [u*(.48+.52*v),-.59*v+.064*fold-.42*u*u-.083*(v**3)*cos(u*19),-v]
    }
    for(let i=0;i<16;i++)for(let j=0;j<14;j++)
      quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1))
  }else if(kind===GUST){
    function point(i,s){
      const t=i/24,a=t*2.624,r=.5-(s?.047:0)*sin(t*2.34)
      return [sin(a)*r,t-.5+s*.142*t,cos(a)*r]
    }
    for(let i=0;i<24;i++)quad(point(i,0),point(i+1,0),point(i+1,1),point(i,1))
  }else if(kind===PEAK){
    // Volcanic foothills and radial ridges turn into a broken crater rim.
    const radius=[.5,.343,.207,.127,.061,.039,0]
    const rise=[-.5,-.374,-.132,.129,.475,.446,.411]
    function point(i,j){
      const u=tau*i/36,t=rise[j]+.5
      const a=u+.069*cos(u*4+j*.33)*(1-t)
      const k=sin(19*u+.769)*.085+sin(7*u+j*.126)*.09+cos(2*u)*.09
      const r=radius[j]*(1+k*(1.34-.84*t))
      return [r*sin(a),rise[j]+(j===6?0:k*.114+sin(3*u)*.015),r*cos(a)]
    }
    for(let i=0;i<36;i++)for(let j=0;j<6;j++)
      quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1))
  }else if(kind===BAND){
    // Small enamel rim, normally vertical.
    function p(i,j){
      const u=i*tau/24,v=j*tau/7,r=.437+.063*cos(v)
      return [[sin(u)*r,.063*sin(v),cos(u)*r],[sin(u)*cos(v),sin(v),cos(u)*cos(v)]]
    }
    for(let i=0;i<24;i++)for(let j=0;j<7;j++)
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])pt(...p(i+u,j+v))
  }else if(kind===TUSK){
    function p(i,j){
      const a=tau*i/9,t=j/6,r=.494*(1-t**1.31)
      return [sin(a)*r,t-.5,cos(a)*r-.563*t*t]
    }
    for(let i=0;i<9;i++)for(let j=0;j<6;j++)quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
  }else if(kind===SAIL){
    // A ribbed shell. Spandrels are triangular and each ridge bows towards the harbour.
    function p(i,j){
      const u=i/14,v=j/9,s=Math.sin(u*Math.PI)
      return [(u-.5)*(.83+.17*v),-.5+s*(v+.22*Math.sin(v*Math.PI)),.41-v*.91+.17*s]
    }
    for(let i=0;i<14;i++)for(let j=0;j<9;j++)quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
    for(let i=0;i<14;i++)tri([0,-.5,-.5],p(i+1,9),p(i,9))
  }else if(kind===BLOCK||kind===SHARD){
    const k=kind===SHARD?.21:.405
    const base=[[-k,.5],[k,.5],[.5,k],[.5,-k],[k,-.5],[-k,-.5],[-.5,-k],[-.5,k]]
    const p=(i,s)=>[base[i%8][0],s*.5,base[i%8][1]]
    for(let i=0;i<8;i++){
      if(kind===SHARD){
        tri(p(i,0),p(i+1,0),[.077,.5,-.087])
        tri(p(i+1,0),p(i,0),[-.068,-.5,.092])
      }else{
        quad(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1))
        tri([0,.5,0],p(i,1),p(i+1,1))
        tri([0,-.5,0],p(i+1,-1),p(i,-1))
      }
    }
  }else if([BALL,SOFT,GEM,EGG,SILK].includes(kind)){
    const smooth=kind===EGG||kind===SILK
    const N=kind===GEM?7:smooth?26:kind===SOFT?12:14,M=kind===GEM?4:smooth?17:9
    const exponent=kind===SOFT?.39:kind===EGG?.78:1
    const curve=(x,e)=>sign(x)*pow(abs(x)<.00001?0:abs(x),e)
    function polar(i,j){
      const b=(j/M-.5)*Math.PI,t=(i+(kind===GEM&&j%2?.5:0))/N*tau
      const v=[sin(t)*cos(b),sin(b),cos(t)*cos(b)]
      return [v.map(x=>curve(x,exponent)*.5),v.map(x=>curve(x,2-exponent))]
    }
    for(let j=0;j<M;j++)for(let i=0;i<N;i++){
      const p=polar(i,j),q=polar(i+1,j),r=polar(i+1,j+1),s=polar(i,j+1)
      if(kind===GEM)quad(p[0],q[0],r[0],s[0])
      else for(const v of [p,q,r,p,r,s])pt(...v)
    }
  }else{
    const N=kind===STAR?10:kind===ROOF?4:kind===RING||kind===HOOP?56:kind===CONE?10:12
    function polar(i,r,y){
      const t=(i+(kind===ROOF?.5:0))/N*tau
      const h=kind===ROOF?Math.SQRT2:kind===STAR&&i%2?.46:1
      return [sin(t)*r*h,y,cos(t)*r*h]
    }
    for(let i=0;i<N;i++){
      if(kind===RING||kind===HOOP){
        const r=kind===RING?.473:.436
        quad(polar(i,.5,0),polar(i+1,.5,0),polar(i+1,r,0),polar(i,r,0))
      }else{
        const r=kind===CONE?.012:kind===ROOF?.29:.5
        const p=polar(i,.5,-.5),q=polar(i+1,.5,-.5),u=polar(i+1,r,.5),v=polar(i,r,.5)
        quad(p,q,u,v);tri([0,.5,0],v,u);tri([0,-.5,0],q,p)
      }
    }
  }
  return new Float32Array(a)
}
// Reuse vertex shader outputs in the main view, sun map and reflection.
// A corner stays split when the normal differs, preserving hard edges.
// The CPU renderer keeps using the original, expanded triangle stream.
export function indexMesh(mesh){
  const bits=new Uint32Array(mesh.buffer,mesh.byteOffset,mesh.length)
  const vertices=new Float32Array(mesh.length),raw=new Uint32Array(vertices.buffer)
  const indices=new Uint16Array(mesh.length/6),table=new Map()
  let used=0
  for(let i=0;i<bits.length;i+=6){
    let key=17
    for(let j=0;j<6;j++)key=Math.imul(key^bits[i+j],16777619)
    while(table.has(key)){
      const offset=table.get(key)*6
      let j=0
      while(j<6&&raw[offset+j]===bits[i+j])j++
      if(j===6)break
      key++
    }
    if(!table.has(key)){
      table.set(key,used/6)
      for(let j=0;j<6;j++)raw[used++]=bits[i+j]
    }
    indices[i/6]=table.get(key)
  }
  return {vertices:vertices.subarray(0,used),indices}
}
export function batches(){
  const bins=Array.from({length:CAPE+1},(_,i)=>({mesh:shape(i),array:new Float32Array(16*128),n:0}))
  const stack=Array.from({length:32},()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0]))
  const scaling=new Float32Array(32)
  scaling[0]=1
  let k=0,m=stack[k],camera=null,threshold=.031
  function view(cam,detail){
    camera=cam
    threshold=detail>1?.026:detail?.046:.092
  }
  function put(a,i,x,y,z,w,h,d,yaw=0,rx=0,rz=0){
    const c=cos(yaw),s=sin(yaw),u=cos(rx),v=sin(rx),l=cos(rz),t=sin(rz)
    for(let j=0;j<12;j+=4){
      const X=m[j],Y=m[j+1],Z=m[j+2]
      const U=X*c-Z*s,V=X*s+Z*c,T=Y*u+V*v
      a[i+j]=(U*l+T*t)*w
      a[i+j+1]=(-U*t+T*l)*h
      a[i+j+2]=(V*u-Y*v)*d
      a[i+j+3]=X*x+Y*y+Z*z+m[j+3]
    }
  }
  function push(x,y,z,yaw=0,size=1,rx=0,rz=0){
    put(stack[k+1],0,x,y,z,size,size,size,yaw,rx,rz)
    scaling[k+1]=scaling[k]*size
    m=stack[++k]
  }
  function pop(){m=stack[--k]}
  function draw(kind,color,x,y,z,w,h=w,d=w,yaw=0,rx=0,rz=0,mat=0){
    if(camera&&kind===SILK)kind=BALL
    if(!camera&&threshold>.08&&kind===SILK)kind=BALL
    if(camera&&(kind===BALL||kind===EGG||kind===SOFT||kind===TUSK||kind===BAND)){
      const a=camera.ex-(m[0]*x+m[1]*y+m[2]*z+m[3])
      const b=camera.ey-(m[4]*x+m[5]*y+m[6]*z+m[7])
      const c=camera.ez-(m[8]*x+m[9]*y+m[10]*z+m[11])
      const depth=(a*camera.sa+c*camera.ca)*camera.c+b*camera.s
      const diameter=scaling[k]*Math.max(w,h,d)
      if(diameter<depth*threshold){
        kind=kind===SOFT?BLOCK:kind===TUSK?CONE:kind===BAND?HOOP:GEM
      }
    }
    const b=bins[kind]
    let a=b.array,i=b.n*16
    if(i===a.length){
      b.array=new Float32Array(a.length*2);b.array.set(a);a=b.array
    }
    put(a,i,x,y,z,w,h,d,yaw,rx,rz)
    a[i+12]=(color>>>16&255)/255;a[i+13]=(color>>>8&255)/255;a[i+14]=(color&255)/255;a[i+15]=mat
    b.n++
  }
  function beam(color,x,y,z,u,v,w,r,kind=BOX,mat=0){
    const dx=u-x,dy=v-y,dz=w-z
    draw(kind,color,(x+u)*.5,(y+v)*.5,(z+w)*.5,r,hypot(dx,dy,dz),r,Math.atan2(dx,dz),Math.atan2(hypot(dx,dz),dy),0,mat)
  }
  function blob(x,y,z,w,d,alpha=.39){
    draw(BLOB,0x251633,x,y,z,w,1,d,0,0,0,-alpha)
  }
  function pool(color,x,y,z,w,d,alpha=.41){
    draw(BLOB,color,x,y,z,w,1,d,0,0,0,-alpha)
  }
  return {bins,push,pop,draw,beam,blob,pool,view,clear(){for(const b of bins)b.n=0}}
}
