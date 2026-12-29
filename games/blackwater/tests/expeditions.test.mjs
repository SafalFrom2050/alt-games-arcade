import test from 'node:test'
import assert from 'node:assert/strict'
import {tales,claim,accessible,jobGoal} from '../game/expeditions.js'
import {newGame,navigate,tick,offer,rescue,commit} from '../game/voyage.js'
import {defaults,restore,trade,passage,discoveries,canLaunch,visit,purchase,capacity,maxHull,maxKits,price,portSpawn,upgrades,kitEffect,reach,reload,power} from '../game/log.js'
import {daylight,isles,ports,distance,swell,eddies,shoals,hunts} from '../game/sea.js'
import {catchWind,groundContact,flow} from '../game/hydro.js'
import {aim,enemy,hurt,repair} from '../game/battle.js'
import {island} from '../game/land.js'
import {vessel} from '../game/ship.js'
import {basaltCrab,tusk,harbourObject,arm,beast} from '../game/relics.js'
import {play,guideBell} from './skipper.mjs'
import {newDive,stepDive,claimDive} from '../game/seals.js'
import {wrecks} from '../game/sea.js'

test('three regional stories, starter loaner, every mission is winnable and requires input',()=>{
  assert.equal(new Set(tales.map(q=>q.kind)).size,12)
  for(const q of tales){
    const b=defaults()
    const before=structuredClone(b)
    const g=play(q.id,b,22)
    assert.equal(g.outcome,'won',q.name+' '+g.job.index)
    assert.ok(g.clock>1&&g.clock<=q.limit)
    commit(g)
    assert.deepEqual(b,before,'mission loans and repairs are isolated')
    const idle=newGame(b,'tale-'+q.id)
    while(!idle.outcome)tick(idle,{trim:0})
    assert.notEqual(idle.outcome,'won',q.name+' cannot complete while anchored')
    assert.equal(claim(b,idle),0)
    assert.deepEqual(b,before)
  }
})
test('chapter unlocks persist, regional bosses award swappable figureheads and records pay once',()=>{
  let b=defaults()
  assert.equal(canLaunch(b),false)
  for(const q of tales){
    assert.ok(accessible(b,q.id))
    if(q.chapter<3)assert.ok(!accessible(b,q.id+1))
    const g=play(q.id,b)
    const old=b.gold
    assert.equal(claim(b,g),q.reward)
    assert.equal(claim(b,g),0)
    assert.equal(b.gold,old+q.reward)
    const record=Math.round(g.clock*1000)
    b=restore(b)
    assert.equal(b.records[q.id],record)
    assert.equal(g.job.region,q.region)
    if(q.chapter===3){
      assert.equal(b.figure,q.region)
      assert.equal(price(b,'figure'+q.region),0)
    }
  }
  const best=b.records[0]
  const replay=play(0,b,18)
  assert.equal(claim(b,replay),Math.floor(.28*tales[0].reward))
  assert.equal(b.records[0],Math.min(best,Math.round(replay.clock*1000)))
  assert.ok(canLaunch(b))
  for(let i=0;i<=3;i++)assert.ok(purchase(b,'figure'+i))
  for(let i=0;i<3;i++)assert.ok(purchase(b,'tier'))
  assert.equal(b.tier,3);assert.equal(restore(b).tier,3)
  assert.equal(purchase(b,'tier'),false)
})
test('the full Tempest and its upgrades still fit through each mission',()=>{
  const b={...defaults(),gold:20000,finished:1,figure:2}
  for(let i=0;i<3;i++)assert.ok(purchase(b,'tier'))
  for(const [k,,label,get,delta] of upgrades){
    for(let i=0;i<3;i++){
      const before=get(b)
      assert.ok(purchase(b,k),k)
      assert.ok(Math.abs(get(b)-before-delta)<1e-5,label)
    }
    assert.equal(purchase(b,k),false)
  }
  assert.equal(capacity(b),19);assert.equal(maxHull(b),325)
  assert.equal(maxKits(b),5);assert.equal(kitEffect(b),.5)
  assert.equal(power(b),94);assert.equal(reach(b),146)
  assert.ok(reload(b)<1.6)
  for(const q of tales)assert.equal(play(q.id,b,22).outcome,'won',q.name)
})
test('old cargo, mute preferences and stock upgrades migrate without destroying the voyage',()=>{
  const old=restore({hold:[1,1,1],tier:1,stage:4,gold:124,muted:true,seen:4095})
  assert.deepEqual(old.hold,[1,1,1,0,0,0])
  assert.equal(old.music,false);assert.equal(restore({...old,music:true}).music,true)
  assert.equal(old.stage,4);assert.equal(old.gold,124)
  assert.equal(discoveries(old.seen),12)
  assert.equal(restore({seen:2**30-1}).seen,2**30-1)
  const tampered=restore({figure:3,tier:3,records:['won',0,-1,Infinity],plating:99,scope:-1,hold:[1,2,3,-1,8,9]})
  assert.equal(tampered.figure,0);assert.equal(tampered.tier,2)
  assert.equal(tampered.scope,0);assert.equal(tampered.plating,3)
  assert.equal(tampered.hold.reduce((s,b)=>s+b),0)
  assert.ok(tampered.records.every(v=>v===0))
})
test('passage requires an empty hold and a visited port, including new markets',()=>{
  const b=defaults()
  visit(b,0)
  assert.equal(passage(b,3),false)
  visit(b,3)
  assert.equal(trade(b,3,true),true)
  assert.equal(passage(b,0),false)
  visit(b,4);const price=b.gold
  assert.ok(trade(b,3,false));assert.equal(b.gold,price+65)
  assert.ok(passage(b,0))
  assert.equal(offer(newGame(b)),ports[0])
  assert.equal(b.trim,0)
})
test('gust physics, anchor, tidal drift and real wave response remain finite at 60 Hz',()=>{
  const g=newGame()
  tick(g);assert.ok(catchWind(g));assert.ok(!catchWind(g))
  assert.equal(catchWind(newGame(defaults(),'powder')),false)
  for(let i=0;i<130;i++)tick(g,{turn:.31})
  assert.ok(g.p.speed>22)
  assert.ok(g.p.roll>.004)
  const hold=newGame()
  for(let i=0;i<180;i++)tick(hold,{trim:0})
  assert.equal(hold.p.speed,0)
  assert.ok(Math.abs(g.p.heave-swell(g.p.x,g.p.z,g.t,g.storm))<2.1)
  const hole=eddies[1]
  assert.ok(flow(hole.x+4,hole.z,0).draw>.96)
  assert.ok(swell(hole.x,hole.z,0,0)<-3)
  const i=shoals[0],p=g.p
  Object.assign(p,{x:i.x,z:i.z-i.r-3,vx:4,vz:17,speed:17,a:0,bump:0})
  const impact=groundContact(g,1/60)
  assert.equal(impact.object,i);assert.ok(p.speed<6)
  assert.ok(distance(p,i)>i.r+3)
  assert.ok(daylight(isles[12],0).night>.9)
  assert.ok(daylight(isles[24],0).warmth>.7)
})
test('figurehead grants a hull ward, a longer gust, or an extra powder impact',()=>{
  const g=newGame()
  g.b.figure=1
  hurt(g,80);assert.equal(g.p.hp,100);assert.equal(g.p.ward,true)
  g.p.shield=0;hurt(g,80)
  assert.equal(g.p.hp,20);repair(g);assert.equal(g.p.hp,58)
  const kite=newGame()
  kite.b.figure=2;catchWind(kite)
  assert.ok(kite.p.gust>=3.7)
  const drake=newGame()
  drake.b.figure=3
  const tower=enemy('tower',86,0,0)
  tower.job=true;drake.foes=[tower]
  assert.ok(aim(drake).perfect)
  for(let j=0;j<100;j++)tick(drake,{fire:true,trim:0})
  assert.equal(tower.hp,98-Math.round(31*1.45)-22)
})
test('the Kraken demands movement to break its grip',()=>{
  const g=newGame({...defaults(),...hunts[2],stage:6,x:hunts[2].x-87,tier:2,guns:3,crew:3,hp:210})
  for(let i=0;i<2700&&!g.outcome&&!g.foes.some(e=>e.grip);i++)tick(g,{fire:true,trim:0})
  const foe=g.foes.find(e=>e.grip)
  assert.ok(foe)
  const hp=foe.hp
  for(let i=0;i<178;i++)tick(g,{fire:true,trim:0})
  assert.equal(foe.hp,hp)
  for(let i=0;i<200&&foe.grip;i++)tick(g,{boost:true,trim:2})
  assert.ok(!foe.grip)
})

test('all 174 port departures reach the other islands under pilot with moving currents',()=>{
  let count=0
  for(const from of ports)for(const target of isles){
    if(from===target)continue
    const b=defaults()
    b.port=from.market;portSpawn(b)
    const g=newGame(b)
    navigate(g,target.id);g.auto=true;g.moored=!!offer(g)
    while(!g.outcome&&g.auto&&g.age<300)tick(g)
    assert.ok(!g.outcome&&distance(g.p,target)-target.r<=44,from.name+' to '+target.name)
    count++
  }
  assert.equal(count,174)
})
test('islands, hulls, figures, monsters and mission props contain finite triangles',()=>{
  function validate(mesh){
    assert.ok(mesh.length>0&&mesh.length%27===0)
    assert.ok(mesh.every(Number.isFinite))
    assert.ok(mesh.length/27<18000)
  }
  for(const i of isles)for(const far of [true,false])validate(island(i,far))
  for(let level=0;level<=3;level++)for(let figure=0;figure<=3;figure++)validate(vessel(level,false,false,figure))
  for(const prop of ['tower','watch','winch','light','stealth','floe','reef','tow','rescue'])validate(harbourObject(prop))
  for(const model of [tusk(),arm(),beast(true),beast(false),basaltCrab(true),basaltCrab(false)])validate(model)
})
test('tusker armour, convoy rendezvous and crab seal cannot be beaten just by holding Fire',()=>{
  for(const id of [3,6,11]){
    for(const trim of [0,2]){
      const g=newGame(defaults(),'tale-'+id)
      while(!g.outcome)tick(g,{fire:true,trim})
      assert.notEqual(g.outcome,'won',id+' trim '+trim)
    }
    const g=play(id,defaults(),22)
    if(id===3)assert.ok(g.foes.every(e=>!e.ice))
    if(id===6)assert.ok(g.job.met)
    if(id===11)assert.ok(g.job.armed&&!g.job.keg)
  }
})
test('upgraded ships still have to sail between towers and load powder at the crab',()=>{
  for(const id of [7,11]){
    for(const refit of [{guns:1,crew:1},{guns:2,crew:2,scope:2},
        {tier:3,plating:3,figure:3,guns:3,crew:3,scope:3,rig:3,rudder:3,dives:[3,3,3]}]){
      const b=defaults()
      b.records[id-1]=60000
      if(refit.figure)b.records[11]=45000
      Object.assign(b,refit)
      for(const trim of [0,1,2]){
        const g=newGame(restore(b),'tale-'+id)
        while(!g.outcome)tick(g,{fire:true,trim})
        assert.notEqual(g.outcome,'won',tales[id].name+' with '+refit.guns+' guns on trim '+trim)
        assert.equal(claim(b,g),0)
      }
      const sailed=play(id,restore(b),22)
      assert.equal(sailed.outcome,'won')
      if(id===11)assert.equal(sailed.job.progress,1,'crew loaded the powder')
    }
  }
})
test('dive all nine shelves and haul equipment back before air runs out',()=>{
  const book=defaults()
  for(const wreck of wrecks)for(let tier=0;tier<3;tier++){
    const missed=newDive(wreck,tier)
    missed.waiting=false;missed.to=16
    while(!missed.done)stepDive(missed)
    assert.equal(missed.done,'hull')
    assert.equal(claimDive(book,missed),0)
    const d=newDive(wreck,tier)
    d.waiting=false
    for(let step=0;step<3600&&!d.done;step++){
      if(step%14===0)d.to=guideBell(d)
      stepDive(d)
    }
    assert.equal(d.done,'surface')
    assert.ok(d.hearts>0&&d.air>0&&d.haul>0)
    assert.equal(claimDive(book,d),92+52*tier+d.haul)
    assert.equal(claimDive(book,d),0)
    assert.equal(book.dives[wreck.index],tier+1)
  }
  assert.deepEqual(restore(book).dives,[3,3,3])
  assert.deepEqual(restore({dives:[99,-2,'wrong']}).dives,[3,0,0])
})
test('specialists modify current, headwind speed and a square shot but leave trials stock',()=>{
  const practice=(level,x=1098,z=0)=>{
    const g=newGame({...defaults(),x,z,a:Math.PI,dives:[level,level,level]})
    for(let i=0;i<112;i++)tick(g)
    return g
  }
  const a=practice(0),b=practice(3)
  assert.ok(a.p.speed+1<b.p.speed)
  const slow=practice(0,1471,71),fast=practice(3,1471,71)
  assert.ok(Math.abs(slow.p.vz+slow.p.speed)>Math.abs(fast.p.vz+fast.p.speed))
  const fire=n=>{
    const g=newGame({...defaults(),dives:[0,0,n]})
    g.foes=[enemy('target',78,0,0)]
    for(let i=0;i<57;i++)tick(g,{fire:true,trim:0})
    return g.p.cool
  }
  assert.ok(fire(3)<fire(0)-.45)
  const c=newGame({...defaults(),dives:[3,3,3]},'powder')
  assert.deepEqual(c.b.dives,[0,0,0])
})
