import {sin,cos,PI,TAU,abs,min,max,hypot,atan2,clamp,angle,mix,ease} from './mesh.js'
import {tunnels,vault,deckAt,islands,height,breeds} from './atlas.js'
import {whaleFloor} from './haven.js'

// Metres, radians and seconds. The nose, the velocity vector, the tail and
// the chase camera have different response times. All are clocked by physics.
export const STEP=1/90
const dt=STEP
const follow=(x,y,response)=>mix(x,y,1-Math.exp(-dt*response))
const towards=(a,b,response)=>angle(a+follow(0,angle(b-a),response))
const emit=(g,name)=>g.signals.push(name)
export function resetFlight(g){
 Object.assign(g,{rollRate:0,pitchRate:0,track:g.yaw,pathPitch:0,climb:0,vx:0,vy:0,vz:0,
   tailYaw:0,tailPitch:0,boom:0,camYaw:g.yaw,camPitch:0,camRoll:0,zoom:0,offset:0,pull:0,
   clearance:max(1.42,g.y-max(0,height(g.x,g.z))),headroom:600,glide:0,
   skim:0,touchdown:0,brake:0,draft:0,liftWind:0,airflow:0,wingLoad:0,
   slip:0,roll:0,rollSide:0,rollClock:0,rolled:false,surge:0,deflect:0,headingKick:0,
   skimRun:0,shake:0,lastImpact:-9,close:-9,
   lastFlap:-9,wingFold:0,wingFlex:0})
 g.paths=[]
}

// Ribbons next to each thermal use the same shape as its lift field.
export const thermals=[
 [95,327,37,55,229],[-402,456,43,120,283],[-640,590,43,142,363],
 [560,692,52,147,430],[-827,-639,52,205,436],[880,-745,41,50,290],
 [791,-842,39,80,209],[548,-558,40,65,208],
 [1800,-22,34,36,177],[-1673,-47,43,21,211],[-1834,207,35,51,260]
]
export function thermalAt(x,y,z){
 let heat=0
 for(const [cx,cz,r,low,top] of thermals){
   if(y<low-15||y>top||abs(cx-x)>r||abs(cz-z)>r)continue
   const falloff=ease(1-(x-cx)**2/(r*r)-(z-cz)**2/(r*r))
   heat=max(heat,falloff*ease((top-y)/62)*ease((y-low+15)/24))
 }
 return heat
}

// Treat whale and floating islands as two-sided solids. On the low side
// pass below them instead of snapping from the underside onto their decks.
function bounds(g,x,y,z,t,near){
 let bottom=max(0,height(x,z)),top=546
 if(y<373&&abs(x)<690&&z<413&&z>-745){
   const deck=whaleFloor(t,x,z,y)
   if(deck>bottom){
     if(deck-y>20&&g.y<deck-17)top=min(top,deck-35)
     else bottom=deck
   }
 }
 if(x<-115&&z>244)for(const [ix,iy,iz,r] of islands){
   if(abs(ix-x)>r||abs(iz-z)>r)continue
   const d=hypot(ix-x,iz-z)
   if(d>=r)continue
   const lower=iy-r*.87+d*.73
   if(y>iy-9||g.y>iy-7)bottom=max(bottom,iy)
   else top=min(top,lower)
 }
 let bridge
 for(const b of tunnels){
   if(abs(z-b.z)>(b.lagoon?5.84:3.35))continue
   const deck=deckAt(b,x)
   if(deck<=0)continue
   const arch=vault(b,x)
   if(arch>3.64&&y<arch+1.02){
     top=min(top,arch)
     if(near)bridge=b
   }else bottom=max(bottom,deck)
 }
 return {bottom,top,bridge}
}
function impact(g,severity){
 if(g.time-g.lastImpact<.65)return
 g.hit=true;g.bumps++;g.lastImpact=g.time
 g.speed=max(11,g.speed*(.8-.28*severity))
 g.damage=.19+.25*severity;g.shake=.38+.53*severity
 emit(g,'hit')
}
function shave(g){
 if(g.time-g.close>.91){g.close=g.time;emit(g,'graze')}
}
// A feeler probes ahead along the actual track. Flare into a dive over
// water, climb shallow banks and bank away from sheer obstacles.
function feel(g,requested){
 const step=clamp(g.speed*.27,5,17),cx=sin(g.track),cz=cos(g.track)
 let target=requested
 const dv=sin(g.pathPitch)
 if(g.y<35&&requested<0||dv<-.05){
   const stop=max(1,g.speed*max(0,-dv)*.21)
   target=max(target,-1.16*ease((g.y-1.42)/(stop+1.9)))
 }
 const lifted=g.y+min(0,dv)*step*.52
 const ahead=bounds(g,g.x+cx*step,lifted,g.z+cz*step,g.time+.27,false)
 const rise=ahead.bottom+1.52-g.y,drop=g.y-ahead.top+1.6
 if(ahead.bottom>0&&rise>-1.8&&rise<step*1.38){
   const pitch=atan2(rise+1,step*.69)
   target=max(target,min(.92,pitch))
 }
 if(drop>-1.2&&drop<step*1.18)target=min(target,-clamp(atan2(drop+.63,step*.69),0,.88))
 // On high ground, project the current descent across several horizons.
 // A single sample can miss a convex ridge before a dive pulls out.
 if(g.y>28&&g.clearance<94){
   for(const delay of [.18,.34,.51]){
     const run=g.speed*delay*max(.48,cos(g.pathPitch))
     const y=height(g.x+cx*run,g.z+cz*run)
     if(y<8)continue
     const need=atan2(y+2.27-g.y,run)
     const urgency=clamp((need-g.pathPitch+.13)*1.62)
     const trim=need+urgency*.22
     target=max(target,min(1.04,trim))
   }
 }
 if(g.y>522)target=min(target,ease((546-g.y)/24))
 return target
}
function slide(g,previous,ceiling){
 const [x,y,z]=previous
 const dx=g.x-x,dz=g.z-z
 const limit=(x,z)=>{
   const b=bounds(g,x,y,z,g.time,true)
   return ceiling?-b.top:b.bottom
 }
 const sx=limit(x+1,z)-limit(x-1,z),sz=limit(x,z+1)-limit(x,z-1)
 const length=hypot(sx,sz)
 let nx=length>.001?sx/length:sin(g.track),nz=length>.001?sz/length:cos(g.track)
 const along=nx*dx+nz*dz
 if(along<=0){nx=sin(g.track);nz=cos(g.track)}
 const side=nx*cos(g.track)-nz*sin(g.track)
 g.headingKick=(abs(side)<.03?(g.turn>0?1:-1):-Math.sign(side))
 g.deflect=.46
 g.x=x-nx*.044;g.z=z-nz*.044
 g.pathPitch=ceiling?min(-.58,g.pathPitch):max(.66,g.pathPitch)
 g.pitch=g.pathPitch;g.pitchRate=0
 g.y=y+sin(g.pathPitch)*g.speed*dt
 impact(g,1)
}
function contact(g,previous){
 let {bottom,top,bridge}=bounds(g,g.x,g.y,g.z,g.time,true)
 const floor=bottom+1.42,roof=top-1.14
 const gap=g.y-floor,room=roof-g.y
 const rise=floor-previous[1],drop=previous[1]-roof
 const maxRise=max(.36,g.speed*dt*1.18)
 if((rise>maxRise&&gap<0)||(drop>maxRise&&room<0)){
   slide(g,previous,drop>rise)
   // Near a moving solid the old position can itself become obstructed.
   g.clearance=2;g.headroom=3;g.skim=0
   return
 }
 const touched=gap<0||room<0
 if(touched){
   const low=gap<=room,sign=low?1:-1
   const severity=clamp((abs(g.vy)+(low?rise:drop)*33)/36)
   if(low&&bottom===0){
     if(g.time-g.lastSkim>1.2||g.vy<-6){
       g.touchdown=max(g.touchdown,severity)
       emit(g,'splash');g.lastSkim=g.time
     }
   }else if(severity>.45&&g.time>=.09)impact(g,severity)
   else if(top<540||bottom>0)shave(g)
   g.y=low?floor:roof
   const across=low?rise:drop
   const slope=clamp(atan2(across,max(.04,g.speed*dt)),0,.88)
   if(g.pathPitch*sign<slope)g.pathPitch=slope*sign
   if(g.pitch*sign<slope){g.pitch=sign*slope;g.pitchRate=0}
 }
 if(bridge&&((previous[2]<=bridge.z&&g.z>bridge.z)||(previous[2]>=bridge.z&&g.z<bridge.z))){
   shave(g);g.energy=clamp(g.energy+.27)
 }
 g.clearance=max(0,g.y-bottom)
 g.headroom=max(0,top-g.y)
 g.skim=bottom===0?ease((3.68-g.y)/2.15):0
 if(g.skim>.14&&g.time-g.lastSkim>1.64){emit(g,'skim');g.lastSkim=g.time}
 g.skimRun=g.skim>.14?g.skimRun+hypot(g.vx,g.vz)*dt:0
}

// A damped roll response sets the curvature. At speed the dragon can
// pull more load but needs a wider turn. The brake tightens the radius.
function attitude(g,turn,lift,breed){
 const speed=g.speed
 g.turn=follow(g.turn,turn,16.5)
 const demand=g.turn*(1.005+.12*clamp((speed-33)/34))
 g.rollRate+=((demand-g.bank)*223-g.rollRate*24)*dt
 g.bank+=g.rollRate*dt
 const bank=g.bank/(1.005+.12*clamp((speed-33)/34))
 const rate=breed.turn*(1+.32*g.brake)*clamp(1.04-(speed-31)*.009,.69,1.18)
 const steer=(.28*g.turn+.72*bank)*rate
 const radius=hypot(g.x,g.z*1.396)
 let bounce=0
 if(radius>g.windStart){
    const d=angle(atan2(-g.x,-g.z)-g.yaw)
    bounce=clamp(d,-2.5,2.5)*ease((radius-g.windStart)/102)*1.84
    if(abs(d)>1.86&&g.notice<=0){g.note='Return wind';g.notice=1.1}
 }
 g.yaw=angle(g.yaw+(steer+bounce+g.headingKick*ease(g.deflect/.43)*4.85)*dt)
 const response=clamp(19-(speed-28)*.14+7*g.brake,10,25)
 g.track=towards(g.track,g.yaw,response)
 g.slip=angle(g.yaw-g.track)
 const target=feel(g,clamp(lift*1.155+g.liftWind*.62*(1+min(0,lift)),-1.21,1.22))
 const pitchStiff=clamp(12.6-(speed-29)*.048,9.8,14)
 const accel=pitchStiff*pitchStiff*(target-g.pitch)-1.86*pitchStiff*g.pitchRate
 g.pitchRate=clamp(g.pitchRate+accel*dt,-5.7,5.7)
 g.pitch=clamp(g.pitch+g.pitchRate*dt,-1.22,1.22)
 g.pathPitch=follow(g.pathPitch,g.pitch,clamp(25-(speed-24)*.25,13,29))
}
function stroke(g){
 const prev=g.phase,climb=max(0,sin(g.pathPitch))
 const glide=ease((g.speed-34)/11)
 g.glide=follow(g.glide,max(glide,g.liftWind*.8,clamp(-g.pitch*1.6)),6)
 const breathing=.23+max(0,sin(1.57*g.time-1.51))*.59
 const power=clamp(.092+(1-g.glide)*(breathing*ease((g.elapsed-1.8)/1.3)+climb*.93+g.brake*.52)+g.pull*.22,.085,1)
 g.stroke=follow(g.stroke,g.dash>0?.075:power,5.7)
 g.phase+=dt*(3.44+climb*2.86+g.brake*1.74+g.stroke*.46)
 if(sin(prev)>=0&&sin(g.phase)<0&&g.stroke>.38&&g.time-g.lastFlap>.44){
    g.lastFlap=g.time;emit(g,'flap')
 }
 g.wingLoad=follow(g.wingLoad,clamp(abs(g.bank)*.6+g.pull*.64+g.touchdown),8)
 g.wingFold=follow(g.wingFold,max(ease(g.dash*4)*.61,clamp(-g.pitch*.74),g.rollSide?.65:0),9)
 g.wingFlex=follow(g.wingFlex,clamp(g.rollRate*.21,-1,1),7)
}
function thrust(g,breed){
 const sink=sin(g.pathPitch),speed=g.speed,cruise=breed.speed
 if(sink<-.7&&g.y>17&&g.time-g.dives>1.85){g.dives=g.time;emit(g,'dive')}
 if(!g.dash){
   g.energy=clamp(g.energy+(.062+g.skim*.147+max(0,-sink)*.218+g.liftWind*.22+g.draft*.16+(g.book.kind===4?.041:0))*dt)
 }
 g.pull=follow(g.pull,clamp(g.pitchRate*.38),7)
 // Drag grows quadratically. A diving dragon tucks its wings, preserving
 // kinetic energy on the pull-out. Flapping supplies work below trim speed.
 const power=clamp((cruise-speed)/14)
 const beat=.95-.23*cos(g.phase)*g.stroke
 const thrust=(cruise-speed)*(.57+power*.53)*beat+max(0,sink)*power*8.3
 const excess=max(0,speed-cruise),drag=(.185+.0034*excess)*excess
 const turnCost=2.7*g.bank*g.bank*(speed/33)+g.pull*2.35
 const airbrake=g.brake*max(0,speed-11)*3.8
 const dive=-(g.book.kind===4&&sink<0?26.1:21.6)*sink
 const boost=g.dash>0?max(0,72-speed)*4.75*ease(g.dash/.22):0
 const acceleration=(speed>cruise?-drag:thrust)+dive+boost-turnCost-airbrake+
    g.liftWind*(g.book.kind===4?15:11)+g.draft*10
 g.speed=clamp(speed+clamp(acceleration,-115,115)*dt,10.5,91)
 g.surge=follow(g.surge,clamp(acceleration/60,-1,1),7)
}
function animate(g){
 g.tailYaw=follow(g.tailYaw,clamp(g.slip*8+g.rollRate*.14,-1.34,1.34),6.45)
 g.tailPitch=follow(g.tailPitch,clamp(g.pitchRate*.18,-.7,.7),6.9)
 g.camYaw=towards(g.camYaw,g.track,13.8)
 g.camPitch=follow(g.camPitch,g.pathPitch,12.4)
 g.boom=follow(g.boom,ease(g.deflect/.29)*ease((g.y-30)/80),g.deflect>.27?5.15:4.3)
 g.camRoll=follow(g.camRoll,g.bank*.197+sin(g.roll)*.116,7.3)
 g.zoom=follow(g.zoom,clamp((g.speed-35)/37)+g.surge*.08,5.4)
 g.offset=follow(g.offset,clamp(abs(g.bank)*1.49+abs(g.rollRate)*.095+g.stroke*.28-.14),10)
}
export function beginRoll(g,dir){
 if(!dir||g.rolled||g.rollSide||g.dash<.42)return false
 g.rolled=true
 g.rollSide=Math.sign(dir);g.rollClock=0
 emit(g,'roll')
 return true
}
// A roll redirects airspeed sideways then returns to the initial heading.
// The camera tracks the flight path and never turns upside down.
function sideSlip(g){
 if(!g.rollSide)return 0
 const u=clamp((g.rollClock+=dt)/.74)
 if(u===1){g.roll=g.rollSide=0;return 0}
 g.roll=g.rollSide*TAU*ease(u)
 return .67*g.rollSide*sin(u*PI)**2
}
export function soar(g,turn,lift,brake,breed){
 const t=g.time
 const previous=[g.x,g.y,g.z]
 g.touchdown=follow(g.touchdown,0,5.9)
 g.shake=follow(g.shake,0,9)
 g.brake=follow(g.brake,brake?1:0,13)
 const wind=g.liftWind
 g.liftWind=follow(wind,thermalAt(g.x,g.y,g.z)*clamp(1+min(lift*1.4,0)),6.2)
 if(wind<.29&&g.liftWind>=.29)emit(g,'thermal')
 g.deflect=max(0,g.deflect-dt)
 attitude(g,turn,lift,breed)
 stroke(g);thrust(g,breed)
 const speed=g.speed
 const flat=cos(g.pathPitch)*speed,heading=g.track+sideSlip(g)
 g.vx=sin(heading)*flat
 g.vz=cos(heading)*flat
 g.vy=sin(g.pathPitch)*speed
 g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt
 contact(g,previous)
 g.flight+=hypot(g.x-previous[0],g.y-previous[1],g.z-previous[2])
 animate(g)
 return previous
}
