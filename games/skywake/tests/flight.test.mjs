import test from 'node:test'
import assert from 'node:assert/strict'
import {depart,tick,DT,activities,journal,travel,archive,objective,recover,launchFromHaven,storageKey} from '../game/flight.js'
import {angle,hypot,Mesh,TAU} from '../game/mesh.js'
import {rank,breeds,whale,haven,region,eggs,pups,relics,height,bridges} from '../game/atlas.js'
import {dragon} from '../game/drake.js'
import {leviathan} from '../game/haven.js'
import {pulse} from '../game/sound.js'
import {tiltAxes,steering} from '../game/controls.js'
import {course,aim,pilot,keyboard} from './pilot.mjs'

function run(g,seconds,input={}){
 for(let i=0;i<Math.round(seconds/DT);i++)tick(g,typeof input==='function'?input(g):input)
 return g
}
test('first bend, wind seal, egg, manual rescue and alternate breed',()=>{
 const g=run(depart(),7.15)
 assert.equal(g.book.relics,1)
 assert.equal(g.book.eggs,1)
 assert.equal(g.book.pups,0)
 assert.equal(g.bumps,0)
 assert(g.lock)
 assert(!breeds[1].unlocked(g.book))
 run(g,.45,{fire:true})
 assert.equal(g.book.pups,0)
 run(g,.36,{fire:true})
 assert.equal(g.book.pups,1)
 assert.deepEqual(g.nav,['home',0])
 assert(breeds[1].unlocked(g.book))
 const miss=run(depart(),8,{turn:-.3,lift:.8})
 assert.equal(miss.book.eggs,0)
 assert.equal(miss.book.pups,0)
 assert(!miss.auto)
})
test('dive exchanges height for speed, bank has inertia, release levels out',()=>{
 const g=depart()
 run(g,3.9,{lift:1})
 const top=g.y,slow=g.speed
 assert(top>55)
 run(g,.6,{lift:-1,turn:1})
 assert(g.speed>slow&&g.pitch<-.5&&g.bank>.7)
 const yaw=g.yaw
 tick(g)
 assert(g.turn>0&&angle(g.yaw-yaw)>0)
 run(g,1.08)
 assert(Math.abs(g.pitch)<.01&&g.bank<.025&&g.speed>slow+6)
})
test('water cushions dives and an arch rewards a close pass',()=>{
 const g=depart()
 run(g,2,{lift:-1})
 assert.equal(g.bumps,0)
 assert(g.y>=1.42&&g.skim>0)
 assert(g.signals.includes('graze'))
 const h=depart()
 Object.assign(h,{z:bridges[0].z-5,y:13,invincible:0})
 run(h,.19)
 assert(h.bumps===1&&h.y>14)
})
test('dash uses one charge per press, no retrigger when held, flame cools',()=>{
 const g=depart()
 run(g,1.5,{dash:true,lift:.25})
 assert.equal(g.signals.filter(k=>k==='dash').length,1)
 assert(g.energy<1)
 tick(g);tick(g,{dash:true})
 assert(g.dash>0)
 run(g,4.25,{fire:true})
 assert(!g.firing&&g.overheat)
 run(g,2.2)
 assert.equal(g.heat,0)
 assert.equal(g.overheat,0)
})
test('all eggs, young dragons and secrets can be reached from a regional start',()=>{
 const book=journal()
 for(const [kind,spots] of [['eggs',eggs],['pups',pups],['relics',relics]]){
   spots.forEach((p,i)=>{
     const g=depart(book)
     travel(g,region(p[0],p[2]))
     for(let f=0;f<90*82&&!(book[kind]&1<<i);f++){
       tick(g,{...aim(g,p),fire:kind==='pups'&&g.lock,brake:hypot(g.x-p[0],g.y-p[1],g.z-p[2])<32})
     }
     assert(book[kind]&1<<i,kind+' '+i)
   })
 }
 assert.equal(rank(book),6)
 assert.equal(book.eggs,4095);assert.equal(book.pups,1023);assert.equal(book.relics,127)
 assert(breeds.every(d=>d.unlocked(book)))
})
test('Haven steers around the island, admits visitors, and launches from the moving deck',()=>{
 let previous
 for(let time=0;time<TAU/.027;time+=5){
   const b=whale(time)
   assert(b.y-height(b.x,b.z)>20)
   if(previous)assert(hypot(b.x-previous.x,b.z-previous.z)>30)
   previous=b
   const g=depart(undefined,-1,time)
   travel(g,5);run(g,10)
   assert(g.orbit&&g.book.visits===1)
   launchFromHaven(g)
   assert(!g.orbit)
   const p=haven(g.time)
   assert(g.y>p[1]&&g.z===p[2])
 }
})
test('races respect countdown and gate order, hits and recovery cost clean bonus',()=>{
 const g=depart(undefined,0)
 run(g,2,{dash:true})
 assert.equal(g.elapsed,0)
 assert.equal(g.gate,0)
 run(g,1)
 const time=g.elapsed
 recover(g)
 assert.equal(g.elapsed,time)
 while(!g.gate)tick(g)
 assert.equal(g.clean,0)
 assert.equal(g.score,500)
 const missed=run(depart(undefined,0),25,{lift:.85})
 assert.equal(missed.outcome,'lost')
 assert.equal(missed.book.best,0)
 assert.equal(missed.book.wins,0)
 const retry=depart(missed.book,0)
 assert.equal(retry.elapsed,0)
 assert.equal(retry.score,0)
})
test('full points event has a reproducible itemised integer score and restart',()=>{
 const g=course(0,keyboard)
 assert.equal(g.outcome,'win')
 assert.equal(g.gate,12)
 assert(Number.isInteger(g.score)&&g.score>0)
 assert.equal(g.score,300*g.gate+200*g.perfect+100*g.clean+Math.floor(100*(activities[0].limit-g.elapsed)))
 assert.equal(g.book.best,g.score)
 assert.equal(g.book.times[0],g.elapsed)
 const h=depart(g.book,0)
 assert.equal(h.score,0)
 assert.equal(h.book.best,g.score)
})
test('both rivals and both guardians are beatable with ordinary analogue inputs',()=>{
 const b=journal()
 for(let i=0;i<4;i++){
   const g=depart(b,i)
   let shots=0,shielded=false
   for(let j=0;j<90*100&&!g.outcome;j++){
     const p=pilot(g)
     tick(g,p)
     shots=Math.max(shots,g.shots.length)
     shielded||=g.shield
   }
   assert.equal(g.outcome,'win',activities[i].name)
   if(i<2)assert.equal(g.gate,activities[i].track.length)
   else {
     assert.equal(g.boss.phase,2);assert.equal(g.boss.hp,0)
     assert(shots>=3)
     assert.equal(shielded,i===3)
   }
 }
 assert.equal(b.wins,15)
 assert(breeds[2].unlocked(b))
 assert.equal(rank({...b,eggs:255,relics:31,pups:63}),5)
})
test('guardian hit, dash immunity and real loss',()=>{
 const g=depart(undefined,2)
 run(g,2.6)
 const volley=()=>g.shots.push({pos:[g.x,g.y,g.z],dir:[0,0,1],life:4})
 volley();tick(g,{dash:true})
 assert.equal(g.health,4)
 g.dash=0;g.invincible=0
 for(let i=0;i<4;i++){g.invincible=0;volley();tick(g)}
 assert.equal(g.outcome,'lost')
 assert.equal(g.book.wins,0)
})
test('progress is bounded, namespaced and safe with blocked or corrupt storage',()=>{
 const denied=archive({get localStorage(){throw Error('disabled')}})
 const b=denied.load()
 denied.save(b);assert(!denied.available)
 assert.deepEqual(journal('{'),b)
 assert.equal(journal('{"kind":3,"pups":-1,"best":"100"}').kind,0)
 const memo=new Map()
 const store=archive({localStorage:{getItem:k=>memo.get(k),setItem:(k,v)=>memo.set(k,v)}})
 b.pups=1;b.eggs=1;b.kind=1;b.sound=false
 store.save(b);assert(memo.has(storageKey))
 assert.deepEqual(store.load(),b)
})
test('tilt axes follow screen orientation, deadband and thumb travel are bounded',()=>{
 const right=tiltAxes(0,16,0),rotated=tiltAxes(16,0,90)
 assert(Math.abs(right[0]-rotated[0])<.01)
 assert(tiltAxes(0,16,90)[1]<0)
 assert.equal(steering(-1,56),0)
 assert.equal(steering(-92,56),-1)
})
test('haptics prefer Android, rate limit and fall back to browser when available',()=>{
 const log=[],host={DeviceBridge:{postMessage:m=>log.push(JSON.parse(m))},navigator:{vibrate:d=>log.push(d)}}
 const a=pulse(host);a.play('hit',200);a.play('dash',250);a.play('dive',800)
 assert.deepEqual(log,[{action:'vibratePattern',pattern:[31,39,16]},{action:'vibrate',duration:16}])
 delete host.DeviceBridge
 const b=pulse(host)
 b.play('dash',800);b.stop()
 assert.deepEqual(log.slice(2),[24,0])
 assert(!pulse({}).available)
})
test('articulated geometry stays finite and moves with animation and migration',()=>{
 const m=new Mesh(),g=depart()
 dragon(m,[0,2,0],0,0,0,1,0,.4,.76)
 const old=m.dataView().slice()
 assert(old.every(Number.isFinite))
 m.n=0;dragon(m,[0,2,0],0,0,0,1,0,3,.76)
 assert.notDeepEqual(old,m.dataView())
 assert.equal(old.length,m.dataView().length)
 for(let t of [1,44,112,215]){
   g.time=t;g.book.pups=63;g.book.eggs=255
   m.n=0;leviathan(m,g)
   assert(m.n>20000)
   assert(m.dataView().every(Number.isFinite))
 }
})
