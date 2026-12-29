import assert from 'node:assert/strict'
import test from 'node:test'
import {newGame,tick,offer,step,navigate,commit,rescue,windBoost} from '../game/voyage.js'
import {isles,hunts,ports,distance,vaults,PI,caches} from '../game/sea.js'
import {aim,enemy,repair,hurt} from '../game/battle.js'
import {maxHull,trade,purchase,completeVault,defaults,visit,course,blocked,capacity,restore,journal,portSpawn,price} from '../game/log.js'
import {guide,raceInput} from './captain.mjs'
import {motor} from '../game/feedback.js'
import {tiltControl} from '../game/controls.js'

test('first sail collects plunder, charts the island and stops at the dock',()=>{
  const g=newGame()
  for(let j=0;j<600;j++)tick(g)
  assert.equal(offer(g).name,'Marigold')
  assert.equal(g.p.trim,0)
  assert.ok(g.p.speed<.1)
  assert.ok(g.b.chests>=3)
  assert.ok(g.b.seen&1)
  assert.equal(g.b.stage,0)
  visit(g.b,0)
  assert.equal(g.b.stage,1)
  const cash=g.b.gold
  visit(g.b,0)
  assert.equal(g.b.gold,cash)
})
test('wind direction, reefed sails, crosswind and rudder response',()=>{
  const g=newGame()
  g.wind=0
  const run=windBoost(g)
  g.wind=PI
  assert.ok(windBoost(g)<run*.71)
  for(let j=0;j<45;j++)tick(g,{turn:-1,trim:1})
  assert.ok(g.p.a<-.69)
  for(let j=0;j<130;j++)tick(g,{trim:0})
  assert.ok(g.p.speed<.1&&Math.abs(g.p.rudder)<.01)
  const b={...defaults(),stage:6,x:-465,z:503}
  const rough=newGame(b)
  for(let j=0;j<160;j++)tick(rough,{trim:0})
  assert.ok(rough.storm>.75)
  assert.ok(rough.fx.some(f=>f.kind==='thunder'))
})
test('visibility routes visit safe water between each pair of ports and vaults',()=>{
  for(const p of ports){
    const start={x:p.x,z:p.z-p.r-44}
    for(const dest of [...ports,...vaults,...hunts]){
      const points=course(start,dest)
      assert.equal(points.at(-1),dest)
      let last=start
      for(const q of points){
        assert.equal(blocked(last,q,3),null)
        last=q
      }
    }
  }
})
test('trade has finite holds and cash and hull, crew, gun and cosmetic purchases apply once',()=>{
  const b=defaults()
  b.gold=100
  for(let i=0;i<4;i++)assert.ok(trade(b,0,true))
  assert.equal(capacity(b),4)
  assert.ok(!trade(b,0,true))
  assert.ok(!purchase(b,'tier'))
  visit(b,1)
  for(let i=0;i<4;i++)assert.ok(trade(b,0,false))
  assert.equal(b.gold,196)
  assert.ok(!trade(b,0,false))
  assert.ok(purchase(b,'tier'))
  assert.equal(b.gold,31)
  assert.equal(b.hp,155)
  b.gold=3000
  for(const item of ['guns','crew','rig']){
    for(let i=0;i<3;i++)assert.ok(purchase(b,item))
    assert.ok(!purchase(b,item))
  }
  assert.ok(!purchase(b,'paint4'))
  assert.ok(purchase(b,'paint1'))
  assert.equal(price(b,'paint1'),0)
  assert.equal(b.paint,1)
})
test('perfect broadside tracks a moving target and enemies can sink an idle ship',()=>{
  const g=newGame()
  const e=enemy('sloop',73,0,0)
  g.foes=[e]
  assert.ok(aim(g).perfect)
  tick(g,{fire:true,trim:0})
  assert.ok(g.p.cool>2&&g.shells.length===1)
  for(let j=0;j<70;j++)tick(g,{trim:0})
  assert.equal(e.hp,3)
  for(let j=0;j<60*100&&!g.outcome;j++)tick(g)
  assert.equal(g.outcome,'sunk')
  portSpawn(g.b)
  assert.equal(g.b.hp,100)
})
test('wreck kit, rescue and repeated collision never strand the player',()=>{
  const g=newGame()
  hurt(g,55);repair(g)
  assert.equal(g.p.hp,83)
  assert.equal(g.b.rum,1)
  g.p.z=145
  for(let i=0;i<180;i++)tick(g,{trim:2})
  assert.ok(distance(g.p,isles[0])>isles[0].r+5)
  rescue(g)
  assert.ok(offer(g))
  assert.equal(g.p.trim,0)
  assert.equal(g.p.hp,100)
})
test('full voyage through three gates, all battles and the final storm using real inputs',()=>{
  const b=defaults()
  let g=newGame(b)
  function dock(id){
    guide(g,id)
    assert.equal(offer(g)?.id,id)
    visit(b,offer(g).market)
    for(const what of ['tier','guns','crew'])purchase(b,what)
    Object.assign(g.p,{tier:b.tier,hp:b.hp})
  }
  dock(0)
  for(let n=0;n<3;n++){
    guide(g,null)
    assert.equal(offer(g),vaults[n])
    assert.ok(completeVault(b,n))
    assert.ok(!completeVault(b,n))
    g=newGame(b)
    dock([0,3,6][n])
    guide(g,null)
    assert.equal(b.stage,3+n*2)
    if(n===0)dock(3)
  }
  assert.equal(b.tier,2)
  assert.equal(b.finished,1)
  assert.ok(b.tints&16)
  assert.equal(g.outcome,'victory')
  assert.ok(b.kills>=4)
})
test('Powder Run score is earned, includes precision, excludes unearned awards and supports loss',()=>{
  const run=mode=>{
    const g=newGame(defaults(),'powder')
    for(let j=0;j<2500&&!g.outcome;j++){
      const t=aim(g)
      tick(g,{fire:mode==='hold'||mode==='timed'&&t?.perfect,trim:mode==='still'?0:2})
    }
    assert.equal(g.score,g.passed*200+g.centres*100+g.sunk*400+g.sharps*200+g.timeBonus)
    return g
  }
  const held=run('hold'),best=run('timed')
  assert.equal(held.outcome,'won')
  assert.equal(best.sharps,4)
  assert.ok(best.score>held.score)
  assert.equal(run('never').outcome,'escaped')
  const failed=run('still')
  assert.equal(failed.outcome,'timeout')
  assert.equal(failed.score,0)
})
test('Needle Strait demands steering and resets',()=>{
  for(const correct of [true,false]){
    const r=newGame(defaults(),'race')
    while(!r.outcome)tick(r,correct?raceInput(r):{})
    assert.equal(r.outcome,correct?'won':'timeout')
    assert.equal(r.passed,correct?7:1)
  }
})
test('save survives a reload, rejects invalid cargo and recovers from blocked storage',()=>{
  let data
  const host={localStorage:{getItem:()=>data,setItem:(key,v)=>{assert.ok(key.startsWith('blackwater.'));data=v}}}
  const j=journal(host)
  j.book.guns=3;j.book.powder=4617;j.save()
  assert.equal(journal(host).book.guns,3)
  assert.equal(journal(host).book.powder,4617)
  const b=restore({x:32,z:224,hp:-1,hold:[-1,2,3],tier:7})
  assert.equal(b.tier,2);assert.equal(b.hp,1);assert.equal(b.x,0)
  assert.deepEqual(b.hold,[0,0,0,0,0,0])
  const denied=journal({get localStorage(){throw Error('disabled')}})
  denied.save();assert.equal(denied.permanent,false)
})
test('bridge takes priority, uses integer patterns and respects cooldown and hidden state',()=>{
  const sent=[],host={document:{hidden:false},DeviceBridge:{postMessage:s=>sent.push(JSON.parse(s))},navigator:{vibrate:()=>assert.fail()}}
  const m=motor(host)
  m.send('coin',1);m.send('fire',32);m.send('fire',230)
  host.document.hidden=true;m.send('fire',900)
  assert.deepEqual(sent,[{action:'vibrate',duration:12},{action:'vibratePattern',pattern:[41,31,18]}])
  const v=[]
  const h=motor({navigator:{vibrate:n=>v.push(n)}})
  h.send('hit',0);h.stop()
  assert.deepEqual(v,[[63,41,28],0])
})
test('salvage is persistent and every lost cache is reachable, unique and rewarded',()=>{
  const b=defaults(),first=newGame(b)
  for(let j=0;j<330;j++)tick(first)
  commit(first)
  assert.ok(b.salvaged.length>1)
  assert.ok(!newGame(restore(b)).loot.some(m=>b.salvaged.includes(m.slot)))
  assert.equal(price(b,'paint5'),Infinity)
  for(const cache of caches){
    assert.ok(isles.every(i=>distance(cache,i)>i.r+8))
    Object.assign(b,{x:cache.x,z:cache.z})
    const g=newGame(b)
    tick(g,{trim:0});commit(g)
    assert.ok(!newGame(b).loot.some(m=>m.id===cache.id))
  }
  assert.equal(b.secrets,255)
  assert.equal(price(b,'paint5'),0)
  assert.ok(purchase(b,'paint5'))
  assert.equal(restore(b).paint,5)
})
test('ranging fire, recoil, cooldown and shell expiry work away from rivals',()=>{
  const g=newGame()
  tick(g,{fire:true})
  assert.ok(g.p.kick&&g.p.cool>0&&g.shells.length===1)
  for(let j=0;j<120;j++)tick(g,{fire:true})
  assert.equal(g.shells.length,0)
  assert.equal(g.p.cool,0)
})
test('tilt permission, neutral calibration, rotation, denial and fallbacks',async()=>{
  let feed=null
  const host={DeviceOrientationEvent:{requestPermission:async()=>'granted'},addEventListener:(name,f)=>feed=f,removeEventListener:()=>feed=null,screen:{orientation:{angle:0}}}
  const helm=tiltControl(host,()=>{})
  await helm.start()
  feed({beta:29,gamma:12});assert.equal(helm.turn,0)
  feed({beta:29,gamma:42});assert.ok(helm.turn>0)
  host.screen.orientation.angle=90;helm.center()
  feed({beta:26,gamma:5});feed({beta:44,gamma:5})
  assert.ok(helm.turn>0)
  feed({beta:26,gamma:5})
  assert.equal(helm.turn,0,'a single event at neutral releases steering')
  for(const [a,beta,gamma] of [[0,0,25],[90,25,0],[-90,-25,0],[180,0,-25],[270,-25,0]]){
    host.screen.orientation.angle=a
    feed({beta:0,gamma:0});assert.equal(helm.turn,0)
    feed({beta,gamma});assert.ok(helm.turn>.99,'right at '+a)
    feed({beta:-beta,gamma:-gamma});assert.ok(helm.turn<-.99,'left at '+a)
    helm.center();assert.equal(helm.turn,0)
  }
  helm.stop();assert.equal(feed,null)
  host.DeviceOrientationEvent.requestPermission=async()=>'denied'
  await helm.start();assert.equal(helm.on,false)
})
