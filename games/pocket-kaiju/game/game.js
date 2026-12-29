import {cities,stages,sizes,meals,clamp,mix,tau,random,object,makeCity} from './world.js'
import {onWater} from './districts.js'
import {indexCity,dynamic,nearby,edge,separate,traffic,dropSpan,launch,punt,trajectory,fracture,tumble,panelFlight,panelStep} from './kinetics.js'
import {shielded,actionable,command,vicinity,ambientHazards,warn,waveSpeed,touchesRay,raceState,runRace,raceStage} from './missions.js'
export const DT=1/60
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const angle=(x,z)=>Math.atan2(x,z)
const diff=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const building=o=>o.type==='tower'||o.type==='house'||o.type==='mark'
export const hostile=o=>['wild','tank','copter','boss'].includes(o.type)
const ammo=o=>['taxi','van','scooter','tank','bin','drum','cone','express','barge'].includes(o.type)
const tones=[0xffdb58,0xff7253,0x83ffde,0xff8bad,0xfff7cd]
const rubble=[0xe5825d,0xffcf8c,0x69b8c8,0x987580,0xfff6e3]
export function newGame(city=0,mode='tour',start=0,skin=0){
  if(mode==='hunt'||mode==='race')start=2
  const world=makeCity(city)
  const g={...world,mode,skin,initial:start,rand:random(city+281),time:0,remaining:mode==='rush'?75:mode==='hunt'?cities[city].challenge:cities[city].time,
    p:{x:0,z:28,y:0,yaw:0,face:0,vx:0,vz:0,stride:0,speed:0,stage:start,size:sizes[start],hp:6,meal:0,
      hurt:0,stomp:0,leap:0,dash:0,fling:0,breath:0,power:-1,cool:0,munch:0,grow:0,reach:0,
      water:0,wet:false,boost:0,wake:0,land:0,lean:0,trailX:0,trailZ:0},
    score:0,receipt:[0,0,0,0],combo:0,chain:0,best:0,bonus:1,found:0,count:0,knocks:0,odometer:0,
    events:[],rings:[],bits:[],shots:[],warnings:[],falls:[],effects:[],foes:[],texts:[],scars:[],prints:[],flashes:new Set(),
    secured:0,swam:0,collisions:0,chainHits:0,lastHint:-5,wrecks:[],panes:[],punts:0,spans:0,
    next:0,boss:null,spawn:0,mutation:false,end:'',endTime:0,shake:0,stop:0,
    note:'',noteTime:0,walking:0,stomps:0,flings:0,uses:0,revived:false}
  if(mode==='free'&&start>=2||mode==='hunt')g.p.power=0
  if(mode==='hunt'){
    g.pin=nearestStar(g)
    announce(g,'Run through all three gold circles',2.5)
  }
  if(mode==='race'){
    g.race=raceState(city)
    g.p.power=0;g.p.face=g.p.yaw=Math.PI
    // Keep souvenirs and campaign objectives out of the race.
    for(const o of [...g.stars,...g.nodes])o.dead=true
  }
  indexCity(g)
  return g
}
// A new arena is rebuilt from the city's authored plan. Only the clock,
// mutation, remaining hearts and the next round's perk travel with Mochi.
const arenas=[[0,-6],[-32,-43],[-35,-42],[-35,-79],[-106,-16],[36,6],[77,22],[-36,17],[-117,5]]
export function duel(power,skin=0,prev=null,perk=-1){
  if(!Number.isInteger(power)||power<0||power>2)throw Error('Choose a mutation')
  if(prev&&(!prev.circuit||prev.end!=='win'||prev.p.hp<=0||prev.city>=cities.length-1||![0,1,2].includes(perk)))throw Error('Finish this arena first')
  const city=prev?prev.city+1:0
  const g=newGame(city,'duel',4+Math.floor(city/3),skin),p=g.p
  const [x,z]=arenas[city]
  p.x=x;p.z=z;p.yaw=p.face=Math.PI;p.power=prev?prev.p.power:power
  if(prev)p.hp=Math.min(6,prev.p.hp+(perk===0?3:perk===1?1:0))
  g.circuit={
    elapsed:prev?prev.circuit.elapsed+prev.time:0,
    dodges:prev?prev.circuit.dodges:0,
    shield:!!prev&&perk===1,haste:!!prev&&perk===2,
    counter:0,lock:0,round:city+1
  }
  g.remaining=41+city*2.5
  // Arena fights have their own progression. No souvenir or patrol farming.
  for(const o of [...g.nodes,...g.stars])o.dead=true
  summon(g)
  const offset=p.size*.664
  g.boss.x=clamp(g.boss.x+offset,-g.X+7,g.X-7)
  g.boss.z+=p.size*.146
  g.boss.wait=.56
  g.boss.spawn=.95
  g.boss.max=g.boss.hp=Math.round(g.boss.max*1.13)
  return g
}
function nearestStar(g){
  let best=Infinity,index=null
  for(let i=0;i<3;i++){
    const star=g.objects[1+i],d=dist(star,g.p)
    if(!star.dead&&d<best){best=d;index=i}
  }
  return index
}
export function announce(g,msg,t=2){g.note=msg;g.noteTime=t}
function pop(g,o,text,color='#fff5aa',rise=0){
  if(g.texts.length>=9)g.texts.shift()
  g.texts.push({x:o.x,y:rise||Math.min(o.h||0,g.p.size)+g.p.size*.12,z:o.z,text,color,t:.94})
}
function emit(g,sound,power=1){
  if(g.events.length<60)g.events.push({sound,power})
}
function shock(g,x,z,r,color=0xfff8b2,duration=.42){
  if(g.rings.length<30)g.rings.push({x,z,r,color,t:0,duration})
}
function imprint(g,x,z,width,foot=false){
  if(g.prints.length>=32)g.prints.shift()
  g.prints.push({x,z,width,foot,yaw:g.p.face,t:g.time})
}
function blast(g,x,z,y,scale,n,colors=tones,style=0){
  const r=g.rand
  for(let i=0;i<n;i++){
    if(g.bits.length>258)g.bits.splice(0,24)
    const a=r()*tau,s=scale*(.25+r()),v=s*(style===1?1.85:style===4?1.7:2.7)
    const radius=style===4?scale*.697+s*.22:s*.22
    g.bits.push({x:x+Math.sin(a)*radius,z:z+Math.cos(a)*radius,y:y+r()*s*.3,
      vx:v*Math.sin(a),vz:v*Math.cos(a),vy:scale*(1+r()*3.1)*(style===4?.71:1),gravity:scale*8.7,
      size:style===1?Math.min(4.2,s*.194):s*.126,color:colors[Math.floor(r()*colors.length)],a,t:.52+r()*.68,style,bounce:0})
  }
}
function kick(g,s){
  g.shake=Math.max(g.shake,s)
  if(s>.46)g.stop=Math.max(g.stop,s>.85?.06:.033)
}
function award(g,o,chain){
  const p=g.p
  g.count++
  g.combo=g.chain>0?g.combo+1:1
  g.chain=2.8;g.best=Math.max(g.combo,g.best)
  g.bonus=Math.min(5,1+Math.floor(g.combo/6))
  const points=o.value*g.bonus
  g.score+=points
  g.receipt[o.type==='charm'?3:hostile(o)?2:building(o)||o.type==='bridge'?1:0]+=points
  if(g.race){
    g.race.meter=clamp(g.race.meter+Math.min(.019,.002+o.food*.001))
    return
  }
  if(g.circuit)return
  if(o.type==='charm'){
    g.found|=1<<o.variant
    announce(g,cities[g.city].finds[o.variant]+(g.mode==='hunt'?'':'  •  +'+points))
    emit(g,'find')
    p.hp=Math.min(6,p.hp+2)
  }
  if(g.mode!=='hunt'&&(o.value>=90||g.combo%6===0||g.time<4&&g.combo%2))pop(g,o,(chain?'Chain!  ':'')+'+'+points)
  if(o.type==='wild'||o.type==='tank'&&p.hp<3)p.hp=Math.min(6,p.hp+1)
  if(p.stage===sizes.length-1)return
  if(g.mode==='hunt'){
    if(o.type==='charm'){
      g.pin=nearestStar(g)
      p.meal=meals[p.stage];p.grow=0
      grow(g)
    }
    return
  }
  const food=o.food*(o.min<p.stage-1?.12:o.min<p.stage?.66:1)*(chain?.53:1)
  p.meal+=food
  grow(g)
}
function grow(g){
  const p=g.p
  if(p.meal<meals[p.stage]||p.grow>0)return
  p.meal=0;p.stage++;p.grow=.96
  p.hp=Math.min(6,p.hp+1)
  emit(g,'grow',p.stage)
  shock(g,p.x,p.z,p.size*2.3,0x61ffe2,.55)
  blast(g,p.x,p.z,p.size*.65,p.size,23)
  announce(g,stages[p.stage]+'  •  '+sizes[p.stage]+' m',1.65)
  if(p.stage===2&&p.power===-1){
    if(g.mode==='rush'||g.mode==='free')p.power=0
    else g.mutation=true
  }
  if(p.stage===6){
    p.hp=6
    for(let i=0;i<3;i++)shock(g,p.x,p.z,28+i*24,[0xffe975,0x32eae1,0xff80b7][i],.58+i*.21)
  }
}
function secure(g,o){
  if(o.dead||!actionable(g,o))return
  const cfg=cities[g.city],p=g.p
  o.dead=true;g.secured++
  p.hp=Math.min(6,p.hp+1)
  p.boost=o.kind==='race'?6:2.4
  p.cool=0
  award(g,o,false)
  emit(g,o.kind==='bell'?'bell':'find')
  blast(g,o.x,o.z,o.h*.37,Math.max(5,p.size*.28),26)
  shock(g,o.x,o.z,o.r*3,0x5affdb,.71)
  if(o.kind==='bell'&&g.mode==='tour'){
    // The bell's echo survives the disappearance of its source.
    warn(g,{x:o.x,z:o.z,y:0,h:o.h},'wave',o.x,o.z,88,.84,0,{speed:38,c:0xffc550})
  }
  if(g.nodes.length===g.secured){
    announce(g,cfg.mark+' shield down!'+(p.stage<4?'  •  Grow to 21 m':''),3)
    shock(g,g.mark.x,g.mark.z,43,0x72fcff,1.06)
  }else announce(g,cfg.target+'  '+g.secured+' / '+g.nodes.length+(o.kind==='race'?'  •  Speed boost!':o.kind==='bell'?'  •  Jump the echo!':'  •  Power ready'),2.3)
}
function breakObject(g,o,chain=false,x=g.p.x,z=g.p.z){
  if(o.dead)return
  if(o.type==='node')return secure(g,o)
  o.dead=true
  if(chain)g.chainHits++
  const p=g.p
  if(building(o)){
    g.knocks++
    fracture(o,x,z)
    g.falls.push(o)
    blast(g,o.x,o.z,.6,o.r,14,rubble,1)
    emit(g,'split')
    if(dist(o,p)<p.size*1.6+34)kick(g,.55)
  }else if(o.type==='drum'){
    shock(g,o.x,o.z,5.6,0xff8231)
    blast(g,o.x,o.z,.6,1.7,11,[0xff6b2e,0xffbf28,0xfff3aa],1)
    g.effects.push({type:'boom',t:.105,x:o.x,z:o.z,r:5.6,stage:p.stage})
    emit(g,'boom');kick(g,.38)
  }else if(o.type==='silo'){
    const r=o.district==='lava'?15:12.5
    shock(g,o.x,o.z,r,0xff983b)
    blast(g,o.x,o.z,2,5,25,[0xff8623,0xfed370,0xfff9d6],1)
    g.effects.push({type:'boom',t:.21,x:o.x,z:o.z,r,stage:Math.max(3,p.stage)})
    emit(g,'boom')
  }else if(hostile(o)){
    const boss=o.type==='boss'
    blast(g,o.x,o.z,o.y+o.h*.45,o.h,boss?60:16,tones,1)
    shock(g,o.x,o.z,o.h*1.4,0xff9466)
    emit(g,boss?'win':'boom')
    kick(g,boss?1:.48)
  }else if(!chain&&p.stage>=2&&(p.land>.174||p.dash>0)&&g.wrecks.length<10&&['taxi','van','express','barge'].includes(o.type)){
    g.wrecks.push(punt(p,o,x,z));g.punts++
    blast(g,o.x,o.z,o.h*.46,o.h*.61,5,[0xdeffff,0x94d6ff,0xffffb2])
    emit(g,'crunch')
  }else{
    if(o.r>p.size*.035)blast(g,o.x,o.z,o.h*.42,Math.min(o.h,3),o.value>20?7:4)
    p.munch=.21
    emit(g,o.value>20?'crunch':'eat',Math.min(4,g.combo%7))
  }
  award(g,o,chain)
}
function hit(g,o,damage,stage,chain=false,x=g.p.x,z=g.p.z){
  if(g.mode==='hunt'&&o.type==='charm')return
  if(o.dead||o.submerged||o.min>stage||o.spawn>0||o.type==='mark'&&(g.p.stage<4||shielded(g)))return
  if(o.type==='node'&&(!actionable(g,o)||o.kind!=='relay'&&o.kind!=='mirror'||g.p.stage<2))return
  if(o.type==='boss'){
    if(g.circuit&&damage===6&&!chain&&o.move>0){
      o.move=0;o.stun=1.36
      emit(g,'split')
    }
    if(o.move>0||o.guard>0||chain&&o.flash>0)return
    if(o.hp>o.max/2&&o.hp-damage<=o.max/2){
      announce(g,cities[g.city].boss+'  •  Overdrive!',1.4)
      shock(g,o.x,o.z,28,0xff4561,.62);o.wait=.77;emit(g,'boss');o.guard=.81
    }
  }
  if(building(o))o.before=o.hp
  o.hp-=damage
  if(o.hp<=0)return breakObject(g,o,chain,x,z)
  o.flash=.19
  g.flashes.add(o)
  if(o.w){
    blast(g,o.x,o.z,o.h*o.hp/o.max,o.r,13,rubble,1)
    if(g.panes.length<=22)for(const side of [-1,1])
      g.panes.push(panelFlight(o,x,z,side,cities[g.city].walls[o.variant]))
  }else blast(g,o.x,o.z,o.y+o.h*.54,Math.min(o.h,8)*.47,9,rubble,1)
  emit(g,'crack')
  if(o.type==='boss'){
    if((g.city===1||g.city===6||g.city===7)&&damage>=3)o.grounded=2.1
    o.stun=Math.max(o.stun,.14)
    pop(g,o,'−'+damage,'#ffdf65',o.y+o.h)
  }
}
function area(g,x,z,r,damage,stage,chain=false,direction=null){
  for(const o of nearby(g,x,z,r)){
    if(o.dead||o.min>stage||o.submerged)continue
    const d=Math.hypot(o.x-x,o.z-z)
    if(o.w?edge(o,o.x-x,o.z-z)>r:d>r+o.r)continue
    if(direction!==null&&d>o.r+.4*g.p.size&&Math.abs(diff(angle(o.x-x,o.z-z)-direction))>.64)continue
    if(o.y>r*.69&&o.type==='copter')continue
    hit(g,o,damage+(stage>o.min&&o.type!=='boss'?2:0),stage,chain,x,z)
  }
}
function hurt(g,src,damage=1){
  const p=g.p
  if(p.hurt>0||g.mode==='free'||g.end)return
  const d=g.circuit
  if(p.dash>0||p.y>p.size*.13){
    // Crossing a live hitbox matters. Jumping during the warning alone
    // gives no bonus. Lock repeated contacts from a single passing beam.
    if(d&&d.lock<=0){
      d.dodges++;d.counter=2.12;d.lock=1.18
      p.cool=Math.max(0,p.cool-1.1)
      emit(g,'bell');shock(g,p.x,p.z,p.size*.86,0x58ffdb,.55)
      announce(g,p.leap>0?'Clean dodge!  •  Counter on landing':'Clean dodge!  •  Stomp to counter',1.33)
    }
    return
  }
  if(d?.shield){
    d.shield=false;p.hurt=.92
    emit(g,'crack');shock(g,p.x,p.z,p.size,0x86e9ff,.62)
    announce(g,'Shield blocked a hit',1.32)
    return
  }
  p.hp=Math.max(0,p.hp-damage)
  p.hurt=1.22
  const a=angle(p.x-src.x,p.z-src.z)
  p.vx+=Math.sin(a)*p.size*2;p.vz+=Math.cos(a)*p.size*2
  g.combo=0;g.chain=0;g.bonus=1
  kick(g,.62);emit(g,'hurt')
  pop(g,p,'−'+damage,'#ff989c',p.size)
}
function target(g,x,z,range,aim,strict,visited){
  let near=null,cost=Infinity
  for(const o of nearby(g,x,z,range)){
    if(o.dead||o.submerged||o.min>g.p.stage+1||o.spawn>0||o.r<.3||visited?.has(o)||o.type==='mark'&&(g.p.stage<4||shielded(g)))continue
    if(o.type==='node'&&(!actionable(g,o)||!['relay','mirror'].includes(o.kind)))continue
    const d=Math.hypot(x-o.x,z-o.z)
    if(d-o.r>range)continue
    const delta=Math.abs(diff(angle(o.x-x,o.z-z)-aim))
    if(strict&&delta>.62)continue
    const rank=d/range+.37*delta-(o.type==='boss'?2.25:o.type==='node'||o.type==='mark'?2.11:hostile(o)?1.48:building(o)?1.04:o.type==='drum'?.6:0)
    if(rank<cost){near=o;cost=rank}
  }
  return near
}
export function findAmmo(g){
  if(g.mode==='hunt'||g.race)return null
  let near=null,d=g.p.size*1.36+.84
  for(const o of nearby(g,g.p.x,g.p.z,d))if(!o.dead&&!o.submerged&&ammo(o)&&o.min<=g.p.stage&&o.r>=g.p.size*.016){
    const a=dist(o,g.p)
    if(a<d){near=o;d=a}
  }
  return near
}
function fling(g,input){
  const p=g.p,a=findAmmo(g)
  if(g.race){
    if(g.race.meter<.5)return
    g.race.meter-=.5
    p.dash=.395;p.fling=1.12
    p.dashYaw=input.aim??(Math.hypot(input.x||0,input.z||0)>.16?angle(input.x||0,input.z||0):p.yaw)
    g.flings++
    emit(g,'dash')
    return
  }
  p.fling=.87;p.reach=.3;g.flings++
  let yaw=input.aim??(p.speed>.1?p.yaw:Math.PI)
  const range=clamp(p.size*5.2+5,7,83)
  if(a){
    a.dead=true;award(g,a,false)
    const o=target(g,p.x,p.z,range,yaw,input.aim!=null)
    if(o)yaw=angle(o.x-p.x,o.z-p.z)
    p.yaw=yaw
    g.shots.push(launch(p,a,o,range,yaw))
    emit(g,'fling')
  }else{
    p.dash=.235;p.dashYaw=input.aim??p.yaw
    emit(g,'dash')
  }
}
function special(g){
  const p=g.p
  if(p.power<0||p.cool>0)return
  g.uses++;p.cool=[6,6.5,7][p.power]*(g.circuit?.haste?.59:1)
  const o=target(g,p.x,p.z,p.size*3.5,p.yaw,false)
  if(o&&p.speed<.18)p.yaw=angle(o.x-p.x,o.z-p.z)
  p.breath=[1.24,1.6,.54][p.power]
  p.next=0
  emit(g,['fire','wind','zap'][p.power])
}
function cast(g,dt){
  const p=g.p,r=p.size
  if(p.power===1){
    for(const o of nearby(g,p.x,p.z,r*2.2))if(!o.dead&&!building(o)&&o.type!=='boss'&&o.type!=='node'&&o.min<=p.stage&&dist(o,p)<r*2.2){
      dynamic(g,o)
      o.route=null
      o.x=mix(o.x,p.x,dt*3);o.z=mix(o.z,p.z,dt*3)
    }
  }
  p.next-=dt
  if(p.next>0)return
  p.next=p.power===0?.29:.49
  if(p.power===0){
    area(g,p.x,p.z,r*3.1,1,p.stage+1,false,p.yaw)
    for(let i=1;i<=6;i++)blast(g,p.x+Math.sin(p.yaw)*r*i*.46,p.z+Math.cos(p.yaw)*r*i*.46,r*.49,r*.27,4,[0xffff80,0xff732f,0xffb428])
  }else if(p.power===1){
    area(g,p.x,p.z,r*1.67,1,p.stage)
    shock(g,p.x,p.z,r*2,0x50ffd9,.57)
  }else{
    const visited=new Set()
    let from=p
    for(let i=0;i<9;i++){
      const t=target(g,from.x,from.z,r*2.1,p.yaw,false,visited)
      if(!t)break
      visited.add(t)
      g.effects.push({type:'arc',x:from.x,z:from.z,y:from.y+(from.h||p.size)*.75,b:t,t:.31})
      hit(g,t,2,p.stage+1,i>0,from.x,from.z)
      from=t
    }
    kick(g,.44);shock(g,p.x,p.z,r,0xd59aff)
  }
}
function finish(g,state){
  if(g.end)return
  g.end=state
  g.mutation=false
  g.p.face=0
  emit(g,state==='win'?'win':state==='time'?'find':'lost')
}
function splash(g,r){
  const {x,z,size}=g.p
  shock(g,x,z,r,0x8cf9ff,.59)
  blast(g,x,z,-.3,clamp(size*.52,.75,13),12,[0x72f6ff,0xaffcff,0xe9fcff],3)
  emit(g,'splash')
}
function deckImpact(g,x,z,r,force,chain=false){
  // Timed routes retain their authored crossings for both competitors.
  if(g.race||g.mode==='hunt'||g.end||force<1)return
  for(const q of g.bridges){
    if(q.broken)continue
    const gap=edge(q,x-q.x,z-q.z)
    if(gap>r)continue
    q.stress=(q.stress||0)+(gap>r*.61?1:force)
    const u=clamp(x,q.x-q.w*.469,q.x+q.w*.469),v=clamp(z,q.z-q.d*.469,q.z+q.d*.469)
    if(q.stress<2){
      emit(g,'crack')
      blast(g,u,v,.47,4,14,rubble,1)
      if(!chain)pop(g,{x:u,z:v},'Cracked!', '#ffca84')
      continue
    }
    const cars=dropSpan(g,q)
    for(const car of cars){
      breakObject(g,car,true,x,z)
      shock(g,car.x,car.z,6,0x8cf9ff,.68)
    }
    const span=q.ns?q.d:q.w
    g.spans++
    award(g,{type:'bridge',x:q.x,z:q.z,h:3,min:3,value:230,food:13},chain)
    emit(g,'split')
    if(Math.hypot(q.x-g.p.x,q.z-g.p.z)<span+41)kick(g,.84)
    for(const side of [-1,1]){
      const a=q.x+(q.ns?0:side*span*.184),b=q.z+(q.ns?side*span*.184:0)
      blast(g,a,b,.45,5.77,12,[0xc8e4f8,0xffb857,0x427783,0xb4a3b6],1)
      shock(g,a,b,12,0x8cf9ff,1.12)
    }
  }
}
function move(g,input,dt){
  const p=g.p
  if(g.circuit){
    // A stomp committed inside the counter window keeps its charge all
    // the way to the street, including the end of a long Leviathan leap.
    if(!p.leap)g.circuit.counter=Math.max(0,g.circuit.counter-dt)
    g.circuit.lock=Math.max(0,g.circuit.lock-dt)
  }
  for(const name of ['hurt','stomp','dash','fling','cool','munch','reach','grow','breath','boost','land','wake'])p[name]=Math.max(0,p[name]-dt)
  grow(g)
  p.size=mix(p.size,sizes[p.stage],1-Math.exp(-dt*4.1))
  const {x=0,z=0}=input,n=Math.hypot(x,z)
  const v=[3.8,5.8,9,13,18,24,34][p.stage]*(p.boost>0?1.54:1)*(1-p.water*clamp(.36-p.stage*.057,.064,.36))
  if(n>.08){
    p.yaw+=diff(angle(x,z)-p.yaw)*(1-Math.exp(-dt*18))
    g.walking+=dt
  }
  if(input.fling&&p.fling<=0)fling(g,input)
  if(input.power)special(g)
  if(input.stomp&&p.stomp<=0){
    p.stomp=(.9+p.stage*.038)*(g.circuit?.haste?.76:1)
    p.leap=p.airtime=.308+.018*p.stage
    p.gravity=p.size*3.18/p.airtime**2
    p.vy=p.airtime*.5*p.gravity
    if(g.circuit?.counter>0)announce(g,'Counter on landing',p.airtime+.1)
    g.stomps++
    emit(g,'jump')
  }
  if(p.leap>0){
    p.leap=Math.max(0,p.leap-dt)
    p.y+=(p.vy-.5*p.gravity*dt)*dt
    p.vy-=p.gravity*dt
    if(!p.leap||p.y<=0){
      p.y=p.leap=0;p.land=.21
      const radius=p.size*1.22+.97
      if(p.wet)splash(g,radius)
      else shock(g,p.x,p.z,radius)
      for(const o of g.nodes)if(vicinity(g,o,'stomp'))secure(g,o)
      if(p.stage>=3)deckImpact(g,p.x,p.z,p.size*.482,p.stage-2)
      const counter=g.circuit?.counter>0
      if(counter){
        g.circuit.counter=0
        announce(g,'Counter-stomp!',.95)
        shock(g,p.x,p.z,radius*1.74,0x65ffde,.59)
        emit(g,'zap')
      }
      area(g,p.x,p.z,counter?radius*1.74:radius,counter?6:p.stage>=3?2:1,p.stage)
      if(!p.wet){
        if(p.stage>=2)imprint(g,p.x,p.z,Math.min(p.size*1.73,42))
        blast(g,p.x,p.z,0,p.size*.58,15,[0xffdea4,0x947989,0xf6b267],4)
      }
      emit(g,'stomp',p.stage);kick(g,.4+.087*p.stage)
    }
  }
  if(p.breath>0)cast(g,dt)
  const a=1-Math.exp(-dt*((n>.1?12:15)-.48*p.stage-p.water*3.2-(p.y>0?2:0)))
  p.vx=mix(p.vx,x*v/Math.max(1,n),a);p.vz=mix(p.vz,z*v/Math.max(1,n),a)
  if(p.dash>0){
    p.vx=Math.sin(p.dashYaw)*v*2.45;p.vz=Math.cos(p.dashYaw)*v*2.45
  }
  p.face+=diff((n>.08||p.breath>0||p.reach>0?p.yaw:0)-p.face)*(1-Math.exp(-dt*8.3))
  const oldX=p.x,oldZ=p.z
  p.x+=p.vx*dt;p.z+=p.vz*dt
  let tip=false
  for(const o of nearby(g,p.x,p.z,p.size*.66+7)){
    if(o.dead||o.submerged)continue
    let dx=p.x-o.x,dz=p.z-o.z
    if(o.type==='node'){
      if(vicinity(g,o,'walk'))secure(g,o)
      else if(actionable(g,o)&&dist(p,o)<p.size+9&&g.time-g.lastHint>4){
        announce(g,p.stage<2?'Grow to Bruiser size first':cities[g.city].brief,2.7)
        g.lastHint=g.time
      }
      continue
    }
    if(g.mode==='hunt'&&o.type==='charm'){
      if(Math.hypot(dx,dz)<4.5+p.size*.22)breakObject(g,o)
      continue
    }
    if(o.w){dx-=clamp(dx,-o.w*.5,o.w*.5);dz-=clamp(dz,-o.d*.5,o.d*.5)}
    const d=Math.hypot(dx,dz),r=(o.w?0:o.r)+p.size*.38
    if(d>r+.23+p.size*(o.type==='boss'?.47:.16))continue
    if(g.race&&p.dash>0&&o.type!=='mark'){
      breakObject(g,o);continue
    }
    if(o.type==='mark'&&shielded(g)){
      if(g.time-g.lastHint>4){announce(g,cities[g.city].brief,3.1);g.lastHint=g.time}
    }else if(!hostile(o)&&p.stage>=o.min&&(!building(o)?o.hp===1||p.stage>o.min:o.type!=='mark'&&p.stage>=o.min+2)){
      breakObject(g,o);continue
    }
    if(o.type==='boss'&&o.spawn<=0&&o.move<=0&&!p.dash){
      const gap=o.r+p.size*.672
      if(d<gap&&d>.0001)separate(p,o,dx,dz,d,Math.min(gap,d+p.size*dt*1.78))
    }
    if(d>=r||o.type==='copter'||o.type==='boss'||o.type==='wild'||p.y>o.h)continue
    if(o.min<=p.stage&&p.dash>0&&!o.flash){hit(g,o,1,p.stage);continue}
    if(o.min<=p.stage)tip=true
    separate(p,o,dx,dz,d,r)
  }
  g.blocked=tip
  p.x=clamp(p.x,-g.X+1,g.X-1);p.z=clamp(p.z,-g.Z+1,g.Z-1)
  const wet=onWater(g,p.x,p.z)
  if(p.wet!==wet&&!p.y)splash(g,p.size+1.5)
  p.wet=wet;p.water=mix(p.water,wet?1:0,dt*8)
  const step=Math.hypot(p.x-oldX,p.z-oldZ)
  g.odometer+=step;p.speed=clamp(step/(v*dt))
  if(g.waypoint&&dist(g.waypoint,p)<p.size*.32+2.5){
    g.waypoint=null;announce(g,'Waypoint reached',1.4);emit(g,'find')
  }
  p.lean=mix(p.lean,clamp((p.vx*Math.cos(p.face)-p.vz*Math.sin(p.face))/v,-1,1),dt*9)
  p.trailX=mix(p.trailX,p.vx/v,dt*4);p.trailZ=mix(p.trailZ,p.vz/v,dt*4)
  if(wet){
    g.swam+=step
    if(p.wake<=0&&p.speed>.29&&p.y===0){
      p.wake=.24
      shock(g,p.x,p.z,p.size*.77+1.3,0xb3fcff,.62)
    }
  }
  const stride=p.stride
  p.stride+=Math.min(.39,step/Math.pow(p.size,.68)*3.62)
  if(p.stage>=2&&Math.floor(stride/Math.PI)!==Math.floor(p.stride/Math.PI)&&p.y===0){
    emit(g,wet?'splash':'step',p.stage)
    if(p.stage>=4&&!wet){
      const foot=Math.cos(p.stride)*p.size*.134
      const x=p.x+Math.cos(p.face)*foot,z=p.z-Math.sin(p.face)*foot
      shock(g,x,z,p.size*.235,0xffda98,.31)
      imprint(g,x,z,p.size*.341,true)
    }
  }
}

export function summon(g){
  if(g.boss&&!g.boss.dead)return
  if(g.boss){
    g.objects.splice(g.objects.indexOf(g.boss),1)
    g.grid.moving=g.grid.moving.filter(o=>o!==g.boss)
    g.foes=g.foes.filter(o=>o!==g.boss)
  }
  const p=g.p
  const away=Math.max(39,p.size*1.17)
  const boss=object('boss',clamp(p.x+12,-g.X+10,g.X-10),clamp(p.z+(p.z<-g.Z+away+18?away:-away),-g.Z+8,g.Z-8),0,g.city)
  boss.spawn=1.2;boss.stun=0;boss.wait=1.58;boss.move=0;boss.turn=0;boss.guard=0
  boss.max=boss.hp=cities[g.city].bossHP||[28,32,38][g.city]
  g.boss=boss;g.objects.push(boss);g.foes.push(boss);dynamic(g,boss)
  announce(g,cities[g.city].hint,4.2)
  emit(g,'boss')
}
function spawn(g){
  if(g.mode==='free'||g.mode==='hunt'||g.race||g.circuit||g.p.stage<2)return
  const p=g.p
  if(g.mode==='tour'&&g.mark.dead&&!g.boss)summon(g)
  if(g.next>g.time||g.boss)return
  const i=g.spawn++
  g.next=g.time+Math.max(3.2,6.8-p.stage*.67)
  if(g.foes.filter(o=>!o.dead).length>=5)return
  const kind=['tank','wild','copter','tank','copter','wild'][i%6]
  const a=(i*2.4+2.4),d=13+p.size*1.7
  const o=object(kind,clamp(p.x+Math.sin(a)*d,-g.X+4,g.X-4),clamp(p.z+Math.cos(a)*d,-g.Z+4,g.Z-4),a,i%3)
  o.wait=2.65;o.stun=0;o.spawn=.75;o.turn=0
  if(kind==='copter')o.y=5.8
  if(kind==='wild'){o.r*=p.stage*.42;o.h*=p.stage*.42}
  g.foes.push(o);g.objects.push(o);dynamic(g,o)
  if(i===0)announce(g,'Tank patrol  •  Dodge the red circles')
}
function enemy(g,o,dt){
  if(o.dead)return
  const p=g.p,boss=o.type==='boss',ranged=o.type==='tank'||o.type==='copter'
  o.clock+=dt
  if(boss){
    o.guard=Math.max(0,o.guard-dt)
    const overlap=clamp((Math.abs(o.z-p.z)-Math.abs(o.x-p.x)*1.13)/p.size)
    o.framing=mix(o.framing??overlap,overlap,dt*3.14)
    const tell=g.warnings.find(w=>w.o===o&&w.t>=0)
    o.wind=tell?clamp(tell.t/tell.D):0
    // Keep both silhouettes apart during the tell, even at 76 metres.
    o.h=mix(o.h,Math.max(21,p.size*.78),dt*3)
    o.r=o.h*.394
    if(o.move<=0&&o.spawn<=0&&!g.warnings.some(w=>w.o===o)){
      const dx=o.x-p.x,dz=o.z-p.z
      const gap=o.r+p.size*.68
      if(Math.hypot(dx,dz)<gap){
        const a=Math.atan2(dx||.08,dz)
        o.x=clamp(p.x+Math.sin(a)*gap,-g.X,g.X)
        o.z=clamp(p.z+Math.cos(a)*gap,-g.Z,g.Z)
      }
    }
  }
  if(o.spawn>0){o.spawn-=dt;return}
  if(o.stun>0){o.stun-=dt;return}
  o.wait-=dt
  if(o.move>0){
    o.move-=dt
    const k=clamp(1-o.move/.53)
    o.x=mix(o.ox,o.tx,k);o.z=mix(o.oz,o.tz,k)
    if(dist(p,o)<(o.lane||o.r)+p.size*.19)hurt(g,o,boss?2:1)
    if(o.move<=0){o.stun=boss?1.27:.51;shock(g,o.x,o.z,o.r*1.45)}
    return
  }
  if(g.warnings.some(w=>w.o===o))return
  const d=dist(o,p)
  o.yaw=angle(p.x-o.x,p.z-o.z)
  const moth=boss&&(g.city===1||g.city===6||g.city===7)
  if(moth){o.grounded=Math.max(0,(o.grounded||0)-dt);o.y=mix(o.y,o.grounded>0?0:8+Math.sin(o.clock*2)*4,dt*6)}
  const range=(ranged?12:moth?18:boss?10:2.3)+p.size*(boss?.89:.43)
  const speed=boss?Math.max(11,p.size*.38):ranged?6:7
  if(d>range||ranged&&d<range*.63){
    const v=(d<range?-1:1)*dt*speed
    o.x=clamp(o.x+Math.sin(o.yaw)*v,-g.X,g.X)
    o.z=clamp(o.z+Math.cos(o.yaw)*v,-g.Z,g.Z)
  }else if(moth||o.type==='copter'){
    o.x=clamp(o.x+Math.cos(o.yaw)*dt*6,-g.X+3,g.X-3);o.z=clamp(o.z-Math.sin(o.yaw)*dt*6,-g.Z+3,g.Z-3)
  }
  if(o.wait>0||d>range*2.4)return
  o.turn++
  o.wait=(boss?3.77:ranged?5.9:4.9)-(boss&&o.hp<o.max*.5?.69:0)
  if(boss)emit(g,'alarm')
  if(boss&&g.city>=3){
    command(g,o)
    o.wait+=g.city===6?.28:.59
  }else if(boss&&g.city===2&&o.turn%2===1){
    warn(g,o,'wave',o.x,o.z,94,1.26)
    announce(g,'Stomp to jump the wave!',1.38)
  }else if(moth||ranged||boss&&g.city===0&&o.turn%3===0){
    const n=boss?moth?6:4:o.type==='copter'?3:1
    for(let i=0;i<n;i++){
      const a=i*2.34+o.turn,r=i?(boss?17:4.7):0
      warn(g,o,'bomb',p.x+Math.cos(a)*r,p.z+Math.sin(a)*r,boss?11:2+p.size*.13,boss?1.4:1.13,i*.21)
    }
  }else{
    const r=boss?o.r*.94:o.r+1.4
    const x=clamp(p.x+Math.sin(o.yaw)*r*1.6,-g.X,g.X),z=clamp(p.z+Math.cos(o.yaw)*r*1.6,-g.Z,g.Z)
    warn(g,o,'lane',x,z,r,boss?1.46:1.06)
  }
  if(g.circuit)o.wait*=.87
}
function strikes(g,dt){
  g.warnings=g.warnings.filter(w=>{
    w.t+=dt
    if(w.o.dead)return false
    if(w.t<w.D)return true
    if(w.type==='beam'){
      if(w.t-w.D<dt)emit(g,'zap')
      if(touchesRay(w,g.p))hurt(g,w)
      return w.t-w.D<w.sustain
    }
    if(w.type==='feather'){
      const k=clamp((w.t-w.D)/w.sustain)
      if(k<.023)emit(g,'fling')
      if(Math.hypot(g.p.x-mix(w.sx,w.x,k),g.p.z-mix(w.sz,w.z,k))<w.r+g.p.size*.15)hurt(g,w)
      return k<1
    }
    if(w.type==='wave'){
      const d=(w.t-w.D)*waveSpeed(w)
      if(w.t-w.D<dt){emit(g,'boom');kick(g,.41)}
      if(Math.abs(dist(w,g.p)-d)<2)hurt(g,w,2)
      return d<w.r
    }
    if(w.type==='lane'){
      Object.assign(w.o,{move:.53,stun:0,lane:w.r,ox:w.o.x,oz:w.o.z,tx:w.x,tz:w.z,yaw:angle(w.x-w.o.x,w.z-w.o.z)})
      emit(g,'dash')
    }else{
      if(dist(w,g.p)<w.r+.1*g.p.size)hurt(g,w.o)
      shock(g,w.x,w.z,w.r,0xff654d)
      blast(g,w.x,w.z,.25,w.r*.81,12,[0xff5b38,0xffae43,0xffe092],1)
      emit(g,'bomb')
    }
    return false
  })
  g.shots=g.shots.filter(s=>{
    const struck=trajectory(g,s,dt)
    if(!struck)return true
    if(struck==='skip'){
      shock(g,s.x,s.z,s.r*.75,0xffdc74,.3)
      emit(g,'tick');return true
    }
    if(typeof struck==='object'){
      hit(g,struck,3,s.stage+1,false,s.x-s.vx*.04,s.z-s.vz*.04)
      g.collisions++
    }
    area(g,s.x,s.z,s.r,2,s.stage+1,true)
    shock(g,s.x,s.z,s.r,0xffbd48);blast(g,s.x,s.z,s.y,s.r,14,rubble,1)
    emit(g,'boom');kick(g,.47)
    return false
  })
}
function debris(g,dt){
  for(const q of g.bridges)if(q.broken&&!q.splashed&&g.time-q.breakTime+g.endTime>.45){
    q.splashed=true
    const span=q.ns?q.d:q.w
    for(let j=-1;j<=1;j++){
      const x=q.x+(q.ns?0:j*span*.279),z=q.z+(q.ns?j*span*.279:0)
      blast(g,x,z,-.35,j?6.88:9,11,[0xc4fafb,0x8cecfe,0xf0fcff],3)
      shock(g,x,z,17,0xb3fcff,.91)
    }
    emit(g,'splash')
    if(Math.hypot(q.x-g.p.x,q.z-g.p.z)<span+41){emit(g,'collapse');kick(g,.57)}
  }
  for(let i=g.wrecks.length-1;i>=0;i--){
    const car=g.wrecks[i]
    const hitBody=trajectory(g,car,dt)
    if(!hitBody)continue
    if(hitBody==='skip'){
      emit(g,'tick')
      car.spin*=-.56
      blast(g,car.x,car.z,.18,car.r*.48,5)
      continue
    }
    if(typeof hitBody==='object'&&!g.end&&hitBody.type!=='boss'&&hitBody.type!=='mark'&&hitBody.type!=='node'){
      hit(g,hitBody,2,car.stage,true,car.x-.05*car.vx,car.z-.05*car.vz)
      g.collisions++
    }
    if(onWater(g,car.x,car.z)){
      shock(g,car.x,car.z,car.r*1.63,0xb3fcff,.6)
      emit(g,'splash')
    }else{
      blast(g,car.x,car.z,car.y,car.r*.71,8,rubble,1)
      emit(g,'glass')
    }
    g.wrecks.splice(i,1)
  }
  for(let i=g.falls.length-1;i>=0;i--){
    const o=g.falls[i]
    if(tumble(o,dt)&&!g.end){
      const dx=Math.sin(o.tilt),dz=Math.cos(o.tilt)
      const x=o.x+dx*o.span*.53,z=o.z+dz*o.span*.53
      const r=o.r+o.span*.26
      shock(g,x,z,r,0xffe8b0,.59)
      blast(g,x,z,.8,o.r*1.4,27,rubble,1)
      g.scars.push({x:o.x,z:o.z,w:o.w||o.r*2,d:o.d||o.r*2,a:o.tilt})
      // The damaging footprint follows the body of the falling section.
      // A hit from the tip carries the direction on to the next building.
      const length=o.span*.89
      if(o.span>=15){
        deckImpact(g,o.x+dx*length,o.z+dz*length,o.r*.91,o.span>28?2:1,true)
      }
      for(const other of nearby(g,x,z,r+length*.3)){
        if(other.dead||other.type==='boss'||other.type==='node'||other.min>o.min)continue
        const h=clamp((other.x-o.x)*dx+(other.z-o.z)*dz,0,length)
        if(edge(other,other.x-o.x-h*dx,other.z-o.z-h*dz)>o.r*.92+1.6)continue
        hit(g,other,o.min>=3&&h>length*.51?5:3,o.min,true,o.x,o.z)
      }
      if(dist(o,g.p)<g.p.size*1.64+41){kick(g,.86);emit(g,'collapse')}
    }
  }
  g.falls=g.falls.filter(o=>o.crush<1)
  for(const e of g.effects){
    e.t-=dt
    if(e.t<=0&&e.type==='boom'&&!g.end)area(g,e.x,e.z,e.r,2,e.stage,true)
  }
  g.effects=g.effects.filter(e=>e.t>0)
  for(let i=g.panes.length-1;i>=0;i--){
    const b=g.panes[i],impact=panelStep(g,b,dt)
    if(impact==='water'){
      emit(g,'splash')
      shock(g,b.x,b.z,b.size*1.5,0xb1fbff,.56)
    }else if(impact==='ground'){
      emit(g,'glass')
      if(!g.end)area(g,b.x,b.z,b.size*.72,1,1,true)
      shock(g,b.x,b.z,b.size*.85,0xffd9a0,.26)
    }
    if(b.t<=0)g.panes.splice(i,1)
  }
  for(const b of g.bits){
    b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt
    b.vy-=b.gravity*dt;b.a+=dt*6;b.t-=dt
    if(b.y<.03){
      b.y=.03;b.vy*=-.42;b.vx*=.64;b.vz*=.64
      if(b.style&&!b.bounce++&&b.style!==3)emit(g,'tick')
    }
  }
  g.bits=g.bits.filter(b=>b.t>0)
  g.rings=g.rings.filter(s=>(s.t+=dt)<s.duration)
  g.texts=g.texts.filter(s=>(s.t-=dt)>0)
}
export function step(g,input={},dt=DT){
  if(g.mutation)return
  g.shake=Math.max(0,g.shake-dt*2.55)
  if(g.stop>0){g.stop-=dt;return}
  if(g.end){
    g.p.size=mix(g.p.size,sizes[g.p.stage],1-Math.exp(-dt*4.1))
    g.p.y*=Math.exp(-dt*8);g.p.speed*=Math.exp(-dt*7)
    g.endTime+=dt;debris(g,dt);return
  }
  if(g.race&&g.race.countdown>0){
    const a=g.race,old=Math.ceil(a.countdown)
    a.countdown=Math.max(0,a.countdown-dt)
    if(old!==Math.ceil(a.countdown))emit(g,a.countdown?'tap':'find')
    return
  }
  g.time+=dt;g.noteTime-=dt;g.chain-=dt
  if(g.chain<=0){g.combo=0;g.bonus=1}
  if(g.mode!=='free'&&!g.race)g.remaining=Math.max(0,g.remaining-dt)
  for(const o of g.flashes){
    o.flash=Math.max(0,o.flash-dt)
    if(!o.flash||o.dead)g.flashes.delete(o)
  }
  traffic(g,dt)
  move(g,input,dt)
  ambientHazards(g,dt)
  spawn(g)
  for(const o of g.foes)if(!o.dead){
    const x=o.x,z=o.z
    enemy(g,o,dt)
    o.vx=(o.x-x)/dt;o.vz=(o.z-z)/dt
  }
  strikes(g,dt);debris(g,dt)
  if(g.race){
    const a=g.race,gate=runRace(g,dt)
    if(gate){
      g.p.cool=0;g.p.boost=1.34
      if(raceStage(a.gate)>g.p.stage){g.p.meal=meals[g.p.stage];grow(g)}
      shock(g,gate.x,gate.z,gate.r*1.8,0x76ffcb,.52)
      blast(g,gate.x,gate.z,gate.r*.56,gate.r*.72,18)
      emit(g,'find')
      announce(g,a.gate+' / '+a.gates.length+'  •  Speed up!',1.2)
    }
    if(a.gate>=a.gates.length)finish(g,'win')
    else if(a.next>=a.gates.length)finish(g,'behind')
    return
  }
  if(g.mode!=='free'){
    // A projectile can land after a lethal attack on this same step.
    // Guardian Run is a single life. A simultaneous KO ends the run.
    if(g.circuit&&!g.p.hp)finish(g,'ko')
    else if(g.mode==='hunt'&&g.found===7)finish(g,'win')
    else if((g.mode==='tour'||g.circuit)&&g.boss?.dead)finish(g,'win')
    else if(!g.p.hp)finish(g,'ko')
    else if(!g.remaining)finish(g,g.mode==='rush'?'time':'late')
  }
}
export function choose(g,power){
  if(power<0||power>=3||!Number.isInteger(power))return
  g.p.power=power;g.p.cool=0;g.mutation=false
  emit(g,'grow',3)
}
export function changeSize(g,stage){
  if(g.mode!=='free'||stage<0||stage>=sizes.length||!Number.isInteger(stage))return
  const p=g.p
  p.stage=stage;p.meal=0;p.grow=.7
  if(p.power<0&&stage>=2)p.power=0
  emit(g,'grow',p.stage)
}
export function rally(g){
  if(g.mode!=='tour'||g.end!=='ko'||g.revived||g.remaining<=25)return false
  g.revived=true;g.end='';g.endTime=0;g.recorded=false;g.remaining-=20
  g.p.hp=4;g.p.hurt=2.65;g.p.cool=g.p.stomp=g.p.fling=0
  g.warnings.length=0
  for(const o of g.foes)o.wait=2.2
  shock(g,g.p.x,g.p.z,g.p.size*2,0x79ffcb)
  announce(g,'Second wind  •  2 s shield')
  return true
}
