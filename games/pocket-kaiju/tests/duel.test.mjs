import {test} from 'node:test'
import assert from 'node:assert/strict'
import {step,duel} from '../game/game.js'
import {duelRoute} from './pilot.mjs'
import {cities,powers} from '../game/world.js'
import {collect,loadBook,writeBook} from '../game/progress.js'
import {batches} from '../game/mesh.js'
import {mochi} from '../game/actors.js'
import {warn} from '../game/missions.js'

for(const [power,[name]] of powers.entries())test('Guardian Run · complete all nine with '+name+' and carry the round clock',()=>{
 const book=loadBook({})
 book.wins=1
 let last=null,sum=0
 for(const city of cities){
   const gift=last?.p.hp<=3?0:1
   const {g}=duelRoute(power,last,gift)
   assert.equal(g.city,city.id)
   assert.equal(g.circuit.round,city.id+1)
   assert.equal(g.boss.variant,city.id)
   assert.equal(g.end,'win',city.name+' · '+name)
   assert.equal(g.p.stage,4+Math.floor(city.id/3))
   assert.equal(g.p.power,power)
   assert.equal(g.circuit.elapsed,sum)
   assert.equal(g.found,0)
   assert.ok(g.p.hp>0&&g.p.hp<=6)
   assert.equal(g.foes.length,1)
   assert.ok(g.boss.dead)
   sum+=g.time
   collect(book,g)
   assert.equal(book.rounds,city.id+1)
   assert.equal(book.wins,1)
   if(city.id<8)assert.equal(book.relayTime,0)
   last=g
 }
 assert.equal(book.relayTime,Math.round(sum*1000))
 assert.ok(last.circuit.dodges>3)
 assert.throws(()=>duel(power,0,last,0))
 assert.equal(book.finds.reduce((a,b)=>a+b,0),0)
 assert.equal(book.best,0)
})
test('A perk lasts for one arena, carries the previous health and respects the six heart cap',()=>{
 const {g}=duelRoute(1)
 g.p.hp=2
 const [medic,shield,haste]=[0,1,2].map(i=>duel(g.p.power,0,g,i))
 assert.deepEqual([medic.p.hp,shield.p.hp,haste.p.hp],[5,3,2])
 assert.ok(shield.circuit.shield&&!haste.circuit.shield)
 assert.ok(haste.circuit.haste&&!medic.circuit.haste)
 for(const game of [medic,haste])step(game,{stomp:true,power:true})
 assert.ok(haste.p.cool<medic.p.cool&&haste.p.stomp<medic.p.stomp)
 const p=shield.p
 warn(shield,shield.boss,'bomb',p.x,p.z,8,.01)
 step(shield)
 assert.equal(p.hp,3)
 assert.ok(!shield.circuit.shield&&p.hurt>0)
 g.p.hp=5
 assert.equal(duel(1,0,g,0).p.hp,6)
 assert.throws(()=>duel(3))
 assert.throws(()=>duel(1,0,haste,1))
})
test('A live attack dodged mid-leap arms the next landing, not an idle jump',()=>{
 const g=duel(0)
 const p=g.p
 step(g,{stomp:true})
 for(let i=0;i<9;i++)step(g)
 assert.equal(g.circuit.counter,0)
 warn(g,g.boss,'bomb',p.x,p.z,7,.01)
 warn(g,g.boss,'bomb',p.x,p.z,7,.01)
 step(g)
 assert.equal(p.hp,6)
 assert.equal(g.circuit.dodges,1)
 assert.ok(g.circuit.counter>0)
 assert.match(g.note,/on landing/)
 for(let i=0;i<24;i++)step(g)
 assert.equal(g.circuit.counter,0)
 assert.equal(g.note,'Counter-stomp!')
 assert.ok(g.rings.some(r=>r.color===0x65ffde))
})
test('A dash rewards a deliberate counter input right up to the end of its window',()=>{
 const g=duel(1)
 g.p.dash=.16;g.p.dashYaw=0
 warn(g,g.boss,'bomb',g.p.x,g.p.z,8,.01)
 step(g)
 assert.equal(g.circuit.dodges,1)
 assert.match(g.note,/Stomp to counter/)
 g.circuit.counter=.02
 while(g.stop>0)step(g)
 step(g,{stomp:true})
 assert.match(g.note,/on landing/)
 for(let i=0;i<30;i++)step(g)
 assert.equal(g.circuit.counter,0)
 assert.equal(g.note,'Counter-stomp!')
 assert.ok(g.rings.some(r=>r.color===0x65ffde))
})
test('A mutual knockout cannot revive a player with a perk or award progress',()=>{
 const g=duel(0),b=g.boss
 g.p.hp=b.hp=1;b.spawn=0
 warn(g,b,'bomb',g.p.x,g.p.z,9,.001)
 g.shots.push({x:b.x,y:3,z:b.z,vx:0,vy:-1,vz:0,t:0,radius:1,gravity:9,ammo:{type:'drum'},goal:b,r:2,stage:4})
 step(g)
 assert.ok(b.dead)
 assert.equal(g.p.hp,0)
 assert.equal(g.end,'ko')
 const book=loadBook({})
 collect(book,g)
 assert.equal(book.rounds,0)
 for(const gift of [0,1,2])assert.throws(()=>duel(0,0,{...g,end:'win'},gift))
})
test('Losing an arena ends that run. A partial win still saves the cape and leaves campaign records intact',()=>{
 const g=duel(1)
 for(let i=0;i<3600&&!g.end;i++)step(g)
 assert.ok(['ko','late'].includes(g.end))
 const b=loadBook({})
 b.wins=1;b.rounds=3;b.cape=true
 collect(b,g)
 assert.equal(b.rounds,3)
 assert.equal(b.relayTime,0)
 let saved
 const host={localStorage:{setItem(k,v){saved=v},getItem(){return saved}}}
 assert.ok(writeBook(b,host))
 assert.deepEqual(loadBook(host),b)
 for(const rounds of [0,2,3,6,9,44]){
   saved=JSON.stringify({wins:1,rounds,cape:true,relayTime:213192})
   const data=loadBook(host)
   assert.equal(data.cape,[3,6,9].includes(rounds))
   assert.equal(data.relayTime,rounds===9?213192:0)
 }
})
test('The three wearable cape meshes follow the body and stay finite during a leap',()=>{
 const b=batches(),g=duel(0)
 step(g,{stomp:true})
 for(const tier of [3,6,9]){
   b.clear();g.cape=tier;mochi(b,g,1.84)
   for(const bin of b.bins)assert.ok(bin.array.slice(0,bin.n*16).every(Number.isFinite))
 }
})
