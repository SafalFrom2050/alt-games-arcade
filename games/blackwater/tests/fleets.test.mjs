import test from 'node:test'
import assert from 'node:assert/strict'
import {lanes,formation,bounds,zoneAt,eddies,isles,shoals,chartSites,distance} from '../game/sea.js'
import {defaults,restore,portSpawn,maxHull,arc,reach,reload,shotKnown} from '../game/log.js'
import {newGame,tick,offer,navigate,commit} from '../game/voyage.js'
import {aim,enemy,boardPrize,moveFleets,hail,repair,battle} from '../game/battle.js'

const fresh=()=>({...defaults(),stage:1})
test('moving prize formations clear shore, whirlpools, shoals and chart edges in their own districts',()=>{
  const g=newGame(fresh())
  for(const f of g.fleets){
    const lane=lanes[f.region]
    for(let i=0;i<480;i++){
      g.t=i*2*Math.PI/Math.abs(f.rate)/480
      moveFleets(g,0)
      const later=formation(lane,g.t+.01)
      assert.ok(Math.abs(distance(f,later)*100-f.speed)<.02)
      for(const p of [f,...f.wing]){
        assert.equal(zoneAt(p),f.region)
        assert.ok(p.x<bounds.east-16&&p.x>bounds.west+16&&p.z<bounds.north-16&&p.z>bounds.south+16)
        assert.ok(![...isles,...shoals,...eddies].some(o=>distance(o,p)<o.r+16),f.name+' lost her sea room')
      }
    }
  }
})
function sailTo(g,id){
  navigate(g,id);g.auto=true
  for(let n=0;n<60*290&&g.auto&&!g.outcome;n++)tick(g)
  assert.ok(!g.auto&&!g.outcome,'intercept '+g.goal.name)
}
const load=g=>{
  commit(g)
  return newGame(restore(JSON.parse(JSON.stringify(g.b))))
}
test('each prize needs a pursuit, defeated escorts and one boarding, even after saving on approach',()=>{
  for(const lane of lanes){
    const b=fresh();b.port=lane.region===0?0:lane.region+2;portSpawn(b)
    let g=newGame(b)
    sailTo(g,lane.id)
    let f=g.goal
    assert.ok(f.active)
    assert.equal(f.remaining,lane.guards.length)
    assert.equal(boardPrize(g,f),false)
    for(let i=0;i<6200&&!f.surrender&&!g.outcome;i++){
      if(g.p.hp<maxHull(g.b)*.58)repair(g)
      tick(g,{fire:true,trim:0})
      if(f.cleared&&!f.surrender&&!g.checked){
        const sunk=f.cleared,crews=g.foes.filter(e=>e.prize&&e.hp).length
        g=load(g);g.checked=true;f=g.goal
        assert.equal(f.cleared,sunk)
        assert.equal(f.remaining,crews)
      }
    }
    assert.ok(f.surrender,lane.name+' escorts')
    if(!offer(g))sailTo(g,lane.id)
    assert.equal(offer(g),f)
    for(let i=0;i<130;i++)tick(g,{trim:0})
    g=load(g)
    assert.equal(g.goal.name,lane.name)
    assert.ok(g.goal.surrender)
    assert.ok(distance(f,g.goal)<1e-6)
    assert.equal(offer(g),g.goal)
    const gold=g.b.gold
    assert.ok(boardPrize(g,g.goal))
    assert.equal(g.b.gold,gold+lane.reward)
    assert.equal(boardPrize(g,g.goal),false)
    assert.equal(g.b.gold,gold+lane.reward)
    const restored=load(g)
    assert.equal(restored.b.chase,null)
    assert.equal(restored.b.shot,lane.region+1)
    assert.ok(shotKnown(restored.b,lane.region+1))
    assert.ok(restored.fleets[lane.region].taken)
    assert.equal(restored.b.stage,1)
  }
})
test('ordinary travel permits a nearby hunt but never diverts the pilot, and a new course recalls escorts',()=>{
  const f=formation(lanes[0],0),b={...fresh(),trim:0,x:f.x+88,z:f.z}
  const g=newGame(b)
  const q=g.fleets[0]
  assert.equal(hail(g),q)
  g.auto=true;assert.equal(hail(g),undefined);g.auto=false
  assert.equal(aim(g),null)
  navigate(g,q.id);tick(g)
  assert.ok(q.active)
  assert.ok(g.foes.some(e=>e.prize))
  navigate(g,0);tick(g)
  assert.ok(!q.active&&!g.foes.some(e=>e.prize))
  assert.equal(g.goal,chartSites[0])
  const saved=load(g)
  assert.equal(saved.b.chase,null)
  assert.equal(saved.b.shot,0)
})
test('ammunition types use different arcs, damage, range, reload and projectile speed',()=>{
  function attempt(shot,x,z=0){
    const g=newGame({...fresh(),trim:0,prizes:15,shot})
    const e=enemy('sloop',x,z,0)
    e.hp=e.max=400
    g.foes=[e]
    assert.ok(aim(g)?.ready)
    tick(g,{fire:true})
    const shell=g.shells[0]
    assert.equal(shell.load,shot)
    const time=shell.time
    for(let i=0;i<Math.ceil(60*time);i++)tick(g)
    return {e,g,time,damage:400-e.hp}
  }
  const base=attempt(0,50),chain=attempt(1,50),grape=attempt(2,50),dart=attempt(3,50),fire=attempt(4,50)
  assert.equal(base.damage,45)
  assert.equal(chain.damage,base.damage)
  assert.ok(chain.e.snared>2.9&&chain.e.reload>base.e.reload+1.06)
  assert.ok(arc(grape.g.b)>arc(base.g.b)&&arc(dart.g.b)<arc(base.g.b))
  assert.equal(grape.damage,58)
  assert.equal(attempt(2,97).damage,38)
  assert.ok(dart.time<base.time)
  assert.equal(reach(dart.g.b)-reach(base.g.b),36)
  assert.ok(attempt(3,142).damage>0)
  assert.equal(fire.damage,base.damage)
  assert.ok(reload(fire.g.b)>reload(base.g.b))
  for(let i=0;i<183;i++)tick(fire.g)
  assert.equal(400-fire.e.hp,base.damage+18)
  assert.equal(fire.e.coals.length,0)
  for(const mode of ['race','powder','tale-3','tale-7','tale-11'])assert.equal(newGame(fire.g.b,mode).b.shot,0)
})
test('invalid loot and course saves cannot equip locked rounds or resurrect a captured ship',()=>{
  const b=restore({shot:4,prizes:1,destination:45,chase:{id:45,cleared:1},pilot:true})
  assert.equal(b.shot,0)
  assert.equal(b.destination,-1)
  assert.equal(b.pilot,false)
  assert.equal(b.chase,null)
  const earned=restore({shot:4,raids:1,prizes:0})
  assert.equal(earned.shot,4)
  assert.ok([0,1,2,3,4].every(i=>shotKnown(earned,i)))
  assert.ok(!shotKnown(earned,5))
})
test('projectile lead uses the moving deck and angled shots drift more in a storm',()=>{
  function fire(vx,storm=0,offset=0){
    const g=newGame(fresh()),e=enemy('sloop',81,offset,0)
    g.p.vx=vx;g.storm=storm;g.wind=0;g.foes=[e]
    e.vz=9
    battle(g,1/60,{fire:true})
    return g.shells[0]
  }
  const toward=fire(13),away=fire(-13),calm=fire(0),storm=fire(0,1),angled=fire(0,1,22)
  assert.ok(toward.time<calm.time&&away.time>calm.time)
  assert.ok(Math.abs(calm.tz-9*calm.time)<1e-6)
  assert.equal(calm.windage,0)
  assert.ok(storm.tz>calm.tz&&storm.windage>0&&angled.windage>storm.windage)
  assert.equal(angled.perfect,false)
  assert.ok(Math.abs(2.51+calm.launch*calm.time-.5*calm.gravity*calm.time**2-.91)<1e-6)
})
