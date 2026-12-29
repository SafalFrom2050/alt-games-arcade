import test from 'node:test'
import assert from 'node:assert/strict'
import {province} from '../game/province.js'
import {readPassport,writePassport,recordDrive,canPaint,maxScore,photoLimit} from '../game/events.js'
import {continueDrive,driveCheckpoint,newDrive,readCheckpoint,setDestination,tick,empty} from '../game/drive.js'
import {tourOrder} from '../game/roads.js'
import {pilot} from './pilot.mjs'

province({textures:false})
const restore=book=>readPassport(writePassport(book))
function park(g,book){
  recordDrive(book,g)
  book.drive=driveCheckpoint(g,book.drive)
  return restore(book)
}
const gas={...empty(),gas:1}


test('The log restores only earned paints, known preferences and bounded pictures',()=>{
  const clean=readPassport(null)
  for(const raw of ['broken','null','{}','[]','{"version":2,"stamps":255}'])assert.deepEqual(readPassport(raw),clean)
  const invalid=readPassport(JSON.stringify({version:1,secret:1,hollows:5,stamps:256,paint:'azure',
    sunBest:maxScore+1,jumpBest:-1,settings:{sound:0,vibration:'other',graphics:true},
    cableBest:20,bestSplits:[2,16,9,20],cards:Array(11).fill('https://invalid.example/image.png')}))
  assert.deepEqual(invalid,clean)
  const photo='data:image/jpeg;base64,/9j/'+ 'A'.repeat(photoLimit-36)
  const full=readPassport(JSON.stringify({version:1,stamps:255,secret:true,hollows:3,paint:'lagoon',
    settings:{sound:false,vibration:'strong',graphics:'lite',sensitivity:'15'},cards:Array(11).fill(photo)}))
  assert.equal(full.paint,'lagoon')
  assert.equal(full.cards.length,11)
  assert(full.cards.every(image=>image===photo))
  assert(writePassport(full).length<=524288)
  assert.deepEqual(restore(full),full)
  const reduced=readPassport(writePassport(full,false))
  assert.deepEqual(reduced.cards,[])
  assert.deepEqual(reduced.settings,full.settings)
  assert(canPaint(reduced,reduced,'sunset')&&canPaint(reduced,reduced,'azure'))
  assert.equal(reduced.paint,'lagoon')
})

test('Cable Chase commits the winning time, four splits and Verde before the result screen',()=>{
  const book=readPassport(null)
  const race=newDrive('cable',book)
  pilot(race,{top:21})
  assert.equal(race.outcome,'won')
  const saved=park(race,book)
  assert.equal(saved.drive,null)
  assert.equal(saved.cableBest,race.race.time)
  assert.equal(saved.paint,'verde')
  assert.equal(saved.bestSplits.length,4)
  const slower=newDrive('cable',saved)
  assert.equal(slower.race.time,0)
  assert.deepEqual(slower.race.best,race.race.splits)
  pilot(slower,{top:17})
  assert.equal(slower.outcome,'won')
  assert(slower.race.time>saved.cableBest)
  assert.deepEqual(park(slower,saved).bestSplits,race.race.splits)
})

test('Lighting the beacon saves the final score even when the replay is skipped',()=>{
  const book=readPassport(null)
  const g=newDrive('sun',book)
  pilot(g,{top:23,slide:184,duration:.22})
  assert(g.finale>0&&g.score>0)
  const saved=park(g,book)
  assert.equal(saved.sunBest,g.score)
  const again=newDrive('sun',saved)
  assert.equal(again.phase,0)
  assert.equal(again.score,0)
  assert.equal(park(again,saved).sunBest,g.score)
})

test('The Grand Tour resumes at rest on the correct leg and finishes all eight stops',()=>{
  const book=readPassport(null)
  const g=newDrive('tour',book)
  pilot(g,{limit:46})
  assert(g.nav.stop>0&&g.nav.stop<8)
  const halfway=park(g,book)
  const restored=continueDrive(halfway)
  assert.equal(restored.activity,'tour')
  assert.equal(restored.nav.stop,g.nav.stop)
  assert.equal(restored.nav.goal,tourOrder[g.nav.stop])
  assert.equal(restored.odometer,g.odometer)
  assert.equal(restored.speed,0)
  assert.equal(restored.x,g.x)
  assert.equal(restored.z,g.z)
  assert(Math.abs(restored.nav.s-g.nav.s)<1)
  for(const name of ['stop','along']){
    const bad={...halfway.drive,[name]:99999999}
    assert.equal(readCheckpoint(bad,halfway).stop,undefined)
  }
  for(const v of [undefined,null,Infinity,-Infinity,NaN,'2',600]){
    assert.equal(readCheckpoint({...halfway.drive,x:v},halfway),null)
  }
  pilot(restored,{limit:340})
  assert.equal(restored.outcome,'tour')
  const done=park(restored,halfway)
  assert.equal(done.stamps,255)
  assert.equal(done.paint,'azure')
  assert.equal(done.drive,null)
  assert(done.tourComplete)
})

test('A clean trail jump is kept while airborne suspension returns to a safe checkpoint',()=>{
  const book=readPassport(null)
  const trail=newDrive('free',book,0)
  for(let i=0;i<390;i++)tick(trail,gas)
  const previous=park(trail,book)
  for(let i=390;i<642;i++)tick(trail,gas)
  assert(trail.air)
  const inAir=park(trail,previous)
  const car=continueDrive(inAir)
  assert.equal(car.nav.offroad,0)
  assert.equal(car.air,null)
  assert.equal(car.speed,0)
  assert.equal(car.odometer,previous.drive.metres)
  for(let i=0;i<118;i++)tick(trail,gas)
  const landed=park(trail,inAir)
  assert(landed.jumpBest>23)
  assert.equal(continueDrive(landed).jumpBest,landed.jumpBest)
})

test('A timed event never overwrites a free drive or its chosen destination',()=>{
  const book=readPassport(null)
  const g=newDrive('free',book)
  setDestination(g,2)
  pilot(g,{limit:4})
  const route=park(g,book)
  const racing=newDrive('cable',route)
  for(let i=0;i<480;i++)tick(racing,gas)
  const restored=continueDrive(park(racing,route))
  assert.equal(restored.nav.goal,2)
  assert.equal(restored.activity,'free')
  assert.equal(restored.odometer,g.odometer)
})
