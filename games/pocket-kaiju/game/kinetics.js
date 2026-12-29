import {clamp,mix} from './world.js'
import {onWater} from './districts.js'

const key=(x,z)=>(x+32)*64+z
const cell=v=>Math.floor(v/24)
// Static objects live in one cell each. Pulling an object into Whirl
// promotes it to the moving set without splicing the cell during a query.
export function indexCity(g){
  const cells=new Map(),moving=[]
  let margin=0
  for(const o of g.objects){
    if(o.route||o.sweep){moving.push(o);o.mobile=true;continue}
    const k=key(cell(o.x),cell(o.z))
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(o)
    margin=Math.max(margin,o.r,(o.w||0)/2,(o.d||0)/2)
  }
  g.grid={cells,moving,margin,source:g.objects}
}
export function dynamic(g,o){
  if(o.mobile)return
  o.mobile=true
  g.grid.moving.push(o)
}
export function nearby(g,x,z,r){
  const grid=g.grid
  if(!grid||g.objects!==grid.source||r>g.X*.68||g.objects.length<150)return g.objects
  const out=[]
  r+=grid.margin
  for(let i=cell(x-r),hi=cell(x+r);i<=hi;i++)for(let j=cell(z-r),end=cell(z+r);j<=end;j++){
    const arr=grid.cells.get(key(i,j))
    if(arr)for(const o of arr)if(!o.mobile&&!o.dead)out.push(o)
  }
  for(const o of grid.moving)if(!o.dead&&Math.abs(o.x-x)<r+o.r&&Math.abs(o.z-z)<r+o.r)out.push(o)
  return out
}
export function edge(o,dx,dz){
  return o.w?Math.hypot(Math.max(0,Math.abs(dx)-o.w/2),Math.max(0,Math.abs(dz)-o.d/2)):
    Math.max(0,Math.hypot(dx,dz)-o.r)
}
// Separate a circle from a footprint. Project away the inward velocity
// so a stick held diagonally into a wall slides along its tangent.
export function separate(p,o,dx,dz,d,r){
  if(d<.0001){
    const x=p.x-o.x,z=p.z-o.z
    if(o.w){
      const a=o.w/2-Math.abs(x),b=o.d/2-Math.abs(z)
      dx=a<b?(x>=0?1:-1):0;dz=a<b?0:(z>=0?1:-1)
      r+=Math.min(a,b)
    }else{
      const a=Math.atan2(-p.vx,-p.vz||-1e-8)
      dx=Math.sin(a);dz=Math.cos(a)
    }
    d=1
    r++
  }
  const nx=dx/d,nz=dz/d
  const vn=Math.min(0,p.vx*nx+p.vz*nz)
  p.x+=nx*(r-d);p.z+=nz*(r-d)
  p.vx-=nx*vn;p.vz-=nz*vn
}
export function traffic(g,dt){
  for(const o of g.traffic)if(!o.dead&&o.route){
    const {lo,hi,axis}=o.route
    o[axis]+=dt*o.speed
    if(o[axis]>hi)o[axis]-=hi-lo
    if(o[axis]<lo)o[axis]+=hi-lo
    if(o.type==='barge'){
      o.y=-.87+Math.sin(g.time*2.9+o.x)*.12
      const conceal=!onWater(g,o.x,o.z)
      o.submerged=conceal
    }
  }
  for(const o of g.nodes)if(!o.dead&&o.sweep){
    const phase=g.time*.192+o.variant*2.3
    const offset=Math.sin(phase)*Math.abs(o.sweep)
    o.x=o.ax+(o.sweep>0?offset:0);o.z=o.az+(o.sweep<0?offset:0)
    o.yaw=(o.sweep>0?Math.PI/2:0)+Math.PI*(.5-.5*clamp(Math.cos(phase)*6,-1,1))
    o.y=-.65+Math.sin(g.time*3)*.17
  }
}
// A broken road splits a traffic route at the bank. Drivers already on
// the span are returned to the impact handler. The others stay on their
// own bank for the rest of the round, including after the next crossing
// breaks on that same route. Boats can pass through the opened channel.
export function dropSpan(g,q){
  const dropped=[]
  if(q.broken)return dropped
  q.broken=true;q.breakTime=g.time
  for(const o of g.traffic){
    if(o.dead||!o.route||o.type==='barge')continue
    const path=o.route,k=path.axis,j=k==='x'?'z':'x'
    if(Math.abs(o[j]-q[j])>(j==='x'?q.w:q.d)/2)continue
    const half=(k==='x'?q.w:q.d)*.5,lo=q[k]-half,hi=q[k]+half
    if(path.hi<=lo||path.lo>=hi)continue
    if(o[k]>=lo&&o[k]<=hi){
      dropped.push(o)
      o.route=null
    }else{
      if(o[k]<lo)path.hi=lo-o.r-.18
      else path.lo=hi+o.r+.18
      if(path.hi-path.lo<4){o.route=null;continue}
      o[k]=clamp(o[k],path.lo,path.hi)
    }
  }
  return dropped
}
// A throw predicts motion only at release. The player can lead a moving
// target. Any intervening roof can take the hit.
export function launch(p,ammo,goal,range,yaw){
  const d=goal?Math.hypot(goal.x-p.x,goal.z-p.z):range
  const D=.24+.42*d/range
  const vx=goal?.route?.axis==='x'?goal.speed:goal?.vx||0
  const vz=goal?.route?.axis==='z'?goal.speed:goal?.vz||0
  let tx=p.x+Math.sin(yaw)*d,tz=p.z+Math.cos(yaw)*d
  if(goal){tx+=clamp(vx*D,-d*.35,d*.35);tz+=clamp(vz*D,-d*.35,d*.35)}
  const y=p.y+p.size*.91,ty=goal?goal.y+goal.h*.43:0
  const radius=clamp(ammo.r,.28,p.size*.28+.37)
  const gravity=8*(d*.153+p.size*.47+.55)/(D*D)
  return {x:p.x,y,z:p.z,vx:(tx-p.x)/D,vy:(ty-y)/D+.5*gravity*D,vz:(tz-p.z)/D,
    gravity,D,tx,tz,ty,t:0,ammo,goal,radius,stage:p.stage,r:clamp(p.size*.73+ammo.r*.7,2,18),ricochet:0}
}
// Tangential motion from a moving car is conserved as a stomp lifts it
// off its lane. Speed is bounded independently of Mochi's final mass.
export function punt(p,o,x,z){
  const yaw=Math.atan2(o.x-x,o.z-z)
  const v=clamp((5+2.65*p.size)/Math.sqrt(o.r),9,39)
  const vx=o.route?.axis==='x'?o.speed:0,vz=o.route?.axis==='z'?o.speed:0
  const vy=clamp(v*.73,6,19)
  return {x:o.x,y:o.h*.52,z:o.z,
    vx:v*Math.sin(yaw)+vx*.64+p.vx*.27,vy,vz:v*Math.cos(yaw)+vz*.64+p.vz*.27,
    gravity:26+v*.53,D:1,t:0,ammo:o,goal:null,radius:o.r*.487,
    stage:p.stage,r:o.r*1.47,ricochet:0,spin:(o.variant%2?1:-1)*(4.1+v*.184)}
}
// Swept point against an expanded box or cylinder, clipped to height.
// Returns the earliest time fraction. Used for fast, small missiles too.
export function sweep(o,x,y,z,dx,dy,dz,r){
  let enter=0,exit=1
  function clip(a,d,w){
    if(Math.abs(d)<1e-7)return Math.abs(a)<=w
    const lo=(-w-a)/d,hi=(w-a)/d
    enter=Math.max(enter,Math.min(lo,hi))
    exit=Math.min(exit,Math.max(lo,hi))
    return enter<=exit
  }
  const h=o.w?o.h*o.hp/o.max:o.h
  if(!clip(y-o.y-h/2,dy,h/2+r))return Infinity
  x-=o.x;z-=o.z
  if(o.w)return clip(x,dx,o.w*.5+r)&&clip(z,dz,o.d*.5+r)?enter:Infinity
  const a=dx*dx+dz*dz,b=x*dx+z*dz,c=x*x+z*z-(o.r+r)**2
  if(a<1e-8)return c<=0?enter:Infinity
  const disc=b*b-a*c
  if(disc<0)return Infinity
  const root=Math.sqrt(disc)
  enter=Math.max(enter,(-b-root)/a)
  return enter<=Math.min(exit,(-b+root)/a)?enter:Infinity
}
export function trajectory(g,s,dt){
  const dx=s.vx*dt,dy=(s.vy-dt*.5*s.gravity)*dt,dz=s.vz*dt
  const r=s.radius
  let impact=null,first=1
  for(const o of nearby(g,s.x,s.z,r+Math.hypot(dx,dz))){
    if(o.dead||o.submerged||o.spawn>0||o.type==='charm'||o===s.ignore||o.type==='node'&&o.kind!=='relay'&&o.kind!=='mirror')continue
    if(o!==s.goal&&o.r<.66)continue
    const t=sweep(o,s.x,s.y,s.z,dx,dy,dz,r)
    if(t<first){impact=o;first=t}
  }
  s.t+=dt
  s.x+=dx*first;s.y+=dy*first;s.z+=dz*first
  s.vy-=s.gravity*dt*first
  if(impact)return impact
  if(s.y<=0&&s.vy<0){
    if(!s.ricochet&&s.ammo.type!=='drum'&&!onWater(g,s.x,s.z)){
      s.y=.08;s.vy*=-.31;s.vx*=.58;s.vz*=.58;s.ricochet++
      return 'skip'
    }
    return 'ground'
  }
  if(s.t>s.D*1.72+.13||Math.abs(s.x)>g.X+2||Math.abs(s.z)>g.Z+2)return 'ground'
  return null
}
export function fracture(o,x,z){
  o.tilt=Math.atan2(o.x-x,o.z-z)
  o.age=0;o.angle=0;o.spin=1.43
  // The upper storeys may already be gone. Heavy, tall sections have a
  // longer period and a larger lever arm when they hit the street.
  o.span=o.h*(o.w?clamp((o.before||o.max)/o.max,.42,1):1)
  o.gravity=clamp(14*Math.sqrt(11/o.span),3.5,18)
  o.crush=0;o.struck=false
}
// Reinforced facade panels need to reach the ground even after the dust
// particles have faded. Launch out of the face opposite the impact.
export function panelFlight(o,x,z,side,color){
  const alongX=Math.abs((o.x-x)/o.w)>Math.abs((o.z-z)/o.d)
  const nx=alongX?Math.sign(o.x-x)||1:0,nz=alongX?0:Math.sign(o.z-z)||1
  const across=alongX?o.d:o.w,depth=alongX?o.w:o.d
  const speed=clamp(o.r*.87,3.8,8.6),r=clamp(across*.35,1.26,5.15)
  const level=o.h/o.max
  return {x:o.x+nx*depth*.491+nz*side*across*.221,
    z:o.z+nz*depth*.491-nx*side*across*.221,y:level*o.hp+Math.min(2,level*.438),
    vx:speed*(nx+nz*side*.57),vz:speed*(nz-nx*side*.57),vy:Math.min(10,speed*1.3),
    color,size:r,yaw:Math.atan2(nx,nz),angle:0,spin:side*(2.8+speed*.131),t:1,landed:false}
}
export function panelStep(g,b,dt){
  b.x+=dt*b.vx;b.z+=dt*b.vz
  b.y+=dt*(b.vy-16*dt);b.vy-=32*dt
  b.angle+=b.spin*dt
  if(b.landed)b.t-=dt
  if(b.y>.1||b.vy>0)return
  if(onWater(g,b.x,b.z)){
    if(b.y>-.71)return
    b.t=0
    return 'water'
  }
  b.y=.1
  if(b.landed){b.vy=0;b.vx=b.vz=b.spin=0;return}
  b.landed=true;b.t=.56
  b.vy=Math.min(7,-b.vy*.32);b.vx*=.59;b.vz*=.59;b.spin*=-.64
  return 'ground'
}
export function tumble(o,dt){
  o.age+=dt
  if(o.struck){
    o.crush=clamp(o.crush+dt*2.67)
    o.angle=mix(o.angle,Math.PI/2,dt*13)
    return false
  }
  o.spin+=o.gravity*Math.sin(o.angle+.17)*dt
  o.angle+=dt*o.spin
  if(o.angle>=1.28){
    o.struck=true
    return true
  }
  return false
}
