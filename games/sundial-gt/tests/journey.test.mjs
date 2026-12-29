import test from 'node:test'
import assert from 'node:assert/strict'
import {newDrive,tick,empty,DT,relocate,setDestination,faceRoute,driveCheckpoint,continueDrive,recover,drivingLine} from '../game/drive.js'
import {acceptDuel} from '../game/voyage.js'
import {nearbyRival} from '../game/rolling.js'
import {highways,regions,links} from '../game/archipelago.js'
import {height,skyHeight,skyway,nearBlocks,separation,start,surface,paths,firstOuter,crossing,wrap} from '../game/island.js'
import {ribbon,at,poseAt,project,directions,destinations,found,guide} from '../game/roads.js'
import {readPassport,recordDrive,writePassport,photoLimit} from '../game/events.js'
import {calendar,eventById,road,readLog,clues,tale,hourReady,echoAt,dailyKey,challenge,earn,clubRep,hasCar,purchase,updateClimate,salvage,routeToKey,offerAt,runTarget} from '../game/voyage.js'
import {province} from '../game/province.js'
import {camera} from '../game/cinema.js'
import {point} from '../game/mesh.js'
import {pilot} from './pilot.mjs'
const map=province({textures:false})
const gas={...empty(),gas:1}
const roll=(g,t,input=gas)=>{for(let i=0;i<t/DT;i++)tick(g,input)}
const fresh=()=>readPassport(null)
const reload=(book,photos=true)=>readPassport(writePassport(book,photos))
const pace={drift:{top:27,lateral:6,slide:890,duration:.79},velocity:{top:35}}
const drive=(g,options={})=>pilot(g,{top:23,limit:585,...pace[g.run?.id],...options})

test('all crossings have continuous surfaces and the added roads have no blocked lanes',()=>{
 assert.equal(regions.length,5)
 assert.equal(links.filter(b=>b.span==='bridge').length,6)
 assert.equal(links.filter(b=>b.span==='tunnel').length,1)
 assert.equal(paths.length-firstOuter,highways.length)
 let total=0
 for(const area of map.outer.zones){
  assert.ok(area.ground.data.length/9<65535)
  assert.ok(area.ground.data.every(Number.isFinite))
 }
 for(const r of highways){
  const line=road(r.id)
  total+=line.length
  assert.ok(directions(start,line.p[0]),r.id)
  for(let s=0;s<line.length;s+=2){
   const [x,z]=at(line,s),y=height(x,z)
   assert.ok(y>.42||r.span==='tunnel',r.id+' at '+s)
   assert.ok(Math.abs(y-height(...at(line,s+1)))<.57,r.id+' grade at '+s)
   assert.notEqual(surface(x,z),2)
   for(const object of nearBlocks(x,z))assert.ok(separation(x,z,object)[2]>r.w+.6,r.id+' at '+s)
  }
 }
 assert.ok(total>33000)
 const tunnel=road('east')
 assert.ok(height(...at(tunnel,347))< -12)
 assert.equal(crossing(...at(tunnel,309)).b.id,'east')
 const podium=map.outer.fantasy.island.data
 const floor=Math.min(...skyway.s.filter(s=>s>780).map(skyHeight))
 for(let i=0;i<podium.length;i+=9){
  if(podium[i+3]!==Math.fround(93/255))continue
  assert.ok(podium[i+1]<floor)
 }
})

test('all 20 new postcard stops and three hidden cars can be driven to from the terrace',()=>{
 for(const goal of [...destinations.slice(11).map((_,i)=>i+11),...salvage.map(s=>'find'+s.car)]){
  const g=newDrive()
  if(typeof goal==='number')setDestination(g,goal)
  else {assert.ok(routeToKey(g,goal));faceRoute(g)}
  assert.ok(g.nav,goal)
  assert.ok(g.nav.route.length>900)
  drive(g,{limit:200})
  assert.equal(g.hits,0,String(goal))
  assert.ok(!g.nav,String(goal))
  if(typeof goal==='number')assert.ok(found(g,goal),String(goal))
  else assert.equal(offerAt(g)?.[0],goal.replace('find','find-'))
 }
})

test('all new events can each be completed with real inputs and record a replay',()=>{
 const book=fresh()
 for(const event of calendar){
  const g=newDrive(event.id,book)
  roll(g,1,empty())
  assert.equal(g.run.time,0)
  assert.equal(g.run.stage,'ready')
  const before=book.log.credits
  drive(g)
  const r=g.run
  assert.equal(g.outcome,'pass',event.id+' '+r.reason)
  assert.equal(r.next,r.gates.length)
  assert.equal(g.hits,0,event.id)
  assert.ok(book.log.credits>before)
  assert.ok(book.log.records[event.id].medal>=1)
  assert.equal(book.log.ghosts[event.id],r.trace)
  assert.ok(r.trace.length<=40960)
  const [x,z,a]=echoAt(r.trace,0),opening=poseAt(event.track,0)
  assert.ok(Math.hypot(opening[0]-x,opening[1]-z)<.05)
  assert.ok(Math.abs(wrap(a-opening[2]))<.006)
  assert.equal(echoAt(r.trace,r.trace.length*.02),undefined)
  assert.equal(newDrive(event.id,book).run.tape,r.trace)
  if(event.id==='hour'){
   assert.equal(r.gates.length,13)
   assert.ok(r.precise>=10)
   assert.equal(r.cleanBonus,10*r.precise)
   assert.equal(g.lastStamp,31)
   assert.ok(hasCar(g.log,5))
  }
  const paid=g.log.credits
  roll(g,.8);recordDrive(book,g)
  assert.equal(paid,g.log.credits)
  assert.equal(book.sunBest,0)
  assert.equal(book.cableBest,0)
 }
 const next=reload(book)
 for(let k=0;k<3;k++)assert.ok(clubRep(next.log,k)>=6)
 assert.equal(Object.keys(next.log.records).length,calendar.length)
 assert.equal(next.log.credits,book.log.credits)
 assert.deepEqual(next.log.records,book.log.records)
 assert.deepEqual(next.log.ghosts,book.log.ghosts)
})

test('new timed runs wait for Gas, penalise loitering and cannot skip a gate on recovery',()=>{
 for(const id of ['downhill','storm','ashfall','market','ferry','express','summit']){
  const g=newDrive(id)
  roll(g,4,empty())
  assert.equal(g.t,0)
  roll(g,1.29)
  roll(g,115,empty())
  assert.equal(g.outcome,'fail',id)
  assert.equal(g.log.credits,180)
  assert.deepEqual(g.log.records,{})
  if(id==='downhill')assert.match(g.run.reason,/Slide/)
  if(id==='storm'||id==='ashfall')assert.ok(g.run.time<18)
 }
 const g=newDrive('hunter')
 roll(g,1.26)
 relocate(g,...poseAt(g.nav.route,g.run.gates[0].s+39))
 g.nav.i=project(g.nav.route,g.x,g.z).i
 roll(g,.1)
 assert.ok(g.run.missed)
 recover(g)
 assert.equal(g.run.next,0)
 assert.ok(g.nav.s<g.run.gates[0].s-17)
 assert.ok(!g.run.missed)
})

test('challenge invitations are deterministic, use stock physics and keep separate results',()=>{
 for(const bad of ['12','12345','a123','@@@@',' 107','3e10','1#12'])assert.equal(challenge(bad),null)
 assert.deepEqual(dailyKey(new Date('2026-12-28T00:10Z')),dailyKey(new Date('2026-12-28T20:50Z')))
 const code='0002',event=challenge(code)
 assert.equal(event.id,'ferry')
 const book=fresh()
 book.log.credits=5000
 assert.ok(purchase(book.log,'car',4))
 book.log.mods[4].lift=2
 const g=newDrive('trial-'+code,book),stock=newDrive('trial-'+code)
 assert.equal(g.run.event.code,code)
 const {inputs}=drive(stock,{record:true})
 for(const control of inputs)for(let j=0;j<6;j++)tick(g,control)
 assert.equal(g.outcome,'pass')
 assert.equal(g.run.time,stock.run.time)
 assert.equal(g.x,stock.x)
 assert.equal(g.log.records.ferry,undefined)
 assert.equal(g.log.times[0].code,code)
 assert.equal(reload(book).log.times[0].time,g.run.time)
 const daily=dailyKey(),day=newDrive('trial-'+daily.code,book)
 drive(day)
 assert.equal(day.outcome,'pass',day.run.id)
 assert.equal(day.run.bonus,250)
 assert.equal(book.log.daily,daily.key)
 const retry=newDrive('trial-'+daily.code,book)
 drive(retry)
 assert.equal(retry.run.bonus,0)
 assert.equal(book.log.times.filter(r=>r.code===daily.code).length,1)
})

test('legacy clues in any order, the dial and the final reward survive photo-free saves',()=>{
 const old=readPassport(JSON.stringify({version:1,stamps:136,hollows:3,secret:true,paint:'lagoon'}))
 assert.ok(hourReady(old))
 let book=fresh()
 for(const i of [8,10,3,9]){
  const g=newDrive('free',book),[x,z]=destinations[i]
  if(i>=9){
   relocate(g,x+20,z,0)
   assert.notEqual(offerAt(g)?.[0],'card-'+i)
  }
  relocate(g,x,z,0);tick(g,empty())
  assert.ok(found(g,i))
  if(i!==8)assert.equal(offerAt(g)?.[0],'card-'+i)
  recordDrive(book,g)
  book=reload(book,false)
 }
 assert.ok(hourReady(book))
 assert.equal(clues(book),3)
 const g=newDrive('hour',book)
 drive(g)
 recordDrive(book,g)
 const sky=reload(book,false)
 assert.ok(hasCar(sky.log,5))
 assert.equal(sky.cards.length,0)
 assert.equal(sky.log.ghosts.hour,undefined)
 assert.ok(sky.log.records.hour)
})

test('the economy distinguishes leads, restorations, home purchases and paint choice',()=>{
 const book=fresh(),l=book.log
 assert.equal(l.credits,180)
 assert.ok(!purchase(l,'car',1))
 l.credits=2000
 assert.ok(!purchase(l,'car',1))
 l.finds|=2
 assert.ok(purchase(l,'car',1))
 assert.ok(!purchase(l,'car',1))
 assert.equal(l.credits,1720)
 assert.ok(purchase(l,'garage',2))
 assert.ok(!purchase(l,'garage',2))
 assert.equal(l.credits,1370)
 assert.equal(l.car,1)
 assert.ok(!purchase(l,'car',5))
 l.pinned=true
 const g=newDrive('free',book)
 relocate(g,-392,-349,Math.PI)
 tick(g,empty())
 assert.ok(g.secret)
 assert.equal(g.paint,'orange')
 recordDrive(book,g)
 const copy=reload(book)
 assert.equal(copy.log.car,1)
 assert.equal(copy.log.garages,5)
 const invalid=readLog({car:5,rides:63,mods:[{lift:-7,kit:20}],times:[{code:'bad!'}],credits:-1})
 assert.equal(invalid.car,0)
 assert.equal(invalid.mods[0].kit,0)
 assert.ok(!hasCar(invalid,5))
 assert.equal(invalid.credits,180)
 assert.deepEqual(invalid.times,[])
})

test('full galleries remove optional bytes first and keep the last postcard and every discovery',()=>{
 const b=fresh()
 Object.assign(b,{stamps:255,hollows:3,secret:true})
 b.log.views=1048575
 const data='data:image/jpeg;base64,/9j/'+ 'B'.repeat(photoLimit-35)
 b.cards=Array(32).fill(data)
 for(const e of calendar){
  b.log.records[e.id]={medal:3,time:97,score:200,wins:2}
  b.log.ghosts[e.id]='01a2U_34'.repeat(4450)
 }
 const raw=writePassport(b)
 assert.ok(raw.length<=524288)
 const after=readPassport(raw)
 assert.equal(after.cards[31],data)
 assert.ok(after.cards.filter(Boolean).length>10)
 assert.equal(after.log.views,1048575)
 assert.deepEqual(after.log.records,b.log.records)
 assert.ok(hasCar(after.log,5))
})

test('undersea free-drive checkpoints restore the route, time, weather and road height',()=>{
 const book=fresh(),g=newDrive('free',book)
 const tunnel=road('east')
 relocate(g,...poseAt(tunnel,346));g.t=379
 g.log.weather='storm';g.log.hour=23;g.log.flow=false
 routeToKey(g,'express')
 roll(g,.5,empty())
 book.drive=driveCheckpoint(g)
 assert.ok(book.drive)
 assert.ok(g.y<0&&g.climate.rain===1&&g.climate.night===1)
 const next=continueDrive(reload(book))
 assert.equal(next.y,g.y)
 assert.equal(next.climate.hour,23)
 assert.equal(next.nav.key,'express')
 assert.ok(next.nav.route.length>300)
 assert.equal(driveCheckpoint(newDrive('ferry',book),book.drive),book.drive)
 const trial=newDrive('sun',book)
 updateClimate(trial)
 assert.equal(trial.climate.rain,0)
})

test('stationary drivers can finish Ghost Driver after crossing the line without recrossing',()=>{
 const g=newDrive('ghost')
 const {inputs}=drive(newDrive('ghost'),{top:15,record:true})
 for(const input of inputs){
  for(let i=0;i<6;i++)tick(g,input)
  if(g.nav.route.length-g.nav.s<10.8)break
 }
 assert.ok(g.run.score<8)
 roll(g,12,{...empty(),gas:-1,lock:true})
 assert.ok(g.run.crossed)
 assert.equal(g.outcome,'pass')
 assert.ok(!g.run.missed)
 assert.equal(g.run.medal,1)
})

test('spontaneous rolling duels stay on the current road in both directions on every island',()=>{
 for(const id of ['', 'rim','bay','coast','basin'])for(const sign of [-1,1]){
  const book=fresh(),g=newDrive('free',book),line=id?road(id):ribbon(paths[0].p)
  const [x,z,a]=poseAt(line,sign===1?966:1060)
  relocate(g,x,z,a+(sign===1?0:Math.PI))
  g.t=39;g.odometer=490
  roll(g,1.6)
  const invite=nearbyRival(g),start=[g.x,g.z,g.speed,g.vx,g.vz]
  assert.ok(invite)
  assert.equal(offerAt(g)[0],'duel')
  assert.ok(acceptDuel(g))
  assert.deepEqual([g.x,g.z,g.speed,g.vx,g.vz],start)
  const [u,v]=at(g.nav.route,runTarget(g))
  assert.ok(Math.hypot(u-invite.pose[0],v-invite.pose[1])<.3)
  const money=g.log.credits
  assert.ok(g.nav.route.length>410)
  drive(g,{top:27,limit:46})
  assert.equal(g.activity,'free')
  assert.equal(g.run,null)
  assert.equal(g.outcome,null)
  assert.equal(g.log.credits,money+90)
  assert.ok(g.speed>10)
  recordDrive(book,g)
  assert.equal(reload(book).log.duels,1)
  assert.deepEqual(book.log.records,{})
 }
})

test('driving on, declining or losing a duel never charges the driver or restarts the car',()=>{
 const line=road('rim')
 for(const accept of [false,true]){
  const g=newDrive('free')
  relocate(g,...poseAt(line,966))
  g.t=39;g.odometer=514
  roll(g,1.6)
  assert.ok(nearbyRival(g))
  if(accept)assert.ok(acceptDuel(g))
  const money=g.log.credits
  roll(g,38,{...empty(),gas:-1,lock:true})
  assert.equal(g.activity,'free')
  assert.equal(g.outcome,null)
  assert.equal(g.log.credits,money)
  assert.equal(g.log.duels,0)
  assert.equal(nearbyRival(g),null)
 }
})

test('High Wire credits the displayed speed, breaks ties by time and saves the matching ghost',()=>{
 const book=fresh()
 function race(top){
  const g=newDrive('skyline',book)
  drive(g,{top})
  assert.equal(g.hits,0)
  return g.run
 }
 assert.equal(race(18).score,0)
 const borderline=race(18.75)
 assert.ok(borderline.score>100&&borderline.score<220)
 const first=race(21),second=race(27)
 assert.ok(first.medal===3&&second.medal===3)
 assert.equal(Math.floor(first.score),Math.floor(second.score))
 assert.ok(second.time<first.time&&second.record)
 assert.equal(race(24).record,false)
 assert.equal(book.log.ghosts.skyline,second.trace)
 assert.equal(book.log.records.skyline.time,second.time)
})

test('the night signal can be found from either direction and respects a pinned finish',()=>{
 for(const dir of [-1,1]){
  const book=fresh(),g=newDrive('free',book)
  g.log.hour=23;g.log.flow=false;g.log.traffic=false
  g.log.pinned=dir===1
  relocate(g,dir===1?-164:248,-1412,dir*Math.PI/2)
  roll(g,14.7)
  assert.equal(g.hits,0)
  assert.ok(g.log.aurora)
  assert.equal(g.paint,g.log.pinned?'orange':'aurora')
  assert.equal(g.activity,'free')
  const old=g.log.credits
  relocate(g,dir===1?-164:248,-1412,dir*Math.PI/2)
  roll(g,14.7)
  assert.equal(g.log.credits,old)
  recordDrive(book,g)
  const next=reload(book)
  assert.ok(next.log.aurora)
  assert.equal(next.paint,g.paint)
 }
 const g=newDrive()
 g.log.flow=false;g.log.hour=14
 relocate(g,-116,-1414.9,Math.PI/2)
 roll(g,1,empty())
 assert.equal(g.signal,null)
 g.log.hour=23
 roll(g,1,empty())
 assert.equal(g.signal.count,1)
 roll(g,31,empty())
 assert.equal(g.signal.count,1)
 assert.equal(g.log.aurora,false)
})

test('the sunset invitation appears at the dial only after the three clues',()=>{
 const g=newDrive('free',{secret:true,stamps:136,hollows:1})
 relocate(g,-392,-349,Math.PI)
 g.log.hour=18.3
 updateClimate(g)
 assert.equal(offerAt(g)[0],'card-8')
 g.hollows=3
 assert.equal(offerAt(g)[0],'start-hour')
 g.log.hour=14
 updateClimate(g)
 assert.equal(offerAt(g)[0],'mystery')
})
