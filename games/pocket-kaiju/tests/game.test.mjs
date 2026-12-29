import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newGame,step,choose,changeSize,summon,findAmmo,rally} from '../game/game.js'
import {object,sizes,makeCity} from '../game/world.js'
import {loadBook,collect,writeBook,saveKey,unlocked} from '../game/progress.js'
import {feedback} from '../game/feel.js'
import {camera} from '../game/render.js'
import {drive} from './pilot.mjs'

function run(g,n,i={}){
 for(let k=0;k<n;k++){
   step(g,i);g.events.length=0
 }
 return g
}
for(const [j,name] of ['Tokyo','Paris','Giza'].entries())test(name+' · landmark, guardian and scored city clear with ordinary inputs',()=>{
 const {g,stages}=drive(j)
 assert.equal(g.end,'win')
 assert.ok(g.boss.dead&&g.mark.dead)
 assert.ok(g.stomps>0&&g.flings>0&&g.uses>0)
 assert.ok(g.boss.turn>0)
 assert.equal(g.p.stage,5)
 assert.equal(stages.length,6)
 assert.ok(g.score>0&&g.score<10000000)
 assert.equal(g.receipt.reduce((a,x)=>a+x),g.score)
 assert.ok(g.knocks>=4&&g.best>=6)
 assert.ok(g.bits.length<=259)
 const value=g.score
 run(g,80,{stomp:true,fling:true,power:true})
 assert.equal(g.score,value)
 assert.ok(g.endTime>1)
})
test('Street food can be collected by steering alone, mutation pauses simulation and all choices work',()=>{
 for(const skill of [0,1,2]){
  const g=newGame()
  run(g,85,{z:-1})
  assert.ok(g.score>0&&g.odometer>2)
  run(g,450,{z:-1,stomp:true})
  assert.ok(g.mutation)
  const t=g.time
  run(g,110,{power:true})
  assert.equal(g.time,t)
  choose(g,skill)
  run(g,7,{power:true});assert.equal(g.uses,1)
  assert.ok(g.p.cool>0&&g.p.breath>0)
 }
})
test('Stomps first crack, then collapse a house into a second house',()=>{
 const g=newGame(0,'free',2)
 const a=object('house',5,28),b=object('house',14,28)
 g.objects=[a,b]
 run(g,32,{stomp:true})
 assert.equal(a.hp,2)
 assert.equal(b.hp,3)
 for(let i=0;i<155&&!a.dead;i++)run(g,1,{stomp:true})
 assert.ok(a.dead)
 assert.equal(g.knocks,1)
 run(g,16)
 assert.ok(a.angle>0&&a.angle<Math.PI/2&&!b.dead)
 run(g,48)
 assert.ok(b.dead)
 assert.equal(g.knocks,2)
 assert.ok(g.receipt[1]>0&&g.bits.some(bit=>bit.style===1))
})
test('A red drum starts a finite delayed chain and cannot be scored twice',()=>{
 const g=newGame(0,'free')
 g.objects=Array.from({length:6},(_,i)=>object('drum',1.4+i*4,28))
 run(g,20,{stomp:true})
 assert.equal(g.count,1)
 run(g,180,{stomp:true})
 assert.equal(g.count,6)
 assert.equal(g.score,140)
 assert.equal(g.best,6)
 run(g,220)
 assert.equal(g.bonus,1)
 assert.equal(g.score,140)
})
test('A directional throw has a flight phase, a single ammo charge and splash damage',()=>{
 const g=newGame(0,'free')
 const ammo=object('scooter',1,28),target=object('bin',0,23)
 g.objects=[ammo,target]
 assert.equal(findAmmo(g),ammo)
 step(g,{fling:true,aim:Math.PI})
 assert.equal(g.shots.length,1);assert.ok(ammo.dead&&!target.dead)
 run(g,55)
 assert.ok(target.dead);assert.equal(g.shots.length,0)
 assert.equal(g.count,2)
 step(g,{fling:true});assert.ok(g.p.dash>0)
})
test('All guardians warn before impact and attacks can be evaded',()=>{
 for(let city=0;city<3;city++){
  const g=newGame(city,'tour',4)
  g.objects=[];summon(g);const boss=g.boss
  boss.spawn=0;boss.wait=0;boss.z=11
  step(g)
  assert.equal(g.p.hp,6)
  assert.equal(g.warnings[0].type,['lane','bomb','wave'][city])
  run(g,130,{x:1,fling:true})
  assert.equal(g.p.hp,6)
 }
})
test('Knockout, expiration and invulnerable sandbox have different outcomes',()=>{
 const game=newGame(0,'tour',2)
 run(game,6000)
 assert.equal(game.end,'ko')
 const rush=newGame(0,'rush')
 run(rush,4600)
 assert.equal(rush.end,'time');assert.equal(rush.score,0)
 const late=newGame(1)
 run(late,9600)
 assert.equal(late.end,'late')
 const free=newGame(2,'free')
 changeSize(free,5);summon(free)
 run(free,11000)
 assert.equal(free.p.hp,6);assert.equal(free.end,'')
 assert.ok(Math.abs(free.p.size-41)<.01)
})
test('Landmarks require titan size even with Blaze and shots',()=>{
 const g=newGame(0,'free',3)
 g.p.z=-55
 run(g,290,{power:true,stomp:true,fling:true})
 assert.equal(g.mark.hp,g.mark.max)
})
test('A tour can trade 20 seconds for exactly one shielded revive',()=>{
 const g=newGame(0,'tour',2)
 assert.equal(rally(g),false)
 run(g,5400)
 const left=g.remaining,pts=g.score
 assert.equal(g.end,'ko')
 assert.ok(rally(g))
 assert.equal(g.remaining,left-20)
 assert.equal(g.p.hp,4);assert.ok(g.p.hurt>2)
 assert.equal(g.score,pts)
 run(g,5400)
 assert.equal(g.end,'ko');assert.equal(rally(g),false)
})
test('Street and skyline remain framed at narrow and wide aspect ratios',()=>{
 for(let i=0;i<6;i++)for(const aspect of [.45,.75,1.8,2.2]){
  const g=newGame(0,'free',i),c=camera(g,2,aspect,false)
  const foot=c.project(0,0,28),crown=c.project(0,sizes[i],28)
  assert.ok(foot.y<.76&&foot.y>.48&&crown.y>.22)
  assert.ok(foot.y-crown.y>.11)
  assert.ok(Math.abs(foot.x-.5)<1e-6)
 }
})
test('All nine stars have positions and all three cities have different street plans',()=>{
 const cities=[0,1,2].map(makeCity)
 assert.equal(new Set(cities.map(c=>c.axes.join())).size,3)
 for(const c of cities){
  const stars=c.objects.filter(o=>o.type==='charm')
  assert.equal(stars.length,3)
  for(const a of stars){
   assert.ok(c.roofs.every(o=>Math.abs(a.x-o.x)>o.w/2||Math.abs(a.z-o.z)>o.d/2))
  }
 }
})
test('All three hunts require direct pickups, unlock their skins and record separate times',()=>{
 const b=loadBook({})
 for(let i=0;i<3;i++){
  const g=newGame(i,'hunt'),p=g.p
  run(g,185,{stomp:true,power:true})
  assert.equal(g.found,0)
  for(let t=0;t<3950&&!g.end;t++){
    const o=g.objects[1+g.pin],x=o.x-p.x,z=o.z-p.z,d=Math.hypot(x,z)
    step(g,{x:x/d,z:z/d,power:true,stomp:true,fling:true})
    g.events.length=0
  }
  assert.equal(g.end,'win')
  assert.equal(g.found,7)
  assert.equal(p.stage,5)
  assert.equal(g.foes.length,0)
  collect(b,g)
  assert.ok(unlocked(b,i+1))
  assert.equal(b.hunt[i],Math.round(g.time*1000))
 }
 assert.equal(b.wins,0)
 assert.equal(b.best,0)
})
test('Progress persists in one validated namespace and ignores sandbox rewards and blocked storage',()=>{
 const denied={get localStorage(){throw Error('No')}}
 const b=loadBook(denied)
 assert.equal(writeBook(b,denied),false)
 const data={}
 const host={localStorage:{getItem:k=>data[k],setItem:(k,v)=>{data[k]=v}}}
 collect(b,{mode:'free',found:7,city:0,end:'win'})
 assert.equal(b.finds[0],0)
 collect(b,{mode:'tour',found:5,city:0,end:'win',time:51.221})
 collect(b,{mode:'tour',found:2,city:0,end:'win',time:63})
 collect(b,{mode:'rush',found:0,city:0,end:'time',score:740})
 assert.ok(unlocked(b,1));assert.equal(b.times[0],51221)
 assert.ok(writeBook(b,host));assert.deepEqual(Object.keys(data),[saveKey])
 assert.deepEqual(loadBook(host),b)
 data[saveKey]='{"skin":3,"city":9,"best":-2,"finds":[8,"3"]}'
 assert.deepEqual(loadBook(host),loadBook(denied))
})
test('Haptics are gesture gated and rate limited with stronger effects taking priority',()=>{
 const messages=[],host={DeviceBridge:{postMessage:s=>messages.push(JSON.parse(s))},navigator:{userActivation:{hasBeenActive:false}}}
 const options={haptic:true,sound:false}
 const f=feedback(host,options)
 const play=(s,t)=>f.play([{sound:s,power:3}],t)
 f.wake();play('eat',20);assert.equal(messages.length,0)
 host.navigator.userActivation.hasBeenActive=true
 play('eat',30);play('eat',98);play('stomp',120)
 assert.deepEqual(messages,[{action:'vibrate',duration:6},{action:'vibratePattern',pattern:[39,24,20]}])
 options.haptic=false;play('hurt',1000);f.stop();options.haptic=true;play('win',2000)
 assert.equal(messages.length,2)
 const pulses=[]
 const browser=feedback({navigator:{vibrate:p=>pulses.push(p)}},options)
 browser.wake();browser.play([{sound:'step',power:4}],100);browser.stop()
 assert.deepEqual(pulses,[14,0])
})
