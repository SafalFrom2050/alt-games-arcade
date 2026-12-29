import {PI,clamp,sin,cos,smooth,mix,wrap,swell,distance,bearing,sizeOf,eddies,shoals,isles,bounds} from './sea.js'
import {capacity,boostTime,boostDelay} from './log.js'

// Local ship coordinates are forward (surge), starboard (sway) and up.
// Motion is advanced in fixed 1/60 s steps, independently of camera rate.
export function windBoost(g){
  const rel=g.wind-g.p.a
  // A broad reach has both lift and a push from behind. Leave enough
  // headwind steerage for a new captain to turn out of irons.
  return .785+.218*cos(rel)+.167*Math.abs(sin(rel))+.052*g.b.dives[1]*clamp(-cos(rel))
}
export function catchWind(g){
  const p=g.p
  if(g.outcome||g.clock<0||p.gustWait>0||g.mode==='powder'||g.mode==='race')return false
  p.gust=boostTime(g.b)+(g.b.figure===2?1:0)
  p.gustWait=boostDelay(g.b);p.trim=2
  g.sounds.push('gust')
  return true
}

function spring(body,key,goal,k,damping,dt){
  const velocity='v'+key
  body[velocity]=((body[velocity]||0)+(goal-(body[key]||0))*k*dt)/(1+damping*dt)
  body[key]=(body[key]||0)+body[velocity]*dt
}
// Bow, stern, both gunwales and keel sample the exact surface used by
// the vertex shader. A wider, heavier ship responds more slowly.
export function floatHull(p,g,dt){
  const k=sizeOf(p.tier),x=p.x,z=p.z,u=sin(p.a),v=cos(p.a),{t,storm}=g
  const L=k*5.85,R=k*2.7
  const bow=swell(x+u*L,z+v*L,t,storm)
  const stern=swell(x-u*L,z-v*L,t,storm)
  const port=swell(x-v*R,z+u*R,t,storm)
  const star=swell(x+v*R,z-u*R,t,storm)
  const mean=(bow+stern+port+star+swell(x,z,t,storm)*2)/6
  const fill=p.speed/20,load=clamp(fill)
  const heel=sin(g.wind-p.a)*load*(.083+.078*storm)
  const bank=p.yaw*load*.134
  spring(p,'heave',mean-.095*k+.042*load,165/k,14,dt)
  spring(p,'pitch',(bow-stern)/(L*2)+.022*load,120/k,12,dt)
  spring(p,'roll',(star-port)/(R*2)+bank-heel,72/k,9.4,dt)
  p.pitch=clamp(p.pitch,-.31,.31)
  p.roll=clamp(p.roll,-.42,.42)
  // Slam only on re-entry, never on a static high point of the swell.
  p.slamWait=Math.max(0,(p.slamWait||0)-dt)
  p.slam=0
  const bowLift=p.heave+L*p.pitch-bow
  if(p.lastLift>.015&&bowLift<=.015&&load>.54&&p.slamWait<=0){
    const speed=(p.lastLift-bowLift)/dt
    if(speed>2.65){
      p.slam=clamp((speed-2.65)*.27);p.slamWait=.48
      p.speed*=1-p.slam*.039
    }
  }
  p.lastLift=bowLift
}

// Directional surface currents run along the outer passages. A whirlpool
// adds a tangential velocity and suction which an active gust can overcome.
export function flow(x,z,t){
  const open=smooth((Math.max(Math.abs(x),Math.abs(z-85))-575)/240)
  let vx=1.44*open*cos(z*.008+t*.038),vz=1.69*open*sin(x*.007-t*.034)
  let draw=0,vortex=null
  for(const o of eddies){
    const u=x-o.x,v=z-o.z,r2=u*u+v*v
    if(r2>=o.r*o.r)continue
    const d=Math.sqrt(r2)||1,s=1-d/o.r
    const pull=smooth(s)
    vx+=pull*(v*o.dir*14-u*8)/d
    vz+=pull*(-u*o.dir*14-v*8)/d
    draw=pull;vortex=o
  }
  return {vx,vz,draw,vortex}
}
export function resetMotion(p){
  Object.assign(p,{vx:0,vz:0,speed:0,sway:0,rudder:0,yaw:0,roll:0,pitch:0,heave:0,
    vroll:0,vpitch:0,vheave:0,bump:0,bumpX:0,bumpZ:0,gust:0,slam:0,lastLift:0})
}
export function integrate(g,turn,dt){
  const {b,p}=g
  const stock=g.mode==='powder'||g.mode==='race'
  const trim=p.trim
  p.gust=Math.max(0,p.gust-dt)
  p.gustWait=Math.max(0,p.gustWait-dt)
  if(trim!==2)p.gust=0
  const burst=smooth(p.gust/.64)
  const wind=wrap(g.wind-p.a)
  const mass=.88+p.tier*.09+g.load*.13
  const reef=trim===2?1:trim===1?.515:0
  const sea=g.storm*(trim===2?1:.28)
  const waveGust=sea*(.081*sin(g.t*.97+p.z*.011)+.046*cos(g.t*.71))
  g.sails+=(reef-g.sails)*dt*4.18
  const hullSpeed=17.9+b.rig*1.72+p.tier*.91
  const polar=windBoost(g)*(1+waveGust)
  const desired=hullSpeed*reef*polar*(1+burst*.53)*(1-.071*g.load*(1-.2*b.dives[1]))
  // Water resistance grows with speed squared. Heel and hard-over
  // rudder add drag. The anchor also pays out some chain before it bites.
  const drag=1+.14*Math.abs(p.rudder)+.1*Math.abs(p.roll)
  let thrust=.66*(desired*desired-drag*p.speed*p.speed)/Math.max(10,hullSpeed)
  if(trim===0)thrust-=p.speed*2.84
  if(burst>0)thrust+=burst*Math.max(0,desired-p.speed)*1.09
  p.speed=clamp(p.speed+thrust*dt/mass,0,42)
  if(!trim&&p.speed<.024)p.speed=0
  const fin=1+b.rudder*.09
  p.rudder+=dt*(turn-p.rudder)*(turn?11.6:16.3)*fin
  const steering=(1.54-.112*p.tier-.014*p.speed)*fin
  const target=p.rudder*steering+.142*sea*sin(g.t*1.86)
  p.yaw+=(target-p.yaw)*dt*(turn?11.2:15.7)*fin/mass
  p.a=wrap(p.a+p.yaw*dt)
  const u=sin(p.a),v=cos(p.a)
  const water=stock?{vx:0,vz:0,draw:0,vortex:null}:flow(p.x,p.z,g.t)
  g.current=water
  const release=(1-b.dives[0]*.12)*(trim?1:.14)*(1-burst*(b.figure===2?1:.68))
  const load=clamp(p.speed/15),shelter=smooth((Math.hypot(p.x,p.z-50)-96)/160)
  const skid=-p.yaw*p.speed*.091*mass/fin
  const leeway=stock?0:sin(wind)*shelter*load*(.83+1.44*sea)/fin
  p.sway+=(skid+leeway-p.sway)*dt*(trim?5.72:9)*fin
  p.bumpX*=1-dt*4.36;p.bumpZ*=1-dt*4.36
  p.vx=p.speed*u+p.sway*v+water.vx*release+p.bumpX
  p.vz=p.speed*v-p.sway*u+water.vz*release+p.bumpZ
  p.x+=p.vx*dt;p.z+=p.vz*dt
  g.miles+=Math.hypot(p.vx,p.vz)*dt
  floatHull(p,g,dt)
}

// Capsule against each shore circle: grazing impacts preserve tangential
// velocity. A short outward impulse frees the bow, even with sails furled.
const ground=isles.concat(shoals)
export function groundContact(g,dt){
  const p=g.p,s=sin(p.a),c=cos(p.a),k=sizeOf(p.tier)
  const half=5.32*k,beam=2.68*k
  p.bump=Math.max(0,p.bump-dt)
  let hit=null
  for(const o of ground){
    const x=p.x-o.x,z=p.z-o.z
    if(Math.abs(x)>o.r+10*k+4||Math.abs(z)>o.r+10*k+4)continue
    const l=clamp(-x*s-z*c,-half,half),u=x+l*s,v=z+l*c,d=Math.hypot(u,v)||1
    const gap=o.r+beam+(o.type?4:0)
    if(d>=gap)continue
    const nx=u/d,nz=v/d
    const approach=Math.max(0,-(p.vx*nx+p.vz*nz))
    p.x+=nx*(gap-d+.09);p.z+=nz*(gap-d+.09)
    if(approach>.2){
      const strafe=nx*c-nz*s
      const side=Math.sign(strafe)||1
      p.speed=Math.max(0,p.speed-approach*clamp(-(nx*s+nz*c))*.85)
      p.sway*=.51
      p.yaw+=side*Math.min(.38,approach*.04)
      if(p.bump<=0){
        p.bump=.65;p.bumpX=nx*(approach*.56+2);p.bumpZ=nz*(approach*.56+2)
        p.vroll+=strafe*approach*.14
        hit={object:o,speed:approach,nx,nz}
      }
    }
    // Rotate smoothly away instead of snapping the ship around.
    const away=bearing(o,p),angle=wrap(p.a-away)
    if(Math.abs(angle)>1.55)p.a=wrap(p.a-Math.sign(angle)*dt*2.16)
  }
  const {west,east,south,north}=bounds
  if(p.x<west||p.z<south||p.x>east||p.z>north){
    p.x=clamp(p.x,west+2,east-2);p.z=clamp(p.z,south+2,north-2)
    p.a=bearing(p,{x:0,z:110});p.speed=4;g.rechart=true
    return {edge:true}
  }
  return hit
}
