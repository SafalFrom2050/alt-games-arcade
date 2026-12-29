import test from 'node:test'
import assert from 'node:assert/strict'
import {DT,newRide,tick,recover,loadSave,storeSave,freshSave,sampleTape,available} from '../game/ride.js'
import {clamp,mountains,line,ground,split,ringCount,ringId,eventCount} from '../game/trails.js'
import {Mesh} from '../game/mesh.js'
import {drawRider} from '../game/rider.js'
import {segment,SPAN} from '../game/valley.js'
import {contact} from '../game/camera.js'
import {motor} from '../game/effects.js'

function until(g,done,input=()=>({})){
  let n=0
  while(!done(g)&&!g.arrived&&++n<=24000)tick(g,input(g))
  assert(n<=24000,'stalled')
  assert(done(g),'did not reach expected state')
  assert([g.x,g.y,g.z,g.pitch,g.vx,g.vy,g.sag,g.points].every(Number.isFinite))
  return g
}
function play(g,policy){
  return until(g,g=>g.arrived,policy)
}
function pump(g){
  return g.m.lips.some(([z])=>z-g.z>3&&z-g.z<14)
}
function branch(g){
  const f=g.m.forks.find(([a])=>g.z>a+4&&g.z<a+13)
  return f?f[2]*.66:0
}
const blocked={get localStorage(){throw Error('storage denied')}}
function slalom(g){
  const h=g.m.gates[g.gateIndex]
  if(!h||h[0]-g.z>=17)return {pump:pump(g)}
  if(h[0]-g.z<.25)assert(g.y-ground(g.m,g.z,g.x)<.25,g.m.name+' gate above the safe landing at '+h[0])
  const dx=g.x-line(g.m,g.z)
  return {turn:clamp((h[1]*.8-dx)*.38,-.6,.6),pump:pump(g)}
}
test('release compresses, boosts and lengthens flight, suspension rebounds',()=>{
  const ride=use=>{
    const g=newRide()
    until(g,h=>h.z>=60,()=>({pump:use&&g.z>49}))
    if(use)assert(g.charge>.99&&g.tuck>.9)
    until(g,h=>h.air>0)
    const speed=g.speed
    let peak=0,time=0
    until(g,g=>!g.air,h=>{
      time=h.air
      peak=Math.max(peak,h.y-ground(h.m,h.z,h.x))
      return {}
    })
    for(let i=0;i<11;i++)tick(g)
    assert(g.sag>.17)
    for(let i=0;i<71;i++)tick(g)
    assert(Math.abs(g.sag)<.09&&g.clean===1)
    return {speed,time,peak}
  }
  const free=ride(false),pump=ride(true)
  assert(pump.speed>free.speed+1&&pump.time>free.time+.12&&pump.peak>free.peak+1)
})
test('fore and aft control, brake slide, tyre force and contact patches',()=>{
  for(const d of [-1,1]){
    const g=newRide()
    until(g,h=>h.z>25,()=>({pitch:d}))
    assert(d*g.pitch>.2)
    const pose=contact(g.m,g)
    assert(pose.lift>0&&d*pose.travel>0)
    const lifted=d>0?g.front:g.rear
    assert.equal(lifted.grounded,false)
    assert.equal(lifted.load,0)
    assert.equal(g.front.load+g.rear.load,1)
    until(g,h=>!h.wheelie)
    const before=g.speed
    for(let n=0;n<36;n++)tick(g,{turn:d,brake:true})
    assert(d*g.slip>.5&&g.speed<before&&d*g.lean>.26)
    assert(g.rear.omega<.65*g.front.omega)
    for(let n=0;n<48;n++)tick(g)
    assert(Math.abs(g.slip)<.06)
    assert.equal(g.spills,0)
  }
})
test('a clean backflip and whip earns both bonuses, frontflip is directional',()=>{
  for(const d of [-1,1]){
    const g=newRide()
    until(g,h=>h.z>100,h=>({
      turn:h.air>.08&&h.air<.4?.85:0,pitch:h.air>.12&&h.air<.16?d:0,flip:h.air>.12&&h.air<.13
    }))
    assert.equal(g.flips,1)
    assert.equal(g.whips,1)
    assert.equal(g.clean,1)
    assert.equal(g.points,Math.round(875+g.airtime*100))
    assert(g.pop.title.includes(d>0?'Backflip':'Frontflip'))
  }
})
test('a late flip crashes, breaks the chain and auto-recovers within one second',()=>{
  const g=newRide()
  until(g,h=>h.wipe>0,h=>({flip:h.air>.83&&h.air<.84}))
  assert.equal(g.points,0)
  assert.equal(g.spills,1)
  assert.equal(g.chain,0)
  const before=g.time
  until(g,h=>h.wipe===0)
  assert(g.time-before<1)
  assert(g.speed>=9&&g.inv>0)
  until(g,h=>h.z>121)
  assert.equal(g.spills,1)
})
test('manual recovery advances the race clock and both opponents exactly once',()=>{
  const g=until(newRide(0,'race'),h=>h.z>=40)
  const before=g.time,positions=g.riders.map(r=>r.z)
  recover(g)
  assert(Math.abs(g.time-before-1.8)<.000001)
  assert.equal(g.timePenalty,1.8)
  assert(g.riders.every((r,i)=>r.z>positions[i]+29))
  assert.equal(g.spills,1)
  assert(Math.abs(sampleTape(g.tape,g.time-.1).z-g.z)<.01)
})
test('equipment alone cannot win the opening race',()=>{
  for(const bike of [0,1,2,3]){
    const idle=play(newRide(0,'race',{...freshSave(),bike}))
    assert.equal(idle.medal,0)
    const active=play(newRide(0,'race',{...freshSave(),bike}),h=>({pump:pump(h)}))
    assert(active.medal>0)
  }
})
for(const [id,m] of mountains.entries()){
  test(m.name+' · assisted coast stays on the main trail and loses downhill',()=>{
    const g=play(newRide(id,'race'))
    assert.equal(g.spills,0)
    assert.equal(g.found,0)
    assert(g.place>1)
    assert.equal(g.medal,0)
    assert(g.time<m.km/17)
  })
  test(m.name+' · a fast gold downhill records a usable personal ghost',()=>{
    const profile=freshSave()
    const g=play(newRide(id,'race',{...profile,bike:id===1?1:0}),h=>({pump:pump(h),turn:id===1?0:branch(h)}))
    assert.equal(g.medal,3)
    assert.equal(g.place,1)
    const tape=profile.ghosts[id+'-race']
    assert(tape.length>7000)
    const sample=sampleTape(tape,4.15)
    assert(sample.z>41&&sample.z<97)
    assert.equal(sampleTape(tape,g.time+2),null)
    assert.equal(profile.pb[id+'-race'],g.elapsed)
  })
  test(m.name+' · all gates in the gold window, coasting misses bronze',()=>{
    const g=play(newRide(id,'gates',freshSave()),slalom)
    assert.equal(g.medal,3)
    assert.equal(g.flags,m.gates.length)
    assert.equal(g.missed,0)
    assert.equal(play(newRide(id,'gates')).medal,0)
  })
  test(m.name+' · every secret is reachable without a spill',()=>{
    const profile=freshSave()
    const g=play(newRide(id,'free',profile),h=>({turn:branch(h)}))
    assert.equal(g.found,7)
    assert.equal(g.spills,0)
    assert(g.time<play(newRide(id,'free')).time)
    for(let i=0;i<3;i++){
      const [start,end]=m.forks[i]
      assert(Math.abs(split(m,(start+end)/2))>10)
      assert(profile.marks.includes(ringId(id,i)))
    }
  })
}
test('Air Jam has real loss, gold and integer points, clean chain caps at ×2',()=>{
  const profile=freshSave()
  const idle=play(newRide(1,'jam'))
  assert.equal(idle.medal,0)
  const g=play(newRide(1,'jam',profile),h=>({pump:pump(h),flip:h.air>.09&&h.air<.104&&!h.spin}))
  assert.equal(g.medal,3)
  assert.equal(g.chain,5)
  assert(Number.isInteger(g.points)&&g.points>22099&&g.points<10000000)
  assert.equal(profile.pb['1-jam'],g.points)
  assert.deepEqual(profile.medals,{'1-jam':3})
})
test('save roundtrip, locked gear, denied storage and malformed ghost input',()=>{
  const data={}
  const host={localStorage:{getItem:k=>data[k],setItem:(k,v)=>{data[k]=v}}}
  const profile=freshSave()
  play(newRide(0,'race',profile),g=>({pump:pump(g)}))
  profile.marks=Array.from({length:ringCount},(_,i)=>i)
  for(const [i,m] of mountains.entries())for(const mode of ['race','gates','landing',...(i===1?['jam']:[])])profile.medals[i+'-'+mode]=3
  assert.equal(Object.keys(profile.medals).length,eventCount)
  for(const [k,i] of [['kit',5],['bike',3],['frame',5],['kit',8],['frame',8]]){
    assert(available(freshSave(),k,i))
    assert.equal(available(profile,k,i),'')
  }
  assert(storeSave(host,profile))
  assert.deepEqual(loadSave(host),profile)
  assert.deepEqual(loadSave(blocked),freshSave())
  assert(!storeSave(blocked,profile))
  data['gravity-rushdown.v1']=JSON.stringify({version:1,kit:100,ghosts:{'0-race':[null]},marks:['x',5,5]})
  assert.deepEqual(loadSave(host),{...freshSave(),marks:[5]})
})
test('terrain pulses use one transport, respect rate limits, and stop safely',()=>{
  const out=[]
  const fake={navigator:{vibrate:v=>out.push(v)},DeviceBridge:{postMessage:m=>out.push(JSON.parse(m))}}
  const g=newRide(),feedback=motor(fake)
  feedback.update(g,1000)
  feedback.update(g,1016)
  assert.deepEqual(out,[{action:'vibrate',duration:5}])
  g.surface.mat='scree'
  g.distance=10
  feedback.update(g,1700)
  assert.equal(out.length,2)
  assert(out.at(-1).duration>=10&&out.at(-1).duration<=14)
  g.effects.push(['crash',1])
  feedback.update(g,1716)
  assert.deepEqual(out.at(-1),{action:'vibratePattern',pattern:[49,44,49]})
  g.save.feel='off'
  feedback.update(g,2200)
  assert.equal(out.length,3)
  g.save.feel='hits'
  const nav=motor({navigator:fake.navigator})
  nav.update(g,2400)
  assert.deepEqual(out.at(-1),[49,44,49])
  nav.stop()
  assert.equal(out.at(-1),0)
  assert.equal(motor({}).available,false)
})
test('all terrain chunks and near/far riders have finite WebGL attributes',()=>{
  const m=new Mesh()
  for(const [i,map] of mountains.entries()){
    const g=newRide(i,'race')
    for(const r of [g,...g.riders]){
      m.clear()
      drawRider(m,contact(map,r),i,i,r===g)
      assert(m.n>7000)
      assert(m.a.subarray(0,m.n).every(Number.isFinite))
    }
    for(let z=-SPAN;z<=map.km+SPAN;z+=SPAN){
      const b=segment(map,z,'gates',false)
      assert(b.n%24===0&&b.a.subarray(0,b.n).every(Number.isFinite))
    }
  }
})
