import {sin,cos,PI,TAU,abs,min,max,hypot,atan2,clamp,angle,mix,ease,add,sub,dot,unit,lerp,basis} from './mesh.js'
import {whale,zones,river,eggs,relics,pups,tunnels,vault,deckAt,islands,region,height,haven,target,breeds,count,rank} from './atlas.js'
import {wingMarks} from './drake.js'
import {training,practice,lessons,fullMarks} from './lessons.js'
import {assembly,canFly,shepherd,accompany} from './flock.js'
import {STEP,resetFlight,soar,beginRoll} from './soar.js'
import {activities,rivalAt,bossPosition,runeReady,rayAim,slipstream} from './journeys.js'
export {activities,rivalAt,bossPosition}
export const DT=STEP
const hz=1/DT
// Competitive time advances in whole simulation ticks. Exact medal cutoffs
// and whole-centisecond bonuses must survive extended runs.
function clock(g,n=1){g.elapsed=(g.ticks+=n)/hz}
export function rushBonus(elapsed){
 const ticks=Math.round(activities[0].limit*hz)-Math.round(elapsed*hz)
 return max(0,Math.floor(ticks*100/hz))
}
export const storageKey='skywake.v1.haven'
export function journal(raw){
 let src
 try{src=JSON.parse(raw)}catch{}
 const b={eggs:0,pups:0,relics:0,seen:1,visits:0,wins:0,best:0,kind:0,partner:-1,marks:0,crest:false,times:Array(activities.length).fill(0),sound:true,music:true,haptic:true,quality:'auto',invert:false}
 if(src&&typeof src==='object'){
   for(const [k,v] of Object.entries({eggs:(1<<eggs.length)-1,pups:(1<<pups.length)-1,relics:(1<<relics.length)-1,seen:223,marks:fullMarks,wins:(1<<activities.length)-1,best:20000,visits:99999,kind:breeds.length-1})){
     if(Number.isInteger(src[k]))b[k]=clamp(src[k],0,v)
   }
   b.seen=(b.seen&223)|1
   b.crest=b.marks===fullMarks&&src.crest!==false
   if(Number.isInteger(src.partner)&&canFly(b,src.partner))b.partner=src.partner
   if(!breeds[b.kind].unlocked(b))b.kind=0
   for(let i=0;i<activities.length;i++)if(Number.isFinite(src.times?.[i]))b.times[i]=clamp(src.times[i],0,180)
   for(const k of ['sound','haptic','invert'])if(typeof src[k]==='boolean')b[k]=src[k]
   b.music=typeof src.music==='boolean'?src.music:b.sound
   if(['auto','fine','light'].includes(src.quality))b.quality=src.quality
 }
 return b
}
export function archive(host){
 let available=false
 const load=()=>{try{let s=host.localStorage.getItem(storageKey);available=true;return journal(s)}catch{return journal()}}
 function save(book){try{host.localStorage.setItem(storageKey,JSON.stringify(book));available=true}catch{available=false}}
 return {load,save,get available(){return available}}
}
const distance=(g,p)=>hypot(g.x-p[0],g.y-p[1],g.z-p[2])
export function say(g,text,duration=2.45){g.note=text;g.notice=duration}
function event(g,type){g.signals.push(type)}
function mark(g){g.dirty=true}
function place(g,p,yaw=0){
 g.orbit=false;g.approach=false;g.friend=null
 g.x=p[0];g.y=p[1];g.z=p[2];g.yaw=yaw
 g.pitch=g.turn=g.bank=g.dash=g.flame=g.lock=0;g.speed=29;g.heat=0;g.firing=false
 g.energy=1;g.invincible=1.2
 g.windStart=2160;g.dashHeld=false;g.overheat=0;g.chain=0;g.pup=-1;g.beam=null
 resetFlight(g)
}
export function depart(book=journal(),id=-1,time=0){
 const a=activities[id]
 const g={book,id,time,originTime:time,ticks:0,elapsed:0,countdown:a?2.5:0,nav:null,region:0,phase:2.78,stroke:.11,
   shots:[],puffs:[],signals:[],paths:[],dirty:false,note:'',notice:0,dives:0,skim:0,lastSkim:0,
   gate:0,runes:0,lit:[],flock:[],bond:1,stretch:0,nearHaven:0,score:0,perfect:0,clean:0,hit:false,bumps:0,goal:null,energy:1,dashHeld:false,glow:0,
   outcome:'',best:false,health:book.kind===2?6:4,boss:null,volley:2.3,shield:false,overheat:0,chain:0,pup:-1,
   lastRecovery:-60,lastHome:-60,close:0,auto:!a,flight:0,damage:0,flash:0,contacts:0,toast:0}
 place(g,a?a.start:[0,2.08,0])
 if(a?.flock){
   const p=assembly(g)
   g.yaw=atan2(p[0]-g.x,p[2]-g.z);resetFlight(g)
 }
 if(a?.hp)g.boss={hp:a.hp,pos:bossPosition(id,0),phase:1}
 if(a?.ray){
    Object.assign(g.boss,{crystal:[1,1],pulse:5.5,waves:[],yaw:PI})
    g.shield=true
 }
 if(id<0&&!(book.eggs&1))g.nav=['egg',0]
 g.region=region(g.x,g.z)
 return g
}
export function lessonFlight(book,i){
 const g=depart(book)
 g.school=training(i)
 place(g,lessons[i].start)
 g.region=region(g.x,g.z);g.nav=null;g.auto=false;g.countdown=2
 return g
}
export function travel(g,index){
 const starts=[[0,2.08,0],[-848,328,-916],[684,384,576],[791,103,-978],[-414,142,227],null,[1608,6,-322],[-1720,32,-358]]
 if(index===5){
   const [x,y,z]=haven(g.time)
   place(g,[x,y+21,z-183]);g.nav=['home',0];g.approach=true
 }else{
   place(g,starts[index])
   // Start a regional visit with a nearby unfinished objective in view.
   g.nav=null
   let nearest=Infinity
   for(const [k,spots] of [['egg',eggs],['pup',pups]])spots.forEach((p,i)=>{
     if((g.book[k+'s']&1<<i)||region(p[0],p[2])!==index||p[2]<g.z)return
     const d=distance(g,p)
     if(d<nearest){nearest=d;g.nav=[k,i]}
   })
 }
 g.auto=index===0;g.region=region(g.x,g.z);g.paths=[];g.shots=[]
 if(index!==5)g.book.seen|=1<<index
 mark(g);say(g,zones[index].name)
}
export function recover(g){
 const a=activities[g.id]
 if(g.outcome)return
 if(a){
   const {heat,energy,overheat,invincible}=g
   if(a.hp){
     if(g.elapsed-g.lastRecovery<9){
       say(g,'Recover in '+Math.ceil(9+g.lastRecovery-g.elapsed)+'s',1.2)
       return
     }
     clock(g,3*hz)
     g.lastRecovery=g.elapsed
     g.boss.pos=bossPosition(g.id,g.elapsed)
     place(g,add(g.boss.pos,[0,16,-161]))
   }else{
     const waypoints=a.track||a.lights
     const prev=a.lights||a.flock?[g.x,g.y,g.z]:waypoints[g.gate-1]||a.start
     const d=sub(a.flock?assembly(g):waypoints[g.gate],prev)
     if(a.lights||a.flock)clock(g,3*hz)
     place(g,prev,atan2(d[0],d[2]))
     g.hit=true
   }
   Object.assign(g,{heat,energy,overheat,invincible})
 }else{
   const p=target(g.nav,g.time)
   if(p){
     const d=sub(p,[g.x,g.y,g.z])
     const yaw=atan2(d[0],d[2])
     place(g,[g.x,min(539,max(g.y,height(g.x,g.z)+21)),g.z],yaw)
   }else place(g,[g.x,min(539,max(g.y+26,height(g.x,g.z)+35)),g.z],g.yaw)
 }
 g.paths=[];g.auto=false;g.bumps++;say(g,a?.hp?'Regrouped · +3 s':a?.lights||a?.flock?'Re-aimed · +3 s':a?'Back on course':'Wings level',1.25)
}
export function objective(g){
 if(g.school)return lessons[g.school.i].point
 if(g.id<0)return target(g.nav,g.time)
 const a=activities[g.id]
 if(a.flock)return assembly(g)
 if(a.ray)return rayAim(g.boss,g.elapsed)
 return g.boss?g.boss.pos:(a.track||a.lights)[g.gate]
}
function burst(g,p,color){
 g.puffs.push({pos:p.slice(0,3),color,age:0})
}
function finish(g,won){
 g.outcome=won?'win':'lost'
 if(won){
   const b=g.book
   g.best=!b.times[g.id]||g.elapsed<b.times[g.id]
   b.times[g.id]=g.best?g.elapsed:b.times[g.id]
   g.firstWin=!(b.wins&1<<g.id)
   b.wins|=1<<g.id
   if(g.id===0){
     g.bonus=rushBonus(g.elapsed)
     g.score+=g.bonus;g.best=g.score>b.best;b.best=max(g.score,b.best)
   }
   event(g,'win');mark(g)
 }else event(g,'lost')
}
export function gateAt(a,i){
 const p=a.track[i],start=a.track[i-1]||a.start
 const incoming=unit(sub(p,start))
 const next=a.track[i+1]
 const normal=next?unit(add(incoming,unit(sub(next,p)))):incoming
 const yaw=atan2(normal[0],normal[2]),pitch=atan2(normal[1],hypot(normal[0],normal[2]))
 const radius=typeof a.radius==='function'?a.radius(i):a.radius
 // Flatten low rings to fit the real passage above the waterline.
 const vertical=min(radius,p[1]-.32)
 return {p,normal,yaw,pitch,radius,vertical}
}
// Both the rim and the timing plane share a centre, normal and radius.
// Interpolate the swept segment so fast dives cannot tunnel past a gate.
export function crossing(a,i,before,after){
 const {p,normal,yaw,pitch,radius,vertical}=gateAt(a,i)
 const start=dot(normal,sub(before,p)),end=dot(normal,sub(after,p))
 if(start===end||start*end>0)return null
 const at=lerp(before,after,start/(start-end))
 const v=sub(at,p),axes=basis(yaw,pitch)
 const across=dot(v,axes.right),rise=dot(v,axes.up)
 if(hypot(across/(radius+1.45),rise/(vertical+1.45))>1)return null
 return {miss:hypot(...v),good:hypot(across/radius,rise/vertical)<=.53}
}
function checkRace(g,a,previous){
 const p=a.track[g.gate]
 const pass=crossing(a,g.gate,previous,[g.x,g.y,g.z])
 if(pass){
   const good=pass.good
   const reward=300+(good?200:0)+(g.hit?0:100)
   g.lastAward=(good?'Perfect':'Ring')+'   +'+reward
   const rune=a.runes?.[g.gate]
   if(rune){
     if(runeReady(g,rune)){g.runes++;g.lastAward=rune+' rune'}
     else g.lastAward='Missed · '+rune
   }
   g.score+=reward
   if(good)g.perfect++
   if(!g.hit)g.clean++
   g.hit=false;g.gate++;g.glow=.49
   event(g,good?'perfect':'gate');burst(g,p,rune&&!runeReady(g,rune)?0xf77879:0xffda48)
   g.energy=clamp(g.energy+.16)
   if(g.gate===a.track.length)finish(g,!a.required||g.runes>=a.required)
 }
}
export function lockOn(g,p,wide=0){
 const d=sub(p,[g.x,g.y,g.z]),v=basis(g.yaw,g.pitch).front
 const distance=hypot(...d)
 if(distance>breeds[g.book.kind].range+wide||dot(v,d)<=distance*.82-7-wide*.24)return false
 // The breath needs a clear path to the target. The cone and range tests
 // above keep even a dense mountain search cheap.
 for(let i=4;i<distance-3;i+=5){
    const f=i/distance,x=g.x+d[0]*f,z=g.z+d[2]*f,y=g.y+d[1]*f+.64
    if(height(x,z)>y)return false
    for(const [ix,iy,iz,r] of islands){
      if(y>iy||y<iy-r)continue
      const edge=hypot(x-ix,z-iz)
      if(edge<r&&y>iy-r*.87+edge*.73)return false
    }
    for(const b of tunnels)if(abs(z-b.z)<(b.lagoon?5.12:2.56)&&y<deckAt(b,x)&&y>vault(b,x))return false
 }
 return true
}
function lightLantern(g,a){
 const o=a.lights[g.gate]
 g.lock=lockOn(g,o,3)
 if(g.lock&&g.firing){
   g.beam=o
   g.chain+=DT
   if(g.chain>=.61){
     burst(g,o,0xffbb50);g.lit.push(g.elapsed);event(g,'find')
     g.heat=g.overheat=g.chain=0;g.energy=clamp(g.energy+.23);g.glow=.62
     g.gate++;g.lock=false
     if(g.gate===a.lights.length)finish(g,true)
   }
 }else g.chain=max(0,g.chain-DT*1.27)
}

function harm(g){
 if(g.dash>0||g.invincible>0){
   if(g.rollSide){g.energy=clamp(g.energy+.12);event(g,'parry')}
   else event(g,'graze')
   return
 }
 g.health--;g.damage=.65;g.shake=.64;g.invincible=1.48;event(g,'hit')
 if(!g.health)finish(g,false)
}
function storm(g){
 const b=g.boss,t=g.elapsed
 b.yaw=.52*sin(t*.74)+PI
 g.shield=b.crystal.some(v=>v>0)
 const aim=rayAim(b,t)
 g.lock=lockOn(g,aim,g.shield?9:18)
 if(g.shield&&g.firing&&g.lock){
   const i=b.crystal.findIndex(v=>v>0)
   b.crystal[i]=max(0,b.crystal[i]-DT*1.33)
   g.beam=aim
   if(b.crystal[i]===0){
     burst(g,aim,0x82fff2);event(g,'perfect');g.heat*=.3;g.glow=.6
     say(g,i?'Heart exposed':'One wing left',1.49)
   }
 }
 b.pulse-=DT
 if(b.pulse<0){
   b.waves.push({pos:b.pos.slice(),radius:7,hit:false})
   b.pulse=b.phase===2?5.35:7.9
   event(g,'roar')
 }
 for(const wave of b.waves){
   wave.radius+=DT*62
   const [x,y,z]=wave.pos
   if(!wave.hit&&abs(hypot(g.x-x,g.z-z)-wave.radius)<4&&abs(g.y-y)<12.5){
     harm(g);wave.hit=true
   }
 }
 b.waves=b.waves.filter(w=>w.radius<317)
}
function duel(g,dt,a){
 const b=g.boss,t=g.elapsed,ice=g.id===3
 b.pos=bossPosition(g.id,t)
 if(a.ray){
   storm(g)
   if(g.outcome)return
 }else{
   g.lock=lockOn(g,b.pos,19)
   g.shield=ice&&t%7.7>5.2
 }
 if(g.firing&&g.lock&&!g.shield){
   b.hp=max(0,b.hp-dt*breeds[g.book.kind].power*18)
   g.beam=b.pos
   if(b.hp===0){burst(g,b.pos,0xffdf77);return finish(g,true)}
   if(b.phase===1&&b.hp<=a.hp*.5){
     b.phase=2;g.volley=.45
     if(a.ray){b.crystal=[1,1];g.shield=true;b.pulse=2.11}
     say(g,a.ray?'Crystals reformed':ice?'The coil tightens':'Fury volley',1.65)
     event(g,'roar')
   }
 }
 g.volley-=dt
 if(g.volley<=0){
   g.volley=(ice?3.4:a.ray?4.36:2.9)-(b.phase-1)*.74
   const aim=add([g.x,g.y,g.z],basis(g.yaw,g.pitch).front,g.speed*.57)
   const d=unit(sub(aim,b.pos)),side=[d[2],0,-d[0]]
   const n=ice||a.ray?1:b.phase
   for(let i=-n;i<=n;i++){
     const dir=unit(add(add(d,side,i*.18),[0,1,0],ice?.11*abs(i):.025*i))
     g.shots.push({pos:b.pos.slice(),dir,life:5,home:(ice||a.ray)&&i===0})
   }
   event(g,'roar')
 }
 for(const shot of g.shots){
   if(shot.home&&shot.life>3.45){
     const v=unit(sub([g.x,g.y,g.z],shot.pos))
     shot.dir=unit(lerp(shot.dir,v,dt*2.2))
   }
   shot.pos=add(shot.pos,shot.dir,dt*(ice?53:a.ray?49:69))
   shot.life-=dt
   if(distance(g,shot.pos)<7){
     shot.life=0
     burst(g,shot.pos,ice||a.ray?0x8cfbff:0xff772c)
     harm(g)
     if(g.outcome)return
   }
 }
 g.shots=g.shots.filter(s=>s.life>0)
}
function discover(g){
 const b=g.book
 const k=region(g.x,g.z)
 if(g.region!==k){
   g.region=k
   if(!(b.seen&1<<k)){
     b.seen|=1<<k;mark(g);say(g,zones[k].name+' discovered');event(g,'find')
   }
 }
 const pick=(kind,i,p,label)=>{
   b[kind]|=1<<i
   burst(g,p,kind==='pups'?0x99fff3:0xffdd76)
   event(g,'find');mark(g);say(g,label,3.1);g.glow=.68
   if(g.nav?.[0]===kind.slice(0,-1)&&g.nav[1]===i)g.nav=null
 }
 eggs.forEach((p,i)=>{
    if(!(b.eggs&1<<i)&&distance(g,p)<14){
      pick('eggs',i,p,p[3]+' egg found')
      if(i===0&&!(b.pups&1))g.nav=['pup',0]
    }
 })
 relics.forEach((p,i)=>{
   if(!(b.relics&1<<i)&&distance(g,p)<(i===0?4.6:9))pick('relics',i,p,'Wind seal  ·  '+(count(b.relics)+1)+' / '+relics.length)
 })
 const near=pups.findIndex((p,i)=>!(b.pups&1<<i)&&lockOn(g,p))
 if(g.pup!==near)g.chain=0
 g.pup=near
 g.lock=near>=0
 if(g.lock&&g.firing){
   const p=g.beam=pups[near]
   g.chain+=DT
   if(g.chain>=.68){
     pick('pups',near,p,p[3]+' rescued  ·  '+(count(b.pups)+1)+' / '+pups.length)
     g.chain=0;g.lock=false;g.pup=-1;g.nav=['home',0]
   }
 }else g.chain=max(0,g.chain-DT*1.2)
 const home=haven(g.time)
 if(distance(g,home)<39&&(g.approach||g.time-g.lastHome>24)){
    g.lastHome=g.time;g.nav=null;b.visits=min(99999,b.visits+1);mark(g)
    if(g.approach)visit(g)
    g.energy=1;g.glow=.76;event(g,'find');burst(g,home,0xa5ffff)
    say(g,'Haven  ·  Sanctuary level '+rank(b),3.2)
 }
 if(g.nav?.[0]==='zone'&&distance(g,target(g.nav,g.time))<91)g.nav=null
}
export function visit(g){
 g.orbit=true;g.approach=false;g.atHome=g.time
 g.firing=false;g.heat=g.flame=g.dash=g.skim=0;g.speed=16;g.paths=[];g.puffs=[];g.nav=null
 circle(g)
}
function circle(g){
 const b=whale(g.time),age=g.time-g.atHome,a=age*.68
 const x=29*cos(a),z=42*sin(a)
 g.x=b.x+x*cos(b.yaw)+z*sin(b.yaw)
 g.z=b.z-x*sin(b.yaw)+z*cos(b.yaw)
 g.y=b.y+34+4*sin(a*2)
 g.yaw=b.yaw+atan2(-29*sin(a),42*cos(a))
 g.pitch=.084*cos(a*2);g.bank=-.42;g.stroke=.54
}
export function launchFromHaven(g){
 const b=whale(g.time)
 place(g,[b.x,b.y+55,b.z],b.yaw)
 g.auto=false;g.lastHome=g.time
 say(g,'Leaving Haven',1.6)
}
export function tick(g,input={}){
 if(g.outcome)return
 const dt=DT,t=g.time+=dt
 const breed=breeds[g.book.kind],a=activities[g.id]
 for(const k of ['notice','invincible','damage','glow','flash','dash','overheat'])g[k]=max(0,g[k]-dt)
 g.puffs=g.puffs.filter(p=>(p.age+=dt)<.86)
 if(g.orbit){circle(g);g.phase+=dt*4;return}
 if(g.countdown>0){
   const was=Math.ceil(g.countdown)
   g.countdown=max(0,Math.round(g.countdown*hz)-1)/hz
   if(Math.ceil(g.countdown)<was)event(g,g.countdown?'gate':'perfect')
   g.phase+=dt*3;g.stroke=.36
   return
 }
 clock(g)
 if(a&&g.elapsed>a.limit)return finish(g,false)
 let turn=input.turn||0,lift=input.lift||0
 if(abs(turn)+abs(lift)>.02||input.brake||input.roll)g.approach=false
 if(abs(turn)>.079||input.roll||g.y>24||abs(g.x-river(g.z))>23)g.auto=false
 if(g.approach){
   const [x,y,z]=haven(t)
   turn=clamp(angle(atan2(x-g.x,z-g.z)-g.yaw)*3.08,-1,1)
   lift=clamp(atan2(y-g.y,hypot(x-g.x,z-g.z))*.86,-1,1)
 }
 if(g.auto&&g.z<351&&g.z>=0){
   const desired=atan2(river(g.z+28)-g.x,28)
   turn=clamp(angle(desired-g.yaw)*2,-1,1)
 }else g.auto=false
 const dashKey=g.school?.i!==6&&(input.dash||input.roll)
 if(dashKey&&!g.dashHeld&&g.energy<.34&&!g.dash)say(g,'Dive to refill Dash',1.24)
 if(dashKey&&!g.dashHeld&&g.energy>=.34&&g.dash<=0){
    g.dash=breed.dash;g.rolled=false;g.energy-=.34;g.flash=.5;event(g,'dash')
 }
 g.dashHeld=!!dashKey
 beginRoll(g,input.roll)
 const calling=g.firing
 g.firing=!!input.fire&&!g.overheat&&(!a?.flock||g.flock.length>0)
 if(a?.flock&&g.firing&&!calling)event(g,'call')
 g.beam=null
 g.heat=clamp(g.heat+(g.firing?(a?.flock?.17:.24):-.47)*dt)
 if(g.heat>=1){g.overheat=1.83;g.firing=false}
 g.flame=clamp(g.flame+(g.firing?7:-5)*dt)
 if(a?.rival){
   const wake=g.draft
   g.draft+=(slipstream(g)-g.draft)*.113
   if(wake<.49&&g.draft>=.49)event(g,'draft')
 }
 const previous=soar(g,turn,lift,!!(input.brake||g.firing&&g.lock),breed)
 if(g.school)practice(g,previous,dt,lockOn)
 else if(a?.track)checkRace(g,a,previous)
 else if(a?.lights)lightLantern(g,a)
 else if(g.boss)duel(g,dt,a)
 else if(a?.flock){
   const {joined,o,lost,home}=shepherd(g,dt)
   if(joined){
     say(g,joined+' joined the flock',2)
     burst(g,o,0xafffb4);event(g,'find')
   }else if(home){
     g.book.visits=min(99999,g.book.visits+1);finish(g,true)
   }else if(lost)finish(g,false)
 }else{
   discover(g);accompany(g,dt)
 }
 if(!g.paths.length||t-g.paths.at(-1).t>.028){
   g.paths.push({t,tips:wingMarks(g)})
   if(g.paths.length>23)g.paths.shift()
 }
}
