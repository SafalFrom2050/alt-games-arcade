import test from 'node:test'
import assert from 'node:assert/strict'
import {mountains,lipAt,line,split,ground,ringCount,ringId,clamp,roller} from '../game/trails.js'
import {newRide,DT,tick,recover,targets,bikes,freshSave,loadSave,storeSave,flipWindow,sampleTape} from '../game/ride.js'
import {motor} from '../game/effects.js'
import {ringCue} from '../game/hud.js'
import {crossSection} from '../game/terrain.js'
import {contact} from '../game/camera.js'
import {tapeLength,validTape,sectorTimes,sampleRival,packTape,unpackTape} from '../game/replay.js'

const finish=g=>g.arrived
const empty=()=>({})
function stepTo(g,until=finish,input=empty,watch){
  let steps=0
  while(!g.arrived&&!until(g)&&steps++<21600){
    const old=g.courseAngle,air=g.air
    g.effects.length=0
    tick(g,input(g))
    watch?.(g,old,air)
  }
  assert(until(g),g.m.name+' stalled at '+g.z)
  return g
}
const pump=g=>!!lipAt(g.m,g.z,14)&&!lipAt(g.m,g.z,3)
const turn=g=>{
  const f=g.m.forks.find(([a])=>g.z>a+4&&g.z<a+13)
  return f?f[2]*.66:0
}
function launch(id,mode,bike=0){
  return newRide(id,mode,{...freshSave(),bike})
}
test('a tight shared quota retains full recorded poses when possible and prioritises career progress',()=>{
  const save=freshSave()
  for(const id of [0,1])stepTo(newRide(id,'race',save),finish,g=>({pump:pump(g),turn:turn(g)}))
  assert.equal(Object.keys(save.ghosts).length,2)
  const before=JSON.stringify(save)
  let limit=before.length*.6,raw=''
  const host={localStorage:{
    getItem:()=>raw,
    setItem:(key,data)=>{
      assert.equal(key,'gravity-rushdown.v1')
      if(data.length>limit)throw new DOMException('Full','QuotaExceededError')
      raw=data
    }
  }}
  assert(storeSave(host,save))
  assert(raw.length<before.length*.5)
  assert.deepEqual(loadSave(host),save)
  const values=Object.values(JSON.parse(raw).ghosts)
  limit=raw.length-Math.floor(Math.min(...values.map(a=>a.length))*.75)
  assert(storeSave(host,save))
  assert.equal(Object.keys(loadSave(host).ghosts).length,1)
  limit=1800
  assert(storeSave(host,save))
  assert.deepEqual(loadSave(host),{...save,ghosts:{}})
  assert.equal(JSON.stringify(save),before,'session data changed')
  limit=0
  const previous=raw
  assert(!storeSave(host,save))
  assert.equal(previous,raw)
  limit=before.length
  assert(storeSave(host,save))
  assert.equal(raw,before)
})

test('packed saves preserve older poses and reject invalid sequences without losing other results',()=>{
  const legacy=Array.from({length:110},(_,i)=>i%2?99999999:-99999999)
  assert.deepEqual(unpackTape(packTape(legacy)),legacy)
  const s=freshSave()
  s.medals['0-race']=3
  s.ghosts={'0-race':'~______','1-race':packTape(legacy),'2-race':'~$','3-race':'~'+'A'.repeat(72002)}
  const restored=loadSave({localStorage:{getItem:()=>JSON.stringify(s)}})
  assert.deepEqual(restored.medals,s.medals)
  assert.deepEqual(restored.ghosts,{'1-race':legacy})
})

test('repeating the same slow jump after recovery never farms Air Jam points',()=>{
  const g=newRide(1,'jam')
  const doIt=()=>{
    stepTo(g,h=>h.z>=50,()=>({brake:true}))
    stepTo(g,h=>!h.air,h=>({brake:true,flip:h.air>.055&&h.air<.068}))
  }
  doIt()
  assert(g.points>600&&g.scored.size===1)
  const value=g.points
  for(let i=0;i<4;i++){
    recover(g)
    assert.equal(g.z,41)
    doIt()
    assert.equal(g.points,value)
    assert.equal(g.chain,0)
  }
})
test('short off-ramp hops neither light the Flip cue nor build points, and a heavy hop breaks the chain',()=>{
  for(let bike=0;bike<bikes.length;bike++){
    const g=launch(0,'free',bike)
    stepTo(g,h=>!!h.air,h=>({pump:h.time<.4}))
    stepTo(g,h=>!h.air,empty,h=>assert.equal(flipWindow(h),false))
    assert.equal(g.points,0)
    assert.equal(g.spills,0)
  }
  const g=newRide(1,'jam')
  stepTo(g,h=>h.chain===2)
  const t=g.time,value=g.points
  stepTo(g,h=>!!h.air,h=>({pitch:1,pump:h.time<t+.25}))
  stepTo(g,h=>!h.air,()=>({pitch:1}))
  assert(!g.impact.clean)
  assert.equal(g.chain,0)
  assert.equal(g.points,value)
})
test('low-speed steering conserves speed and reduced wheel contact costs grip and brakes',()=>{
  const g=newRide()
  stepTo(g,h=>h.time>=3,()=>({brake:true}))
  stepTo(g,h=>h.time>=4,()=>({turn:1,brake:true}),h=>{
    assert(Math.abs(Math.hypot(h.vx,h.vz)-h.speed)<.000001)
    assert(Math.abs(h.vx)<1.71)
  })
  const force=pitch=>{
    const h=newRide()
    stepTo(h,f=>f.z>=25,()=>({pitch}))
    tick(h,{pitch,turn:.9,brake:true})
    return h
  }
  const manual=force(1),normal=force(0),nose=force(-1)
  assert.equal(manual.front.load,0)
  assert.equal(nose.rear.load,0)
  assert.equal(manual.rear.load,1)
  assert(manual.forces.grip<.64*normal.forces.grip)
  assert(normal.forces.forward<manual.forces.forward-3.2)
  assert(nose.forces.grip<normal.forces.grip)
})
test('fork rows share breakpoints and a ring is on a clear stretch',()=>{
  for(const m of mountains){
    for(const f of m.forks){
      for(const z of f.slice(0,2)){
        const rows=[z-1,z,z+1].map(s=>crossSection(m,s))
        assert(rows.every(row=>row.length===rows[0].length))
        for(const row of rows)for(let j=1;j<row.length;j++)assert(row[j][0]>=row[j-1][0])
      }
      assert(m.lips.every(([p])=>f[5]<p-12||f[5]>p+62))
    }
  }
})

test('a 30 Hz ring prompt leaves time for a thumb to steer and recenter on all 24 branches',()=>{
  for(const [id,m] of mountains.entries())for(const [i,f] of m.forks.entries()){
    const [start,,d,name,,target]=f
    for(const fast of [false,true]){
      const g=newRide(id,'free',{...freshSave(),bike:fast?1:0},Math.max(0,start-105))
      const phases=new Set()
      let first=null,frames=0,turn=0
      stepTo(g,h=>h.z>target+1,h=>{
        if(frames++%4===0){
          const cue=ringCue(h)
          if(cue){
            phases.add(cue.phase)
            assert.equal(cue.d,d)
            if(cue.phase==='turn'&&first==null)first=h.time
          }
          const reaction=fast?.3:.2
          turn=first!=null&&h.time-first>=reaction-.00001&&h.time-first<reaction+.45?d*.65:0
        }
        return {turn,pump:fast&&!!lipAt(m,h.z,15)&&!lipAt(m,h.z,4)}
      })
      assert.deepEqual([...phases],['soon','turn','ease'],name)
      assert(g.found&1<<i,name)
      assert.equal(g.spills,0,name)
      for(const mode of ['gates','landing','jam'])assert.equal(ringCue({...g,z:start,alt:false,mode}),null)
    }
  }
})

test('the inside of a banked turn has more support, braking consumes tyre force on both lines',()=>{
  const arc=(turn,brake)=>{
    const g=newRide()
    stepTo(g,h=>h.z>150)
    assert(g.bank>.102)
    for(let i=0;i<12;i++)tick(g,{turn,brake})
    const {capacity,brakingCapacity,side,camber,brake:force}=g.forces
    const lateral=g.front.traction+g.rear.traction
    assert(camber< -1&&Math.abs(lateral+camber-side)<1e-6)
    const use=(force/brakingCapacity)**2+(lateral/capacity)**2
    assert(use>.99&&use<1.000001)
    return Math.abs(side)
  }
  const inside=arc(-1,false),outside=arc(1,false)
  const insideSlow=arc(-1,true),outsideSlow=arc(1,true)
  assert(inside>outside+1.5&&insideSlow>outsideSlow+1.5)
  assert(insideSlow<inside-2&&outsideSlow<outside-2)
})

test('replays preserve contact, suspension and air, without interpolating a recovery through the valley',()=>{
  const g=newRide(1,'race')
  stepTo(g,h=>h.z>137,h=>({turn:turn(h)}))
  assert(g.alt)
  const z=g.z,offset=g.x-line(g.m,z)
  assert(offset>23)
  recover(g)
  stepTo(g,h=>h.z>z+8)
  assert(validTape(g.tape))
  const before=sampleTape(g.tape,g.cuts[0][0]-.12)
  assert(before.front.s>0&&before.rear.s>0)
  assert(before.rear.angle>30)
  let sawAir=false
  for(let t=0;t<tapeLength(g.tape);t+=.0125){
    const p=sampleTape(g.tape,t)
    if(p.air>.1)sawAir=true
    if(p.z>z-2&&p.z<z+.3){
      const dx=p.x-line(g.m,p.z)
      assert(dx>20||Math.abs(dx)<1,'swept across a bypass at '+t+' s')
    }
  }
  assert(sawAir)
})
test('legacy saves keep muted audio, prior ring IDs and ghosts, skip invalid tapes',()=>{
  const ghost=[1000,0,60,0,0,0,15,0,12,0,0,1200,0,60,0,0,0,15,0,12,0,0]
  const fake={localStorage:{getItem:()=>JSON.stringify({version:1,sound:false,marks:[0,1,5,8,999],ghosts:{'2-race':ghost,'3-race':[NaN]},pb:{'2-race':92.02},medals:{'2-race':1}})}}
  const s=loadSave(fake)
  assert.equal(ringId(2,2),8)
  assert.equal(s.music,false)
  assert.equal(s.sound,false)
  assert.deepEqual(s.marks,[0,1,5,8])
  assert.deepEqual(s.medals,{'2-race':1})
  assert.equal(s.ghosts['3-race'],undefined)
  assert.equal(sampleTape(s.ghosts['2-race'],.05).z,11)
  assert.equal(ringCount,mountains.reduce((a,m)=>a+m.forks.length,0))
})
test('each Wolfspine launch preempts trail texture, landing impulses vary with the actual impact',()=>{
  const out=[]
  const api=motor({navigator:{vibrate:v=>{out.push(v);return true}}})
  const g=newRide(1,'jam')
  let launches=0,landings=0
  const hits=new Set()
  let now=990
  while(!g.arrived){
    g.effects.length=0
    for(let j=0;j<2;j++)tick(g,{pump:pump(g)})
    now+=1000/60
    const len=out.length
    api.update(g,now)
    assert(out.length<=len+1)
    if(g.effects.some(([k])=>k==='takeoff')){launches++;assert.equal(out.length,len+1)}
    if(g.effects.some(([k])=>k==='land')){
      landings++;assert.equal(out.length,len+1)
      hits.add(JSON.stringify(out.at(-1)))
    }
    if(!g.effects.length&&g.air)assert.equal(out.length,len)
  }
  assert.equal(launches,g.m.lips.length)
  assert.equal(landings,g.m.lips.length)
  assert(hits.size>=6)
})
test('bullseyes, hits-only setting, quiet background and a failing bridge use distinct feedback paths',()=>{
  const g=launch(0,'landing'),out=[]
  g.ready=0
  const host={document:{hidden:false},navigator:{vibrate:v=>out.push(v)},DeviceBridge:{postMessage:()=>{throw Error('unavailable')}}}
  const m=motor(host)
  g.effects=[['land',.48],['ring',1]]
  m.update(g,2000)
  assert(Array.isArray(out[0])&&out[0].length===3)
  g.save.feel='hits'
  m.update(g,2700)
  assert(Number.isInteger(out[1]))
  host.document.hidden=true
  m.update(g,3600)
  assert.equal(out.length,2)
  host.document.hidden=false
  g.effects=[]
  g.save.feel='boost'
  g.distance=14
  g.surface.mat='ice'
  m.update(g,4300)
  g.distance=35
  g.surface.mat='scree'
  m.update(g,4750)
  assert(out[2]<out[3])
})

for(const [id,m] of mountains.entries()){
  test(m.name+' · five landing targets are attainable on every bike, idle always loses',()=>{
    for(let i=0;i<bikes.length;i++){
      const idle=stepTo(launch(id,'landing',i))
      assert.equal(idle.medal,0)
      const g=stepTo(launch(id,'landing',i),finish,h=>({pump:m.pads.some(p=>p.pump&&p.lip-h.z>3&&p.lip-h.z<14)}))
      assert.equal(g.pads,10)
      assert.equal(g.judged.size,5)
      assert.equal(g.medal,3)
      assert.equal(g.spills,0)
      assert.equal(g.save.pb[id+'-landing'],10)
      assert.equal(g.save.medals[id+'-landing'],3)
      assert(g.elapsed>=23&&g.elapsed<36)
    }
  })
  test(m.name+' · no timer-only pump spam, rival rock clearance, real medal windows',()=>{
    const table=targets[id].race
    for(const repeat of [h=>h.time%.8<.45,h=>h.charge<.998]){
      const g=stepTo(launch(id,'race',1),finish,h=>({pump:repeat(h)}))
      assert.equal(g.medal,0,'a repeating pump loop beat the rivals')
    }
    const g=launch(id,'race')
    const nearest=[{i:0,d:Infinity},{i:0,d:Infinity}]
    stepTo(g,finish,empty,h=>{
      for(const r of h.riders){
        const entry=nearest[r.i],snag=m.snags[entry.i]
        if(!snag||r.z<snag[0]-.95)continue
        if(r.z>snag[0]+.95){entry.i++;continue}
        entry.d=Math.min(entry.d,Math.hypot(r.z-snag[0],r.x-line(m,snag[0])-snag[1]))
      }
    })
    assert(nearest.every(v=>v.d>1.06))
    assert(g.riders[0].finished>table[1]+.72,'unreachable bronze')
    assert(table[1]-table[2]>=1)
  })
  test(m.name+' · fast alternate lines do not require an impulse at takeoff',()=>{
    const g=launch(id,'race',1)
    const launches=[]
    let maxCurve=0
    stepTo(g,finish,h=>({turn:turn(h),pump:pump(h)}),(h,angle,air)=>{
      if(!air&&h.air&&h.jump)launches.push(h.jump[0])
      maxCurve=Math.max(maxCurve,Math.abs(h.courseAngle-angle)*h.speed/DT)
      if(h.front.grounded&&h.rear.grounded&&Math.floor(h.time*120)%36===0){
        const pose=contact(m,h)
        assert(Math.abs(pose.lift)<.24,'unexpected tyre correction')
        assert(h.front.s>=.003&&h.rear.s>=.003&&h.front.s<=.193&&h.rear.s<=.193)
      }
    })
    assert.equal(g.spills,0)
    assert.equal(g.found,(1<<m.forks.length)-1)
    assert.equal(g.medal,3)
    assert.deepEqual(launches,m.lips.map(([z])=>z))
    assert(maxCurve<47,'abrupt steering force of '+maxCurve+' m/s²')
  })
}

test('Ember Crown · preload over a crest prevents lift and a downslope release returns speed',()=>{
  const total=mountains[7].rollers.reduce((n,set)=>n+set[2],0)
  for(let i=0;i<bikes.length;i++){
    const compare=press=>{
      const g=launch(7,'race',i),drives=new Set(),hops=new Set()
      stepTo(g,finish,h=>{
        const wave=roller(h.m,h.z)
        return {pump:pump(h)||!!(press&&wave&&wave.phase<.74)}
      },(h,angle,air)=>{
        if(!air&&h.air&&!h.jump){
          assert(h.roller?.phase>.33&&h.roller.phase<.53)
          assert(!h.front.grounded&&!h.rear.grounded)
          assert(!hops.has(h.roller.start))
          hops.add(h.roller.start)
        }
        for(const [key,amount] of h.effects)if(key==='drive'){
          assert(amount>0)
          assert(!drives.has(h.roller.start))
          drives.add(h.roller.start)
        }
      })
      assert.equal(g.spills,0)
      return {hops:hops.size,drives:drives.size,time:g.elapsed}
    }
    const loose=compare(false),loaded=compare(true)
    assert(loose.hops>=total*.65&&loose.drives===0)
    assert.equal(loaded.hops,0)
    assert.equal(loaded.drives,total)
    assert(loaded.time<loose.time-1)
  }
})

test('Rio Verde · seven water entries slow the bike and send one splash each',()=>{
  for(let i=0;i<bikes.length;i++){
    const g=launch(6,'free',i),entries=[]
    let exit
    stepTo(g,finish,empty,h=>{
      if(!exit&&h.z>=h.m.water[0][1])exit=h.speed
      for(const [key,volume] of h.effects)if(key==='splash'){
        assert(volume>0&&volume<=1)
        assert.equal(h.front.mat,'ford')
        assert.notEqual(h.rear.mat,'ford')
        const patch=h.z+.63*Math.cos(h.yaw+h.slip*.51)*Math.cos(h.pitch)
        entries.push([Math.floor(patch+.009),h.speed])
      }
    })
    assert.deepEqual(entries.map(v=>v[0]),g.m.water.map(v=>v[0]))
    assert(entries[0][1]-exit>1)
    assert.equal(g.spills,0)
  }
})

test('Air Jam · mixed flips keep both rotations and use physical pitch only for landing',()=>{
  function combo(order){
    let i=0
    const g=launch(1,'jam',2)
    stepTo(g,finish,h=>{
      if(!h.air)i=0
      const flip=h.air&&!h.spin&&i<order.length&&(order.length>2||flipWindow(h))
      return {pump:h.air||pump(h),flip,pitch:flip&&order[i++]==='F'?-1:0}
    })
    assert.equal(g.spills,0)
    assert.equal(g.flips,g.m.lips.length*order.length)
    return g
  }
  const back=combo('BB'),mixed=combo('BF'),reverse=combo('FB')
  assert.equal(back.points,mixed.points)
  assert.equal(back.points,reverse.points)
  assert.match(mixed.pop.title,/Back \+ front/)
  assert.match(reverse.pop.title,/Front \+ back/)
  assert.match(combo('FFF').pop.title,/Triple frontflip/)
})

test('a held steering thumb cannot drag recovered tyres down a cliff during grace',()=>{
  for(const id of [1,3,7])for(const side of [-1,1]){
    const g=launch(id,'free')
    let rescued=0,wasDown=false
    stepTo(g,h=>h.time>=7,()=>({turn:side}),h=>{
      if(!h.wipe&&wasDown)rescued++
      wasDown=!!h.wipe
      if(!h.wipe&&!h.air&&h.surface.zone==='ridge'){
        assert(h.surface.edge<=.48,'outside rideable ridge')
        assert(Math.abs(h.y-ground(h.m,h.z,line(h.m,h.z)))<1.1,'unphysical cliff drop')
      }
    })
    assert(rescued>0)
    assert(g.spills<=5,'unfair recovery loop')
  }
})

test('recorded branches reach the finish at the precise PB, including the last partial frame',()=>{
  for(const [id,m] of mountains.entries()){
    const g=launch(id,'race',1)
    let cut
    stepTo(g,finish,h=>({turn:turn(h),pump:pump(h)}),h=>{
      if(!cut&&h.alt&&h.z>m.forks[0][0]+46)cut={x:h.x,z:h.z,time:h.time}
    })
    const ghost=g.save.ghosts[id+'-race']
    assert(validTape(ghost))
    const last=sampleTape(ghost,g.elapsed-.00001)
    assert.equal(last.bike,1)
    assert(Math.abs(last.z-g.end)<.01)
    assert.equal(sampleTape(ghost,g.elapsed),null)
    assert.equal(tapeLength(ghost),g.save.pb[id+'-race'])
    assert(Math.abs(g.elapsed-g.time)<1e-7)
    const sample=sampleTape(ghost,cut.time)
    assert(sample.alt&&Math.hypot(sample.z-cut.z,sample.x-cut.x)<.06)
  }
})
test('old suspension tapes remain usable and long rides retain their whole duration',()=>{
  const old=[-20503,1000,0,61,0,0,0,6,0,12,0,0,1243,30,0,0,0,0,43,41,0]
  assert(validTape(old))
  assert(Math.abs(sampleTape(old,.04).front.s-.043)<1e-8)
  const g=launch(0,'race')
  for(let i=0;!g.arrived&&i<131000;i++){
    g.effects.length=0
    tick(g,{brake:true})
  }
  assert(g.arrived&&g.elapsed>360)
  assert(validTape(g.tape)&&g.tape.length<=57604)
  assert.equal(tapeLength(g.tape),g.elapsed)
  assert.equal(sampleTape(g.tape,0).z,0)
  assert(Math.abs(sampleTape(g.tape,g.elapsed-.00001).z-g.end)<.01)
})

test('the front tyre crosses the lip and the water boundary first, with load and drag following',()=>{
  const launchBike=newRide(0)
  stepTo(launchBike,h=>h.z>=63.7)
  assert(!launchBike.air&&!launchBike.front.grounded)
  assert.equal(launchBike.rear.load,1)
  assert(launchBike.rear.grounded)
  assert.equal(launchBike.front.load,0)
  const g=launch(6,'free')
  stepTo(g,h=>h.front.mat==='ford')
  assert.equal(g.rear.mat,'dirt')
  assert.equal(g.surface.mat,'dirt')
  tick(g,{brake:true})
  assert(g.forces.drag>.5&&g.forces.drag<2.3)
  assert(g.front.brake>0&&g.rear.brake>0)
  assert(Math.abs(g.front.brake+g.rear.brake-g.forces.brake)<1e-6)
  stepTo(g,h=>h.rear.mat==='ford')
  tick(g)
  assert(Math.abs(g.forces.drag-2.3)<1e-6)
})

test('wheel recontact and asymmetric landing feedback encode force and order',()=>{
  const g=newRide(),out=[]
  const motorAPI=motor({navigator:{vibrate:v=>{out.push(v);return true}}})
  stepTo(g,h=>h.z>25,()=>({pitch:1}))
  stepTo(g,h=>!h.wheelie)
  assert(g.effects.some(([kind])=>kind==='plant'))
  motorAPI.update(g,1000)
  assert(out[0]>8&&out[0]<22)
  for(const angle of [-.63,.63]){
    g.effects=[['land',.74,angle]]
    motorAPI.update(g,2100+angle*500)
  }
  assert(out[1][0]>out[1][2])
  assert.deepEqual(out[1],[...out[2]].reverse())
})

test('a staggered catch compresses the correct end and drives vibration from each actual contact',()=>{
  for(const pitch of [-1,-.7,0,.4,.7,1]){
    const g=newRide(),pulses=[]
    const h=motor({navigator:{vibrate:n=>{pulses.push([g.time,n]);return true}}})
    g.save.feel='hits'
    const watch=()=>h.update(g,g.time*1000)
    stepTo(g,r=>r.impact,r=>({pitch:r.air&&r.predicted-r.air<.31?pitch:0}),watch)
    assert.equal(pulses.length,1)
    assert.equal(g.wheelie,Math.sign(pitch))
    if(!pitch){
      assert(g.front.v>1&&g.rear.v>1)
      stepTo(g,r=>r.z>122,empty,watch)
      assert.equal(pulses.length,1)
      continue
    }
    const [first,last]=pitch>0?[g.rear,g.front]:[g.front,g.rear]
    assert(first.grounded&&first.v>1.4)
    assert.equal(first.load,1)
    assert(!last.grounded&&last.load===0&&Math.abs(last.v)<.05&&last.shock===0)
    stepTo(g,()=>last.grounded,empty,watch)
    assert(g.effects.some(([kind,power,sign])=>kind==='settle'&&power>.2&&sign===Math.sign(pitch)))
    assert(last.v>.21)
    assert.equal(pulses.length,2)
    assert.equal(pulses[1][0],g.time)
    assert(pulses[1][0]-pulses[0][0]>.08&&pulses[1][0]-pulses[0][0]<.38)
    assert(pulses.every(([,n])=>Number.isInteger(n)&&n>8&&n<43))
  }
})

test('sector deltas measure the previous ghost, add up to the finish gap, and survive a timed recovery',()=>{
  const save=freshSave()
  const base=stepTo(newRide(0,'race',save))
  assert.equal(base.sectors.length,4)
  assert(base.sectors.every(s=>s.delta===null))
  assert.equal(save.pb['0-race'],base.elapsed)
  const again=newRide(0,'race',save)
  for(let i=0;i<4;i++)assert(Math.abs(again.previous[i]-base.sectors[i].elapsed)<.003)
  stepTo(again,g=>g.z>400)
  recover(again)
  stepTo(again)
  assert.equal(again.sectors.length,4)
  assert(Math.abs(again.sectors[0].delta)<.003)
  assert(again.sectors[1].delta>=1.8)
  const total=g=>g.sectors.reduce((v,s)=>v+s.delta,0)
  assert(Math.abs(total(again)-(again.elapsed-base.elapsed))<.00001)
  const gold=stepTo(newRide(0,'race',save),finish,h=>({turn:turn(h),pump:pump(h)}))
  assert(gold.newBest&&total(gold)<-2.5)
  assert(Math.abs(total(gold)-(gold.elapsed-base.elapsed))<.00001)
  assert.equal(gold.unlocked[0],'Mango kit')
  assert.equal(save.pb['0-race'],gold.elapsed)
  // A legacy record with a rewind must keep its first crossing.
  const old=[0,2400,2600,1800,2500,5000,7500,9900].flatMap(z=>[z,...new Array(10).fill(0)])
  const [a,b,c]=sectorTimes(old,100)
  assert(Math.abs(a-.15)<.00001&&b===.5&&Math.abs(c-.6)<.00001)
})

test('a recovery across the Rio Verde sector line between samples retains the actual crossing after reload',()=>{
  const repeat=save=>{
    const g=newRide(6,'race',save)
    stepTo(g,h=>h.z>=570)
    assert.equal(g.sectors.length,1)
    recover(g)
    assert(g.z<570)
    return stepTo(g)
  }
  const first=repeat(freshSave())
  const read=()=>loadSave({localStorage:{getItem:()=>JSON.stringify(first.save)}})
  const second=repeat(read())
  assert.equal(first.elapsed,second.elapsed)
  assert(second.sectors.every(s=>s.delta!==null&&Math.abs(s.delta)<1e-6))
  for(const bad of [[0,4,5,first.elapsed],[2,4,3,first.elapsed],[1,2,3,55],[1,2,3],['2',3,4,first.elapsed]]){
    first.save.splits['6-race']=bad
    assert(!read().splits['6-race'])
  }
})


test('the front tyre alone can release a nose manual from a lip once, without a floating rear load',()=>{
  const g=newRide(),signals=[]
  stepTo(g,h=>h.z>106,h=>({pitch:h.z>45&&h.z<62.5?-1:0}),h=>{
    if(h.z>63&&h.z<=64){
      assert(!h.rear.grounded)
      assert.equal(h.rear.load,0)
      if(h.air)assert.equal(h.forces.grip,0)
    }
    if(h.effects.some(e=>e[0]==='takeoff'))signals.push(h.z)
  })
  assert.equal(signals.length,1)
  assert(signals[0]<63.78&&signals[0]>63.35)
  assert.equal(g.spills,0)
  assert.equal(g.scored.size,1)
})

test('a walking-speed nose drop clears the lip once, then rewards letting the bike level out',()=>{
  for(const [id,m] of mountains.entries())for(const hold of [false,true]){
    const g=newRide(id)
    const lip=m.lips[0][0]
    let takeoffs=0,contacts=0,wasY=0,previous=0
    stepTo(g,()=>!!contacts,h=>{
      const brake=h.z>lip-32
      wasY=h.y
      previous=h.speed
      return {brake,pitch:brake&&(hold||!takeoffs)?-1:0}
    },(h,angle,air)=>{
      assert(Math.abs(h.y-wasY)<.25,'vertical step at '+h.z)
      if(!air&&h.air){
        takeoffs++
        assert(h.z<lip&&h.speed>3&&h.speed<6)
        assert(Math.abs(h.speed-previous)<.1,'instant launch speed boost')
      }
      if(takeoffs&&h.z<=lip){
        assert(h.air&&h.y>=h.bed.y)
        assert(!h.rear.grounded&&!h.front.grounded)
      }
      if(air&&!h.air){
        contacts++
        assert(h.z>lip+1.6,'landed on the ramp face')
      }
    })
    assert.equal(takeoffs,1)
    assert.equal(g.spills,Number(hold))
  }
})

test('crash onset preserves flip rotation, and the replay tumble clock only counts down',()=>{
  for(const trigger of [.83,.9]){
    const g=newRide()
    let prev=0
    stepTo(g,h=>h.wipe,h=>{prev=h.pitch;return {flip:h.air>trigger&&!h.spin}})
    const impact=g.time
    assert(Math.abs(g.pitch-prev)<.12&&Math.abs(g.pitch)>2.9)
    assert.equal(g.bailPivot,1)
    stepTo(g,h=>h.time>impact+1.2)
    const before=sampleTape(g.tape,impact-.01)
    assert(before.air>1&&before.wipe===0)
    let last=1,ended=false
    for(let t=.01;t<1.02;t+=1/120){
      const r=sampleTape(g.tape,impact+t)
      if(!r.wipe){ended=true;continue}
      assert(!ended)
      if(t<.02)assert(r.wipe>.964)
      assert.equal(r.air,0)
      assert.equal(r.bailPivot,1)
      assert(r.wipe<=last)
      last=r.wipe
    }
    assert(ended)
  }
})

test('near-simultaneous wheel contacts blend into a single stronger pulse across display rates',()=>{
  for(const batch of [1,2,4,12]){
    const g=newRide(),pulses=[]
    g.save.feel='hits'
    const h=motor({navigator:{vibrate:v=>{pulses.push(v);return true}}})
    let first=0,second=0
    while(g.z<110){
      for(let n=0;n<batch;n++){
        const left=g.predicted-g.air
        const before=g.effects.length
        tick(g,{pitch:g.air&&left>.2&&left<.3?1:0})
        for(const [kind] of g.effects.slice(before)){
          if(kind==='land')first=g.time
          if(kind==='settle')second=g.time
        }
      }
      h.update(g,g.time*1000)
      g.effects.length=0
    }
    assert(first>0&&second>first&&second-first<.057)
    assert.equal(pulses.length,1)
    assert(pulses[0]>=29&&pulses[0]<=35)
  }
})

test('both replay rivals return to their actual positions after a seek and cost no save space',()=>{
  const g=newRide(7,'race'),marks=[]
  for(const second of [.6,15.3,42.4,121.2]){
    stepTo(g,h=>Math.round(h.time*120)>=Math.round(second*120))
    marks.push({second,pair:g.riders.map(r=>[r.x,r.y,r.z,r.lean,r.pitch,r.speed])})
  }
  stepTo(g)
  for(const {second,pair} of marks.reverse()){
    for(const r of g.riders){
      const sample=sampleRival(r,second)
      assert(sample)
      const actual=[sample.x,sample.y,sample.z,sample.lean,sample.pitch,sample.speed]
      for(let i=0;i<actual.length;i++)assert(Math.abs(actual[i]-pair[r.i][i])<.001)
      assert(r.path.byteLength<90000)
      if(r.finished)assert.equal(sampleRival(r,r.finished+.01),null)
    }
  }
  assert(!JSON.stringify(g.save).includes('path'))
})


test('Touchdown stays attainable with a visible release cue, simulated reaction time and frame latency',()=>{
  for(const [id,m] of mountains.entries())for(let bike=0;bike<bikes.length;bike++){
    for(const [hz,delay] of [[60,.18],[30,.3]]){
      let key=false,release=0,index=0,step=0
      const race=stepTo(launch(id,'landing',bike),finish,g=>{
        if(step++%(120/hz)===0){
          const target=m.pads[index]
          if(target){
            const ahead=target.lip-g.z
            if(ahead<=0){key=false;release=0;index++}
            else if(target.pump&&ahead<27){
              if(ahead<=8&&!release)release=g.time+delay
              key=!release||g.time+1e-6<release
            }
          }
        }
        return {pump:key}
      })
      assert.equal(race.pads,10,m.name+' on '+bikes[bike].name+' at '+hz+' Hz')
      assert.equal(race.spills,0)
    }
  }
})
