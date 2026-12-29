// Two very local, time-dependent sightings. They have no map markers and
// never place a collider, a checkpoint or a permanent road in free drive.
import {TAU,clamp,height,skyway,skyHeight} from './island.js'
import {Mesh,pose,local} from './mesh.js'
import {poseAt,lookout} from './roads.js'
import {atSunset,hourReady,signals} from './voyage.js'

const violet='ac62ff',lilac='ebc7ff',cyan='6efaff',brass='ffbe3b'
let saucer
function craft(){
 if(saucer)return saucer
 const m=new Mesh()
 m.post(0,-1.43,0,2.29,.48,'3e2d79',26,4.3)
 m.post(0,-1.46,0,1.92,.08,cyan,26,1.92,5)
 m.post(0,-1.01,0,4.3,.86,'594ca3',26,8.13)
 m.post(0,-.18,0,8.17,.26,violet,26,8.17,5)
 m.post(0,.08,0,8.19,.78,'adb4de',26,4.39)
 m.post(0,.87,0,4.41,.34,cyan,26,3.97,5)
 m.post(0,1.21,0,3.97,1.46,'413482',26,2.55,2)
 m.post(0,2.67,0,2.55,.53,'8276d9',26,.87,2)
 for(let j=0;j<13;j++){
  const a=j*TAU/13,x=Math.sin(a),z=Math.cos(a)
  m.post(x*6.29,-.75,z*6.29,.455,.43,j%4?lilac:cyan,8,.45,5)
  m.rod([x*3.56,-1.21,z*3.56],[x*5.23,-.78,z*5.23],.059,violet,5)
  m.rod([x*6.77,.33,z*6.77],[x*4.52,.91,z*4.52],.09,'6336d8')
 }
 return saucer=m.seal()
}
function whiteMile(m,overlay,draw,g,cam,t,plume){
 const dt=g.liftoff?g.t-g.liftoff.at:10
 if(!g.signal&&dt>3.2)return
 const seen=g.signal?.seen||0
 for(let i=0;i<signals.length&&dt>3.2;i++){
  if(seen&1<<i)continue
  const [x,z]=signals[i],dist=Math.hypot(x-g.x,z-g.z)
  if(dist>315)continue
  const Y=height(x,z)
  for(let j=0;j<26;j++){
   const a=j*TAU/26+t*.52
   const P=(d,r,h)=>{
    const u=x+Math.sin(a+d)*r,v=z+Math.cos(a+d)*r
    return [u,height(u,v)+h,v]
   }
   m.quad(P(0,4.56,.19),P(.2417,4.56,.19),P(.2417,4.05,.19),P(0,4.05,.19),j%2?violet:lilac,5)
   if(j%2)continue
   const f=(j*.317+t*.31)%1
   const p=P(0,4.31-2*f,8*f+.24)
   m.rod(p,[p[0],p[1]+.29,p[2]],.042,lilac,5)
  }
  plume(overlay,x,Y+.35,z,10.5,2.6,violet,cam,10,.91)
  plume(overlay,x,Y+3.4,z,6.5,10.23,violet,cam,10,.52)
 }
 const q=g.signal||{x:g.liftoff.x+g.liftoff.dir*(37+dt*44),z:g.liftoff.z}
 const away=dt<3.2?Math.max(0,dt-.75)**2:0,y=height(q.x,q.z)+10.41+Math.cos(t*2)*.84+away*27
 const root=pose(q.x+Math.cos(t)*1.26,y,q.z+Math.sin(t)*1.95,t*.49,.06*Math.sin(t),.1*Math.cos(t*.73))
 draw(craft(),root)
 for(let j=0;j<13;j++){
  const a=j*TAU/13
  plume(overlay,...local(root,Math.sin(a)*6.29,-.77,Math.cos(a)*6.29),2.02,1.22,j%4?lilac:cyan,cam,10,.9)
 }
 plume(overlay,q.x,y-1.27,q.z,10.2,5.62,cyan,cam,10,.68)
 if(!away)plume(overlay,q.x,y-5.3,q.z,5.3,11,violet,cam,10,.58)
}

function copperPoint(m,overlay,g,cam,t,plume){
 const [x,z]=lookout
 if(Math.hypot(g.x-x,g.z-z)>175||!hourReady(g))return
 const y=height(x,z)
 for(const dir of [-1,1]){
  m.tube([x,y+8.8,z+dir*.98],[x,y+8.8,z+dir*1.12],.65,.54,cyan,13,5)
  plume(overlay,x,y+8.8,z+dir*1.14,3.95,3.95,cyan,cam,10,.7)
 }
 if(!atSunset(g))return
 const drift=(g.climate.hour-18.4)*.19
 const P=(d,u)=>{
  const X=x+u+Math.sin(drift)*d,Z=z-d
  return [X,height(X,Z)+.172,Z]
 }
 for(let i=0;i<15;i++){
  m.quad(P(i,-.42),P(i,.42),P(i+1,.42),P(i+1,-.42),'281d39')
  for(const b of [-1,1])m.rod(P(i,.49*b),P(i+1,.49*b),.046,brass,5)
 }
 m.tri(P(13,-1.81),P(13,1.81),P(18,0),brass,5)
 // Reflections trace the invisible road out over the bay. The glowing
 // amber pair is glimpsed again at the start of Mara's crossing.
 for(let j=0;j<13;j++){
  const s=27+j*7,[a,b,r]=poseAt(skyway,s)
  const h=skyHeight(s)+.88+.25*Math.cos(t*2+j*.61)
  for(const d of [-1,1]){
   const p=[a+Math.cos(r)*3.7*d,h,b-Math.sin(r)*3.7*d]
   m.box(...p,.27,.27,.27,brass,5)
   plume(overlay,...p,1.94,2.49,brass,cam,10,.81)
  }
 }
 const s=39+(t*.09%1)*66,[a,b,r]=poseAt(skyway,s)
 for(const dir of [-1,1]){
  const p=[a+Math.cos(r)*dir*.91,skyHeight(s)+1.15,b-Math.sin(r)*dir*.91]
  m.box(...p,.53,.264,.46,'fff3ae',5)
  plume(overlay,...p,3.17,2.08,brass,cam,10,.96)
 }
}
export function apparitions(m,overlay,draw,g,cam,t,plume){
 if(g.activity!=='free')return
 if(g.z<-1100)whiteMile(m,overlay,draw,g,cam,t,plume)
 else if(g.x<-214)copperPoint(m,overlay,g,cam,t,plume)
}
