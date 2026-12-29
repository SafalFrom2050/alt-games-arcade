import {sin,cos,PI,clamp,wrap,distance,bearing,hypot,hunts,isles,shoals,sizeOf,lanes,formation} from './sea.js'
import {blocked,reload,power,maxHull,maxKits,kitEffect,reach,arc,ammunition,shotKnown} from './log.js'

export function emit(g,kind,x=g.p.x,z=g.p.z,value=0,side=1,a=0){
  g.fx.push({kind,x,z,value,side,a,age:0})
  g.sounds.push(kind)
}
export function notify(g,text,duration=2.6){
  g.note=text;g.hold=duration
}
export function enemy(kind,x,z,a,tier=0,level=1){
  const hp=Math.floor(({sloop:48,brig:86,wyrm:302,kraken:578,target:24,tusk:322,crab:410,tower:98,winch:48}[kind])*(1+(level-1)*.19))
  return {kind,x,z,a,tier,hp,max:hp,reload:kind==='kraken'?3.6:4.5+cos(x),speed:0,vx:0,vz:0,turn:0,side:x%2<1?1:-1,
    name:{sloop:'Red Kite',brig:'Ironclad',wyrm:'Reef Wyrm',kraken:'Kraken',target:'Powder hulk',tusk:'The Tusker',crab:'Basalt crab',tower:'Mortar tower',winch:'Winch'}[kind],
    phase:0,sink:0,age:0,dive:0,hit:0}
}
export const monster=e=>['kraken','wyrm','tusk','crab'].includes(e.kind)
export const fixed=e=>e.kind==='tower'||e.kind==='winch'
export function launchFleets(g){
  g.fleets=lanes.map(lane=>({
    ...lane,wing:lane.guards.map((kind,i)=>({kind,tier:+(kind==='brig'),slot:i})),
    taken:!!(g.b.prizes&1<<lane.region),active:false,remaining:lane.guards.length,cleared:0
  }))
  const q=g.b.chase
  if(q&&g.custom===q.id){
    const f=g.fleets.find(f=>f.id===q.id)
    if(f&&!f.taken){
      f.cleared=q.cleared;f.restoring=true
      if(f.cleared===(1<<f.wing.length)-1)f.offset=g.t-q.time
    }
  }
  moveFleets(g,0)
}
export function hail(g){
  if(g.auto||g.lock||g.goal?.type==='prize')return
  return g.fleets?.find(f=>!f.taken&&distance(g.p,f)<126&&!blocked(g.p,f,-4))
}
function assemble(f){
  const s=sin(f.a),c=cos(f.a)
  for(const wing of f.wing){
    const lateral=[-35,35,0][wing.slot],lead=wing.slot===2?-45:12
    wing.x=f.x+s*lead+c*lateral;wing.z=f.z+c*lead-s*lateral
    wing.a=f.a;wing.speed=f.speed
  }
}
function engage(g,f){
  f.active=true;f.reload=5.6
  for(const wing of f.wing){
    if(f.cleared&1<<wing.slot)continue
    const e=enemy(wing.kind,wing.x,wing.z,wing.a,wing.tier,1+Math.min(g.b.raids,4))
    e.home=f;e.prize=f.id;e.slot=wing.slot;e.name=['Jackal','Harrier','Rook'][wing.slot]
    e.speed=wing.speed;e.reload=2.5+wing.slot*1.25
    g.foes.push(e)
  }
  notify(g,'Sink the escorts  ·  Spare the gold sails',3.1)
}
function disengage(g,f){
  f.active=false;f.remaining=f.wing.length;f.surrender=false;f.offset=0;f.cleared=0
  g.foes=g.foes.filter(e=>e.prize!==f.id)
  g.shells=g.shells.filter(o=>o.target?.prize!==f.id&&o.prize!==f.id)
  g.lock=null;g.rechart=true
}
export function moveFleets(g,dt){
  for(const f of g.fleets){
    if(f.taken){
      if(f.alongside&&distance(g.p,f)>280)f.alongside=false
      continue
    }
    if(f.surrender)f.offset=(f.offset||0)+dt
    formation(lanes[f.region],g.t-(f.offset||0),f)
    const d=distance(g.p,f)
    if(f.active&&(g.custom!==f.id||d>358))disengage(g,f)
    if(!f.active){
      assemble(f)
      const limit=f.restoring?358:215
      f.restoring=false
      if(g.custom!==f.id||d>limit){
        if(f.cleared)disengage(g,f)
        continue
      }
      engage(g,f)
    }
    const crew=g.foes.filter(e=>e.prize===f.id&&e.hp)
    f.remaining=crew.length
    if(!crew.length){
      if(!f.surrender){
        f.surrender=true;g.rechart=true
        notify(g,'They surrender  ·  Sail to the mint ring',3.2)
        emit(g,'gate',f.x,f.z)
      }
      f.speed=f.vx=f.vz=0
    }else if(f.region>=2&&d<155&&(f.reload-=dt)<=0){
      // The eastern ship has one mortar. The western battery brackets
      // the target's future position with a second delayed shell.
      const p=g.p
      for(let i=0;i<f.region-1;i++){
        const t=.74+i*.86
        drop(g,'mortar',p.x+p.vx*t,p.z+p.vz*t,2.25,18,12,i*.39)
        g.shells.at(-1).prize=f.id
      }
      emit(g,'volley',f.x,f.z,1,1,f.a)
      f.reload=7.11
    }
    if(d<18){
      const a=bearing(f,g.p)
      g.p.x=f.x+18*sin(a);g.p.z=f.z+18*cos(a)
      g.p.speed*=.85
    }
  }
}
export function boardPrize(g,f){
  const b=g.b
  if(!f?.active||f.taken||!f.surrender||distance(g.p,f)>39||g.custom!==f.id)return false
  const first=!shotKnown(b,f.region+1)
  b.prizes|=1<<f.region;b.gold+=f.reward
  if(first)b.shot=f.region+1
  g.prize={name:f.name,reward:f.reward,first,region:f.region}
  f.taken=true;f.active=false;f.alongside=true
  g.p.trim=0;g.p.speed=0;g.p.shield=Math.max(g.p.shield,3)
  g.auto=false;g.custom=null;g.rechart=true
  g.shells=g.shells.filter(s=>s.prize!==f.id)
  emit(g,'coin',f.x,f.z,f.reward)
  notify(g,first?ammunition[b.shot][0]+' loaded':f.name+' secured',2.7)
  return true
}
export function spawn(g){
  const b=g.b,lev=b.voyage
  if(b.stage===2){
    g.foes.push(enemy('brig',122,448,2,1,lev),enemy('sloop',52,466,-1,0,lev))
  }else if(b.stage===4||b.stage===6){
    const final=b.stage===6,o=hunts[final?2:1]
    g.foes.push(enemy(final?'kraken':'wyrm',o.x,o.z,-1,2,lev))
  }
  for(const e of g.foes)e.bounty=true
  if(b.stage>=2){
    const spots=[[329,236],[-352,-180],[489,558],[-102,628],[61,-263],[-518,346],
      [-584,923],[301,1201],[427,1651],[-316,1720],[924,442],[1405,586],[1491,-232],
      [1800,63],[-1249,352],[-1333,-175],[-1701,-597],[-1193,-611],[-797,-859]]
    for(const [x,z] of spots){
      const big=x===489||x===-518||Math.abs(x)>1260||z>1400
      const e=enemy(big?'brig':'sloop',x,z,1,+big,lev)
      e.home={x,z}
      if(big&&Math.abs(x)>1200)e.name=x<0?'Ash Corsair':'Silk Corsair'
      if(z>900)e.name='Ice Reaver'
      g.foes.push(e)
    }
  }
}
export function aim(g){
  let best=Infinity,target=null
  const p=g.p
  for(const e of g.foes){
    if(e.hp<=0||e.dive>6||g.job?.keg)continue
    const d=distance(p,e)
    if(d>reach(g.b)+51||blocked(p,e,-2))continue
    const rel=wrap(bearing(p,e)-p.a),side=rel<0?-1:1,delta=wrap(rel-side*PI*.5)
    const angle=Math.abs(delta)
    const range=d<=reach(g.b)+(monster(e)?16:0)
    const ready=range&&angle<arc(g.b)&&!e.grip&&!e.ice
    const rank=d+angle*24-(ready?100:0)-(e.prize?31:e.bounty?17:0)-(g.lock?.e===e?12:0)
    if(rank<best){
      best=rank
      target={e,d,rel,side,delta,ready,range,perfect:angle<.165}
    }
  }
  return target
}
export function hurt(g,n){
  const p=g.p
  if(p.shield>0||p.hp<=0)return
  if(g.b.figure===1&&!p.ward&&p.hp-n<maxHull(g.b)*.35){
    p.shield=4;p.ward=true;notify(g,'White tusk  ·  Shielded for 4 s')
    emit(g,'ward');return
  }
  p.hp=Math.max(0,p.hp-n)
  p.shield=.64;g.red=.8;g.shake=.65
  emit(g,'hit',p.x,p.z,-n)
}
export function repair(g){
  const p=g.p
  if(!g.b.rum||p.hp===maxHull(g.b)||g.mode!=='story'&&!g.job||g.outcome)return
  p.hp=Math.min(maxHull(g.b),p.hp+Math.ceil(maxHull(g.b)*kitEffect(g.b)))
  g.b.rum--;emit(g,'repair')
}
function impact(g,e,hit,perfect){
  if(e.hp<=0||e.grip||e.ice||g.job?.keg)return
  if(e.kind==='crab'&&e.closed)hit=Math.ceil(hit*.32)
  if(perfect&&g.b.dives[2])g.p.cool=Math.max(0,g.p.cool-g.b.dives[2]*.17)
  if(perfect&&g.b.figure===3&&e.kind!=='target')e.ignite=.53
  e.hp=Math.max(0,e.hp-hit);e.hit=.29
  emit(g,perfect?'critical':'strike',e.x,e.z,hit)
  if(e.kind==='crab'&&e.hp>0&&e.hp<e.max*.64&&g.job&&!g.job.armed){
    const j=g.job
    j.armed=true
    const angle=bearing(e,g.p)
    // Spawn on the flank, clear of both the body and the coast.
    for(const yaw of [1.21,-1.21,1.73,-1.73,2.21,-2.21]){
      const o={x:e.x+66*sin(angle+yaw),z:e.z+66*cos(angle+yaw),name:'Powder keg'}
      if(![...isles,...shoals].some(i=>distance(i,o)<i.r+24)){j.keg=o;break}
    }
    if(j.keg){
      g.rechart=true;e.ignite=0;e.reload=4.6
      notify(g,'Shell sealed  ·  Reef at the gold keg',3.7)
    }
  }
  if(e.hp)return
  emit(g,'burst',e.x,e.z)
  if(e.link){
    e.link.hp=0;emit(g,'burst',e.link.x,e.link.z)
    notify(g,'Boom broken  ·  Chain clear')
  }
  if(e.job){g.rechart=true;return}
  if(e.prize){
    e.home.cleared|=1<<e.slot
    g.b.kills++;g.rechart=true
    notify(g,e.name+' sunk',1.24)
    return
  }
  if(e.kind==='target'){
    g.score+=400+(perfect?200:0);g.sunk++;g.sharps+=+perfect
    notify(g,perfect?'Dead centre  +600':'Hulk sunk  +400',1.1)
  }else{
    const b=g.b
    const bounty={sloop:48,brig:87,wyrm:195,kraken:425}[e.kind]
    b.kills++;b.gold+=bounty
    notify(g,e.name+' sunk  +'+bounty,1.6)
    g.loot.push({x:e.x,z:e.z,value:35,big:true})
    if(e.bounty&&g.foes.every(f=>!f.bounty||f.hp<=0)){
      b.stage++;g.custom=null;g.rechart=true
      if(b.stage===7){
        b.finished++
        b.tints|=16
        g.outcome='victory';g.end=0;g.shake=1
        g.fallen={x:e.x,z:e.z,side:Math.sign(wrap(bearing(g.p,e)-g.p.a))||1}
        g.lock=null;g.p.shield=6
        emit(g,'roar',e.x,e.z)
      }else{
        b.rum=maxKits(b);pulseGuard(g)
        notify(g,b.stage===3?'Chart won  ·  Bone Gate':'Chart won  ·  Ember Gate',4.5)
      }
    }
  }
}
function pulseGuard(g){
  g.p.hp=maxHull(g.b);g.p.shield=4
  g.shells=g.shells.filter(s=>!s.hostile)
}
function salvo(g,from,to,side,hostile,perfect){
  const a=from.a,scale=sizeOf(from.tier)
  const x=from.x+cos(a)*side*scale*3,z=from.z-sin(a)*side*scale*3
  const dx=to.x-x,dz=to.z-z,vx=to.vx||0,vz=to.vz||0
  // Intercept time on a straight course. A helm change during flight
  // is an effective dodge. Powder salvos also carry part of the ship's drift.
  const load=hostile?0:g.b.shot
  const speed=load===3?195:128
  const relX=vx-(from.vx||0),relZ=vz-(from.vz||0)
  const c=speed*speed-relX*relX-relZ*relZ,m=dx*relX+dz*relZ
  const intercept=(m+Math.sqrt(Math.max(0,m*m+c*(dx*dx+dz*dz))))/Math.max(c,1)
  const time=hostile?clamp(1.07+hypot(dx,dz)/218,1.15,1.68):clamp(intercept,.25,1.42)
  const lead=hostile?.58:perfect?1:.89
  const windage=g.storm*time*time*(perfect&&!hostile?.18:1.62)
  const tx=to.x+vx*time*lead+windage*sin(g.wind),tz=to.z+vz*time*lead+windage*cos(g.wind)
  const gravity=hostile?38:53,launch=(gravity*time*time*.5-1.6)/time
  const bonus=load===2?(distance(from,to)<65?1.3:.85):1
  g.shells.push({hostile,prize:from.prize,load,x,z,tx,tz,windage,wind:g.wind,target:to,age:0,time,perfect,side,a,launch,gravity,
    damage:hostile?(from.kind==='brig'?21:14):Math.round(power(g.b)*(perfect?1.45:1)*bonus)})
  const kick=hostile?.47:1.44
  from.bumpX=(from.bumpX||0)-cos(a)*side*kick
  from.bumpZ=(from.bumpZ||0)+sin(a)*side*kick
  from.vroll=(from.vroll||0)-side*kick*.36
  emit(g,hostile?'volley':'fire',x,z,scale,side,a)
}
function drop(g,smash,x,z,time,damage,radius,delay=0){
  g.shells.push({hostile:true,smash,x,z,tx:x,tz:z,age:-delay,time,damage,radius})
}
function emplacement(g,e){
  if(e.kind==='tower'&&distance(g.p,e)<166&&e.reload<=0&&!blocked(g.p,e,-2)){
    const p=g.p
    for(let i=0;i<2;i++){
      const lead=.68+i*.78
      drop(g,'mortar',p.x+p.vx*lead,p.z+p.vz*lead,2.14,21,12,i*.32)
    }
    emit(g,'volley',e.x,e.z,1,1,e.a)
    e.reload=6.85
  }
  const d=distance(g.p,e)
  if(d<10){
    const a=bearing(e,g.p)
    g.p.x=e.x+sin(a)*10;g.p.z=e.z+cos(a)*10
    g.p.speed*=.87
  }
}
function charge(g,e,dt){
  const c=e.charge
  c.t+=dt
  e.a=c.a
  const sideways=(g.p.x-c.x)*cos(c.a)-(g.p.z-c.z)*sin(c.a)
  if(e.ice&&g.p.gust>0&&!c.hit&&Math.abs(sideways)>16){
    e.ice=false;g.p.shield=Math.max(2.11,g.p.shield)
    emit(g,'spout',e.x,e.z);emit(g,'gate',e.x,e.z)
    notify(g,'Ice shattered  ·  Hold Fire',2.82)
  }
  if(c.t<0){
    e.speed=0;e.vx=0;e.vz=0
    return
  }
  const s=64*Math.min(1,c.t*4)
  e.speed=s;e.vx=sin(c.a)*s;e.vz=cos(c.a)*s
  e.x+=dt*e.vx;e.z+=dt*e.vz
  if(!c.hit&&distance(g.p,e)<16){
    c.hit=true;hurt(g,45)
    g.p.bumpX=e.vx*.64;g.p.bumpZ=e.vz*.64
    g.p.vroll+=1.8
    emit(g,'arm',e.x,e.z)
  }
  if(distance(e,c)>c.len||isles.some(i=>distance(e,i)<i.r+17)){
    e.charge=null;e.speed=4;e.reload=5.8
    emit(g,'spout',e.x,e.z)
  }
}
function monsterAttack(g,e){
  const p=g.p,k=e.kind==='kraken',f=e.hp/e.max
  const phase=f<.34?2:f<.68?1:0
  if(phase>e.phase){
    e.phase=phase
    emit(g,'roar',e.x,e.z)
    if(k){
      const escort=enemy('sloop',e.x+74*(phase===1?1:-1),e.z-55,0,0,g.b.voyage)
      escort.guard=true;g.foes.push(escort)
      e.grip={x:p.x,z:p.z,r:18,at:e.age+3.15}
      e.reload=4.6
      notify(g,'Break free  ·  Gust or raise sail',3.7)
    }else if(e.kind==='wyrm'){
      e.splash=1.95;notify(g,'Wyrm diving  ·  Watch the rings')
    }
  }
  if(e.reload>0||e.dive>2||e.grip)return
  if(e.kind==='tusk'){
    const a=bearing(e,{x:p.x+p.vx*.78,z:p.z+p.vz*.78})
    e.charge={a,t:-2.6+.2*phase,x:e.x,z:e.z,len:distance(e,p)+54}
    notify(g,e.ice?'Gust now  ·  Escape the red lane':'Incoming charge  ·  Clear the red lane',2.45)
    emit(g,'roar',e.x,e.z)
    return
  }
  if(e.kind==='crab'){
    for(const side of [-1,1]){
      drop(g,'claw',p.x+p.vx*.72+cos(p.a)*9*side,p.z+p.vz*.72-sin(p.a)*9*side,2.05,26,14,.21*(side+1))
    }
    for(let i=0;i<=phase;i++)drop(g,'lava',p.x+p.vx*1.34+i*5,p.z+p.vz*1.34-i*7,1.98,18,13,.86+.46*i)
    e.reload=6.1-.84*phase
    emit(g,'roar',e.x,e.z)
    return
  }
  const count=1+phase+(k?1:0)
  for(let i=0;i<count;i++){
    const a=e.age*1.1+i*2.4,r=i?14+i*5:0
    drop(g,k?'arm':'spout',p.x+p.vx*.69+sin(a)*r,p.z+p.vz*.69+cos(a)*r,k?1.9:1.64,k?34:26,k?15:13,i*.24)
  }
  e.reload=(k?5:5.6)-phase*.79
  emit(g,'roar',e.x,e.z)
}
function helm(g,e,dt){
  const p=e.raider&&distance(g.p,e)>40?g.job.boat:g.p,d=distance(p,e),boss=monster(e)
  if(fixed(e)){emplacement(g,e);return}
  if(e.charge){charge(g,e,dt);return}
  if(e.kind==='crab')e.closed=e.age%7.8<2.83
  if(e.grip){
    const arm=e.grip
    if(distance(g.p,arm)>arm.r){
      e.grip=null;g.p.shield=Math.max(1.34,g.p.shield)
      emit(g,'spout',arm.x,arm.z)
      notify(g,'Grip broken  ·  Fire at the Kraken',1.8)
    }else if(e.age>arm.at){
      hurt(g,38)
      arm.at=e.age+2.45;emit(g,'arm',arm.x,arm.z)
      notify(g,'Gust out of the tentacles',1.8)
    }
  }
  const anchor=e.home||(e.bounty?hunts[g.b.stage/2-1]:null)
  const active=d<(e.prize?233:boss?177:e.raider?163:139)&&!blocked(p,e,-5)&&(!e.home||distance(p,e.home)<(e.prize?269:e.job?280:202))
  const angle=bearing(e,p)
  let desired=angle,pace=0
  if(boss){
    if(e.splash>0){
      e.splash-=dt
      e.dive=sin(Math.PI*clamp(e.splash/1.95))*(e.kind==='kraken'?13:18)
    }
    if(active){
      monsterAttack(g,e)
      pace=e.kind==='kraken'?(d>86?4:0):e.kind==='crab'?5.2:e.kind==='tusk'?8:11
      if(d<73)desired+=e.side*PI*.55
    }else if(anchor&&distance(e,anchor)>8){desired=bearing(e,anchor);pace=5}
  }else if(active){
    // Close on a lead point, then tack across the target's heading to fire.
    const wing=e.side*(1.4+.29*sin(e.age*.71))
    desired=bearing(e,{x:p.x+p.vx*1.25,z:p.z+p.vz*1.25})+wing*clamp((112-d)/48)
    if(d<40)desired=angle+e.side*2.22
    pace=d>90?e.prize?15.8:11.8:e.kind==='brig'?6.5:9.8
    for(const f of g.foes){
      if(f===e||!f.hp||distance(f,e)>29)continue
      desired+=wrap(bearing(e,f)-desired)>0?-.69:.69
    }
    const rel=wrap(angle-e.a)
    if(e.reload<=0&&d<106&&Math.abs(cos(rel))<.67){
      salvo(g,e,p,Math.sign(rel),true,false)
      e.reload=e.kind==='brig'?5.9:6.5
      if(sin(e.age)>.56)e.side*=-1
    }
  }else if(anchor){
    desired=bearing(e,anchor)+1.29*e.side*clamp(2-distance(e,anchor)/39)
    pace=distance(e,anchor)>44?7:3.4
  }else if(e.guard)pace=10
  for(const i of isles){
    const margin=distance(i,e)-i.r
    if(margin<32&&Math.abs(wrap(bearing(e,i)-desired))<1.4)
      desired=bearing(i,e)+e.side*.97
  }
  e.a=wrap(e.a+clamp(wrap(desired-e.a),-.82*dt,.82*dt))
  if(e.snared>0)pace*=.36
  e.speed+=(pace-e.speed)*dt*2
  e.bumpX=(e.bumpX||0)*(1-dt*4.36);e.bumpZ=(e.bumpZ||0)*(1-dt*4.36)
  e.vx=sin(e.a)*e.speed+e.bumpX;e.vz=cos(e.a)*e.speed+e.bumpZ
  e.x+=e.vx*dt;e.z+=e.vz*dt
  for(const i of isles){
    if(distance(e,i)<i.r+7){
      const a=bearing(i,e)
      e.x=i.x+(i.r+7)*sin(a);e.z=i.z+(i.r+7)*cos(a)
    }
  }
  const limit=boss?25:11
  if(d<limit){
    const k=(limit-d)*.56
    p.x+=sin(angle)*k;p.z+=cos(angle)*k
    e.x-=sin(angle)*k;e.z-=cos(angle)*k
    if(boss)hurt(g,11)
  }
}
export function battle(g,dt,input){
  const p=g.p
  p.cool=Math.max(0,p.cool-dt)
  p.shield=Math.max(0,p.shield-dt)
  p.kick*=1-5*dt
  const pressed=input.fire&&!g.firing
  g.firing=!!input.fire
  if(input.fire)g.trigger=.28
  else g.trigger=Math.max(0,g.trigger-dt)
  const t=aim(g)
  g.lock=t
  if(g.trigger&&t?.ready&&p.cool<=0){
    salvo(g,p,t.e,t.side,false,t.perfect)
    p.cool=p.reloadSpan=reload(g.b);p.kick=-t.side*.161;g.shake=.41
    g.trigger=0
    if(g.note==='Hold Fire to bring guns to bear')g.hold=0
  }else if(pressed&&!t&&p.cool<=0&&g.mode==='story'){
    // A ranging shot still has recoil, flight, a splash and a reload.
    const side=g.pan<0?-1:1
    salvo(g,p,{x:p.x+side*cos(p.a)*64,z:p.z-side*sin(p.a)*64,hp:0},side,false,false)
    p.cool=p.reloadSpan=reload(g.b)*.56;p.kick=-side*.14;g.shake=.43
    g.look=side;g.lookTime=g.age+1.11
  }
  for(const e of g.foes){
    if(!e.hp){e.sink+=dt;e.kick=e.sink*.58;continue}
    e.age+=dt;e.reload-=dt;e.hit=Math.max(0,e.hit-dt)
    if(e.snared>0)e.snared-=dt
    if(e.coals?.length){
      for(let i=e.coals.length-1;i>=0;i--){
        const f=e.coals[i]
        if((f.timer-=dt)>0)continue
        f.timer+=1
        if(!--f.ticks)e.coals.splice(i,1)
        impact(g,e,6,false)
      }
      if(!e.hp)continue
    }
    if(e.ignite>0&&(e.ignite-=dt)<=0){
      impact(g,e,22,false)
      if(!e.hp)continue
    }
    if(e.kind!=='target')helm(g,e,dt)
  }
  g.foes=g.foes.filter(e=>e.sink<2.45)
  if(p.ward){
    if(t)p.recovery=0
    else if((p.recovery=(p.recovery||0)+dt)>20){p.ward=false;p.recovery=0}
  }
  for(const shot of g.shells){
    shot.age+=dt
    if(shot.age<shot.time)continue
    const {tx,tz,target,damage}=shot
    const dest=target||p
    const r=shot.hostile?(shot.radius||10):monster(dest)?18:11
    if(hypot(dest.x-tx,dest.z-tz)<r){
      if(shot.hostile&&target?.kind==='silk'){
        dest.hp=Math.max(0,dest.hp-damage);emit(g,'hit',dest.x,dest.z,-damage)
        notify(g,'Merchant under fire',1.3)
      }else if(shot.hostile)hurt(g,damage)
      else if(target.hp&&!target.ice&&!target.grip){
        if(shot.load===1&&!monster(target)){
          target.snared=3;target.reload+=1.1;target.speed*=.64
        }
        if(shot.load===4)(target.coals??=[]).push({timer:1,ticks:3})
        impact(g,target,damage,shot.perfect)
      }
    }
    emit(g,shot.smash||'splash',tx,tz)
  }
  g.shells=g.shells.filter(s=>s.age<s.time)
}
