import {clamp,sin,cos,wrap,PI,random,isles,chartSites,wrecks,stations,ports,vaults,hunts,bearing,distance,caches,regions,zoneAt,shoals,frontsAt} from './sea.js'
import {defaults,objectives,course,maxHull,maxKits,capacity,salvage,blocked,portSpawn} from './log.js'
import {aim,enemy,battle,notify,spawn,hurt,emit,launchFleets,moveFleets} from './battle.js'
import {integrate,resetMotion,groundContact,catchWind,floatHull} from './hydro.js'
import {launchTale,jobGoal,stepTale} from './expeditions.js'
export {windBoost} from './hydro.js'

export const step=1/60
export const races={
  powder:{name:'Powder Run',limit:31},
  race:{name:'Needle Strait',limit:36}
}
function treasure(g){
  const rng=random(749)
  let slot=0
  function supply(box){
    if(!g.b.salvaged.includes(slot))g.loot.push({...box,slot})
    slot++
  }
  for(const [x,z] of [[0,38],[3,79],[5,122],[-89,230],[-142,292],[-187,320]])supply({x,z,value:16})
  for(const {x,z,id} of caches){
    if(!(g.b.secrets&1<<id))g.loot.push({x,z,value:84,id,big:true})
  }
  for(let j=0;j<73;j++){
    const b={x:rng()*1300-650,z:rng()*1150-419,value:12+Math.floor(rng()*14)}
    if(!isles.some(i=>distance(b,i)<i.r+18))supply(b)
  }
  for(const i of regions.slice(1,4)){
    for(let n=0;n<65;n++){
      const box={x:i.x+rng()*1170-585,z:i.z+rng()*1180-600,value:18+Math.floor(rng()*25)}
      if(!isles.some(o=>distance(o,box)<o.r+20)&&!shoals.some(o=>distance(o,box)<o.r+11))supply(box)
    }
  }
}
export function newGame(book=defaults(),mode='story'){
  const story=mode==='story',powder=mode==='powder'
  const tale=mode.startsWith('tale-')
  const b=story?book:tale?{...book,shot:0,hold:Array(6).fill(0)}:defaults()
  if(!story&&!tale)Object.assign(b,{x:powder?-792:723,z:-395,a:0,tier:1,paint:book.paint,hp:155})
  const {x,z,a,tier,hp,paint}=b
  const p={x,z,a,tier,hp,paint,trim:story?b.trim:2,shield:0,cool:0,kick:0,gustWait:0,figure:b.figure}
  resetMotion(p)
  if(story){
    p.speed=p.trim?b.speed:0
    p.gustWait=b.windWait;p.gust=p.trim===2?b.windTime:0;p.ward=b.ward
  }
  const g={b,p,mode,t:story?b.time:0,age:0,clock:story?0:-2.3,wind:.45,storm:0,shake:0,red:0,flash:0,pan:.3,
    load:b.hold.reduce((sum,n)=>sum+n,0)/capacity(b),region:zoneAt(p),sails:p.trim*.5,
    miles:0,fx:[],pod:[],nextPod:1.12,shells:[],sounds:[],foes:[],loot:[],wake:[],gates:[],hold:0,trigger:0,note:'',end:0,outcome:'',
    score:0,sunk:0,sharps:0,passed:0,centres:0,timeBonus:0,custom:null,auto:false,rechart:true,path:[],weather:0,moored:false}
  if(story){
    spawn(g);treasure(g);g.fronts=frontsAt(g.t)
    g.custom=b.destination>=0?b.destination:null
    launchFleets(g)
    g.auto=!!b.pilot&&!!destination(g)
    // A saved vessel can be on its way OUT of the port's docking ring.
    // It must leave that ring before the automatic stop may trigger again.
    g.moored=!!(b.started&&offer(g))
    if(!b.stage&&!g.auto&&!b.started)notify(g,'Drag to steer  ·  Sail through the gold',4)
  }else if(tale){
    launchTale(g,+mode.slice(5))
  }else{
    const xs=powder?[0,0,0,0,0]:[0,-34,9,44,6,-36,0]
    xs.forEach((dx,i)=>{
      const tx=p.x+dx,tz=p.z+65+i*(powder?92:69)
      g.gates.push({x:tx,z:tz,a:0,id:i,name:'Gate '+(i+1),done:false})
      if(powder&&i!==4)g.foes.push(enemy('target',p.x+(i%2?-1:1)*66,tz-.6,0,0))
    })
    g.limit=races[mode].limit
  }
  navigate(g)
  return g
}
export function commit(g){
  if(g.mode!=='story'||g.outcome==='sunk')return
  const {x,z,a,hp}=g.p
  const fleet=g.fleets.find(f=>f.active&&g.custom===f.id)
  g.b.chase=fleet?{id:fleet.id,cleared:fleet.cleared,time:g.t-(fleet.offset||0)}:null
  Object.assign(g.b,{x,z,a,trim:g.p.trim,speed:g.p.speed,hp:Math.max(1,hp),time:g.t,started:true,
    pilot:!!g.auto,destination:g.custom??-1,windWait:g.p.gustWait,windTime:g.p.gust,ward:!!g.p.ward})
}
export function destination(g){
  if(g.job)return jobGoal(g)
  if(g.mode!=='story')return g.gates[g.passed]
  if(g.custom!==null)return chartSites[g.custom]||g.fleets[g.custom-chartSites.length]
  const foe=g.foes.filter(e=>e.bounty&&e.hp>0).sort((a,b)=>distance(a,g.p)-distance(b,g.p))[0]
  return foe||objectives[g.b.stage]
}
export function navigate(g,id=g.custom){
  g.custom=id;g.rechart=false;g.replan=g.age+1.3
  const d=destination(g)
  g.path=course(g.p,d)
  g.goal=d
}
export function offer(g){
  if(g.mode!=='story')return null
  const f=g.goal
  if(f?.surrender&&!f.taken&&distance(g.p,f)<=39)return f
  for(const i of ports)if(distance(i,g.p)<i.r+43)return i
  for(const i of wrecks)if(distance(i,g.p)<29)return i
  const v=vaults[(g.b.stage-1)/2]
  if(v&&distance(v,g.p)<33)return v
  for(const i of stations)if(distance(i,g.p)<30&&(g.custom===i.id||!g.auto&&g.p.trim===0))return i
  return null
}
function dockDistance(g,d){
  if(d?.type==='prize')return d.surrender?31:94
  if(d?.type==='wreck'||d?.type==='watch')return 21
  if(d?.type)return d.r+(d.type==='port'?35:21)
  if(d?.kind)return 94
  return 23
}
export function turnAssist(g,t){
  const p=g.p
  if(t?.range){
    return clamp(t.delta*2.56,-1,1)
  }
  return 0
}
export function setTrim(g,trim){
  g.p.trim=trim
  g.auto=false
}
export function rescue(g){
  if(g.mode!=='story')return
  const p=g.p
  let closest=ports[0]
  for(const i of ports)if(distance(i,p)<distance(closest,p))closest=i
  g.b.port=closest.market;portSpawn(g.b)
  resetMotion(p)
  Object.assign(p,{x:g.b.x,z:g.b.z,a:g.b.a,trim:0,hp:maxHull(g.b),shield:4})
  g.shells=[];g.wake=[];g.pod=[];g.auto=false;g.pan=.28
  navigate(g,null);notify(g,'Towed to '+closest.name+'  ·  Hull repaired')
}
function collect(g){
  const p=g.p,b=g.b
  for(const i of isles){
    if(distance(i,p)>i.r+54)continue
    if(!(b.seen&1<<i.id)){
      b.seen|=1<<i.id;b.gold+=20
      emit(g,'coin',p.x,p.z,20);notify(g,i.name+' charted  +20',1.78)
    }
    if(g.custom===i.id&&distance(i,p)<i.r+28){
      g.custom=null;g.auto=false;g.rechart=true
      if(i.type==='port')p.trim=0
    }
  }
  const near=offer(g)
  if(near&&!g.moored&&(!g.auto||g.goal===near)){
    g.moored=true;g.auto=false;p.trim=0
    notify(g,near.type==='prize'?'Prize secured  ·  Board to collect':near.type==='watch'?'Field station  ·  Ready the glass':near.type==='wreck'?'Wreck located  ·  Lower the bell':near.type?'Safe harbour  ·  Dock to repair':'The seal is within reach',1.82)
  }else if(!near)g.moored=false
  for(let j=g.loot.length-1;j>=0;j--){
    const box=g.loot[j]
    if(distance(box,p)>salvage(b)+(box.big?6:0))continue
    g.loot.splice(j,1)
    if(box.id!==undefined&&b.secrets&1<<box.id)continue
    if(box.slot!==undefined)b.salvaged.push(box.slot)
    b.gold+=box.value;b.chests++
    emit(g,'coin',p.x,p.z,box.value)
    if(box.id!==undefined){
      b.secrets|=1<<box.id
      if(b.secrets===255)b.tints|=32
      notify(g,b.secrets===255?'All caches  ·  Sunfire sails unlocked':caches[box.id].name+'  +84  ·  Repair kit',3.1)
      b.rum=Math.min(maxKits(b),b.rum+1)
    }
  }
}
function timing(g){
  const gate=g.gates[g.passed],p=g.p
  if(g.clock>=g.limit){g.outcome='timeout';return}
  if(gate&&distance(gate,p)<17.2){
    gate.done=true
    const precise=Math.abs(gate.x-p.x)<=5.5
    g.passed++;g.centres+=+precise
    g.score+=precise?300:200
    emit(g,'gate',gate.x,gate.z)
    const pts=precise?'Centre  +300':'Gate  +200'
    notify(g,g.mode==='race'?(precise?'Clean pass':'Through'):pts,.94)
    g.rechart=true
    if(g.passed===g.gates.length){
      g.timeBonus=Math.floor((g.limit-g.clock)*60)
      g.score+=g.timeBonus
      g.outcome=g.mode==='race'||g.sunk===4?'won':'escaped'
    }
  }
}
function seaState(g,dt){
  if(g.job){
    const j=g.job
    g.wind=wrap(.31+.6*sin(g.t*.06)+j.region*.18)
    const storm=j.kind==='eruption'?.58:j.kind==='tusk'?.42:j.region===3?.22:j.region===1?.11:0
    g.storm+=(storm-g.storm)*dt*.65
    return
  }
  if(g.mode!=='story'){
    g.wind=.26
    g.storm=g.mode==='race'?clamp((g.p.z+280)/210)*.48:0
    return
  }
  const p=g.p,t=g.t
  let squall=0,front=null
  for(const o of frontsAt(t,g.fronts)){
    const strength=o.strength*clamp((o.r-distance(p,o))/(o.r*.624))
    if(strength>squall){squall=strength;front=o}
  }
  if(front&&squall>.29&&front!==g.weatherFront){
    if(g.hold<=0)notify(g,front.name+'  ·  Reef in heavy seas',2.1)
    g.weatherFront=front
  }
  if(!front)g.weatherFront=null
  const abyss=clamp((235-distance(p,hunts[2]))/144)*(g.b.stage===6?1:.48)
  const volcano=clamp((205-distance(p,isles[7]))/150)*.78
  const target=Math.max(squall,abyss,volcano)
  g.storm+=(target-g.storm)*dt*.91
  // Ice squalls accelerate down the fjords. The rainy season blows
  // inland while air rising above the caldera pulls around the vent.
  const swing=[0,-1.91,.94,-.88+1.39*sin(t*.32)][front?.index??0]
  g.wind=wrap(.49+1.7*sin(t*.034)+g.storm*.83*sin(t*.41)+swing*squall)
  g.weather-=dt
  if(g.storm>.44&&g.weather<=0){
    g.weather=4.5+sin(t*9.3)*1.6
    if(g.region!==1&&g.region!==3){g.flash=.53;emit(g,'thunder')}
  }
  const region=zoneAt(p)
  if(region!==g.region){
    g.region=region
    if(g.hold<=0)notify(g,regions[region].name,2.1)
  }
}
function sail(g,dt,input){
  const p=g.p
  if(input.trim!==undefined&&input.trim!==p.trim)setTrim(g,input.trim)
  if(input.boost)catchWind(g)
  let turn=input.turn||0
  if(Math.abs(turn)>.07||input.fire)g.auto=false
  const target=aim(g)
  if(g.auto&&g.path.length){
    const point=g.path[0],angle=bearing(p,point)
    const lateral=(g.current?.vx||0)*cos(angle)-(g.current?.vz||0)*sin(angle)
    const counter=clamp((lateral+.68*sin(g.wind-angle))/Math.max(10,p.speed),-.44,.44)
    const delta=wrap(angle-counter-p.a)
    turn=clamp(delta*2.3-p.yaw*.12,-1,1)
    p.trim=Math.abs(delta)>1.03?0:Math.abs(delta)>.65||g.storm>.68&&cos(g.wind-p.a)<.22?1:2
    if(distance(p,g.goal)<dockDistance(g,g.goal)){
      g.auto=false;p.trim=g.goal.kind?1:0
      if(g.goal.kind)notify(g,'Hold Fire to bring guns to bear')
    }
  }else if(input.fire&&target?.range&&Math.abs(turn)<.065&&(g.mode==='story'||g.job?.combat)){
    turn=turnAssist(g,target)
  }
  integrate(g,turn,dt)
  const focus=input.fire&&target&&Math.abs(target.rel)>.47?Math.sign(target.rel):0
  g.focus=(g.focus||0)+(focus-(g.focus||0))*dt*5.3
  const yaw=input.fire&&target?clamp(target.rel,-2.18,2.18):g.lookTime>g.age?g.look*1.32:.31-.22*p.rudder
  g.pan+=(yaw-g.pan)*dt*3.9
  if(p.slam>.38){
    emit(g,'slam',p.x+sin(p.a)*5,p.z+cos(p.a)*5,p.slam)
    g.shake=Math.max(g.shake,p.slam*.19)
    if(g.storm>.72&&p.trim===2&&cos(g.wind-p.a)<.22&&p.slam>.8&&p.shield<=0){
      hurt(g,6);p.shield=3.8;notify(g,'Heavy seas  ·  Reef to protect the hull')
    }
  }
  if(g.current.draw>.27){
    if(g.hold<=0)notify(g,'Whirlpool  ·  Ride a gust out',1.4)
    if(g.current.draw>.88&&p.gust<=0)hurt(g,7)
  }
  const hit=groundContact(g,dt)
  if(hit){
    g.rechart=true
    if(hit.edge)notify(g,'Uncharted waters  ·  Turning home')
    else if(hit.speed>7.4&&hit.object.type!=='port'){
      hurt(g,clamp(Math.floor(hit.speed*.72),5,18))
      notify(g,(hit.object.ice?'Ice':'Reef')+' ahead  ·  Turn away',1.48)
    }
  }
}
// The pod chooses a line once on approach. A turn at the helm leaves
// the animals on their own course. Launch slope follows gravity and
// entry spray stays at its world position as the ship passes it.
function wildlife(g,dt){
  const p=g.p
  if(!g.pod.length&&g.age>g.nextPod&&p.speed>9&&g.storm<.27&&!g.lock){
    const side=cos(g.age*.106)>0?1:-1
    const a=p.a+.042*side,forward=sin(a),north=cos(a)
    for(let j=0;j<4;j++){
      const delay=j*.79,offset=(9.7+4.39*sin(j*4.14))*side
      const length=delay*p.speed+10+j*.68
      const x=p.x+forward*length+north*offset,z=p.z+north*length-forward*offset
      if(isles.some(i=>Math.hypot(i.x-x,i.z-z)<i.r+27)||shoals.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+13))continue
      g.pod.push({x,z,a,age:-delay-.22,v:p.speed*(1.06+.028*j),launch:7.1+1.16*cos(j*3.79)})
    }
    g.nextPod=g.age+33+8*sin(g.t*.25)
  }
  for(let j=g.pod.length-1;j>=0;j--){
    const animal=g.pod[j]
    animal.age+=dt
    const age=animal.age
    if(age<0)continue
    animal.x+=animal.v*dt*sin(animal.a);animal.z+=animal.v*dt*cos(animal.a)
    const air=age-.28
    animal.height=animal.launch*air-4.905*air*air
    animal.pitch=Math.atan2(animal.launch-9.81*air,animal.v)
    if(air>=0&&air<dt||air>=animal.launch/4.905&&air<animal.launch/4.905+dt){
      emit(g,'splash',animal.x,animal.z,.52)
    }
    if(air>2.13)g.pod.splice(j,1)
  }
}
function fade(g,dt){
  g.hold=Math.max(0,g.hold-dt)
  g.shake=Math.max(0,g.shake-dt*1.71);g.red=Math.max(0,g.red-dt*1.53);g.flash=Math.max(0,g.flash-dt*2.36)
  for(const f of g.fx)f.age+=dt
  while(g.fx[0]?.age>2.7)g.fx.shift()
  if(g.sounds.length>32)g.sounds.length=0
}
function trackWake(g,hull){
  // Record the path only in sight. A short history lets a turning escort
  // leave foam behind instead of swinging a straight wake like a rudder.
  if(!hull||hull.hp===0||Math.abs(hull.x-g.p.x)>277||Math.abs(hull.z-g.p.z)>277)return
  const path=hull.track??=[]
  while(path.length&&g.t-path[0].time>3.4)path.shift()
  if(hull.speed>1.66&&(!path.length||distance(path.at(-1),hull)>2.24)){
    path.push({x:hull.x,z:hull.z,a:hull.a,time:g.t})
    if(path.length>19)path.shift()
  }
}
export function tick(g,input={},dt=step){
  g.t+=dt;g.age+=dt;fade(g,dt)
  if(g.outcome){
    g.end+=dt
    const p=g.p
    // Let the last salvos fall and the deck continue to heave, with
    // gameplay already settled. No damage can arrive after a result.
    p.speed*=Math.exp(-dt*2.9);p.yaw*=.88;p.kick*=.95
    for(const s of g.shells){
      s.age+=dt
      if(s.age>=s.time)emit(g,'splash',s.tx,s.tz)
    }
    g.shells=g.shells.filter(s=>s.age<s.time)
    while(g.wake.length&&g.t-g.wake[0].t>3.4)g.wake.shift()
    for(const f of g.foes)if(!f.hp){
      f.sink+=dt*(f.kind==='kraken'?.69:1)
      f.kick=f.kind==='kraken'?sin(g.end*3.9)*.23:f.sink*.58
    }
    if(g.outcome==='sunk')p.sink=g.end*4
    if(g.outcome==='victory'){
      g.storm=Math.max(0,g.storm-dt*.34)
      g.sails+=(1-g.sails)*dt*.86
      const o=g.fallen||hunts[2]
      if(g.end<1.66&&Math.floor(g.end*4)!==Math.floor((g.end-dt)*4)){
        emit(g,'burst',o.x+15*sin(22*g.end),o.z+15*cos(22*g.end))
      }
      if(g.end>=1.66&&g.end-dt<1.66)emit(g,'bell',o.x,o.z)
    }
    floatHull(p,g,dt)
    return
  }
  g.clock+=dt
  if(g.clock<0)return
  seaState(g,dt)
  if(g.fleets)moveFleets(g,dt)
  if(g.rechart||g.age>=g.replan)navigate(g)
  if(g.path.length>1&&(distance(g.p,g.path[0])<10||!blocked(g.p,g.path[1],16)))g.path.shift()
  sail(g,dt,input)
  battle(g,dt,input)
  if(!g.p.hp&&!g.outcome){g.outcome='sunk';emit(g,'burst');return}
  if(g.mode==='story'){collect(g);wildlife(g,dt)}
  else if(g.job)stepTale(g,dt)
  else timing(g)
  const p=g.p
  for(const e of g.foes)if(e.kind==='sloop'||e.kind==='brig')trackWake(g,e)
  for(const f of g.fleets||[])if(!f.taken){
    trackWake(g,f)
    if(!f.active)for(const e of f.wing)trackWake(g,e)
  }
  if(g.job?.boat)trackWake(g,g.job.boat)
  if(p.speed>1&&(!g.wake.length||distance(p,g.wake.at(-1))>.93)){
    g.wake.push({x:p.x,z:p.z,a:p.a,t:g.t,s:p.speed})
  }
  while(g.wake.length&&g.t-g.wake[0].t>3.4)g.wake.shift()
}
