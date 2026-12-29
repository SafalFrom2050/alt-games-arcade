import {line,lane,ground,height,cliffs,section,lipAt,width,split,forkAt,uplift,surface,random,smooth,clamp,mix,TAU,mountains} from './trails.js'
import {Mesh,ring,add,sub,unit,mul,cross,tint,rgb,blend,tween} from './mesh.js'

import {climate,weather} from './climates.js'
import {home,village,clearance} from './places.js'
import {tree,rock,grass,leafy} from './flora.js'
import {finishLine,supporters} from './festival.js'
import {crossSection,floor,landscape,targets,slalom} from './terrain.js'
export const SPAN=36
const timber='#775138',ink='#163044',lime='#ceff36',red='#ff5028',bone='#fff4d2',aqua='#33eff3'
export {panorama} from './light.js'
const gold='#ffd32c'
function post(b,m,x,z,col=red,h=1.26){
  const y=ground(m,z,x)
  b.tube([x,y-.23,z],[x,y+h,z],.061,timber,5)
  b.tube([x,y+h*.65,z],[x,y+h+.08,z],.079,col,6)
  b.tube([x,y+h*.78,z],[x,y+h*.89,z],.08,bone,6)
}
function banner(b,m,x,z,sign,col){
  const y=ground(m,z,x),p=[x,y,z]
  b.tube(p,[x,y+4.15,z],.044,ink,5)
  const point=(u,v)=>{
    const k=1.42-.37*u+(2.77+.58*u)*v
    const w=(.73+.06*v)*sign*u
    b.vert([x+w,y+k,z+.11*w],rgb(col),23+.083*u,k-.245*u)
  }
  for(let j=0;j<5;j++)for(let k=0;k<5;k++){
    const u=j*.2,v=k*.2
    point(u,v);point(u,v+.2);point(u+.2,v+.2)
    point(u+.2,v+.2);point(u+.2,v);point(u,v)
  }
}
function chevron(b,m,x,z,w,dir=0,col=lime){
  const p=(u,v)=>{
    const a=x+u*w+v*dir*w*.31,t=z+v*w
    return [a,ground(m,t,a)+.067,t]
  }
  for(const sign of [-1,1])b.face(p(0,.4),p(0,.08),p(sign*.86,-.41),p(sign*.86,-.12),col,-1,false)
}
function launch(b,m,z,alt=false){
  const w=alt?2.45:width(m,z)
  const path=q=>lane(m,q,alt)
  for(const d of [-1,1]){
    for(const j of [0,4,8]){
      const a=path(z-j)+d*(w-.08)
      if(Math.abs(split(m,z-j))<.5||Math.abs(a-lane(m,z-j,!alt))>(alt?width(m,z-j):2.45))post(b,m,a,z-j,lime,.51)
    }
    const u=path(z)+d*(w+.14)
    if(Math.abs(split(m,z))<.5||Math.abs(u-lane(m,z,!alt))>(alt?width(m,z):2.45))banner(b,m,u,z,d,lime)
  }
  for(const j of [1.65,4.25,6.85])chevron(b,m,path(z-j),z-j,alt?1.45:1.77,0,lime)
}
function rollerPaint(b,m,start,period,alt){
  // A double row of amber dashes climbs the roller. The two pale
  // chevrons on the downslope mark the useful release interval.
  const path=q=>lane(m,q,alt)
  const marker='#ffab39'
  const offset=alt?1.92:2.54
  for(const d of [-1,1]){
    const edge=(z,w=0)=>{
      const x=path(z)+d*(offset+w)
      return [x,ground(m,z,x)+.044,z]
    }
    for(let i=0;i<6;i++){
      const z=start+period*(.02+i*.077)
      b.face(edge(z,0),edge(z+.8),edge(z+.8,.26),edge(z,.26),marker,-1,false)
    }
    const z=start+period*.5
    if(split(m,z)*d<1||Math.abs(split(m,z))>9)post(b,m,path(z)+d*(alt?2.49:width(m,z)),z,marker,1.16)
  }
  for(const t of [.614,.788]){
    const z=start+t*period
    chevron(b,m,path(z),z,1.107,0,'#fff3c9')
  }
}
function sideTrail(b,m,f,z,x,r){
  const [a,end,d,name]=f
  const mid=f[5]
  const y=ground(m,z,x)
  if((name==='Wire Walk'||name==='Vine Span')&&z>a+40&&z<end-40){
    // Suspension span with drooping catenaries and ties to the bridge.
    const cable=k=>1.85+Math.pow(((k-a)%36-18)/18,2)*4.6
    const next=line(m,z+1)+split(m,z+1)
    for(const sign of [-1,1]){
      const here=[x+2.61*sign,y,z],tip=add(here,[0,cable(z),0])
      const q=[next+2.61*sign,ground(m,z+1,next)+cable(z+1),z+1]
      b.tube(tip,q,.075,name==='Vine Span'?timber:ink,5)
      if((z-a)%36===0)b.box(add(here,[0,1.75,0]),.43,10,.39,red)
      else if(z%3===0)b.tube(here,tip,.033,steel,4)
    }
  }
  if(name==='Lantern Row'&&z%7===0&&z>a+30&&z<end-30){
    for(const side of [-1,1]){
      const p=[x+side*2.59,y,z]
      b.tube(p,add(p,[0,2.57,0]),.055,timber,5)
      b.oval(add(p,[0,2.16,0]),.28,.37,.28,red,8,4)
      b.oval(add(p,[0,2.16,0]),.29,.19,.29,gold,8,3)
      b.box(add(p,[0,2.57,0]),.61,.13,.61,ink)
    }
  }
  if(z!==mid)return
  if(name==='Ibex Arch'){
    for(const side of [-1,1]){
      rock(b,[x+6.3*side,y-4,z],3.42,15,r,'#ab7668')
      rock(b,[x+4.76*side,y+7.73,z],2.73,5.12,r,'#ce8b74')
    }
    rock(b,[x,y+10,z],4.57,3.81,r,'#d29078')
  }
  if(name==='The Belfry'||name==='Hayloft'||name==='Kiln Line'){
    const u=x+6*d
    if(name==='The Belfry'){
      home(b,[u,y-7,z],4.19,18.4,r,'dial')
    }else if(name==='Hayloft'){
      for(let j=0;j<5;j++)b.box([u,y-3+j*.77,z+1.1*j],4.2,.76,2.9,'#ebaa3a')
    }else{
      for(let j=0;j<3;j++){
        const p=[u,y-8,z+j*4.5],q=add(p,[0,12+2*j,0])
        b.tube(p,q,1.62,'#ac5b45',10,.78)
        b.tube(add(q,[0,-.61,0]),q,.97,bone,10)
      }
    }
  }
  if(name==='Osprey Nest'||name==='Red Hollow'||name==='Deer Run'){
    const base=[x+6*d,y-4,z]
    for(const sign of [-1,1])for(const step of [-1,1]){
      const p=add(base,[sign*1.46,0,step*1.46])
      b.tube(p,add(p,[0,12,0]),.112,timber,5)
    }
    b.box(add(base,[0,8,0]),4.1,.37,4.1,timber)
    b.box(add(base,[0,8.8,0]),3.17,1.47,3.17,'#e25936')
    b.tube(add(base,[0,12,0]),add(base,[0,13.9,0]),3.2,ink,4,0)
    b.tube(add(base,[0,13,0]),add(base,[0,15.7,0]),.091,timber,5)
    b.face(add(base,[0,15.7,0]),add(base,[0,14.5,0]),add(base,[2.87,15,0]),null,aqua,0,false)
  }
}
const steel='#85929b'
function lake(b,m,z){
  const water=height(m,734)-6
  b.face([-450,water,z],[-450,water,z+1],[450,water,z+1],[450,water,z],'#0bb3dd',7,false)
  if(z%13===0){
    const r=random(z*887)
    const u=-105-28*Math.sin(z*.087)
    rock(b,[u,water-3,z],16+r()*7,r()*14+4,r,'#668578')
    for(let i=0;i<4;i++)tree(b,[u+4*r(),water+3,z+r()*8],6+12*r(),r,true,false)
  }
  if(z===616||z===638||z===667||z===696||z===719){
    const x=line(m,z)-(z===696?44:24)
    b.box([x,water+.39,z],5.3,.82,1.48,bone)
    b.tube([x,water,z],[x,water+8,z],.065,ink,5)
    b.face([x,water+1.3,z],[x,water+7.86,z],[x-3.26,water+1.3,z],null,bone,0,false)
    b.face([x,water+1.3,z],[x+.07,water+6,z],[x+2.31,water+1.3,z],null,red,0,false)
  }
}
// Build one three-metre slice per frame while the next stretch is out of sight.
// The exact same generator fills the camera on a cold start or a replay seek.
export function* survey(m,start,mode,low,b=new Mesh(23000)){
  b.clear()
  const r=random(start*23+1819)
  let row=crossSection(m,start)
  for(let z=start;z<start+SPAN;z++){
    const nextRow=crossSection(m,z+1)
    floor(b,m,z,row,nextRow)
    row=nextRow
    const x=line(m,z),zone=section(m,z)[2],w=width(m,z),f=forkAt(m,z),s=split(m,z,f)
    const elevated=f&&uplift(f,z)>1
    if(zone==='ridge'&&m===mountains[0]&&z<753)lake(b,m,z)
    if(f)sideTrail(b,m,f,z,x+s,r)
    if(m.climate)climate(b,m,z,low)
    if(f&&z===f[0]+6){
      banner(b,m,x+f[2]*w,z,f[2],aqua)
      for(let i=0;i<3;i++)chevron(b,m,line(m,z+i*3)+f[2]*2.4,z+i*3,1.04,f[2],aqua)
    }
    if(f&&Math.abs(s)>6&&z%6===0)for(const d of [-1,1])post(b,m,x+s+d*2.41,z,aqua,.71)
    if(elevated&&f[4]===3){
      const y=ground(m,z,x+s),x2=line(m,z+1)+split(m,z+1)
      const y2=ground(m,z+1,x2)
      for(const d of [-1,1]){
        const k=x+s+d*2.45,k2=x2+d*2.45
        b.face([k,y,z],[k2,y2,z+1],[k2,y2-7,z+1],[k,y-7,z],'#ffd58b',4)
        b.tube([k,y,z],[k2,y2,z+1],.113,'#872e21',5)
        if(z%3===0)b.box([k+d*.07,y-1.92,z],.51,1.41,1.03,ink)
      }
    }
    for(const d of [-1,1]){
      const next=z+1
      const side=x+d*(w+.47)
      const clearFork=!s||d*s<0||Math.abs(s)>11
      if(clearFork){
        if((z%12===0&&zone!=='town')||(zone==='ridge'&&z%4===0))post(b,m,side,z,red,zone==='ridge'?.88:1.11)
        if((z>=0&&z<31)||(z%117<26&&zone!=='town')||zone==='ridge'){
          const p=[side,ground(m,z,side)+.68,z],q=[line(m,next)+d*(w+.47),0,next]
          q[1]=ground(m,next,q[0])+.68
          b.face(p,q,add(q,[0,.108,0]),add(p,[0,.108,0]),z%4<2?red:bone,0,false)
          if(z%4===0)post(b,m,side,z,red,.71)
        }
        if(z===29||z===-4||z%149===77)banner(b,m,side,z,d,z%2?red:lime)
      }
      if(m.climate)continue
      // Slopes dotted with sunlit clumps, broken scree, and wildflowers
      for(let j=0;j<(low?3:7);j++){
        const a=x+d*(w+.45+r()*5),l=z+r()
        if(Math.abs(a-line(m,l))<width(m,l)+.24||s&&Math.abs(a-x-s)<3)continue
        const y=landscape(m,a,l)
        if(zone==='town'){
          if(r()<.13)grass(b,[a,y,l],r,red,zone)
        }else if(zone==='ridge'){
          if(Math.abs(a-x)<w+1.66&&r()<.4)rock(b,[a,y,l],.083+r()*.27,.18+r()*.3,r)
        }else grass(b,[a,y,l],r,r()<.23?(z%24<12?'#eefaff':'#ff5467'):null,zone)
      }
      if(zone!=='town'){
        for(let j=0;j<(low?1:3);j++){
          const a=x+d*(w-r()**2*2.9),v=z+r()
          if(lipAt(m,v,12))continue
          const y=ground(m,v,a)+.012,k=.018+r()*.051
          b.face([a-k,y,v],[a+k,y,v],[a+k*.55,y+.015,v+.087],null,r()<.45?'#94624b':'#e3bc8b',0,false)
        }
      }
      if(zone==='town'){
        village(b,m,x,z,d,s,r,low)
      }else{
        const forest=zone==='forest',ridge=zone==='ridge'
        if(z%(forest?2:ridge?6:4)===0){
          const a=x+d*(w+2.55+r()*(forest?4.9:9))
          if(!s||Math.abs(a-x-s)>4.48){
            const p=[a,landscape(m,a,z)-.37,z]
            if(!ridge&&r()<.84){
              const size=4+r()*(forest?10:6)
              if(!low&&r()<.17)leafy(b,p,size*.85,r)
              else tree(b,p,size,r,low&&r()<.54,r()<.2)
            }
            else rock(b,p,1.25+r()*1.16,1.35+r()*(ridge?7:2.2),r,ridge?'#5b5964':'#948984')
          }
        }
        if(!ridge)for(let j=0;j<(low?1:forest?4:1);j++){
          const a=x+d*(14+r()*55)
          if(s&&Math.abs(a-x-s)<4.25)continue
          const y=landscape(m,a,z)-.83
          tree(b,[a,y,z],6+r()*(forest?14:9),r,true,r()<.14)
        }
        if(ridge&&z%6===0&&(m!==mountains[0]||d===1&&z%18===0)){
          const a=x+d*(22+r()*53)
          if(!s||Math.abs(a-x-s)>12)rock(b,[a,height(m,z)-24,z],6+r()*11,14+r()*25,r,'#65616d')
        }
      }
    }
    if(cable(m,z)){
      for(const d of [-1,1]){
        const p=[x+d*7.37,height(m,z),z]
        b.tube(p,add(p,[0,11,0]),.2,ink)
        b.tube(add(p,[0,11,-1.2]),add(p,[0,11,1.2]),.12,ink)
      }
      for(const d of [-1,1])b.tube([x-90,height(m,z)+8,z+d],[x+90,height(m,z)+14,z+d],.046,ink,4)
    }
    if((z-start)%3===2)yield
  }
  const includes=z=>z>=start&&z<start+SPAN
  for(const [z] of m.lips)if(includes(z)){
    launch(b,m,z)
    if(Math.abs(split(m,z))>7.2)launch(b,m,z,true)
  }
  if(m.rollers)for(const [a,p,n] of m.rollers)for(let j=0;j<n;j++){
    const z=a+p*j
    if(!includes(z))continue
    rollerPaint(b,m,z,p,false)
    if(Math.abs(split(m,z+p*.5))>8)rollerPaint(b,m,z,p,true)
  }
  for(const [z,dx] of m.snags)if(includes(z)){
    const a=line(m,z)+dx,y=ground(m,z,a)
    rock(b,[a,y,z],.97,1.07,r,'#664b49',7)
    b.box([a,y+.53,z-.96],1.42,.63,.084,ink)
    for(let j=-1;j<=1;j++){
      const p=a+j*.42
      b.face([p-.23,y+.22,z-1.01],[p-.03,y+.22,z-1.01],[p+.21,y+.84,z-1.01],[p+.01,y+.84,z-1.01],red,0,false)
    }
  }
  if(mode==='gates')for(const [z,dx] of m.gates)if(includes(z))slalom(b,m,z,dx)
  if(mode==='landing')targets(b,m,start,start+SPAN)
  const finish=mode==='landing'?m.end:m.km
  if(includes(finish))finishLine(b,m,finish,mountains.indexOf(m))
  return b
}

export function segment(...args){
  const task=survey(...args)
  let step
  do{step=task.next()}while(!step.done)
  return step.value
}

function cable(m,z){
  return z%205===26&&z>70&&!m.climate&&!forkAt(m,z)&&!m.lips.some(([p])=>z>p-7&&z<p+65)
}
function tyreMarks(b,tracks){
  for(let i=1;i<tracks.length;i++){
    const a=tracks[i-1],c=tracks[i]
    if(!a.strength||!c.strength||c.z-a.z>.93||Math.abs(c.y-a.y)>.5)continue
    const at=(p,d)=>{
      const half=(p.soft?.024:.015)+.025*p.strength
      return [p.x+d*Math.cos(p.angle)*half,p.y+.012,p.z-d*Math.sin(p.angle)*half]
    }
    const pigment=c.mat==='snow'||c.mat==='powder'?'#9bbde7':c.mat==='loam'?'#523d34':c.mat==='wet'?'#434152':
      c.mat==='ash'?'#5f515e':c.soft?'#be7845':'#684839'
    const shade=tint(pigment,1.14-.29*c.strength+.058*Math.sin(c.z*47.1))
    const left=at(a,-1),right=at(a,1),l=at(c,-1),r=at(c,1)
    b.face(left,l,r,right,shade,-1,false)
    for(let j=0;j<2;j++){
      const p=tween(left,l,.21+j*.5),q=tween(right,r,.21+j*.5)
      p[1]+=.007;q[1]+=.007
      const end=(v,d)=>add(v,[(l[0]-left[0])*.132,(l[1]-left[1])*.132,(l[2]-left[2])*.132+d*.011])
      b.face(p,q,end(q,1),end(p,-1),tint(shade,.78),-1,false)
    }
  }
}
function wake(b,g,t){
  const a=g.yaw,ca=Math.cos(a),sa=Math.sin(a)
  const at=(d,u,j)=>{
    const x=g.x+d*ca-u*sa,z=g.z-d*sa-u*ca
    return [x,ground(g.m,z,x)+.052+j,z]
  }
  for(const k of [-.61,.61])for(const d of [-1,1]){
    for(let j=0;j<10;j++){
      const u=j*.182,v=u+.167,w=(.044+u*.39)*d
      const h=.06+.06*Math.sin(t*37+j*k*7)
      const size=(.142-u*.056)*d
      b.face(at(w,k+u,h),at(w+size,k+u,.021),at(w+size+.054*d,k+v,.014),at(w+.06*d,k+v,h*.72),j%3?'#ccfaff':'#8afff6',-1,false)
    }
  }
}
export function movement(b,g,t,low=false){
  weather(b,g,t,low)
  if(g.end-g.z<123)supporters(b,g,t,low)
  if(g.tracks)tyreMarks(b,g.tracks)
  if(g.tracks&&g.surface.mat==='ford'&&!g.air&&g.speed>3)wake(b,g,t)
  for(const [i,h] of g.hoops.entries()){
    if(h.z<g.z-5||h.z>g.z+150||(g.found&1<<i))continue
    const p=[h.x,ground(g.m,h.z,h.x)+1.47,h.z]
    const points=ring(p,[2.26,0,0],[0,2.26,0],24,t*.48)
    for(let j=0;j<24;j++)b.tube(points[j],points[(j+1)%24],.129,j%3?aqua:bone,6)
  }
  const z=Math.ceil((g.z-31)/205)*205+26
  if(z<g.z+178&&cable(g.m,z)){
    for(const d of [-1,1]){
      const u=((t*4.9+28)%93-46)*d
      const x=line(g.m,z)+u,y=height(g.m,z)+11+u/30
      b.tube([x,y,z+d],[x,y-1.45,z+d],.084,ink)
      b.box([x,y-2,z+d],2.62,1.86,1.69,red)
      b.box([x,y-1.86,z+d],2.66,1.08,1.72,ink)
      for(const k of [-1,1])b.box([x+k*.52,y-1.86,z+d],.115,1.08,1.74,bone)
    }
  }
}
