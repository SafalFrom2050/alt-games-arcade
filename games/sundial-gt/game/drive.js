import {clamp,mix,smooth,wrap,TAU,start,nearest,height,surface,shoulderWidth,nearBlocks,separation,paths,firstTrail,firstOuter,crossing,skyway,skySurface,skyCrests} from './island.js'
import {cableRoad,poseAt,at,bearing,trackRoute,project,navigate,trailRoads,trailGuide,tourRoad,tourOrder,tourStops,destinations,visible} from './roads.js'
import {readLog,startRun,eventById,challenge,waitForRun,updateClimate,routeToKey,destination,fleet,fordDepth} from './voyage.js'
import {setActivity,checkEvents,waitForCable,recoverPose,say} from './events.js'

export const DT=1/120, empty=()=>({gas:0,turn:0,lock:false})
const axle=1.295,track=.843,grip=[1.42,.99,.61],drag=[.17,.69,1.18]

// A continuous surface index across the width of the axle. Each shoulder
// changes the tire forces gradually using the same two road queries per tick.
function footprint(q){
 if(q.kind===2)return 2
 const edge=q.d-q.w
 return (q.kind||clamp(.5+edge/(track*2)))+clamp(.5+(edge-shoulderWidth)/(track*2))
}
const blend=(values,k)=>k<1?mix(values[0],values[1],k):mix(values[1],values[2],k-1)

export function newDrive(activity='free',passport={},departure=-1) {
 const g={phase:0,t:0,score:0,clean:true,hits:0,odometer:0,stamps:passport.stamps??128,
  secret:!!passport.secret,paint:passport.paint||'orange',place:activity==='cable'?2:7,
  hollows:passport.hollows||0,jumpBest:passport.jumpBest||0,departure,
  trail:[],skids:[],puffs:[],shards:[],history:[],shots:[],message:'',hold:0,rumble:0,flash:0,contact:0,drift:0,gears:1,rpm:.2,
  finale:0,ready:false,slide:0,record:0,grade:0,events:[],lastSmoke:0,highlight:[],bright:0,awardTimer:0,contactSide:0}
 g.log=passport.log||readLog()
 setActivity(g,activity)
 const event=activity.startsWith('trial-')?challenge(activity.slice(6)):eventById(activity)
 if(event)startRun(g,event)
 updateClimate(g)
 if(g.race)g.race.best=passport.bestSplits||[]
 // Start on the right of the road for Sun Run. A deliberate small correction
 // is needed to hit the centre bonus, with room for a new driver to pass.
 if(departure>=0)g.nav=trailGuide(departure)
 const spawn=departure>=0||g.run ? poseAt(g.nav.route,0) : g.race ? poseAt(cableRoad,0) : [start[0]+(g.rally?2.55:0),start[1],0]
 relocate(g,...spawn)
 if(g.nav) trackRoute(g,g.nav,true)
 return g
}

// Save a place to park rather than the simulation. Never resume in the air,
// against a barrier, during the timed events, or at speed on a phone.
export function driveCheckpoint(g,previous=null) {
 if(g.rally||g.race||g.run||g.sky||g.air||g.contact>0)return previous
 if(g.outcome==='tour')return null
 if(!g.nav&&g.odometer<1&&Math.hypot(g.x-start[0],g.z-start[1])<1)return null
 const nav=g.nav
 const snap={x:g.x,z:g.z,a:wrap(g.a),metres:g.odometer,time:g.t}
 if(nav?.tour)Object.assign(snap,{stop:nav.stop,along:nav.s})
 else if(nav?.offroad!=null)Object.assign(snap,{trail:nav.offroad,approach:!!nav.entry})
 else if(nav?.goal>=0)snap.goal=nav.goal
 else if(nav?.key)snap.key=nav.key
 return readCheckpoint(snap,g)||previous
}

export function readCheckpoint(s,book) {
 const range=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max
 const index=(x,items)=>Number.isInteger(x)&&x>=0&&x<items.length
 if(!s||!range(s.x,-1950,1950)||!range(s.z,-1950,1950)||!range(s.a,-Math.PI,Math.PI)||
   !range(s.metres,0,1e9)||!range(s.time,0,1e8)||height(s.x,s.z)<.5&&!crossing(s.x,s.z))return null
 const spot={x:s.x,z:s.z,a:s.a,metres:s.metres,time:s.time}
 if(index(s.stop,tourOrder)&&range(s.along,0,tourRoad.length)&&
   tourOrder.slice(0,s.stop).every(i=>book.stamps&(1<<i))){
   spot.stop=s.stop
   spot.along=clamp(s.along,0,tourStops[s.stop]+44)
 }else if(index(s.trail,trailRoads)){
   spot.trail=s.trail
   spot.approach=s.approach===true
 }else if(index(s.goal,destinations)&&visible(book,s.goal))spot.goal=s.goal
 else if(destination(s.key))spot.key=s.key
 return spot
}

export function continueDrive(book){
 const s=readCheckpoint(book.drive,book)
 if(!s)return newDrive('free',book)
 const g=newDrive(s.stop==null?'free':'tour',book)
 relocate(g,s.x,s.z,s.a)
 g.odometer=s.metres
 g.t=s.time
 if(s.stop!=null){
   g.nav.stop=s.stop
   g.nav.goal=tourOrder[s.stop]
   while(g.nav.i<tourRoad.s.length-2&&tourRoad.s[g.nav.i]<s.along)g.nav.i++
 }else if(s.trail!=null){
   g.nav=trailGuide(s.trail,s.approach?[s.x,s.z]:null)
   if(!s.approach)g.departure=s.trail
 }else if(s.goal!=null)navigate(g,s.goal)
 else if(s.key)routeToKey(g,s.key)
 updateClimate(g)
 if(g.nav)trackRoute(g,g.nav,true)
 return g
}

export function relocate(g,x,z,a) {
 const kind=surface(x,z)
 Object.assign(g,{x,z,a,vx:0,vz:0,u:0,v:0,speed:0,omega:0,steer:0,spin:0,cam:a,camRise:0,
  ax:0,ay:0,spring:0,bounce:0,heave:0,pitch:0,roll:0,skid:0,brake:0,reverse:0,hit:0,kind,lock:false,
  lean:0,slope:0,travel:[0,0,0,0],rear:[],ready:false,groundF:kind,groundR:kind,
  engine:0,pressure:0,slideBrake:0,slipAngle:0,drift:0,gears:1,rpm:.2,
  air:null,lift:0,airCam:0,touchdown:null,offroad:-1,onSpur:false,trailS:0,along:0,launchRoad:null})
 levels(g,0,true)
 g.camRise=g.slope;g.grade=0;g.brakeHold=false;g.shards=[];g.rollV=0;g.pitchV=0
}

export function setDestination(g,goal,trail=-1) {
 g.departure=-1
 if(trail>=0){
  g.nav=trailGuide(trail,[g.x,g.z])
  trackRoute(g,g.nav,true)
 }else navigate(g,goal)
 faceRoute(g)
}
export function faceRoute(g){
 // At the terrace the shortest way to the south coast is behind the car.
 // Face that road when setting off. Never rotate a player's moving car.
 if(!g.nav||g.odometer>.2||g.speed>.01||g.nav.route.length<4)return
 const [, ,a]=poseAt(g.nav.route,0)
 if(Math.abs(wrap(g.a-a))>1.85){
  relocate(g,g.x,g.z,a)
  trackRoute(g,g.nav,true)
 }
}

export function recover(g) {
 if(g.finale||g.outcome)return
 let pose=recoverPose(g)
 if(!pose){
  const q=nearest(g.x,g.z,true)
  const stay=g.nav?.offroad!=null&&paths[q.route]?.fork
  const forward=g.nav&&!stay?poseAt(g.nav.route,g.nav.s)[2]:g.a
  const a=q.a+(Math.abs(wrap(q.a-forward))>Math.PI/2?Math.PI:0)
  pose=[q.x,q.z,a]
 }
 relocate(g,...pose)
 g.contact=.35;g.rumble=0;g.history=[];g.puffs=[];g.trail=[]
 if(g.nav){
  if(!g.nav.tour) g.nav.i=project(g.nav.route,g.x,g.z,g.run?g.nav.i:-1).i
  trackRoute(g,g.nav,true)
 }
 if(g.race) g.race.missed=false
 say(g,g.rally?'Recovered  ·  clean bonus lost':'Back on the road',1.5)
}

// A launch needs a real unloading of the front axle on a marked crest.
// Retain the measured tangent speed, including the direction of travel.
function fly(g,h,y,p,r,vertical){
 const road=g.launchRoad||trailRoads[g.offroad]
 if(!g.air){
  if(!road||g.onSpur||g.speed<11||Math.abs(g.u)<.76*g.speed||g.contact>0||
     g.grade<1.25||g.grade-vertical<.98)return false
  const crest=road.crests.find(c=>Math.abs((c.s??c)-g.trailS)<4.2)
  if(crest==null)return false
  g.air={x:g.x,z:g.z,vy:Math.min(7.35,g.grade*.88),time:0,metres:0,p:g.slope,r:g.lean,hits:g.hits,
    trail:g.offroad,crest:crest.s??crest}
  g.rear=[];g.heave=g.bounce=0
 }
 const a=g.air
 a.time+=h
 a.metres=Math.hypot(g.x-a.x,g.z-a.z)
 // Ballistic motion in world space. A downhill landing naturally gives a
 // longer flight. Wait for the ground to catch up before loading the tyres.
 const gravity=11.6
 g.y+=h*(a.vy-gravity*h*.5)
 a.vy-=gravity*h
 g.lift=Math.max(0,g.y-y)
 if(g.y>y){
  g.slope=mix(a.p,clamp(a.vy/Math.max(9,g.speed)*.64,-.31,.3),smooth(a.time/.74))
  g.lean=a.r*Math.exp(-a.time*1.6)
  if(a.vy<0){
   const settle=smooth(1-g.lift/1.25)
   g.slope=mix(g.slope,p,settle)
   g.lean=mix(g.lean,r,settle)
  }
  g.spring=mix(g.spring,.069,h*17)
  g.travel.fill(0)
  g.skid=g.drift=0
  return true
 }
 const strength=clamp((vertical-a.vy)/10,.12,1)
 const clean=a.hits===g.hits&&a.time>.18
 const record=clean&&a.metres>g.jumpBest+.05
 if(clean)g.jumpBest=Math.max(g.jumpBest,a.metres)
 g.touchdown={at:g.t,time:a.time,metres:a.metres,strength,clean,record}
 g.air=null
 g.bounce=-strength*2.15;g.spring=-.044*strength;g.grade=vertical
 g.pitchV-=.81*strength
 if(clean){
  g.events.push(['land',.15+.48*strength])
  const scuff=.99-.05*strength
  g.vx*=scuff;g.vz*=scuff
  for(let i=0;i<10;i++){
   const k=(i%2?1:-1)*(.8+i*.13),x=g.x+k*Math.cos(g.a),z=g.z-k*Math.sin(g.a)
   g.puffs.push({x,y:height(x,z,g.sky)+.16,z,time:0,k:k*1.75,kind:g.kind})
  }
 }
 return false
}

function levels(g,h,reset=false){
 let s=Math.sin(g.a),c=Math.cos(g.a)
 const tire=(x,z)=>height(g.x+x*c+z*s,g.z-x*s+z*c,g.sky)
 let fl=tire(-track,axle),fr=tire(track,axle),bl=tire(-track,-axle),br=tire(track,-axle)
 let y=(fl+fr+bl+br)*.25
 const p=(fl+fr-bl-br)/(4*axle),r=(fr+br-fl-bl)/(4*track)
 const vertical=reset?0:(y-(g.floor??y))/h
 g.floor=y
 if(!reset&&(g.air||g.offroad>=0||g.launchRoad)&&fly(g,h,y,p,r,vertical)){
  g.camRise=mix(g.camRise,clamp(g.air.vy/Math.max(2,g.speed),-.22,.06),h*5)
 }else{
  g.slope=p;g.lean=r;g.y=y
  g.travel[0]=fl-(y+p*axle-r*track);g.travel[1]=-g.travel[0];g.travel[2]=-g.travel[0];g.travel[3]=g.travel[0]
  if(reset)return
  g.spring=clamp(g.spring+(g.grade-vertical)*h,-.108,.14)
  g.grade=mix(g.grade,vertical,.165)
  g.heave=-(215*g.spring+20*g.bounce)
  g.bounce+=g.heave*h;g.spring+=g.bounce*h
  g.camRise=mix(g.camRise,p,clamp(h*5.8))
 }
 g.airCam=mix(g.airCam,clamp(g.lift*.54),h*(g.air?5:7))
 g.pitchV+=((clamp(g.ax,-12,10)*.0053-g.pitch)*143-g.pitchV*15)*h
 g.rollV+=((-g.ay*.0093-g.roll)*119-g.rollV*13.8)*h
 g.pitch=clamp(g.pitch+h*g.pitchV,-.08,.072);g.roll=clamp(g.roll+h*g.rollV,-.122,.122)
}
function impact(g,nx,nz,dist,tag){
 g.x+=nx*dist;g.z+=nz*dist
 let hit=-(nx*g.vx+nz*g.vz)
 if(hit<=0)return
 // Resolve normal and tangential speeds independently. A scrape costs
 // much less than a head-on impact and no longer glues the car to a rail.
 const retain=1-clamp(.39*hit/Math.max(2,Math.hypot(g.vx,g.vz)),0,.38)
 const bounce=tag==='rail'?.15:.24
 g.vx=(g.vx+nx*hit)*retain+nx*hit*bounce
 g.vz=(g.vz+nz*hit)*retain+nz*hit*bounce
 g.omega*=.32;g.rear=[]
 if(hit>1.65&&g.contact<=0){
  g.hit=clamp(hit/13,.18,1);g.rumble=g.hit;g.hits++;g.clean=false;g.slide=0;g.contact=.58
  let s=Math.sin(g.a),c=Math.cos(g.a),side=Math.sign(nz*s-nx*c)||1
  g.contactSide=side;g.pitchV-=g.hit*.84;g.rollV+=g.hit*side*1.02
  g.events.push(['hit',.3+g.hit*.69]);say(g,g.rally?'Contact  ·  clean bonus lost':Math.hypot(g.vx,g.vz)>4.2?'Impact  ·  ease off and steer':'Hold Brake to reverse or recover',1.48)
  for(let i=0;i<28;i++){
   let a=i*2.399,j=i%5===0?-side:side,v=(2+9*g.hit)*(.84+.29*Math.sin(a*8))
   g.shards.push({x:g.x+j*c*.97+s*1.18,y:g.y+.6,z:g.z-j*s*.97+c*1.18,
    vx:c*(1.7+Math.sin(a)*4)*j-v*s,vy:2+(i%7)*.95,vz:-s*(1.7+Math.sin(a)*4)*j-v*c,time:.55,hot:i%4!==0})
  }
 }
}
function contacts(g,s,c){
 if(g.sky){
  const q=skySurface(g.x,g.z)
  if(!q||q.d>q.w+3){recover(g);return}
  if(q.d>q.w-1)impact(g,(q.x-g.x)/q.d,(q.z-g.z)/q.d,q.d-q.w+1.05,'rail')
  return
 }
 const deck=crossing(g.x,g.z,2)
 if(deck&&Math.min(deck.s,deck.b.length-deck.s)>13){
  const {b,side}=deck
  if(Math.abs(side)>b.w-1){
   const dir=Math.sign(side)
   impact(g,-dir*b.dz,dir*b.dx,Math.abs(side)-b.w+1.05,'rail')
  }
  return
 }
 for(let off of [1.18,-1.18,0]){
  let x=g.x+s*off,z=g.z+c*off
  for(let o of nearBlocks(x,z)){
    if(Math.abs(o.x-x)>o.r+1||Math.abs(o.z-z)>(o.w||o.r)+1)continue
    let [nx,nz,d]=separation(x,z,o)
    if(d<.96)impact(g,nx,nz,.967-d,o.tag)
  }
  if(height(x,z)<.4){
   let a=height(x+.9,z)-height(x-.9,z),b=height(x,z+.9)-height(x,z-.9),r=Math.hypot(a,b)
   if(r>.001)impact(g,a/r,b/r,.22,'water')
   else recover(g)
  }
 }
 if(height(g.x,g.z)<-.2||!Number.isFinite(g.x+g.z)){relocate(g,...start,0);say(g,'Returned to the terrace')}
}
function atmosphere(g,h,s,c){
 g.hold-=h;g.bright=Math.max(0,g.bright-h);g.awardTimer=Math.max(0,g.awardTimer-h);g.contact-=h;g.flash=Math.max(0,g.flash-h*2.4);g.rumble*=.956
 if(!g.air&&g.speed>3&&g.t-g.lastSmoke>.035&&(g.skid>.16||g.kind)){
  g.lastSmoke=g.t
  let k=Math.sin(g.t*92)
  for(let b of [-1,1]){
   let x=g.x-s*1.34+c*b*.83,z=g.z-c*1.34-s*b*.83
   g.puffs.push({x,y:g.y-.05,z,time:0,k:b*k,kind:g.kind})
   let from=g.rear[b+1],p=[x,height(x,z,g.sky)+.132,z]
   if(from&&Math.hypot(x-from[0],z-from[2])<3)g.skids.push([from,p,c*.103,s*.103,g.t,g.kind])
   g.rear[b+1]=p
  }
 }else if(g.speed<3||(!g.kind&&g.skid<.16))g.rear=[]
 for(let p of g.puffs){p.time+=h;p.x+=h*(.45+p.k);p.y+=h*.97;p.z+=h*p.k}
 for(let p of g.shards){p.time-=h;p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;p.vy-=18*h}
 while(g.puffs[0]?.time>1.05)g.puffs.shift()
 while(g.shards[0]?.time<0)g.shards.shift()
 while(g.skids.length>200||g.skids[0]?.[4]<g.t-7)g.skids.shift()
}
function pedals(g,h,gas,lock,u){
 // Ease into reverse. Holding the brake inside the finish circle plants
 // the vehicle until the pedal is lifted, instead of undoing a good stop.
 if(gas>=-.045)g.brakeHold=false
 else if(u>.65)g.brakeHold=true
 g.reverse=gas<-.045&&u<.5?g.reverse+h:0
 const brk=gas<0&&(u>.25||g.reverse<(g.brakeHold?.58:.055)||g.brakeHold&&g.ready)||gas>0&&u<-.4
 const throttle=brk?0:gas
 g.engine=mix(g.engine,throttle,clamp(h*(brk?56:Math.abs(throttle)>Math.abs(g.engine)?13:21)))
 g.pressure=mix(g.pressure,brk?Math.abs(gas):0,clamp(h*28))
 g.brake=brk?Math.abs(gas):0
 g.lock=!!lock
 g.slideBrake=mix(g.slideBrake,lock?1:0,clamp(h*(lock?30:11)))
 return g.slideBrake*clamp(Math.abs(u)/4)
}

function lateral(a,force,cap,stiffness){
 const left=Math.sqrt(Math.max(0,cap*cap-.85*force*force))
 return -left*Math.tanh(a*stiffness)*(1-.11*clamp((Math.abs(a)-.16)*3))
}

function stability(g,u,turn,limit,slip,hand){
 const U=Math.abs(u),dir=Math.sign(u)
 // Let the rear rotate under handbrake. As it is released, catch excess
 // slip progressively without aiming the car at a road or a target.
 const excess=clamp((Math.abs(slip)-.12)/.24)
 const counter=clamp(turn*Math.sign(slip))
 const fast=clamp((U-17)/14)
 const unwind=clamp((Math.abs(g.omega)-Math.abs(turn*limit*u)/(2*axle))*3.6)
 const steady=(1-hand)*(.6*fast+unwind+g.pressure)
 const catchGain=(7.5+excess*13+counter*4.8+steady*9)*(1-.77*hand)
 let yaw=slip*clamp(U/6)*catchGain*dir-g.omega*(1.42-.52*hand+excess*.84+steady*1.5)
 // With the rear locked, the grippy outside front tire can otherwise
 // wind up yaw too quickly. On loose ground the rear breaks away more
 // readily. Leave the initial steering direction and recovery to the driver.
 if(hand>.001){
  const loose=clamp(g.groundR)
  const rotation=Math.tanh(g.steer/limit*4)*dir*clamp(U/9)
  const fade=clamp((Math.abs(slip)-.16)/.25)
  yaw+=hand*((1.75+loose*3.45)*rotation*(1-fade)-(4.6-loose*2.85+fade*8)*g.omega)
 }
 return yaw
}

function onGround(g,h,s,c,u,v,U,dir,gas,turn,lock,hand,limit,slip){
 // Add the slope component back to measured acceleration to estimate
 // the tire force transferring weight between the axles.
 const gravity=9.81/Math.sqrt(1+g.slope*g.slope+g.lean*g.lean)
 const hill=gravity*g.slope
 const loadF=clamp(.507-.0105*(g.ax+hill),.39,.585),loadR=1-loadF
 // Stock setup in the two legacy scored events and code challenges.
 const stock=g.rally||g.race||g.run?.event.code,car=fleet[stock?0:g.log.car]
 const suspension=stock?0:g.log.mods[g.log.car].lift
 const wet=g.climate.rain
 const scale=ground=>mix(car.grip*(suspension===1?1.04:suspension===2?.96:1),car.dirt*(suspension===2?1.08:suspension===1?.94:1),clamp(ground))*(1-wet*(.135+.055*clamp(ground)))
 const muF=blend(grip,g.groundF)*9.81*loadF*scale(g.groundF),muR=blend(grip,g.groundR)*9.81*loadR*scale(g.groundR)
 // Low-speed torque offsets most of the climb under power. Taper the
 // assistance as speed builds. Coasting still feels the full slope.
 const driveDir=Math.sign(g.engine)
 const launch=clamp(hill*driveDir,0,3.1)*clamp(Math.abs(g.engine)*6)*(.23+.65*clamp(1-U/20))
 const torque=g.engine>0?8.35*car.drive*clamp(1-(U/car.vmax)**1.7):5.8*clamp(1-U/10)
 const power=g.engine*torque+driveDir*launch

 // Balance brake pressure with the traction at each axle. Save some
 // cornering capacity during braking even when the pedal is fully down.
 const corner=clamp(Math.abs(g.steer)*U*U/36)
 const brakeShare=clamp(muF/(muF+muR)+.012,.41,.71)
 const brakeForce=g.pressure*Math.min(11.8,(muF+muR)*.89)*(1-.22*corner)
 const stop=-dir*Math.min(U/h,brakeForce)
 const share=clamp(loadF-.095,.28,.43)
 const xf=clamp(power*share+stop*brakeShare,-muF*.91,muF*.83)
 const xr=clamp(power*(1-share)*(1-hand*.67)+stop*(1-brakeShare)-dir*hand*5.6,-muR*.972,muR*.88)
 const angleF=Math.atan2(v+axle*g.omega,Math.max(3.6,U))-g.steer*dir*clamp(U/2)
 const angleR=Math.atan2(v-axle*g.omega,Math.max(3.6,U))
 const Fy=lateral(angleF,xf,muF,17),Ry=lateral(angleR,xr,muR,19)*(1-.82*hand)
 const wheelCos=Math.cos(g.steer),wheelSin=Math.sin(g.steer)
 const tireX=xf*wheelCos-Fy*wheelSin+xr
 const tireY=Fy*wheelCos+xf*wheelSin
 const resist=dir*(blend(drag,g.groundR)/mix(1,car.dirt,clamp(g.groundR))+(.0031+.002*g.groundR)*(44/car.vmax)*u*u+.017*U)
 const waterDrag=fordDepth(g)*u*.17
 let ax=tireX-resist-hill-waterDrag,ay=tireY+Ry-gravity*g.lean
 const yaw=(tireY-Ry)*axle/1.64+stability(g,u,turn,limit,slip,hand)
 g.omega=clamp(g.omega+h*yaw,-1.74,1.74)
 if(U<5)g.omega=mix(g.omega,Math.tan(g.steer)*u/(axle*2),clamp(h*16*(1-U/5)))
 g.vx+=h*(ax*s+ay*c);g.vz+=h*(ax*c-ay*s)
 const hillStart=gas*hill>0&&U<.12&&Math.abs(v)<.35&&gas*(u+ax*h)<0
 const resting=Math.abs(gas)<.047&&U<.49&&Math.abs(v)<.4
 const stopped=(g.brake&&U<.15&&Math.abs(v)<.7)||(lock&&U<.18&&Math.abs(v)<.6)
 if(hillStart||resting||stopped){
  g.vx=0;g.vz=0;g.omega=0;ax=ay=0
 }
 g.ax=mix(g.ax,ax,.1);g.ay=mix(g.ay,ay,.13)
 g.skid=clamp((Math.max(Math.abs(angleF)*.68,Math.abs(angleR))-.091)*4.3+hand*.68)*clamp(U/6)
 // At parking speed the centre of the car swings around the rear axle.
 // Require slip at that axle too before showing a slide.
 g.slipAngle=slip;g.drift=Math.min(Math.abs(slip),Math.abs(angleR))
}

// Compare the bend radius at a few points ahead with the braking distance.
// Reuse this advice for the HUD and the optional early lift assist. The
// player's steering, handbrake, off-route and reverse input take priority.
export function drivingLine(g,input){
 const n=g.nav
 if(!n||g.rally||g.race||n.wrong||n.d>9||g.onSpur||g.air||g.outcome||g.u<0){
  g.advice=null
  return input
 }
 if(!g.advice||g.t>=g.advice.until||g.advice.route!==n.route){
  const road=n.route
  let cap=80,side=0,bend=0,pace=0
  const force=(g.kind?4.6:6.4)*(1-g.climate.rain*.25)
  for(let d=6;d<Math.min(175,road.length-n.s-3);d+=9){
   const u=n.s+d,angle=wrap(poseAt(road,u+6)[2]-poseAt(road,u-6)[2])
   const v=clamp(Math.sqrt(force*12/(Math.abs(angle)+.00001)),7,64)
   const safe=Math.sqrt(v*v+2*force*Math.max(0,d-6-g.speed*.55))
   if(safe<cap){cap=safe;pace=v;side=Math.sign(angle);bend=d}
  }
  g.advice={cap,side,bend,pace,route:road,until:g.t+.085}
 }
 if(!g.log.assist||input.gas<=0||input.lock||g.run?.event.code)return input
 let {gas,turn}=input
 const {cap}=g.advice
 if(g.speed>cap-1.2)gas=Math.min(gas,clamp((cap-g.speed)*.42,-.76,.33))
 const aim=at(n.route,n.s+Math.max(7,g.speed*.83))
 const angle=wrap(bearing([g.x,g.z],aim)-g.a)
 if(Math.abs(angle)<1.14&&Math.abs(turn)<.7&&n.route.length-n.s>5){
  const aid=clamp(angle/(.23+1/(1+g.speed*.46)),-.85,.85)
  turn+=aid*(1-Math.abs(turn)/.7)*.7
 }
 return {...input,gas,turn}
}

export function tick(g,input,h=DT){
 if(g.finale){g.rumble=0;g.finale+=h;g.flash=Math.max(0,g.flash-h*1.6);if([2.36,3.45,4.34,5.36].some(k=>g.finale>k&&g.finale<=k+h))g.events.push(['boom',g.finale<3?.88:.42]);return}
 if(g.outcome){
  g.flash=Math.max(0,g.flash-h*2.4)
  g.bright=Math.max(0,g.bright-h)
  g.rumble*=.952
  return
 }
 if(waitForCable(g,input,h)||waitForRun(g,input,h))return
 g.t+=h
 updateClimate(g,h)
 const {lock}=input,turn=clamp(input.turn,-1,1)
 const gas=g.run?.id==='downhill'?Math.max(0,input.gas):input.gas
 const s=Math.sin(g.a),c=Math.cos(g.a),u=g.vx*s+g.vz*c,v=g.vx*c-g.vz*s,U=Math.abs(u)
 const dir=Math.sign(U<.025?gas:u)||1
 const hand=pedals(g,h,gas,lock,u)
 const sample=g.sky?skySurface:nearest
 const fq=sample(g.x+s*axle,g.z+c*axle),rq=sample(g.x-s*axle,g.z-c*axle)
 if(!fq||!rq){recover(g);return}
 const front=footprint(fq),rear=footprint(rq)
 const path=fq.route>=firstTrail&&fq.d<fq.w+1.2?paths[fq.route]:null
 g.launchRoad=g.sky?{crests:skyCrests}:path?.crests?.length?path:null
 g.offroad=path?.trail??-1
 g.onSpur=!!path?.fork
 if(path||g.sky){
  g.trailS=fq.s
  g.along=Math.cos(g.a-fq.a)
 }
 g.kind=Math.round(rear)
 g.groundF=mix(g.groundF,front,clamp(h*20))
 g.groundR=mix(g.groundR,rear,clamp(h*18))
 const limit=.048+.595/(1+(U/8.6)**1.93)
 const req=turn*limit
 const returnRate=turn*g.steer<0?24:Math.abs(req)<Math.abs(g.steer)?21:15.8
 g.steer+=clamp((req-g.steer)*h*returnRate,-3.6*h,3.6*h)

 const slip=Math.atan2(v,Math.max(3,U))
 if(g.air){
  // Set the wheels for landing. The tyres cannot add thrust, brake or
  // change the trajectory until they meet the dirt again.
  const drag=1-.0017*g.speed*h
  g.vx*=drag;g.vz*=drag;g.omega*=1-h*1.55
  g.ax*=.9;g.ay*=.87
 }else onGround(g,h,s,c,u,v,U,dir,gas,turn,lock,hand,limit,slip)
 g.x+=g.vx*h;g.z+=g.vz*h;g.a=wrap(g.a+g.omega*h)
 contacts(g,s,c)
 g.speed=Math.hypot(g.vx,g.vz);g.odometer+=g.speed*h
 g.u=u;g.v=v
 g.spin=(g.spin+u*h/.339)%TAU
 levels(g,h)
 g.cam=wrap(g.cam+wrap(g.a+clamp(slip,-.4,.4)*.26*dir-g.cam)*h*(5.5+clamp(U/20)*2))
 g.gears=u<-.2?-1:1+[12,21,30,39].filter(v=>U>v).length
 g.rpm=mix(g.rpm,.13+.76*clamp(U/[10,13,22,31,40,46][g.gears<0?0:g.gears])+.1*Math.abs(gas),h*8)
 atmosphere(g,h,s,c);checkEvents(g,h)
 if(++g.record%5===0){
  if(g.rally&&g.phase<=1){
   let {x,y,z,a,lean,slope,roll,pitch,steer,spin,spring,travel,brake,cam,speed,t,u,lock,kind,skid,rpm}=g
   g.history.push({x,y,z,a,lean,slope,roll,pitch,steer,spin,spring,travel:[...travel],brake,cam,speed,t,u,lock,kind,skid,rpm,puffs:g.puffs.map(p=>({...p})),skids:g.skids.slice(-72)})
   if(g.history.length>73)g.history.shift()
  }
  g.trail.push([g.x,g.z]);if(g.trail.length>600)g.trail.shift()
 }
}
