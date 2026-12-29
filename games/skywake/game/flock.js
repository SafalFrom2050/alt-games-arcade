import {PI,sin,cos,add,sub,min,max,atan2,hypot,angle,frame,clamp,lerp} from './mesh.js'
import {pups,relics,height,haven} from './atlas.js'
import {dragon,dye} from './drake.js'

const strays=[
 [-886,412,913,'Clover',1],[-624,342,787,'Brio',4],[-333,231,519,'Nimbus',2]
]
export const migration={
 name:'First Migration',type:'Guide the flock',tint:'#aae891',flock:true,start:[-1062,405,1066],
 limit:104,silver:75,gold:54,
 desc:'Gather three fledglings in the floating gardens. Lead them to the moving whale. Long dashes leave them behind. Hold Call to slow down and draw the flock in.'
}
export const companionNames=pups.map(p=>p[3]).concat('Nimbus')
export const canFly=(b,i)=>i===-1||i>=0&&i<pups.length&&!!(b.pups&1<<i)||i===pups.length&&!!(b.wins&256)
export function assembly(g){
 const p=strays[g.flock.length]
 if(!p)return haven(g.time)
 const t=g.elapsed
 return [p[0]+11*sin(t*.47),p[1]+7*sin(t*.78),p[2]+9*cos(t*.53)]
}
export function companion(kind,position,heading,slot=0){
 return {kind,o:position.slice(0,3),yaw:heading,pitch:0,bank:0,slot,effort:0,lag:0}
}
function follow(f,o,g,dt,pace){
 const d=sub(o,f.o),l=hypot(...d)
 const yaw=atan2(d[0],d[2]),pitch=atan2(d[1],hypot(d[0],d[2]))
 const turn=angle(yaw-f.yaw)
 f.bank+=(clamp(turn*2,-.85,.85)-f.bank)*dt*6
 f.yaw=angle(f.yaw+turn*dt*7.7)
 f.pitch+=dt*6*(pitch-f.pitch)
 f.o=lerp(f.o,o,min(1,dt*pace/max(.3,l),dt*8))
 f.o[1]=max(1.04,height(f.o[0],f.o[2])+1.6,f.o[1])
 return hypot(f.o[0]-g.x,f.o[1]-g.y,f.o[2]-g.z)
}
function slot(g,i){
 const t=g.time+i*1.7
 const side=i===1?-1:1
 const ahead=i===2?21:13
 const P=frame([g.x,g.y,g.z],g.yaw,g.pitch*.74,g.bank*.37)
 return P(side*(i===2?4.7:8.46)+.79*cos(t),3.75+.81*cos(t*1.31)+(i===2?5:0),ahead+1.4*sin(t))
}
export function shepherd(g,dt){
 const objective=assembly(g),d=hypot(g.x-objective[0],g.y-objective[1],g.z-objective[2])
 const next=strays[g.flock.length]
 let joined
 if(next&&d<35){
   g.flock.push(companion(next[4],objective,g.yaw,g.flock.length))
   g.gate=g.flock.length;g.glow=.65;g.energy=clamp(g.energy+.34)
   joined=next[3]
 }
 g.stretch=0
 for(const f of g.flock){
   const goal=slot(g,f.slot)
   // The little dragons keep station in moving air until a fast dive
   // tires them. A held call or a stretch at low speed lets them catch up.
   const burn=g.speed>40?(g.speed-40)*.093:g.speed<36?-.54:-.069
   f.effort=clamp(f.effort+dt*(g.firing?-1.6:burn))
   const rate=g.firing?88:f.effort>=.99?31:49.5+clamp(1-f.effort)*6
   follow(f,goal,g,dt,rate)
   f.lag=hypot(...sub(goal,f.o))
   g.stretch=max(g.stretch,f.lag)
 }
 g.bond=clamp(g.bond+dt*(g.stretch>87?-.16:g.stretch<52?.24:0))
 g.lock=g.stretch>(g.lock?11:38)
 if(!g.bond)return {lost:true}
 if(!next&&d<54)g.nearHaven=3.3
 if(g.nearHaven>0){
   if(g.stretch<68)return {home:true}
   g.nearHaven-=dt
 }
 return {joined,o:objective}
}
export function accompany(g,dt){
 const i=g.book.partner
 if(i<0||!canFly(g.book,i)){g.friend=null;return}
 const o=slot(g,0)
 let close=149,signal
 for(const [k,p] of relics.entries()){
   if(g.book.relics&1<<k)continue
   const d=hypot(g.x-p[0],g.y-p[1],g.z-p[2])
   if(d<close){close=d;signal=p}
 }
 if(g.friend?.id!==i){
   g.friend=companion(i===pups.length?2:(i+1)%5,o,g.yaw)
   g.friend.id=i
 }
 const f=g.friend
 let goal=o
 if(signal){
   const v=sub(signal,[g.x,g.y,g.z])
   goal=add([g.x,g.y,g.z],v,min(.88,16/max(1,close)))
   goal[1]+=1.8
   if(!f.signal&&g.elapsed>4){f.call=g.time;g.signals.push('chime')}
 }
 f.signal=!!signal
 follow(f,goal,g,dt,104)
}
export function flockModels(m,fx,cam,g){
 const t=g.time
 function drake(f,s){
   const d=hypot(...sub(f.o,cam.eye))
   if(d<7||d>322)return
   dragon(m,f.o,f.yaw,f.pitch,f.bank,s,f.kind,4.9*t+f.slot,.73,0,true)
   if(f.signal||g.firing&&g.id===8)fx.billboard(cam,f.o,s*5,s*5,0x94ffca,11)
 }
 if(g.id<0&&g.friend&&!g.orbit)drake(g.friend,.49)
 if(g.id!==8)return
 g.flock.forEach(f=>drake(f,.55))
 if(g.flock.length<strays.length){
   const o=assembly(g),c=strays[g.flock.length][4]
   dragon(m,o,t,.127,.11,.97,c,4.51*t,.84,0,true)
   for(let j=0;j<13;j++){
     const a=j*2.4+t*.75
     fx.billboard(cam,add(o,[8.51*cos(a),6.72*sin(a),2*sin(a*2)]),.93,1.38,j%3?0xffed7a:dye[c][6],5)
   }
 }
 if(g.firing&&g.flock.length){
   const P=frame([g.x,g.y,g.z],g.yaw,g.pitch)
   for(let i=0;i<3;i++){
     const u=(g.elapsed*.91+i/3)%1,w=2+u*14
     for(let j=0;j<48;j++){
       const a=j*PI/24
       fx.billboard(cam,P(cos(a)*w,sin(a)*w,.37-u*7),.34,.34,0x93f4ff,7)
     }
   }
 }
}
