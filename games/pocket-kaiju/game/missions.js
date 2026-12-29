import {cities,clamp,tau} from './world.js'
import {edge} from './kinetics.js'

export const shielded=g=>g.mode==='tour'&&g.secured<g.nodes.length
export const actionable=(g,o)=>!o.dead&&g.mode!=='hunt'&&(o.kind!=='race'||o.variant===g.secured)
export function destination(g){
  if(g.race)return g.race.gates[g.race.gate]
  if(g.mode==='hunt')return g.stars[g.pin]
  if(g.boss&&!g.boss.dead)return g.boss
  if(shielded(g)){
    let best=Infinity,found=null
    for(const n of g.nodes)if(actionable(g,n)){
      const d=Math.hypot(n.x-g.p.x,n.z-g.p.z)
      if(d<best){found=n;best=d}
    }
    return found
  }
  if(!g.mark.dead)return g.mark
}
export function instruction(g,short=false){
  const cfg=cities[g.city]
  if(g.race)return 'Race Pip through the gates in order. Smash things to recharge Boost.'
  if(g.mode==='hunt')return 'Run through the gold circles'
  if(g.boss&&!g.boss.dead)return short?'Beat '+cfg.boss:cfg.hint
  if(shielded(g)){
    if(!short)return cfg.brief
    const action={relay:'Smash substations',bell:'Stomp by bells',ferry:'Catch ferries',
      race:'Cross gates',mirror:'Break mirrors',vent:'Stomp vents'}
    return action[cfg.task]+' '+g.secured+'/'+g.nodes.length
  }
  return (g.p.stage<4?'Grow to 21 m':'Break '+cfg.mark)
}
export function warn(g,o,type,x,z,r,D,delay=0,extra={}){
  const w={type,x,z,r,D,t:-delay,sx:o.x,sz:o.z,sy:o.y+o.h*.6,o,...extra}
  g.warnings.push(w)
  return w
}
export const waveSpeed=w=>w.speed||36
export const angleAt=w=>w.a+w.arc*clamp((w.t-w.D)/w.sustain)
export function touchesRay(w,p){
  const x=p.x-w.x,z=p.z-w.z
  const r=Math.hypot(x,z)
  if(r>w.r||r<2.2)return false
  for(let i=0;i<w.arms;i++){
    const a=angleAt(w)+i*tau/w.arms
    if(x*Math.sin(a)+z*Math.cos(a)>=0&&Math.abs(x*Math.cos(a)-z*Math.sin(a))<w.width+p.size*.065)return true
  }
  return false
}
export function command(g,o){
  const p=g.p,c=g.city,hot=o.hp<=o.max*.5
  const phase=o.turn%2===1,s=hot?1.15:1
  const aim=o.yaw,dir=o.turn%3===0?-1:1
  const reach=clamp(p.size*1.23,29,82)
  const where=(x,z)=>[clamp(x,-g.X+2,g.X-2),clamp(z,-g.Z+2,g.Z-2)]
  if(c===3){
    const r=o.r+.75
    const [x,z]=where(p.x+Math.sin(aim)*reach*.66,p.z+Math.cos(aim)*reach*.66)
    warn(g,o,'lane',x,z,r,1.27)
    const angle=aim+Math.PI+.31*dir
    const back=where(x+Math.sin(angle)*reach*1.66,z+Math.cos(angle)*reach*1.66)
    warn(g,o,'lane',...back,r,hot?.79:1,1.82,{sx:x,sz:z})
  }else if(c===4){
    if(phase)warn(g,o,'beam',o.x,o.z,104,1.2,0,
      {sustain:2.35,arms:hot?3:2,width:1.33,a:aim-1,arc:Math.PI*s})
    else{
      warn(g,o,'wave',o.x,o.z,112,.96,0,{speed:43})
      for(let i=0;i<4;i++)warn(g,o,'bomb',p.x+Math.sin(i*1.57)*17,p.z+Math.cos(i*1.57)*17,10,1.56,.36)
    }
  }else if(c===5){
    if(phase)warn(g,o,'lane',...where(p.x+Math.sin(aim)*reach,p.z+Math.cos(aim)*reach),o.r+1.6,1.49)
    else for(let i=0;i<2;i++)warn(g,o,'wave',o.x,o.z,134,1.02,i*1.43,{speed:50*s,c:0x18ddff})
  }else if(c===6){
    if(phase){
      const n=hot?7:5
      for(let i=0;i<n;i++){
        const a=aim+(i-(n-1)*.5)*.49
        const d=reach*(i%2?.99:1.28)
        warn(g,o,'feather',o.x+Math.sin(a)*d,o.z+Math.cos(a)*d,5.3,1.16,i*.045,{sustain:.74})
      }
    }else for(let i=0;i<8;i++){
      const a=i*2.4,r=i===0?0:18+i*2
      warn(g,o,'bomb',p.x+Math.sin(a)*r,p.z+Math.cos(a)*r,12,1.31,i*.12)
    }
  }else if(c===7){
    warn(g,o,'beam',o.x,o.z,142,1.28,0,{arms:hot?2:1,width:2.4,sustain:2.13,a:aim-1.25*dir,arc:2.98*dir})
    if(hot)warn(g,o,'wave',o.x,o.z,121,1.01,1.01,{speed:42,c:0xeb75ff})
  }else if(c===8){
    for(let i=0;i<(hot?7:4);i++){
      const a=i*2.42+o.turn,r=i?reach*(.28+i*.115):0
      warn(g,o,'rock',p.x+Math.sin(a)*r,p.z+Math.cos(a)*r,11+i*.63,1.45,.064*i,{sy:85})
    }
    warn(g,o,'wave',o.x,o.z,139,1.56,.49,{speed:43*s,c:0xff6826})
  }
}
export function vicinity(g,o,trigger){
  if(!actionable(g,o)||g.p.stage<2)return false
  const d=edge(o,g.p.x-o.x,g.p.z-o.z)
  const touch=d<2.2+g.p.size*.34
  if(o.kind==='ferry'||o.kind==='race')return trigger==='walk'&&touch
  if(o.kind==='vent'||o.kind==='bell')return trigger==='stomp'&&d<g.p.size*.85+3
  return false
}
export function ambientHazards(g,dt){
  if(!shielded(g)||g.p.stage<2)return
  for(const o of g.nodes)if(!o.dead&&(o.kind==='vent'||o.kind==='mirror')){
    const p=g.p,d=Math.hypot(o.x-p.x,o.z-p.z)
    if(d>Math.max(42,p.size*1.82+10))continue
    o.wait-=dt
    if(o.wait>0)continue
    o.wait=4.5
    if(o.kind==='vent')warn(g,o,'rock',o.x,o.z,13,1.38,0,{sy:55})
    else warn(g,o,'beam',o.x,o.z,78,1.1,0,{sustain:2.33,arms:2,width:1.1,a:Math.atan2(p.x-o.x,p.z-o.z)-.72,arc:2.1})
  }
}

// Gate Race routes are hand drawn in the street coordinate system. Each
// one has a different direction change, crossing or possible shortcut.
export const courses=[
  [[0,-34],[-68,-34],[-68,-136],[68,-136],[68,-68],[136,-68],[136,34],[0,34]],
  [[0,0],[62,0],[146,0],[146,102],[0,102],[-102,102],[-102,0],[-146,0],[-146,-102]],
  [[0,-108],[144,-108],[144,0],[71,0],[71,148],[-71,148],[-71,36],[-180,36],[-180,-108]],
  [[0,-34],[-144,-34],[-144,-174],[-68,-174],[-68,-139],[144,-139],[144,0],[34,0],[34,139],[0,139]],
  [[0,-36],[0,-112],[106,-112],[106,0],[35,0],[35,112],[-71,112],[-71,-112],[-185,-112],[-185,36]],
  [[0,-115],[-115,-115],[-115,-74],[-235,-74],[-235,74],[-74,74],[0,74],[155,74],[155,0],[194,0],[194,-153]],
  [[0,-76],[-76,-76],[-76,-150],[-157,-150],[-157,0],[76,0],[76,115],[115,115],[115,-76],[36,-76],[36,115]],
  [[0,-76],[-116,-76],[-116,76],[158,76],[158,199],[0,199],[0,36],[-158,36],[-158,199],[-36,199],[-36,240]],
  [[0,-78],[78,-78],[78,157],[158,157],[158,-157],[0,-157],[0,0],[-158,0],[-158,198],[-242,198],[-242,-157]]
]
export const raceStage=n=>n<2?2:n<5?3:4
// Handicaps compensate for long swims, turns and different gate spacing.
export const pace=[1.146,1.21,1.176,1.24,1.30,1.26,1.29,1.275,1.268]
export function raceState(city){
  let last={x:0,z:28},total=0
  const gates=courses[city].map(([x,z],i)=>{
    const d=Math.hypot(x-last.x,z-last.z)
    const yaw=Math.atan2(x-last.x,z-last.z)
    const o={type:'gate',x,y:0,z,h:9,r:[0,0,7.8,11.4,15.7][raceStage(i)],index:i,yaw,d,start:total,last}
    last=o;total+=d;return o
  })
  const rival={x:-3.4,z:28,y:0,yaw:Math.PI,h:4.8,r:2,variant:0,flash:0,spawn:0,racer:true}
  return {gates,total,gate:0,elapsed:0,rival,countdown:2.48,next:0,travel:0,meter:1,lead:0,splits:[],rivalSplits:[],best:0}
}
export function runRace(g,dt){
  const a=g.race,p=g.p,o=a.rival,gate=a.gates[a.gate]
  a.elapsed+=dt
  a.meter=clamp(a.meter+.065*dt)
  const target=a.gates[a.next]
  const stage=raceStage(a.next)
  const speed=[0,0,9,13,18][stage]
  // Pip stays on the racing line. The same start input always produces
  // the same opponent time, including on a slow display.
  const v=speed*pace[g.city]*(1+.076*Math.sin(a.elapsed*3))
  a.travel=Math.min(a.total,a.travel+v*dt)
  const k=clamp((a.travel-target.start)/target.d)
  o.x=target.last.x+(target.x-target.last.x)*k-3.4*clamp(1-a.travel/32)
  o.z=target.last.z+(target.z-target.last.z)*k
  o.yaw+=Math.atan2(Math.sin(target.yaw-o.yaw),Math.cos(target.yaw-o.yaw))*dt*12
  o.h+=([0,0,4.8,10.5,21][stage]-o.h)*dt*3.64
  o.y=1.7*Math.max(0,1-(1-k)*target.d*.139)
  if(k>=1){
    a.rivalSplits[a.next]=a.elapsed
    a.next++
  }
  const left=Math.hypot(p.x-gate.x,p.z-gate.z)
  a.lead=gate.start+gate.d-left-a.travel
  if(left<=gate.r){
    a.splits.push(a.elapsed);a.gate++
    a.lead=gate.start+gate.d-a.travel
    a.meter=Math.min(1,a.meter+.39)
    return gate
  }
}
