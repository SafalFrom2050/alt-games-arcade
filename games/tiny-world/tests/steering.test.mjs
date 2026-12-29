import test from 'node:test'
import assert from 'node:assert/strict'
import {steeringSensor} from '../game/touch.js'

function handset(){
  const host=new EventTarget()
  const events=[]
  const screen=host.screen={orientation:{angle:0}}
  host.DeviceOrientationEvent=class {}
  let timeout
  host.setTimeout=f=>{timeout=f;return 1}
  host.clearTimeout=()=>{timeout=undefined}
  const input=steeringSensor(host,e=>events.push(e))
  function turn(beta,gamma){
    host.dispatchEvent(Object.assign(new Event('deviceorientation'),{beta,gamma}))
    return input.axis
  }
  return {host,input,events,screen,turn,expire:()=>timeout?.()}
}

test('Tiny World keeps the first turn after a quiet resume and recalibrates on rotation',async()=>{
  const {input,screen,turn,expire}=handset()
  assert.equal(input.state,'off')
  assert.equal(turn(2,22),0)
  await input.toggle()
  assert.equal(input.state,'waiting')
  assert.equal(turn(0,4),0)
  expire()
  assert.equal(input.state,'on')
  assert.equal(turn(0,5),0)
  input.calibrate()
  assert.ok(turn(0,24)>.7)
  assert.equal(turn(0,5),0)
  screen.orientation.angle=90
  assert.equal(turn(8,-37),0)
  assert.equal(turn(36,-37),1)
  assert.equal(turn(-22,-37),-1)
  screen.orientation.angle=270
  assert.equal(turn(14,37),0)
  assert.equal(turn(-14,37),1)
  assert.equal(turn(44,37),-1)
  input.off()
  assert.equal(turn(14,37),0)
  assert.equal(input.state,'off')
})

test('Tiny World rejects missing readings and stale permission results',async()=>{
  const {host,input,turn,events,expire}=handset()
  await input.toggle()
  assert.equal(turn(null,8),0)
  assert.equal(turn(NaN,16),0)
  expire()
  assert.equal(input.state,'off')
  assert.deepEqual(events,['tiltWait','tiltFail'])
  host.DeviceOrientationEvent.requestPermission=async()=>'denied'
  await input.toggle()
  assert.equal(input.state,'off')
  assert.equal(events.at(-1),'tiltFail')
  let allow
  host.DeviceOrientationEvent.requestPermission=()=>new Promise(r=>{allow=r})
  const request=input.toggle()
  await input.toggle()
  allow('granted')
  await request
  assert.equal(input.state,'off')
  assert.equal(events.at(-1),'tiltOff')
  assert.equal(turn(28,33),0)
})

test('Tiny World avoids a sharp steering jump at the Euler representation boundary',async()=>{
  const {turn,input}=handset()
  await input.toggle()
  assert.equal(turn(88,85),0)
  assert.equal(turn(92,-85),0)
  assert.equal(turn(90,90),0)
})
