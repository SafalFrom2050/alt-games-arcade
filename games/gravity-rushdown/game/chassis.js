import {clamp,mix,TAU,line,lane,split,height,ground,surface,lipAt,smooth,random,roller} from './trails.js'

// The wheel and suspension solver runs at 120 Hz, independently of display
// rate. Lengths are metres, velocities m/s, all angular values radians.
export const DT=1/120
export const radius=.366, axle=.63, gravity=16.4
// Grip is lateral force capacity. Drag is additional rolling deceleration.
// Grain corresponds to the small bumps below the 1 m mesh spacing.
export const materials={
  dirt:  {grip:1,drag:0,grain:.19,label:'Packed dirt'},
  loam:  {grip:.92,drag:.4,grain:.3,label:'Wet loam'},
  grass: {grip:.65,drag:3.6,grain:.48,label:'Grass'},
  wood:  {grip:.94,drag:.06,grain:.22,label:'Timber'},
  stone: {grip:.92,drag:.47,grain:.51,label:'Cobbles'},
  scree: {grip:.81,drag:.75,grain:.78,label:'Loose rock'},
  tile:  {grip:.87,drag:.28,grain:.43,label:'Roof tile'},
  snow:  {grip:.81,drag:.46,grain:.12,label:'Hardpack'},
  powder:{grip:.57,drag:4.75,grain:.28,label:'Powder'},
  ice:   {grip:.60,drag:-.43,grain:.042,label:'Glacier ice'},
  sand:  {grip:.77,drag:.94,grain:.57,label:'Sand'},
  dune:  {grip:.56,drag:5.33,grain:.65,label:'Deep sand'},
  wet:   {grip:.74,drag:.21,grain:.33,label:'Rain slick'},
  ash:   {grip:.82,drag:.74,grain:.46,label:'Cinders'},
  ford:  {grip:.65,drag:2.3,grain:.41,label:'Shallow water'},
  wall:  {grip:.69,drag:3.75,grain:.45,label:'Shoulder'},
  cliff: {grip:.55,drag:4,grain:.7,label:'Edge'}
}
function tyre(){
  return {s:.046,v:0,omega:0,angle:0,load:.5,grounded:true,road:0,lastV:0,shock:0,
    mat:'dirt',brake:0,skid:0,traction:0}
}
// The axle can straddle a berm, stream or ice boundary. Evaluate each
// patch in world coordinates before combining grip and rolling drag.
function contacts(g){
  const yaw=g.yaw+g.slip*.51
  const reach=axle*Math.cos(g.pitch)
  const a=reach*Math.sin(yaw),b=reach*Math.cos(yaw)
  g.front.mat=surface(g.m,g.z+b,g.x+a).mat
  g.rear.mat=surface(g.m,g.z-b,g.x-a).mat
}
function patch(m,x,z,q,hx,hz,lip){
  const u=x+hx*q,d=z+hz*q
  if(lip&&d>lip[0]){
    // While the rear wheel pushes up the lip, extend its tangent beyond
    // the edge. Never tip the front down toward the vertical drop face.
    const a=ground(m,lip[0],u)
    return a+(a-ground(m,lip[0]-.52,u))*(d-lip[0])/.52
  }
  return ground(m,d,u)
}
export function plane(m,x,z,yaw,pitch=0){
  const c=Math.max(.79,Math.cos(pitch))
  const hx=Math.sin(yaw)*c,hz=Math.cos(yaw)*c,lip=lipAt(m,z,.71)
  const front=patch(m,x,z,axle,hx,hz,lip),rear=patch(m,x,z,-axle,hx,hz,lip)
  const slope=clamp((front-rear)/(2*axle*c),-.77,.68)
  const y=(front+rear)*.5+radius*(Math.hypot(1,slope)-1)
  return {front,rear,y,slope,angle:Math.atan(slope)}
}
export function resetBody(g){
  const p=plane(g.m,g.x,g.z,g.yaw)
  g.front=tyre()
  g.rear=tyre()
  contacts(g)
  g.front.road=p.front
  g.rear.road=p.rear
  g.bed=p
  g.front.omega=g.rear.omega=g.speed/radius
  g.vz=Math.cos(g.yaw)*g.speed
  g.vx=Math.sin(g.yaw)*g.speed
  g.courseAngle=g.yaw
  g.y=p.y
  g.vy=g.speed*p.slope
  g.front.lastV=g.rear.lastV=g.vy
  g.pitch=p.angle
  g.suspensionPitch=g.balance=g.balanceRate=g.jolt=g.hit=g.travel=0
  g.launch=g.loaded=g.queue=g.activeLip=g.coil=g.turning=g.sled=0
  g.look=g.yaw
  g.bank=0
  g.wheelie=0
  g.bailPivot=0
  g.jump=null
  g.sequence=''
  g.predicted=0
  g.forces={load:1,grip:1,side:0,forward:0,camber:0,brake:0,capacity:0}
  g.impact=g.settling=null
  g.tracks=[]
  g.spray=[]
  g.grains=0
  g.rng=random(7123+g.id*885+g.spills*211)
  g.lastTrack=0
  g.jerk=0
  g.shake=0
  g.bodyY=0
  g.impulse=g.heave=g.rebound=g.orbit=0
  g.roller=g.rolled=g.pressed=null
  g.lastFord=-10
  g.lastPlant=-10
  g.grade=clamp((height(g.m,g.z+21)-height(g.m,g.z-8))/29,-.34,0)
}

// Explicitly integrate the sprung mass of each end, with asymmetric return
// damping, preload, bump stops and a short impulse at first contact.
function damper(w,target,k,impact,road,speed,grain,touch){
  const v=clamp((road-w.road)/DT,-28,28)
  const disturbance=touch&&w.grounded?clamp(v-w.lastV,-1.8,1.8):0
  const before=w.s
  // An extended fork receives no impact while only the back tyre has
  // touched down (and vice versa). Its impulse comes on its own contact.
  if(touch)w.v+=clamp(impact*.164,0,3.88)+disturbance*.27
  w.v+=((target-w.s)*k-w.v*(w.v>0?20.5:25.8))*DT
  w.s=clamp(w.s+w.v*DT,.003,.193)
  if(w.s>=.193&&w.v>0)w.v=0
  if(w.s<=.003&&w.v<0)w.v=0
  w.shock=touch?clamp((w.s-before)*47+Math.max(0,disturbance)*.21+grain*speed*.001):0
  w.lastV=v
  w.road=road
  w.grounded=touch
}
function spinWheel(w,speed,slip,brake){
  const target=speed/radius
  if(w.grounded){
    const stiffness=materials[w.mat].grip
    // Slicker surfaces take longer to spin up on a touch down. Locking
    // on a loose surface is easier, especially with little normal load.
    w.skid=clamp(slip*(1+(.5-w.load)*.33)/Math.max(.73,stiffness),0,.991)
    w.omega=mix(w.omega,target*(1-w.skid),.25+.13*stiffness)
  }else{
    w.skid=w.brake=w.traction=0
    w.omega*=brake?.945:.99923
  }
  w.angle+=w.omega*DT
}
function compress(g,p,impact=0,angle=0){
  const f=g.front,r=g.rear,rolling=!g.air
  if(rolling)contacts(g)
  const ahead=materials[f.mat],behind=materials[r.mat]
  const load=clamp(.5-g.leanY*.38+(g.braking?.16:0)-g.forces.forward*.007+Math.max(0,-p.slope)*.13,.06,.94)
  const leave=rolling&&lipAt(g.m,g.z,frontReach(g))
  const liftF=g.balance>.123||!!leave,liftR=g.balance<-.108&&!leave
  if(impact){
    const last=liftF?1:liftR?-1:0
    g.settling=last?{last,time:g.time,speed:impact}:null
  }
  if(!rolling||leave||g.settling&&g.time-g.settling.time>.56)g.settling=null
  if(rolling&&!impact&&!leave&&g.wheelie&&(g.wheelie>0&&!liftF||g.wheelie<0&&!liftR)){
    // A sprung end coming off a manual or a staggered landing has vertical
    // speed about the other axle. Give it its own contact and sound.
    const wheel=g.wheelie>0?f:r
    const landing=g.settling?.last===g.wheelie
    const speed=2*axle*Math.abs(g.balanceRate)*Math.cos(g.balance)
    if(landing||g.time-g.lastPlant>.22&&speed>1.01){
      const energy=clamp(speed*.28+(landing?.014*g.settling.speed:0))
      wheel.v+=energy*1.44
      g.lastPlant=g.time
      g.effects.push([landing?'settle':'plant',energy,g.wheelie])
    }
    g.settling=null
  }
  f.load=rolling&&!liftF?(liftR?1:load):0
  r.load=rolling&&!liftR?(liftF?1:1-load):0
  const rough=.007*clamp(g.speed/17)
  const compression=.036*g.charge+g.coil*.022
  const spring=rolling?clamp(g.forces.load,.55,1.48):0
  const flex=clamp(angle*1.07,-.62,.62)
  damper(f,rolling&&!liftF?.09*f.load*spring+compression+ahead.grain*rough*Math.sin(4.75*g.z):.004,
    325,impact*(1-flex),p.front,g.speed,ahead.grain,rolling&&!liftF)
  damper(r,rolling&&!liftR?.09*r.load*spring+compression+behind.grain*rough*Math.sin(4.75*g.z-5.8):.004,
    263,impact*(1+flex),p.rear,g.speed,behind.grain,rolling&&!liftR)
  g.jolt=Math.max(g.jolt*.91,f.shock,r.shock)
  g.coil*=.9
  g.sag=clamp((f.s+r.s-.09)/.25,-.28,1.04)
  g.suspensionPitch=Math.atan2(r.s-f.s,2*axle)
  g.travel=clamp((r.s-f.s)*.42,-.09,.09)
  const relative=g.speed*Math.hypot(1,p.slope)
  spinWheel(f,relative,g.braking?.046:0,g.braking&&g.leanY<0)
  spinWheel(r,relative,g.braking?.19+Math.abs(g.slip)*.76:0,g.braking)
}
function stepWeight(g,weight){
  const pivot=weight>=0?.513:.316
  // A strong pull shifts the centre of pressure toward the rear wheel.
  // Pitch changes carry momentum into a jump and front braking adds dive.
  const target=g.leanY*pivot*clamp(g.speed/8)-(g.braking?.058:0)
  g.balanceRate+=((target-g.balance)*144-g.balanceRate*19)*DT
  g.balance=clamp(g.balance+g.balanceRate*DT,-.48,.64)
}
function direction(g,b,p,path,course,slope,curve){
  const {speed:v,steer,braking:brake,save}=g
  // Limit tyre forces by a friction ellipse. Heavy brake use spends
  // some of the available cornering force and unloads the rear tyre.
  const {front:f,rear:r}=g
  const wet=g.m.climate==='rain'
  const face=materials[f.mat],tail=materials[r.mat]
  const factor=w=>materials[w.mat].grip*(wet&&(w.mat==='wood'||w.mat==='tile')?.83:1)
  const front=f.load*factor(f),rear=r.load*factor(r)
  const surfaceGrip=Math.max(.24,front+rear)
  const dragAtPatches=f.load*face.drag+r.load*tail.drag
  const load=clamp(1+g.jerk*.022,.64,1.41)
  const contact=g.front.grounded?(g.rear.grounded?1:.78):.53
  const grip=surfaceGrip*b.grip*Math.sqrt(load)*contact
  const brakingCapacity=22.5*grip
  const brakingDemand=brake?(10.1+4.18*b.grip)*Math.sqrt(surfaceGrip)*
    (g.front.grounded?(g.rear.grounded?1:.85):.56):0
  // Modulate braking just before a drop at walking speed. Let the
  // rider roll the rear wheel out over the edge. A lever held all the
  // way down should not leave it trapped against the steep back face.
  const edge=brake&&v<5.2&&lipAt(g.m,g.z,4.4)
  const rollout=edge?smooth(5.2,3.98,v)*smooth(4.4,2.91,edge[0]-g.z):0
  const brakeForce=Math.min(brakingDemand*(1-rollout),.922*brakingCapacity)
  f.brake=brakeForce*front/surfaceGrip
  r.brake=brakeForce*rear/surfaceGrip
  const normal=Math.min(1,v/7)
  const room=1-(brakeForce/brakingCapacity)**2
  const lateral=clamp(path(g.z)-g.x,-4,4)*(save.assist?2.5:.54)*(1-Math.abs(steer))
  const request=steer*Math.min(v*.62,9.8)+lateral
  const delta=Math.asin(clamp(request/Math.max(v,1),-.72,.72))
  let desired=clamp(course+delta,-1.06,1.06)
  const lip=save.assist&&lipAt(g.m,g.z,7.8)
  if(lip){
    // Choose the exit tangent while the tyres are still on the ramp.
    // This spends available grip, just like a turn requested by the rider.
    const lead=clamp(v*(.72+lip[1]*.41+(g.launch?.25:0)),7,42)
    const exit=Math.atan((path(lip[0]+lead)-path(lip[0]))/lead)
    const toward=clamp(exit-course,-.334,.334)
    desired+=toward*smooth(7.8,.75,lip[0]-g.z)*.79*(1-Math.abs(steer)*.84)
  }
  const curvature=curve/(1+slope*slope)**1.5
  const lead=curvature*v*v*(save.assist?.92:.68)
  const want=(desired-g.courseAngle)*v*(brake?5.75:10.9)+lead
  // The trail's bank supports a turn downhill across the slope. The
  // opposite turn costs lateral grip, even at the same speed and steering.
  const camber=-gravity*Math.sin(g.bank)*load
  const capacity=25.6*grip*(.87+.13*normal)
  const max=capacity*Math.sqrt(room)
  const tyre=clamp(want-camber,-max,max)
  const side=tyre+camber
  f.traction=tyre*front/surfaceGrip
  r.traction=tyre*rear/surfaceGrip
  const saturation=clamp((Math.abs(want-camber)/max-.81)*.61)
  const skid=brake&&g.rear.grounded&&v>7?(steer*.97+curvature*14.4)/grip:0
  const scrub=Math.sign(side)*saturation*(.096+.224*Math.abs(steer))
  const drift=g.rear.grounded?clamp(skid+scrub,-1,1):0
  g.slip=mix(g.slip,drift,drift?.079:.092)
  const pedal=3.99+2.9*(1-smooth(6,11,v))+rollout*2.3
  const down=-11.3*Math.sin(p.angle)
  const aero=(.0112+(g.pumping?.00057:0)+g.leanY*.00088)*v*v
  const drag=dragAtPatches+(g.surface.edge>0?2.6:0)+Math.abs(g.slip)*1.72+steer*steer*.55+
    saturation*.88+Math.abs(g.balance)*.64
  const forward=pedal+down-aero-brakeForce-drag-Math.max(0,v-b.top)*2.9
  g.forces={load,grip,side,forward,drag:dragAtPatches,brake:brakeForce,camber,capacity,brakingCapacity}
  g.speed=clamp(v+forward*DT,1.92,b.top+3.3)
  g.courseAngle=clamp(g.courseAngle+side/Math.max(2,v)*DT,-1.09,1.09)
  g.vx=Math.sin(g.courseAngle)*g.speed
  g.vz=Math.cos(g.courseAngle)*g.speed
  g.yaw=mix(g.yaw,g.courseAngle,.16)
  g.turning=side
  const bankLean=Math.atan2(side,22.2)+g.steer*.134-g.bank*.28
  g.lean=mix(g.lean,clamp(bankLean,-.83,.83)*normal,.063)
  // Keep the outside crank down when carving. Revolutions are only driven
  // under power. A coasting rider stands on level pedals in a neutral turn.
  const pedals=v<16.5&&!brake&&!g.pumping&&!g.wheelie
  if(pedals)g.pedal+=clamp(v*.63,2.7,9.7)*DT
  else{
    const target=g.lean*1.26
    g.pedal+=Math.atan2(Math.sin(target-g.pedal),Math.cos(target-g.pedal))*.064
  }
}


function shove(g,b,amount){
  const l=lipAt(g.m,g.z,8)
  if(g.roller&&g.roller.phase>.49&&g.roller.phase<.96&&g.roller.start!==g.pressed){
    const u=g.roller.phase
    const gain=amount*(1.66+.9*Math.sin((u-.49)/.47*Math.PI))
    g.pressed=g.roller.start
    g.speed=Math.min(b.top+3.1,g.speed+gain)
    g.coil=1
    g.impulse=amount*.031
    g.effects.push(['drive',amount])
    return
  }
  g.coil=.82
  g.effects.push(['pop',amount])
  if(l){
    // Use the rising ramp to convert the preload into forward drive.
    // Already spent this lip's spring energy before reaching the edge.
    if(g.launch===l[0])return
    g.speed=Math.min(b.top+3.24,g.speed+amount*3.55)
    g.impulse=.043*amount
    g.loaded=amount
    g.launch=l[0]
  }else{
    // A bunny hop trades horizontal momentum for clearance. Pumping into
    // a compression gives some energy back. Spamming hops on a flat does not.
    const jump=amount*b.pop*3.6
    const gain=clamp(g.jerk/12)*.62*amount
    g.speed=Math.sqrt(Math.max(4,g.speed*g.speed-jump*jump)) + gain
    takeoff(g,b,null,g.speed*g.bed.slope+jump)
  }
}
const frontReach=g=>axle*Math.cos(g.yaw+.51*g.slip)*Math.cos(g.pitch)
function takeoff(g,b,l,velocity){
  g.air=.001
  g.jump=l
  g.launch=0
  g.vy=velocity
  g.take=clamp(g.pitch+(l?.05:0),-.59,.88)
  g.pitch=g.take
  g.rollRate=clamp(g.balanceRate,-1.49,1.49)
  g.maxWhip=0
  g.spin=g.queue>0?g.nextTurn:0
  g.sequence=''
  g.rotation=g.spinProgress=0
  g.queue=0
  g.rise=0
  g.liftOff=g.y
  g.entry=g.z
  if(l){
    g.activeLip=l[0]
    g.effects.push(['takeoff',l[1]])
    g.shake=Math.max(.08,g.shake)
  }
  g.predicted=flightTime(g)
}

// Intersect the ballistic arc with the actual longitudinal trail profile.
// This is advisory only. Steering or a different catch angle may change it.
export function flightTime(g){
  const clear=t=>{
    const z=g.z+t*g.vz,x=lane(g.m,z,g.alt)
    return g.y+g.vy*t-.5*gravity*t*t-ground(g.m,z,x)
  }
  let a=0,b=.12
  while(b<3.4&&clear(b)>0){a=b;b+=.12}
  for(let i=0;i<6;i++){
    const t=(a+b)*.5
    if(clear(t)>0)a=t
    else b=t
  }
  return a
}
function airborne(g,b,input,path,slope,curve){
  const {vx,vz,steer}=g
  const drag=g.speed*g.speed*(g.jump?.00074*Math.abs(g.whip):.0047)*(1-.31*g.tuck)
  const v=g.speed=Math.max(1.92,g.speed-drag*DT)
  // A small directional correction is available with line assist. Gravity
  // and the exit velocity are independent of the gradient underneath.
  const assisted=g.save.assist
  const guide=assisted?clamp(curve*vz*vz*.49,-7.3,7.3):0
  const drift=(slope*vz-vx)*(assisted?2:.45)+(path(g.z)-g.x)*(assisted?3.12:.73)
  const side=clamp(guide+drift+steer*11,-13.5,13.5)
  g.forces={grip:0,load:0,side,forward:-drag,camber:0,brake:0,capacity:0,brakingCapacity:0}
  g.courseAngle=clamp(g.courseAngle+side*DT/Math.max(5,v),-1.09,1.09)
  g.vx=Math.sin(g.courseAngle)*v
  g.vz=Math.cos(g.courseAngle)*v
  g.yaw=mix(g.yaw,g.courseAngle,.094)
  g.lean=mix(g.lean,steer*.37,.04)
  g.slip*=.94
  g.whip=mix(g.whip,clamp(steer*1.31,-1.26,1.26),.072)
  g.maxWhip=Math.max(g.maxWhip,Math.abs(g.whip))
  if(input.flip&&!g.spin){
    g.spin=(input.pitch||0)<-.42?-1:1
    g.spinProgress=0
  }
  if(g.spin){
    // Ease the angular impulse at the start and catch the bike at a full
    // turn. Tucking reduces the moment of inertia. A late flip can still bail.
    const fraction=g.spinProgress/TAU
    const rate=TAU*1.17*b.spin*(1+.15*g.tuck)*(.79+.32*Math.sin(fraction*Math.PI))
    const delta=Math.min(TAU-g.spinProgress,rate*DT)
    g.rotation+=g.spin*delta
    g.spinProgress+=delta
    if(g.spinProgress>=TAU-1e-6){
      g.sequence+=g.spin>0?'B':'F'
      g.rotation=Math.round(g.rotation/TAU)*TAU
      g.spinProgress=g.spin=0
    }
  }
  const flat=Math.atan(g.bed.slope)
  const torque=g.spin?0:g.leanY*2.62-(g.braking?.55:0)
  g.rollRate=mix(g.rollRate,torque,.085)
  g.take+=g.rollRate*DT
  if(Math.abs(input.pitch||0)<.12)g.take=mix(g.take,flat,DT*(assisted?3.1:1.62))
  g.take=clamp(g.take,-1.62,1.62)
  g.pitch=g.take+g.rotation
}
function spray(g,impact,mat){
  // Eject small grains from the patch, then let gravity and the wheel's
  // lateral slip control their trajectories in world coordinates.
  const s=g.spray
  while(s.length&&(g.time-s[0].t>.49||s.length>72))s.shift()
  if(!g.rear.grounded||g.speed<4||g.wipe)return
  const snow=mat==='powder'||mat==='snow'
  const ford=mat==='ford',wet=g.m.climate==='rain'||ford
  const loose=mat==='sand'||mat==='dune'||mat==='scree'||mat==='ash'
  const brittle=mat==='tile'||mat==='wood'||mat==='ice'||mat==='stone'
  const amount=clamp(g.speed/26)*(snow||wet?1:loose?.91:brittle?.09:.58)
  const skid=Math.abs(g.slip)
  const hit=clamp(impact/22)
  g.grains+=(amount*(ford?97:18)+skid*57+(g.braking?11:0))*DT+hit*(brittle?3:ford?61:16)
  if(g.grains<1)return
  const k=.635*Math.cos(g.pitch),a=g.yaw+g.slip*.51
  const ca=Math.cos(a),sa=Math.sin(a)
  const x=g.x-k*sa,z=g.z-k*ca,y=ground(g.m,z,x)+.062
  const r=g.rng
  for(;g.grains>=1;g.grains--){
    const lateral=(r()-.5)*((ford?7:3.4)+hit*6.8+skid*5.1)+g.slip*2.7
    const out=(r()-.32)*4.2
    s.push({x:x+(r()-.5)*.108,z,y,t:g.time,mat,wet,snow,slip:skid,
      vx:out*sa+ca*lateral,vz:out*ca-sa*lateral,vy:.87+r()*((ford?2.9:1.38)+hit*2.65+skid*1.84),
      radius:.012+(ford?.044:wet?.021:snow?.061:.038)*r(),haze:!wet&&!brittle&&r()>.64,value:r()})
  }
}

export function impactSpray(g){
  const r=g.rng,mat=g.surface.mat
  const wet=g.m.climate==='rain'||mat==='ford',snow=mat==='snow'||mat==='powder'
  for(let j=0;j<24;j++){
    const x=g.x+(r()-.5)*.94
    const z=g.z+(r()-.5)*1.16
    const y=Math.max(ground(g.m,z,x),g.y)+r()*.71
    g.spray.push({x,y,z,t:g.time,mat,wet,snow,slip:1,vx:g.vx*.18+(r()-.5)*7.4,
      vz:g.vz*.14+(r()-.42)*4.9,vy:1.07+3.36*r(),radius:.025+.062*r(),haze:!wet&&j%3===0,value:r()})
  }
}
function track(g){
  if(g.z-g.lastTrack<.274)return
  g.lastTrack=g.z
  const soft=['snow','powder','sand','dune','loam','ash'].includes(g.rear.mat)
  const k=.64*Math.cos(g.pitch),a=g.yaw+g.slip*.51
  const x=g.x-k*Math.sin(a),z=g.z-k*Math.cos(a)
  const present=g.rear.grounded&&!g.air&&g.speed>4
  const value=present&&g.rear.mat!=='ford'?clamp(Math.abs(g.slip)+(g.braking?.24:soft?.264:0)):0
  if(value>.04||g.tracks.at(-1)?.strength){
    const y=ground(g.m,z,x)+.024
    g.tracks.push({x,y,z,strength:value,angle:g.yaw,soft,mat:g.rear.mat})
  }
  if(g.tracks.length>42)g.tracks.shift()
}
function chooseFork(g){
  const {m,z,x,steer,surface:s}=g
  const f=s.f
  if(!f){g.alt=false;return}
  const dx=x-line(m,z),u=split(m,z,f)
  const commit=steer*f[2]>.31&&dx*f[2]>.49&&Math.abs(u)>1.03
  const across=Math.abs(u)>3.5&&Math.abs(dx-u)<Math.abs(dx)&&Math.abs(dx-u)<2.5
  if(!g.alt&&z<f[1]-20&&(commit&&Math.abs(dx-u)<3.7||across))g.alt=true
  if(g.alt&&Math.abs(u)>3.2&&Math.abs(dx)<Math.abs(dx-u)&&Math.abs(dx)<2.1&&steer*f[2]<-.28)g.alt=false
}

// Returns first-contact data to the rules layer. There is no score mutation
// here. Course hazards and safe arrival are checked before banking a jump.
export function integrate(g,input,b){
  const {m,z}=g
  let turn=clamp(input.turn||0,-1,1)
  const weight=clamp(input.pitch||0,-1,1)
  if(g.heldAtCrash){
    if(turn*g.heldAtCrash<.29||!g.inv)g.heldAtCrash=0
    else turn*=smooth(.93,.13,g.inv)
  }
  if(g.inv&&g.surface.zone==='ridge'&&turn*g.surface.dx>0)
    turn*=smooth(-.55,-2.52,g.surface.edge)
  const pump=!!input.pump
  g.shake*=.91
  g.hit*=.92
  g.impulse*=.972
  g.steer=mix(g.steer,turn,.115)
  g.leanY=mix(g.leanY,weight,.095)
  g.braking=!!input.brake
  chooseFork(g)
  const path=d=>lane(m,d,g.alt),x0=path(z)
  const slope=(path(z+2)-path(z-2))*.25,course=Math.atan(slope)
  const curve=(path(z+6)+path(z-6)-2*x0)/36
  g.roller=roller(m,z)
  if(!g.air){
    // Sample across the trail, on the same side of a lip at both ends
    // of the probe. Transform the crossfall to the bike's heading.
    const cross=(ground(m,z,g.x+.42)-ground(m,z,g.x-.42))/.84
    const roll=(cross-g.bed.slope*Math.sin(g.yaw))/Math.max(.67,Math.cos(g.yaw))
    g.bank=mix(g.bank,clamp(Math.atan(roll),-.174,.174),.12)
  }
  const release=g.pumping&&!pump
  const pop=g.charge
  g.pumping=pump
  g.charge=pump&&!g.air?clamp(g.charge+DT*2.6):0
  g.tuck=mix(g.tuck,pump?.99:g.air?(g.spin?.39:.095):clamp(.2+g.speed*.009+g.sag*.61),.119)
  if(input.flip&&!g.air){g.queue=.36;g.nextTurn=weight<-.42?-1:1}
  if(g.queue>0)g.queue-=DT
  if(!g.air){
    direction(g,b,g.bed,path,course,slope,curve)
    stepWeight(g,weight)
    g.whip*=.819
    if(release&&pop>.24&&!g.braking){
      shove(g,b,pop)
      g.vx=Math.sin(g.courseAngle)*g.speed
      g.vz=Math.cos(g.courseAngle)*g.speed
    }
    if(!g.air&&g.roller&&g.roller.start!==g.rolled&&g.roller.phase>.34&&g.roller.phase<.52&&g.jerk<-gravity){
      g.rolled=g.roller.start
      // A free crest can unload both tyres. A tucked rider extends their
      // legs over it to maintain contact for the following downslope.
      if(!pump&&g.speed>16)takeoff(g,b,null,g.speed*(g.bed.slope+.032))
    }
  }else airborne(g,b,input,path,slope,curve)

  g.look=mix(g.look,Math.atan((path(z+10)-path(z-4))/14),.088)
  g.top=Math.max(g.top,g.speed)
  g.x+=g.vx*DT
  g.z+=g.vz*DT
  g.distance+=g.speed*DT
  const wasWet=g.front.grounded&&g.front.mat==='ford'||g.rear.grounded&&g.rear.mat==='ford'
  g.surface=surface(m,g.z,g.x)
  const l=lipAt(m,z,1)
  // On a nose manual the supporting front patch reaches the drop before
  // the frame does. A raised back wheel cannot take over the load.
  const nose=!g.air&&(g.wheelie<0||g.balance<-.108)
  if(l&&g.z+(nose?frontReach(g):0)>=l[0]&&g.jump!==l&&g.activeLip!==l[0]){
    if(!g.air){
      const boost=g.launch===l[0]?g.loaded:0
      const departure=plane(m,g.x,Math.min(g.z,l[0]),g.yaw,g.bed.angle)
      const outgoing=clamp(departure.slope,-.18,.53)*g.speed
      const lift=Math.abs(g.balance)>.108?Math.max(0,axle*Math.abs(Math.sin(g.balance))-.037):0
      g.y=departure.y+lift
      g.pitch=departure.angle+g.balance+g.suspensionPitch
      // At walking pace a nose drop takes several tenths of a second
      // to clear the top. Let the rider unweight over the edge so the
      // frame and trailing wheel clear it before gravity takes over.
      const toEdge=nose?Math.max(0,l[0]-g.z+frontReach(g))/g.vz:0
      const clearance=clamp(gravity*.5*toEdge+Math.min(1.22,outgoing)+.52,1.75,6.2)
      const minimum=nose?mix(1.75,clearance,smooth(9,4.5,g.vz)):1.75
      takeoff(g,b,l,clamp(.73*outgoing+.042*g.vz+1.2*l[1]+boost*3.37*b.pop+g.leanY*1.59,minimum,12.45))
    }else if(!g.jump)g.jump=l
  }
  const previous=g.bed
  const p=plane(m,g.x,g.z,g.yaw,previous.angle)
  g.bed=p
  let impact=0,error=0,land=null
  if(g.air){
    g.forces.load=g.forces.grip=g.forces.capacity=g.forces.brakingCapacity=g.forces.brake=g.forces.camber=0
    g.air+=DT
    g.y+=g.vy*DT-gravity*DT*DT*.5
    g.vy-=gravity*DT
    g.rise=Math.max(g.rise,g.y-p.y)
    const delta=g.pitch-p.angle
    error=delta-TAU*Math.round(delta/TAU)
    const lowTyre=clamp(Math.abs(Math.sin(error))*.56-(1-Math.cos(error))*.23,0,.54)
    const relative=(p.y-previous.y)/DT-g.vy
    // A front-only launch can begin with the frame still behind the lip.
    // The tangent that supports the rear during a normal launch is not a
    // landing surface. A slow nose drop must clear it before tyre contact.
    const overEdge=!g.jump||g.z>g.jump[0]
    if((overEdge&&g.air>.091&&g.y-lowTyre<=p.y&&relative>=0)||g.air>=3.4){
      impact=clamp(relative/Math.hypot(1,p.slope),0,33)
      // Facing upright after a frontflip and a backflip is two turns.
      // Wrap the physical pitch separately from the scoring history.
      const wrap=Math.round(delta/TAU)
      let sequence=g.sequence
      if(g.spin&&g.spinProgress>TAU-.96&&Math.round(g.rotation/TAU)===wrap)
        sequence+=g.spin>0?'B':'F'
      land={time:g.air,error,sequence,impact,lip:g.jump,rise:g.rise,pitch:g.pitch,y:g.y}
      g.air=0
      g.jump=null
      g.pitch-=TAU*wrap
      g.rotation=g.spin=g.spinProgress=g.rollRate=0
      g.y=p.y
      g.vy=p.slope*g.speed
      g.balance=clamp(error*.73,-.37,.42)
      const firstHit=smooth(.13,.47,Math.abs(error))*clamp((impact-2)*.11+.21,0,2.22)
      g.balanceRate=-Math.sign(error)*firstHit
      g.hit=clamp((impact-3)/19)
      g.forces.load=1+.46*g.hit
      g.shake=g.hit
      g.rebound-=g.hit*3.21
    }
  }else{
    const vertical=clamp((p.y-previous.y)/DT,-20,20)
    g.jerk=mix(g.jerk,clamp((vertical-g.vy)/DT,-30,30),.19)
    g.vy=vertical
    g.y=p.y
  }
  compress(g,p,impact,error)
  g.wheelie=g.air?0:g.front.grounded?(g.rear.grounded?0:-1):1
  if(!g.air){
    g.pitch=p.angle+g.suspensionPitch+g.balance
    g.bodyY=mix(g.bodyY,-g.sag*.129,.16)
    track(g)
  }else{
    g.bodyY*=.94
    g.jerk*=.92
    g.balance*=.9
  }
  const wet=g.front.grounded&&g.front.mat==='ford'||g.rear.grounded&&g.rear.mat==='ford'
  const splash=wet&&!wasWet&&g.time-g.lastFord>.62
  if(splash){
    g.lastFord=g.time
    g.effects.push(['splash',clamp(g.speed/22)])
  }
  spray(g,splash?Math.max(12,impact):impact,splash?'ford':g.rear.mat)
  // Low-pass the horizon and spring the chase rig at the fixed physics
  // rate, so a sudden change in frame cadence cannot move the camera.
  const grade=clamp((height(m,g.z+21)-height(m,g.z-8))/29,-.34,0)
  g.grade=mix(g.grade,grade,.051)
  g.rebound+=(-g.heave*176-g.rebound*15.9)*DT
  g.heave=clamp(g.heave+g.rebound*DT,-.16,.13)
  g.orbit=mix(g.orbit,g.spin?Math.sin(g.spinProgress*.5)**2:0,.073)
  return land
}
