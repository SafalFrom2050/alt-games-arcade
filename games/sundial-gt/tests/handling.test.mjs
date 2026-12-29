import test from 'node:test'
import assert from 'node:assert/strict'
import {controls} from '../game/controls.js'
import {DT,empty,newDrive,tick} from '../game/drive.js'
import {height,paths,wrap} from '../game/island.js'
import {province} from '../game/province.js'
import {cableRoad,poseAt,ribbon} from '../game/roads.js'

province({textures:false})
const coast=poseAt(ribbon(paths[0].p),2365)
const chapel=poseAt(cableRoad,210)
const terrace=[320,-192,0]
const degrees=180/Math.PI

// Set up a repeatable entry speed on the actual road. Let the suspension
// sample the terrain before the test starts. Nothing steers the car for us.
function onRoad([x,z,a],speed=0){
  const g=newDrive()
  Object.assign(g,{x,z,a,y:height(x,z),cam:a})
  for(let i=0;i<60;i++)tick(g,empty())
  Object.assign(g,{vx:speed*Math.sin(a),vz:speed*Math.cos(a),speed,engine:speed?1:0})
  return g
}

test('a light one-thumb start climbs steep paved and gravel roads without rollback',()=>{
  for(const road of [chapel,poseAt(ribbon(paths[5].p),215),poseAt(ribbon(paths[6].p),275)]){
    const g=onRoad(road)
    assert.ok(g.slope>.2)
    for(let i=0;i<2/DT;i++){
      tick(g,{turn:0,gas:.2,lock:false})
      assert.ok(g.u>=0)
    }
    assert.ok(g.u>1)
    assert.equal(g.hits,0)
  }
  const g=onRoad(chapel)
  for(let i=0;i<2/DT;i++)tick(g,{turn:0,gas:1,lock:false})
  assert.ok(g.u>12&&g.u<15)
  const coastSpeed=g.speed
  for(let i=0;i<.5/DT;i++)tick(g,empty())
  assert.ok(g.speed<coastSpeed-1)
})

function corner(pose,turn,braking=false){
  const gas=braking?-1:1
  const g=onRoad(pose,braking?28:20)
  const heading=()=>Math.sign(turn)*wrap(Math.atan2(g.vx,g.vz)-pose[2])*degrees
  let slip=0
  for(let i=1;i<=(braking?78:72);i++){
    tick(g,{turn,gas,lock:false})
    slip=Math.max(slip,Math.abs(g.slipAngle)*degrees)
    if(i===24)assert.ok(heading()>(braking?2:Math.abs(turn)*3.4))
  }
  const change=heading()
  assert.ok(slip<2.6,'body slip '+slip)
  assert.ok(braking?g.speed<22:g.speed>20)
  assert.equal(g.skids.length,0)
  for(let i=0;i<36;i++)tick(g,{turn:0,gas,lock:false})
  assert.ok(Math.abs(g.omega)<.05)
  assert.ok(heading()-change<5.5)
  assert.equal(g.hits,0)
  return change
}

test('at 72 km/h the path turns promptly on the coast, climb and descent, then settles',()=>{
  for(const road of [coast,chapel,terrace])for(const side of [1,-1]){
    const mild=corner(road,.35*side)
    const full=corner(road,side)
    assert.ok(mild>7&&mild<10)
    assert.ok(full>14.5&&full<18)
  }
})

test('hard braking from 101 km/h retains steering and straight stops stay predictable',()=>{
  for(const road of [coast,chapel,terrace]){
    for(const side of [1,-1])assert.ok(corner(road,side,true)>10)
    const g=onRoad(road,22)
    for(let i=0;i<300&&g.speed>.01;i++)tick(g,{gas:-1,turn:0,lock:false})
    assert.equal(g.speed,0)
    assert.ok(g.odometer>15&&g.odometer<23)
    assert.equal(g.hits,0)
  }
})

test('the open shoulder at Sun Terrace eases from asphalt to gravel and grass',()=>{
  let last
  for(let offset=4;offset<=8;offset+=.25){
    const g=onRoad([320-offset,-180,0],18)
    for(let i=0;i<12;i++)tick(g,{gas:1,turn:0,lock:false})
    assert.equal(g.hits,0)
    if(last!==undefined)assert.ok(Math.abs(g.ax-last)<.55)
    if(offset===4)assert.ok(g.ax>4)
    if(offset===8)assert.ok(g.ax<3.5)
    last=g.ax
  }
})

// Exercise the actual pointer mapping in isolation. The browser suite also
// checks capture, layout, cancellation and real device-coordinate events.
function driver(){
  const keys=new EventTarget(),surface=new EventTarget(),pedals=new EventTarget()
  pedals.querySelectorAll=()=>[]
  globalThis.window=keys
  let c
  try{c=controls({surface,pedals,active:()=>true,wake:()=>{}})}
  finally{delete globalThis.window}
  const key=(type,key)=>keys.dispatchEvent(Object.assign(new Event(type),{key}))
  const move=(x,y,id=1)=>{c.move(id,x,y);return {...c.read(DT)}}
  return {c,key,move}
}

test('a sideways Gas swipe steers equally both ways and keeps power through a thumb arc',()=>{
  const {c,move}=driver()
  for(const [w,h,inset] of [[844,390,48],[480,320,42.5],[390,844,40],[320,480,40]]){
    c.size(w,h,{})
    const x=w-inset,y=h-65
    c.press(1,'gas',x,y)
    const left=move(x-30,y+15),right=move(x+30,y+15)
    assert.ok(right.turn>.48&&right.turn<.85)
    assert.equal(left.turn,-right.turn)
    assert.equal(left.gas,1)
    assert.equal(right.gas,1)
    assert.equal(move(x+3,y+1).turn,0)
    assert.ok(move(x,y+45).gas<.65)
    assert.equal(move(w-2,y).turn,1)
    c.release(1)
    assert.deepEqual(c.read(DT),empty())
  }
})

test('road gestures use the same reach in portrait and landscape and allow braking',()=>{
  const {c,move}=driver()
  let previous
  for(const [w,h] of [[844,390],[390,844]]){
    c.size(w,h,{})
    const x=w/2,y=h*.6
    c.press(1,'stick',x,y)
    const a=move(x-30,y-60)
    assert.equal(a.gas,1)
    assert.ok(a.turn<-.3&&a.turn>-.45)
    if(previous)assert.deepEqual(a,previous)
    previous=a
    assert.equal(move(x+30,y-60).turn,-a.turn)
    assert.equal(move(x+65,y-65).turn,1)
    assert.equal(move(x,y+6).gas,0)
    assert.equal(move(x,y+65).gas,-1)
    c.clear()
    assert.deepEqual(c.read(DT),empty())
  }
})

test('centering a drag overrides tilt until release and a second thumb takes priority',()=>{
  const {c,move}=driver()
  c.size(844,390,{})
  c.wheel.read=()=>.3
  c.press(1,'gas',796,328)
  assert.equal(c.read(DT).turn,.3)
  assert.ok(move(770,328).turn<0)
  assert.equal(move(796,328).turn,0)
  c.press(2,'stick',300,210)
  assert.ok(move(344,270,2).turn>.5)
  assert.equal(move(770,328).gas,1)
  c.release(2)
  assert.ok(c.read(DT).turn<0)
  c.release(1)
  assert.equal(c.read(DT).turn,.3)
  assert.equal(c.read(DT).gas,0)
})

test('keys ramp progressively and countersteer without waiting for full lock',()=>{
  const {c,key}=driver()
  key('keydown','w')
  key('keydown','a')
  const initial=c.read(DT).turn
  assert.ok(initial<0&&initial>-.2)
  for(let i=0;i<18;i++)c.read(DT)
  assert.ok(c.input.turn<-.8)
  key('keyup','a')
  key('keydown','d')
  for(let i=0;i<9;i++)c.read(DT)
  assert.ok(c.input.turn>.35)
  assert.equal(c.input.gas,1)
  key('keyup','d')
  for(let i=0;i<24;i++)c.read(DT)
  assert.ok(Math.abs(c.input.turn)<.01)
  c.clear()
  assert.deepEqual(c.read(DT),empty())
})
