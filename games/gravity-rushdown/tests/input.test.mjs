import test from 'node:test'
import assert from 'node:assert/strict'
import {controls} from '../game/controls.js'

function setup(t){
  const host=new EventTarget(),pane=new EventTarget(),log=[]
  const screen={orientation:{angle:0}}
  pane.querySelectorAll=()=>[]
  host.DeviceOrientationEvent={requestPermission:async()=>'granted'}
  let time=10,timeout
  const context={window:host,innerWidth:390,innerHeight:844,screen,
    performance:{now:()=>time},setTimeout:f=>{timeout=f}}
  for(const [k,value] of Object.entries(context)){
    const old=Object.getOwnPropertyDescriptor(globalThis,k)
    Object.defineProperty(globalThis,k,{configurable:true,value})
    t.after(()=>{if(old)Object.defineProperty(globalThis,k,old);else delete globalThis[k]})
  }
  const c=controls(pane,()=>true,e=>log.push(e),{range:'22'})
  const tilt=(gamma,beta=0)=>host.dispatchEvent(Object.assign(new Event('deviceorientation'),{gamma,beta}))
  return {host,c,log,screen,tilt,advance:dt=>{time+=dt},timeout:()=>timeout()}
}
test('a single neutral sample survives a long rest, with stale-command release and touch priority',async t=>{
  const {c,log,tilt,advance,timeout}=setup(t)
  await c.toggle()
  tilt(13)
  assert.equal(c.sensor,'on')
  assert.equal(c.read().turn,0)
  advance(9500)
  timeout()
  assert.equal(c.read().turn,0)
  tilt(31)
  assert(c.read().turn>.76)
  c.press(3,'turn',150,526)
  c.move(3,88,526)
  assert(c.read().turn<-.95)
  c.release(3)
  assert(c.read().turn>.76)
  advance(1450)
  assert.equal(c.read().turn,0)
  tilt(0)
  assert(c.read().turn<-.5)
  c.center()
  tilt(-15)
  assert.equal(c.read().turn,0)
  c.stop()
  tilt(13)
  assert.equal(c.read().turn,0)
  assert.deepEqual(log,['sensor-on'])
})
test('rotation recalibrates, landscape handles wrapped angles',async t=>{
  const {c,screen,tilt}=setup(t)
  await c.toggle()
  tilt(8,84)
  tilt(20,84)
  assert(c.read().turn>.43)
  screen.orientation.angle=90
  tilt(-37,177)
  assert.equal(c.read().turn,0)
  tilt(-37,-176)
  assert(c.read().turn>.25&&c.read().turn<.4)
})
test('touch handoff keeps a held pump or steering thumb responsive without a jump',t=>{
  const {c}=setup(t)
  c.press(1,'pump',300,650)
  c.move(1,250,690)
  assert(c.read().turn<-.8)
  c.press(2,'turn',50,628)
  c.move(2,120,621)
  c.move(1,230,695)
  assert.equal(c.read().turn,1)
  c.release(2)
  assert.equal(c.read().turn,0)
  assert.equal(c.read().pitch,0)
  c.move(1,188,717)
  assert(c.read().turn<-.67&&c.read().pitch>.28&&c.read().pump)
  c.press(3,'turn',120,532)
  c.press(4,'turn',70,510)
  c.press(5,'flip',310,547)
  c.release(3)
  c.move(4,150,510)
  assert.equal(c.read().turn,1)
  assert.equal(c.read().flip,false)
  c.release(1)
  c.release(4)
  assert.equal(c.stick,null)
  assert.equal(c.read().pump,false)
})
test('denial, non-finite readings and a missing sensor fall back to touch',async t=>{
  const {c,host,log,tilt,timeout}=setup(t)
  host.DeviceOrientationEvent.requestPermission=async()=>'denied'
  await c.toggle()
  assert.equal(c.sensor,'off')
  host.DeviceOrientationEvent={}
  await c.toggle()
  tilt(Infinity)
  tilt(null)
  timeout()
  assert.equal(c.sensor,'off')
  assert.deepEqual(log,['sensor-fail','sensor-fail'])
  c.press(1,'turn',97,630)
  c.move(1,177,630)
  assert.equal(c.read().turn,1)
})

test('a late denial cannot revoke permission for the newer session',async t=>{
  const {c,host,log,tilt}=setup(t)
  let deny
  host.DeviceOrientationEvent.requestPermission=()=>new Promise(resolve=>{deny=resolve})
  const old=c.toggle()
  c.stop()
  host.DeviceOrientationEvent.requestPermission=async()=>'granted'
  await c.toggle()
  tilt(8);tilt(27)
  assert.equal(c.sensor,'on')
  deny('denied')
  await old
  assert.equal(c.sensor,'on')
  assert(c.read().turn>.84)
  assert.deepEqual(log,['sensor-on'])
})
