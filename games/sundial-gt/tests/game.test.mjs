import test from 'node:test'
import assert from 'node:assert/strict'
import {DT,empty,newDrive,recover,setDestination,tick} from '../game/drive.js'
import {CABLE_TIME,cableGates,cablePosition,checkEvents,enterFreeDrive,light,maxScore,pointsMax} from '../game/events.js'
import {gates,solids,paths,surface,height} from '../game/island.js'
import {directions,distance,places,project,ribbon,tourOrder,tourRoad,found,radius} from '../game/roads.js'
import {province} from '../game/province.js'
import {camera,scene} from '../game/cinema.js'
import {buildCar} from '../game/coupe.js'
import {pilot} from './pilot.mjs'

// Build real terrain, trees, walls, barriers and stations. No DOM or mock car.
const world=province({textures:false})
const car=buildCar()
const gas={...empty(),gas:1}
const brake={...empty(),gas:-1}
function run(g,seconds,input=empty()) {
  for(let n=0;n<Math.round(seconds/DT);n++)tick(g,input)
}

test('all destinations are connected and drivable from the terrace',()=>{
  assert.equal(places.length,11)
  for(let i=0;i<places.length;i++){
    const g=newDrive()
    setDestination(g,i)
    assert.ok(g.nav,places[i][2])
    const before=g.nav.route
    const {contacts}=pilot(g,{limit:110})
    assert.deepEqual(contacts,[],places[i][2])
    assert.equal(g.nav,null,places[i][2])
    assert.equal(g.score,0)
    assert.ok(found(g,i),places[i][2])
    assert.ok(distance([g.x,g.z],places[i])<radius(i),places[i][2])
    assert.ok(g.odometer<=before.length+4)
    if(i===8)assert.equal(g.paint,'sunset')
  }
  for(let a of places)for(let b of places){
    const p=directions(a,b)
    assert.ok(p)
    for(let i=1;i<p.p.length;i++)assert.ok(distance(p.p[i-1],p.p[i])<6)
  }
})

test('the quarry road is a through road and safe at the new sea wall',()=>{
  const road=ribbon(paths[11].p)
  assert.ok(road.length>=400)
  assert.equal(project(road,places[8][0],places[8][1]).d,0)
  assert.deepEqual(road.p.at(-1),[-181,-337])
  for(const p of road.p)assert.ok(height(...p)>2)
  assert.equal(surface(...places[8]),1)
})

test('selecting a route never turns a moving car',()=>{
  const g=newDrive()
  run(g,1,gas)
  const before=[g.a,g.x,g.z,g.speed,g.vx,g.vz]
  setDestination(g,6)
  assert.deepEqual([g.a,g.x,g.z,g.speed,g.vx,g.vz],before)
  assert.equal(g.nav.wrong,true)
  recover(g)
  assert.equal(g.nav.wrong,false)
  assert.equal(g.speed,0)
})

test('Grand Tour reaches the eight stops at three paces and retains the album',()=>{
  assert.ok(tourRoad.length>3580&&tourRoad.length<3583)
  for(const top of [15,21,26]){
    const g=newDrive('tour')
    const p=pilot(g,{top})
    assert.deepEqual(p.photos,tourOrder.slice(0,-1))
    assert.equal(g.outcome,'tour')
    assert.equal(g.nav.stop,8)
    assert.equal(g.stamps,255)
    assert.equal(g.paint,'azure')
    assert.equal(g.hits,0)
    assert.equal(g.score,0)
    assert.ok(g.odometer>3500)
    enterFreeDrive(g)
    assert.equal(g.activity,'free')
    assert.equal(g.stamps,255)
    assert.equal(g.nav,null)
  }
})

test('cable race only starts on Gas, then times out even when parked',()=>{
  const g=newDrive('cable')
  run(g,5)
  run(g,2,brake)
  assert.equal(g.race.stage,'ready')
  assert.equal(g.odometer,0)
  assert.equal(g.race.time,0)
  tick(g,gas)
  assert.equal(g.race.stage,'count')
  run(g,1,gas)
  assert.equal(g.speed,0)
  run(g,CABLE_TIME+1.1)
  assert.equal(g.outcome,'lost')
  assert.equal(g.race.time,CABLE_TIME)
  assert.equal(cablePosition(g),1)
  assert.equal(g.race.next,0)
  assert.equal(g.score,0)
  run(g,2,gas)
  assert.equal(g.odometer,0)
})

test('cable gates are directional, ordered and cannot be skipped by recovering',()=>{
  const g=newDrive('cable')
  run(g,2.2,gas)
  const place=(index,sign)=>{
    const [x,z,a]=cableGates[index].pose
    Object.assign(g,{x,z,vx:Math.sin(a)*sign,vz:Math.cos(a)*sign})
    checkEvents(g,DT)
  }
  place(3,1)
  assert.equal(g.race.next,0)
  place(0,-1)
  assert.equal(g.race.next,0)
  place(0,1)
  assert.equal(g.race.next,1)
  place(3,1)
  const t=g.race.time
  recover(g)
  assert.equal(g.race.next,1)
  assert.equal(g.race.time,t)
  assert.ok(Math.abs(g.nav.s-cableGates[0].s-3)<.1)
  assert.equal(g.outcome,null)
  assert.equal(g.race.missed,false)
})

test('the launch lasts exactly two seconds and a tie cannot beat the gondola',()=>{
  const g=newDrive('cable')
  run(g,2,gas)
  assert.equal(g.race.stage,'racing')
  assert.equal(g.race.time,0)
  assert.equal(g.odometer,0)
  const [x,z,a]=cableGates[3].pose
  Object.assign(g,{x,z,vx:Math.sin(a)*15,vz:Math.cos(a)*15})
  g.race.next=3
  g.race.time=CABLE_TIME-DT
  checkEvents(g,DT)
  assert.equal(g.outcome,'lost')
  assert.equal(g.race.time,CABLE_TIME)
})

test('a cautious climb wins, a slow run loses and only Sun Run pays points',()=>{
  for(const top of [12,15,18,23]){
    const g=newDrive('cable')
    pilot(g,{top})
    assert.equal(g.hits,0)
    assert.equal(g.score,0)
    assert.equal(g.outcome,top===12?'lost':'won')
    assert.equal(g.race.splits.length,top===12?3:4)
    const times=g.race.splits
    for(let i=1;i<times.length;i++)assert.ok(times[i]>times[i-1])
    if(top!==12)assert.ok(g.race.time<CABLE_TIME)
  }
})

test('gas alone cannot win either event, and there is no early beacon',()=>{
  const g=newDrive('sun')
  assert.equal(light(g),false)
  run(g,9,gas)
  assert.equal(g.phase,1)
  assert.ok(g.score>0&&g.score<pointsMax[0])
  assert.equal(light(g),false)
  recover(g)
  assert.equal(g.clean,false)
  assert.equal(g.phase,1)
  const q=newDrive('cable')
  run(q,28,gas)
  assert.equal(q.outcome,'lost')
})

test('Sun Run scores match the displayed receipt, and a timed slide matters',()=>{
  const trial=slide=>{
    const g=newDrive('sun')
    pilot(g,{top:23,slide,duration:.22,limit:38})
    assert.equal(g.hits,0)
    assert.equal(g.phase,3)
    assert.equal(g.shots.length,3)
    assert.equal(g.score,g.shots.reduce((sum,q)=>sum+q.points,0))
    for(const [i,q] of g.shots.entries()){
      assert.equal(q.components.reduce((n,[,v])=>n+v,0),q.points)
      assert.ok(q.points<=pointsMax[i])
      assert.equal(q.components.at(-1)[1],200)
    }
    assert.ok(g.highlight.length>30)
    assert.ok(g.shots[2].offset<1)
    assert.equal(light(g),false)
    return g
  }
  const smooth=trial(0),slide=trial(184)
  assert.ok(slide.shots[1].slip>=11)
  assert.ok(slide.score>smooth.score+300)
  assert.ok(slide.score<=maxScore)
  assert.equal(maxScore,9520)
})

test('a recovery only cancels that sector’s clean bonus',()=>{
  const g=newDrive('sun')
  recover(g)
  pilot(g,{top:20,limit:42})
  assert.deepEqual(g.shots.map(x=>x.clean),[false,true,true])
  assert.deepEqual(g.shots.map(x=>x.components.at(-1)[1]),[0,200,200])
})

test('braking through the beacon holds still until release, then reverse works',()=>{
  const g=newDrive('sun')
  g.phase=2
  const [x,z]=gates[2]
  Object.assign(g,{x,z:z-1,y:height(x,z-1),vz:3,speed:3})
  run(g,2,brake)
  assert.ok(g.ready)
  assert.equal(g.speed,0)
  assert.ok(Math.abs(g.z-z)<2)
  run(g,.1)
  run(g,.6,brake)
  assert.ok(g.u<-.3)
})

test('a short handbrake slide rotates, responds to countersteer and settles',()=>{
  function trial(hand){
    const g=newDrive()
    let peak=0
    for(let j=0;j<432;j++){
      const t=j*DT
      tick(g,{turn:t>2.4&&t<=2.77?.85:t>2.81&&t<3.11?-.64:0,
        gas:t>2.4?.28:1,lock:hand&&t>2.4&&t<2.72})
      peak=Math.max(g.drift,peak)
    }
    assert.ok(g.drift<.03&&Math.abs(g.omega)<.15)
    assert.equal(g.hits,0)
    assert.ok(g.speed>10)
    return peak
  }
  const normal=trial(false),slide=trial(true)
  assert.ok(slide>normal*3&&slide>.13&&slide<.5)
})

test('indexed terrain shares seams, fits 16 bits and every mode draws',()=>{
  const ground=world.ground
  assert.ok(ground.data.length/9<65535)
  for(const t of world.tiles)if(t.land){
    assert.equal(t.land.length,864)
    assert.equal(t.distant.length,216)
    const coarse=new Set(t.distant)
    for(const id of t.land){
      assert.ok(id<ground.data.length/9)
      const x=ground.data[id*9],z=ground.data[id*9+2]
      if(Math.abs(x-t.x)===24||Math.abs(z-t.z)===24)assert.ok(coarse.has(id))
    }
  }
  for(const mode of ['sun','cable','tour','free']){
    const g=newDrive(mode)
    if(mode==='free')setDestination(g,8)
    for(const aspect of [320/480,844/390]){
      for(const detail of [0,2]){
        const drawn=[]
        scene(world,car,camera(g,aspect),g,g.t,detail,m=>{if(m.data.length)drawn.push(m)})
        assert.equal(drawn.filter(m=>m===ground).length,1)
        assert.ok(ground.used>0&&ground.used<=ground.indices.length)
        assert.ok(drawn.every(m=>m.data.length%9===0))
        assert.ok(drawn.length<220)
      }
    }
  }
})

test('rebuilding the island does not duplicate its colliders',()=>{
  const count=solids.length
  assert.ok(count>1500)
  province({textures:false})
  assert.equal(solids.length,count)
})
