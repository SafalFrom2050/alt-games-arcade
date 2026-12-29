import test from 'node:test'
import assert from 'node:assert/strict'
import {roadFeedback} from '../game/haptics.js'
import {newDrive,tick,DT} from '../game/drive.js'
import {province} from '../game/province.js'
import {pilot} from './pilot.mjs'

function rig(mode='road'){
  const calls=[],browser=[]
  const host={
    DeviceBridge:{postMessage(s){calls.push(JSON.parse(s))}},
    navigator:{vibrate:ms=>browser.push(ms)},
    document:{hidden:false}
  }
  const f=roadFeedback(host),g=newDrive()
  f.select(mode)
  f.start(g)
  return {calls,browser,f,g,host}
}

function sample(f,g,steps=5){
  for(let i=0;i<steps;i++)f.sample(g,DT)
}

test('the Android bridge takes priority and shocks only fire on fresh compression',()=>{
  const {f,g,calls,browser}=rig()
  g.speed=19
  g.odometer=10
  g.slope=.26
  sample(f,g)
  f.update(g,50)
  assert.equal(calls.length,0)
  g.heave=4
  sample(f,g)
  f.update(g,100)
  sample(f,g,120)
  f.update(g,1100)
  assert.equal(calls.length,1)
  assert.deepEqual(Object.keys(calls[0]),['action','duration'])
  assert.equal(calls[0].action,'vibrate')
  g.heave=0
  sample(f,g)
  f.update(g,1200)
  g.travel[0]=.06
  sample(f,g)
  f.update(g,1500)
  assert.equal(calls.length,2)
  assert.deepEqual(browser,[])
})

function texture(surface,speed=18,mode='road',fps=60){
  const {g,f,calls}=rig(mode)
  g.speed=speed
  g.groundF=g.groundR=surface
  const times=[]
  for(let n=0;n<fps*6;n++){
    const t=n/fps
    g.odometer=speed*t
    f.update(g,t*1000)
    if(times.length!==calls.length)times.push(t)
  }
  for(const [i,t] of times.entries())assert.ok(i<6||t-times[i-6]>=1)
  const durations=calls.map(c=>c.duration)
  return {count:calls.length,mean:durations.reduce((a,b)=>a+b,0)/Math.max(1,calls.length)}
}

test('road pulses follow distance, surface and speed and stay bounded across frame rates',()=>{
  assert.equal(texture(0).count,0)
  assert.equal(texture(2,0).count,0)
  assert.equal(texture(2,2).count,0)
  assert.equal(texture(2,25,'off').count,0)
  assert.equal(texture(2,25,'crashes').count,0)
  const gravel=texture(1),grass=texture(2)
  assert.ok(grass.count<gravel.count&&grass.count>texture(2,6).count)
  assert.ok(grass.mean<gravel.mean&&grass.mean>=5&&grass.mean<=8)
  assert.ok(texture(2,18,'strong').mean>grass.mean)
  for(const fps of [10,30,60,120]){
    const rough=texture(2,40,'strong',fps)
    assert.ok(rough.count>=19&&rough.count<=25)
    assert.ok(rough.mean<=12)
  }
})

test('bumps cut through grass, capture sub-frame peaks and ignore rebound',()=>{
  for(const mode of ['road','strong','crashes','off']){
    const {f,g,calls}=rig(mode)
    Object.assign(g,{speed:23,groundF:2,groundR:2,odometer:7})
    sample(f,g)
    f.update(g,100)
    // The entire bump passes between two frames on a 20 FPS display.
    for(const z of [3.4,7,13,4,-8,0]){
      g.heave=z
      f.sample(g,DT)
    }
    f.update(g,150)
    g.groundF=g.groundR=0
    g.heave=-14
    sample(f,g,6)
    f.update(g,550)
    if(mode==='off'||mode==='crashes'){assert.deepEqual(calls,[]);continue}
    assert.equal(calls.length,2)
    const [grass,bump]=calls.map(c=>c.duration)
    assert.ok(grass<=12&&bump>grass*4)
    assert.equal(bump,mode==='strong'?51:39)
    // A smaller hit after the rebound has its own intensity.
    g.heave=4
    sample(f,g)
    f.update(g,610)
    assert.ok(calls[2].duration>=24&&calls[2].duration<bump)
  }
})

test('slow climbs, stopping, pausing and re-entering a loaded suspension do not send false jolts',()=>{
  const {f,g,calls}=rig()
  g.speed=16
  for(let i=0;i<240;i++){
    g.heave=i*.025
    g.travel[0]=i*.00025
    g.slope=i*.001
    f.sample(g,DT)
    if(i%4===0)f.update(g,i*1000*DT)
  }
  g.heave=20
  f.sample(g,DT)
  f.stop()
  f.start(g)
  sample(f,g)
  f.update(g,2300)
  g.speed=0
  g.heave=40
  sample(f,g)
  f.update(g,2500)
  assert.deepEqual(calls,[])
})

test('Twin Mills grass and bump signals stay distinct across mobile frame rates',()=>{
  province({textures:false})
  for(const fps of [8,20,30,60,120]){
    const {f,g,calls}=rig()
    const times=[]
    let frame=0
    for(let n=0;n<120*8;n++){
      // A gentle eight-second rightward Gas drag from Sun Terrace.
      const turn=(Math.max(0,48*n*DT/8/2.75-4)/40)**1.28
      tick(g,{gas:1,turn,lock:false})
      f.sample(g,DT)
      const t=(n+1)*DT
      if(Math.round(t*fps*1e6)<(frame+1)*1e6)continue
      frame++
      f.update(g,t*1000)
      if(calls.length>times.length)times.push(t)
    }
    assert.equal(g.hits,0)
    assert.equal(g.kind,2)
    assert.ok(times[0]>5)
    assert.ok(calls.filter(c=>c.duration>=5&&c.duration<=8).length>=4)
    assert.ok(calls.filter(c=>c.duration>=24).length>=3)
    assert.ok(calls.some(c=>c.duration>29))
    for(let i=7;i<times.length;i++)assert.ok(times[i]-times[i-7]>=1-1e-8)
  }
})

test('a hard stop preempts road texture, vibrates twice and cannot retrigger while stationary',()=>{
  for(const mode of ['road','strong','crashes','off']){
    const {g,f,calls}=rig(mode)
    g.groundF=g.groundR=2
    g.odometer=7
    g.speed=20
    f.update(g,700)
    const road=mode==='road'||mode==='strong'
    assert.equal(calls.length,Number(road))
    g.speed=0
    g.hits++
    g.hit=.97
    f.update(g,716)
    f.update(g,1200)
    f.update(g,2500)
    f.stop()
    f.start(g)
    f.update(g,3000)
    if(mode==='off'){assert.equal(calls.length,0);continue}
    assert.equal(calls.length,Number(road)+1)
    const impact=calls.at(-1)
    assert.equal(impact.action,'vibratePattern')
    assert.equal(impact.pattern.length,3)
    assert.ok(impact.pattern.every(t=>Number.isInteger(t)&&t>=1))
    assert.ok(impact.pattern[0]>impact.pattern[2])
    assert.ok(impact.pattern.reduce((a,b)=>a+b,0)<120)
    g.hits++
    g.hit=.25
    f.update(g,3100)
    assert.equal(calls.at(-1).action,'vibrate')
    assert.ok(calls.at(-1).duration<impact.pattern[0])
  }
})

test('pause, hidden pages and completed events are silent, with no old impact after resuming',()=>{
  for(const event of ['pause','hidden','outcome','finale']){
    const {g,host,f,calls}=rig()
    if(event==='pause')f.stop()
    if(event==='hidden')host.document.hidden=true
    if(event==='outcome')g.outcome='won'
    if(event==='finale')g.finale=.01
    Object.assign(g,{odometer:30,groundF:2,groundR:2,hits:1,hit:1})
    f.update(g,1000)
    g.finale=0
    g.outcome=null
    host.document.hidden=false
    f.update(g,2000)
    f.start(g)
    f.update(g,3000)
    assert.equal(calls.length,0)
  }
})

test('browser fallback respects user activation, cancels on pause and tolerates missing or denied motors',()=>{
  const g=newDrive(),calls=[]
  const nav={vibrate(value){calls.push(value);return true},userActivation:{hasBeenActive:false}}
  const f=roadFeedback({navigator:nav})
  f.start(g)
  Object.assign(g,{groundF:2,groundR:2,odometer:10,speed:21})
  f.update(g,100)
  assert.equal(calls.length,0)
  nav.userActivation.hasBeenActive=true
  g.odometer+=15
  f.update(g,900)
  g.hits++
  g.hit=.9
  f.update(g,940)
  f.stop()
  f.stop()
  assert.ok(calls[0]>0)
  assert.ok(Array.isArray(calls[1]))
  assert.equal(calls[2],0)
  assert.equal(calls.length,3)
  assert.equal(roadFeedback({}).available,false)
  for(const host of [
    {navigator:{vibrate(){return false}}},
    {navigator:{vibrate(){throw Error('denied')}}},
    {DeviceBridge:{postMessage(){throw Error('inactive')}},navigator:nav}
  ]){
    const safe=roadFeedback(host)
    safe.start(g)
    g.odometer+=10
    safe.update(g,1800)
    safe.stop()
  }
  assert.equal(calls.length,3)
})

test('feedback on a real drive stays independent of scoring, audio events and vehicle dynamics',()=>{
  province({textures:false})
  const reference=newDrive('sun')
  const {inputs}=pilot(reference,{top:23,slide:184,duration:.22,record:true})
  const g=newDrive('sun'),{f,calls}=rig()
  f.start(g)
  let elapsed=0
  for(const input of inputs){
    for(let n=0;n<6;n++){tick(g,input);f.sample(g,DT)}
    const count=g.events.length
    f.update(g,elapsed+=50)
    assert.equal(g.events.length,count)
    g.events.length=0
  }
  assert.ok(calls.length>=12&&calls.length<=24)
  assert.equal(g.hits,0)
  assert.deepEqual(g.shots,reference.shots.slice(0,2))
  assert.equal(g.x,reference.x)
  assert.equal(g.z,reference.z)
  const impact=newDrive()
  const trace=[]
  const feedback=roadFeedback({DeviceBridge:{postMessage:s=>trace.push(JSON.parse(s))}})
  feedback.start(impact)
  for(let n=0;n<900;n++){
    tick(impact,{gas:1,turn:0,lock:false})
    feedback.sample(impact,DT)
    if(n%2===0)feedback.update(impact,n*1000/120)
  }
  assert.equal(impact.hits,1)
  assert.equal(trace.filter(q=>q.action==='vibratePattern').length,1)
})
