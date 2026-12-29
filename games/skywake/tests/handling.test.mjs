import test from 'node:test'
import assert from 'node:assert/strict'
import {journal,depart,tick,DT,rushBonus,travel,recover,activities,gateAt,crossing,lockOn} from '../game/flight.js'
import {breeds,region,rank,eggs,pups,relics,height,deckAt,bridges} from '../game/atlas.js'
import {thermalAt,thermals} from '../game/soar.js'
import {slipstream,medal} from '../game/journeys.js'
import {pilot,course,keyboard} from './pilot.mjs'
import {survey,rectangle} from './framing.mjs'
import {playerDragon,wingMarks} from '../game/drake.js'
import {Mesh,add,angle,basis,hypot,PI} from '../game/mesh.js'
import {camera} from '../game/daylight.js'

const near=(a,b,tolerance=.00001)=>assert(Math.abs(a-b)<tolerance,'Expected '+a+' ≈ '+b)
const run=(g,n,input={})=>{for(let i=0;i<n;i++)tick(g,typeof input==='function'?input(g,i):input);return g}
const ratios=[390/844,.75,1,4/3,16/9,844/390,2.72]

test('upgrade retains original saves, respects mute and bounds every expanded counter',()=>{
 const old={eggs:255,pups:63,relics:31,seen:31,wins:15,kind:3,best:7038,times:[14,53,25,38],sound:false}
 const updated=journal(JSON.stringify(old))
 assert.equal(updated.music,false)
 assert.equal(rank(updated),5)
 assert.equal(updated.kind,3)
 assert.equal(updated.best,7038)
 assert.deepEqual(updated.times,[14,53,25,38,0,0,0,0,0])
 assert.equal(journal(JSON.stringify({...old,music:true})).music,true)
 assert.equal(journal(JSON.stringify({...old,sound:true,music:false})).music,false)
 const full=journal(JSON.stringify({eggs:2**27,pups:1e6,relics:1e6,wins:1e6,kind:4}))
 assert.equal(full.wins,511)
 assert.equal(full.eggs,(1<<eggs.length)-1)
 assert.equal(full.pups,(1<<pups.length)-1)
 assert.equal(full.relics,(1<<relics.length)-1)
 assert.equal(full.kind,4);assert.equal(rank(full),9)
})

test('all timed routes have swept, oriented, physically shared timing planes',()=>{
 for(const a of activities)if(a.track)for(let i=0;i<a.track.length;i++){
   const {p,normal,radius,vertical,yaw,pitch}=gateAt(a,i)
   const {right,front,up}=basis(yaw,pitch)
   near(hypot(...normal),1)
   front.forEach((v,k)=>near(v,normal[k]))
   const cross=d=>crossing(a,i,add(add(p,right,d),normal,-.65),add(add(p,right,d),normal,.1))
   assert.equal(crossing(a,i,add(p,normal,-radius),add(p,normal,-.02)),null)
   assert(cross(radius*.47).good)
   assert(!cross(radius*.82).good)
   assert.equal(cross(radius+1.6),null)
   const high=add(p,up,vertical+1.55)
   assert.equal(crossing(a,i,add(high,normal,-.2),add(high,normal,.2)),null)
 }
})

test('short vertical gestures keep the opening guide while a bank cuts it loose',()=>{
 const g=depart()
 tick(g,{lift:-.103});run(g,460)
 assert(g.auto);assert(g.book.eggs&1)
 tick(g,{turn:.46})
 assert(!g.auto)
 const quick=depart()
 run(quick,99,{lift:-1})
 assert(quick.auto&&quick.skim>.68)
})

test('outer shoulders of sea arches have a curved upper limit',()=>{
 const g=depart()
 travel(g,6)
 run(g,344,(_,i)=>({turn:i<32?1:0,lift:i<160?.395:0}))
 assert(g.z>-235&&g.y>20&&g.x>1647)
 assert.equal(g.bumps,0)
 assert(deckAt(bridges[0],0)>12)
})

test('Pearlspine dive clears the ridge without a sudden camera swing',()=>{
 const g=depart(),cameraTracks=[844/390,16/9,390/844].map(r=>({r}))
 travel(g,2)
 for(let i=0;i<952;i++){
   tick(g,{turn:.1,lift:-.5,dash:true})
   for(const c of cameraTracks){
     const {eye,front}=camera(g,c.r)
     if(c.last)assert(hypot(...front.map((v,j)=>v-c.last[j]))<.15,'Sudden swing on tick '+i)
     c.last=front
     for(const p of [eye,add(eye,front,4),add(eye,front,8)]){
       assert(p[1]>height(p[0],p[2]),'Under the ridge on tick '+i)
     }
   }
 }
 assert.equal(g.bumps,1)
})


test('bank leads the path, braking tightens a turn, a dive retains speed on pullout',()=>{
 const flight=()=>{
   const g=depart()
   Object.assign(g,{x:1393,y:319,z:625,auto:false})
   return g
 }
 const a=flight(),b=flight()
 run(a,15,{turn:.85});run(b,15,{turn:.85,brake:true})
 assert(a.bank>.18&&a.track<a.yaw&&a.slip>0)
 run(a,46,{turn:.85});run(b,46,{turn:.85,brake:true})
 assert(a.speed>b.speed+5&&a.yaw<b.yaw)
 const c=run(flight(),182,{lift:-.91})
 const fast=c.speed
 assert(fast>53&&c.glide>.73&&c.wingFold>.43)
 run(c,42,{lift:.8})
 assert(c.y>100&&c.speed>40&&c.speed<fast&&c.pull>.02)
 assert(c.speed>breeds[c.book.kind].speed+8&&c.zoom>.35)
})

test('a rolling dash translates the dragon and turns the rig once per charge',()=>{
 for(const side of [-1,1]){
   const g=depart()
   travel(g,6);g.y=166
   const x=g.x
   run(g,35,{roll:side})
   assert(g.roll*side>PI*.95)
   assert(g.wingFold>.48)
   run(g,80,{roll:side})
   assert.equal(g.signals.filter(m=>m==='roll').length,1)
   assert.equal(g.signals.filter(m=>m==='dash').length,1)
   assert.equal(g.roll,0);assert.equal(g.rollSide,0)
   near(angle(g.yaw),0)
   assert((g.x-x)*side>10)
   tick(g);g.energy=.2
   tick(g,{roll:side})
   assert.equal(g.rollSide,0)
 }
})

test('wingtip trails and camera agree with animated geometry in rolls and dive recovery',()=>{
 const mesh=new Mesh()
 for(const y of [2.08,6,37,287]){
   for(const [turn,lift] of [[0,0],[-1,0],[0,-.82],[.92,1]]){
     const g=depart()
     travel(g,6);g.y=y
     for(let i=0;i<108;i++){
       tick(g,{roll:i===3?-1:0,turn,lift})
       if(i%3)continue
       mesh.n=0
       const tips=playerDragon(mesh,g)
       assert.deepEqual(tips,wingMarks(g))
       for(const ratio of ratios){
         const box=rectangle(mesh,camera(g,ratio))
         assert(box.t>0&&box.l>0&&box.b<1&&box.r<1,'Unsafe roll framing '+JSON.stringify({y,turn,lift,i,ratio,box}))
       }
       if(g.y<6&&g.clearance>=g.y-.01)for(const p of tips)assert(p[1]>0)
     }
   }
 }
})

test('actual mesh remains on screen in all nine events, with bounded movement per tick',()=>{
 for(let i=0;i<activities.length;i++){
   const {summary,distance,climb}=survey(i,6)
   assert(distance<1.19&&climb<1.19,activities[i].name+' discontinuity')
   for(const item of summary)assert.equal(item.clipped,0,activities[i].name+' clipped '+JSON.stringify(item))
 }
})

test('no rescues through mountains, even when the cage is within reach',()=>{
 const g=depart()
 const p=pups[2]
 Object.assign(g,{x:629.644,y:169.967,z:716.497,yaw:5.02655,pitch:Math.atan2(p[1]-169.967,89)})
 assert(hypot(p[0]-g.x,p[1]-g.y,p[2]-g.z)<breeds[0].range)
 assert(!lockOn(g,p))
 Object.assign(g,{x:p[0],y:p[1]+18,z:p[2]-22,yaw:0,pitch:-.65})
 assert(lockOn(g,p))
})

test('thermals, diving and drafting are spatial mechanics, with a steerable exit',()=>{
 const [x,z,r,low,top]=thermals.at(-1)
 assert(thermalAt(x,low+35,z)>.96)
 assert(!thermalAt(x+r+1,low+35,z)&&!thermalAt(x,top+1,z))
 const air=()=>Object.assign(depart(),{x,y:low+35,z:z-15,energy:0,auto:false})
 const g=run(air(),79),dive=run(air(),79,{lift:-1})
 assert(g.liftWind>.59&&g.energy>.13&&g.vy>8)
 assert(dive.vy<0&&dive.liftWind===0)
 assert(g.signals.includes('thermal'))
 const a=depart(undefined,0)
 assert(slipstream(a)>0)
 run(a,262,{})
 assert(a.draft>.06)
 a.x+=55;assert.equal(slipstream(a),0)
})

test('guardians cannot be beaten by spamming free Recover and Fire',()=>{
 for(const i of [2,3,7]){
   const g=depart(undefined,i)
   run(g,226)
   g.energy=.31;g.invincible=0;g.heat=.66;g.overheat=.69
   recover(g)
   assert.equal(g.energy,.31);assert.equal(g.invincible,0)
   assert.equal(g.heat,.66);assert.equal(g.overheat,.69)
   const t=g.elapsed
   recover(g);near(g.elapsed,t)
   for(let n=0;n<730;n++){recover(g);tick(g,{fire:true})}
   assert.notEqual(g.outcome,'win')
   assert(g.elapsed>=11&&g.bumps===1)
 }
})

test('recovering toward a lantern has a cost without granting any distance',()=>{
 const g=depart(undefined,5)
 run(g,226)
 let gate=-1
 for(let i=0;i<8000&&!g.outcome;i++){
   if(g.gate!==gate){
     gate=g.gate
     const {x,y,z,elapsed}=g
     recover(g);near(g.x,x);near(g.y,y);near(g.z,z);near(g.elapsed,elapsed+3)
   }
   tick(g,{fire:true})
 }
 assert(medal(5,g.elapsed)<3)
})

test('whole-tick timing admits exact deadlines, awards exact cutoffs and counts centiseconds',()=>{
 assert.equal(rushBonus(17),350)
 assert.equal(rushBonus(20.5),0)
 assert.equal(rushBonus(20.5-DT),1)
 assert.equal(rushBonus(19.1),140)
 for(const [id,a] of activities.entries()){
   assert.equal(medal(id,a.silver+1e-10),2)
   assert.equal(medal(id,a.gold+1e-10),3)
   assert.equal(medal(id,a.gold+DT),2)
   assert.equal(medal(id,a.silver+DT),1)
   const g=depart(undefined,id)
   run(g,225)
   assert.equal(g.elapsed,0);assert.equal(g.countdown,0)
   g.ticks=Math.round(a.limit/DT)-1
   tick(g,{lift:1});assert.equal(g.elapsed,a.limit);assert.equal(g.outcome,'')
   tick(g);assert.equal(g.outcome,'lost')
 }
})

test('all challenges support analogue and keyboard play with stored single victories',()=>{
 for(const input of [pilot,keyboard])for(const [i,a] of activities.entries()){
   const g=course(i,input)
   assert.equal(g.outcome,'win',a.name)
   assert.equal(g.book.wins,1<<i)
   assert(g.firstWin)
   assert.equal(g.book.times[i],g.elapsed)
   if(a.runes)assert(g.runes>=a.required)
   if(a.lights)assert.equal(g.lit.length,9)
   if(a.ray){assert.deepEqual(g.boss.crystal,[0,0]);assert.equal(g.boss.phase,2)}
   assert.equal(g.book.best,i?0:g.score)
 }
})

test('free flight can cross either sea, return winds turn the player before empty space',()=>{
 for(const side of [-1,1]){
   const g=depart()
   Object.assign(g,{y:476,yaw:side*PI/2,track:side*PI/2,auto:false})
   let entered=false,back=false,far=0
   for(let i=0;i<90*96;i++){
     tick(g,{dash:i%260===0})
     far=Math.max(far,Math.abs(g.x))
     entered||=region(g.x,g.z)===(side>0?6:7)
     back||=entered&&Math.abs(g.x)<1250
   }
   assert(entered&&back);assert(far>2140&&far<2360)
   const i=side>0?6:7
   assert(g.book.seen&1<<i)
   assert(g.book.seen&1)
   assert.equal(journal(JSON.stringify(g.book)).seen,g.book.seen)
 }
})
