import {test} from 'node:test'
import assert from 'node:assert/strict'
import {restore,snapshot,aim,offer,speak,tick} from '../game/sim.js'
import {journey} from './trail.mjs'
import {crossing} from './sluice.mjs'
import {dist,bearing} from '../game/yard.js'
import {pier,parts,bee,lenses,flowers,seed,landing,lit,launch,ferry,returnHome,channel,streamPoint} from '../game/rain.js'
import {canalScenery} from '../game/canopy.js'

const legacy=snapshot(journey())
delete legacy.archive
function expedition(){
  let g=restore(legacy)
  const read=()=>g
  function go(pt,range=.49){
    if(Array.isArray(pt))pt={x:pt[0],z:pt[1]}
    for(let j=0;dist(g,pt)>range&&j<450;j++){
      const a=bearing(g,pt)-g.yaw
      tick(g,{x:Math.sin(a),z:Math.cos(a)})
    }
    step(21)
    assert.ok(dist(g,pt)<range+.45,JSON.stringify([g.x,g.z,pt]))
  }
  function use(key){
    assert.equal(offer(g)?.[0],key,'Wanted '+key+' at '+g.x+','+g.z+', got '+offer(g)?.[0])
    speak(g,key);g.tale=null;step(2)
  }
  function step(n,input={}){while(n-->0)tick(g,input)}
  function reload(){g=restore(JSON.parse(JSON.stringify(snapshot(g))));return g}
  function build(){
    assert.ok(g.win&&g.webs===7&&g.house)
    assert.equal(aim(g).p,pier)
    go([-10,-16]);go([-16,-6]);go(pier);use('boat')
    for(const j of [0,2,1]){go(parts[j]);use('part'+j)}
    go([-19,-6]);go(pier);use('boat');use('boat')
  }
  const sail=(replay=false)=>crossing(read,(x,z,n,strike)=>step(n,{x,z,strike}),n=>step(n,{leap:true}),use,async()=>{},replay)
  return {read,go,use,step,reload,build,sail}
}
test('legacy win to Fold, restored seed clock, saved glide, ferry and a timed pearl run',async()=>{
  const {read,go,use,step,reload,build,sail}=expedition()
  build()
  let g=reload()
  assert.equal(g.zone,'river')
  await sail()
  g=reload();assert.equal(g.zone,'glass')
  go(bee);use('orris')
  for(const [j,p] of lenses.entries()){
    if(!j)go([0,-31])
    go(p);use('rotate'+j);assert.equal(lit(g.archive),j)
    use('rotate'+j);assert.equal(lit(g.archive),j+1)
  }
  go([9,-38]);go(flowers[0]);step(53,{strike:true})
  assert.ok(g.carry>11)
  g=reload();assert.ok(g.carry>11)
  step(720);assert.equal(g.carry,0)
  step(50,{strike:true});go(seed);use('plant')
  go(flowers[1]);step(50,{strike:true});go(seed);use('plant')
  go([0,-31]);go(flowers[2]);step(50,{strike:true});go([0,-31]);go(seed);use('plant')
  assert.ok(g.burst);step(300)
  assert.equal(g.tale.title,'Letters on the wind')
  g=reload();assert.ok(g.archive.bloom&&g.win&&g.webs===7&&g.house)
  go(landing);use('backwater');assert.equal(g.zone,'')
  step(42,{leap:true,z:1});assert.ok(g.floating&&g.lift>.72&&g.speed>6.5)
  step(48);ferry(g);assert.equal(g.zone,'glass')
  returnHome(g);use('boat');await sail(true)
  assert.equal(g.archive.pearls,63)
  assert.ok(g.archive.best>0&&reload().archive.best===g.archive.best)
})
test('water damage, repeat wreck, retained mail and retry from last cork',()=>{
  const {read,step,build,reload}=expedition()
  build()
  const g=read()
  // Start the hull on a whirlpool to exercise the contact recovery and cooldown.
  step(100);g.archive.mail=1
  for(let i=0;i<3;i++){
    Object.assign(g,streamPoint(3.75,23));step(131,{leap:true})
    assert.equal(g.hull,2-i)
  }
  assert.equal(g.outcome,'wreck')
  launch(g,true)
  assert.equal(g.z,31);assert.equal(g.x,channel(31));assert.equal(g.hull,3)
  assert.ok(!g.outcome&&g.archive.mail===1)
  step(40,{z:-1});step(60,{leap:true})
  const z=g.z;step(48,{leap:true});assert.ok(Math.abs(g.z-z)<.01)
  const resumed=reload()
  assert.ok(Math.abs(g.z-resumed.z)<.01&&resumed.archive.mail===1)
})
test('jumping off the boardwalk loses perishable pollen and returns to dry planks',async()=>{
  const {read,step,go,build,sail}=expedition()
  build();await sail()
  const g=read()
  g.archive.orris=true;g.archive.lenses=[0,1,2]
  go([0,-31]);go([4.2,-31]);g.carry=12
  step(44,{z:1,leap:true});step(8)
  assert.ok(!g.carry&&g.z>-33&&g.z<-29)
  assert.ok(g.events.some(e=>e.id==='splash'))
})
test('garden and glasshouse share bounded scenery batches',()=>{
  let vertices=0
  canalScenery(false,m=>{
    assert.ok(m.vertices<65536&&m.v.every(Number.isFinite))
    assert.ok(m.elements<=m.i.length&&m.i.every(i=>i<m.vertices))
    vertices+=m.vertices
  })
  assert.ok(vertices<150000)
})
