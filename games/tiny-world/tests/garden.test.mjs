import test from 'node:test'
import assert from 'node:assert/strict'
import {journey,fly} from './trail.mjs'
import {fresh,tick,land,craft,restore,snapshot,aim,rest,health,speak,offer,recover} from '../game/sim.js'
import {warp,spawn,unlocked,recipes,LIMIT,deliver} from '../game/story.js'
import {track,relics} from '../game/yard.js'
import {cast} from '../game/friends.js'
import {Mesh} from '../game/mesh.js'
import {garden} from '../game/garden.js'
import {camera} from '../game/sun.js'
import {feedback} from '../game/feedback.js'

function step(g,n,input={}){
  for(let i=0;i<n;i++)tick(g,input)
}
test('walk from the meadow to the ending, including the colony riddle, three aerial sparks and both boss phases',()=>{
  const moments=[]
  const g=journey((name,g)=>{
    moments.push(name)
    assert.ok(g.hp>0)
    assert.ok(Number.isFinite(g.y+g.x+g.z))
    const copy=restore(JSON.parse(JSON.stringify(snapshot(g))))
    assert.equal(copy.riding,g.riding)
    assert.equal(copy.notes,g.notes)
    assert.equal(copy.found,g.found)
    assert.deepEqual(copy.bag,g.bag)
  })
  assert.ok(moments.includes('Three silver anchors'))
  assert.equal(g.outcome,'won')
  assert.equal(g.notes,3);assert.ok(unlocked(g)[4])
  assert.equal(g.webs,7);assert.equal(g.shells,7)
  assert.ok(g.kills>=5);assert.ok(g.lights===3)
  assert.ok(restore(snapshot(g)).win)
})
test('focus changes the camera, running slides against the garden edge and jumping lands',()=>{
  const g=fresh();g.face=Math.PI/2;step(g,50);assert.equal(g.face,null)
  assert.ok(Math.abs(g.yaw-Math.PI/2)<.02)
  step(g,25,{z:1,leap:true})
  assert.ok(g.lift>.7&&g.x>2)
  step(g,2200,{z:1});assert.equal(g.lift,0);assert.ok(g.x<=41)
})
test('root traversable on beetle, blocked on foot. No landing on roots or pond',()=>{
  const g=fresh();warp(g,21,6.8)
  step(g,36,{z:1})
  assert.ok(g.z>4.5)
  g.riding='bram';step(g,12,{z:1});land(g)
  assert.equal(g.riding,'bram')
  step(g,26,{z:1});assert.ok(g.z<2.6)
  warp(g,-29,5);g.riding='dart';land(g)
  assert.equal(g.riding,'dart')
})
test('build every upgrade with real recipe costs, heal, unlock colours and check tonic bounds',()=>{
  const g=fresh();warp(g,-4,17);assert.equal(craft(g,'lean'),false)
  for(const k in g.bag)g.bag[k]=22
  assert.equal(craft(g,'crown'),false)
  for(const key of ['lean','hearth','crown','guard','cloak','needle','bow']){
    const old={...g.bag}
    assert.ok(craft(g,key));g.tale=null;assert.equal(craft(g,key),false)
    for(const [k,n] of Object.entries(recipes[key][1]))assert.equal(g.bag[k],old[k]-n)
  }
  assert.equal(health(g),8);assert.equal(craft(g,'salve'),false)
  g.hp--;assert.equal(craft(g,'salve'),true)
  assert.equal(g.hp,8)
  warp(g,-28,23);speak(g,'snail');assert.equal(g.hp,9)
  for(const [j,p] of relics.entries()){
    g.tale=null;warp(g,p.x,p.z,p.under);speak(g,'button'+j)
    assert.ok(g.tale?.text.includes(p.text))
  }
  assert.equal(g.found,63);assert.deepEqual(unlocked(g),[true,true,true,true,false])
})
test('storm telegraphs lead to real defeat. Rest, shield, cloak and recovery work',()=>{
  const g=fresh()
  g.bag.leaf=4;g.nextStorm=0
  step(g,144);assert.ok(g.drops.length&&g.hp===5)
  step(g,1080);assert.equal(g.outcome,'fallen');assert.equal(g.hp,0)
  recover(g,true);assert.equal(g.hp,5);assert.equal(g.bag.leaf,4);assert.equal(g.rain,0)
  rest(g,true);assert.equal(g.dark,1)
  g.tools.guard=true;g.nextStorm=0
  step(g,212);assert.ok(g.guard>7);assert.equal(g.hp,5)
  g.tools.cloak=true;g.guard=9;g.drops=[{x:g.x,z:g.z,life:.061}]
  step(g,6,{z:1});assert.equal(g.hp,5)
  warp(g,0,8,true);let t=g.clock;step(g,60);assert.equal(g.clock,t)
})
test('Night post routes on foot, late parcel, stamp records and scarf reward',()=>{
  const g=fresh()
  g.house=2;g.notes=3;g.tools.needle=g.tools.cloak=true;g.webs=7
  recover(g)
  assert.ok(deliver(g,0))
  step(g,19*60+1)
  assert.ok(!g.job&&!g.stamps&&g.tale)
  function walk(x,z,jump=false){
    for(let i=0;i<570;i++){
      if(g.tale||Math.hypot(g.x-x,g.z-z)<.8)return
      const a=Math.atan2(x-g.x,g.z-z)-g.yaw
      tick(g,{x:Math.sin(a),z:Math.cos(a),leap:jump,strike:true})
      g.events=[]
    }
    throw Error('Courier stuck at '+g.x+' / '+g.z)
  }
  for(const j of [0,1,2]){
    recover(g);assert.ok(deliver(g,j))
    if(j===0){walk(-13,21);walk(-28,23,true)}
    if(j===1){
      walk(4,7);walk(12,0);walk(17,-12,true);walk(19,-15)
      speak(g,'mound');assert.ok(g.under);walk(0,0)
    }
    if(j===2){walk(-9,8);walk(-7,-3);walk(-16,-7);walk(-22,-4);assert.ok(g.storm>0)}
    assert.equal(g.tale?.title,'Delivered!')
    assert.ok(g.records[j]>0)
  }
  const copy=restore(snapshot(g))
  assert.equal(copy.stamps,7);assert.deepEqual(copy.records,g.records)
  recover(copy);step(copy,19,{z:1});assert.ok(copy.speed>5)
})
test('wrong bell and unopened gate do not skip the quest',()=>{
  const g=fresh();warp(g,19,-15)
  speak(g,'mound');assert.ok(!g.under)
  warp(g,0,0,true);g.notes=1;speak(g,'queen')
  warp(g,1,-10,true);speak(g,'bell1');assert.equal(g.song,1)
  warp(g,-10,4,true);speak(g,'bell0');assert.equal(g.song,0)
  assert.ok(aim(g).hint.includes('shell'))
})
test('sling launches real homing seeds, defeating a foe awards silk only once',()=>{
  const g=fresh();g.tools.bow=true
  const e=spawn(g,'mite',0,21)
  step(g,55,{strike:true});assert.equal(e.hp,0);assert.equal(g.bag.silk,1)
  step(g,30,{strike:true});assert.equal(g.bag.silk,1)
})
test('Ring Rush waits for input, scores the flight path, recognises misses and times out',()=>{
  const a=fresh(true);step(a,500);assert.equal(a.time,LIMIT)
  step(a,1,{z:1});step(a,2500);assert.equal(a.outcome,'timeout')
  assert.equal(a.score,0)
  const g=fly(),wide=fly(fresh(true),1.81)
  assert.equal(g.outcome,'won');assert.equal(g.gate,track.length-1)
  assert.ok(g.perfect>7&&g.bestChain>3)
  assert.equal(g.score,100*g.gate+100*g.perfect+g.bonus+15*Math.floor(g.time))
  assert.equal(wide.outcome,'won');assert.ok(wide.score<g.score)
  const retry=fresh(true);assert.equal(retry.score,0);assert.equal(retry.gate,0)
})
test('storage schema rejects out-of-bounds inventory and malformed positions',()=>{
  for(const value of [null,'oops',{}, {version:1,tools:{},pos:[],bag:{}}])assert.equal(restore(value).z,25)
  const raw=snapshot(fresh());raw.hat=9;raw.pos=[Infinity,0,false,0]
  assert.equal(restore(raw).hat,0);assert.equal(restore(raw).z,25)
})
test('geometry batches fit 16-bit indices and contain no non-finite points',()=>{
  let triangles=0
  function check(m){
    assert.equal(m.v.length,m.vertices*8);assert.equal(m.i.length,m.elements)
    assert.ok(m.v.length/8<65536);assert.ok(m.v.every(Number.isFinite))
    assert.ok(m.i.every(n=>n>=0&&n<m.vertices));triangles+=m.i.length/3
  }
  for(const under of [false,true])garden(under,check)
  for(const g of [fresh(),fresh(true),restore({...snapshot(fresh()),pos:[0,4,true,0]})]){
    const m=new Mesh(),s=new Mesh(),flush=()=>{check(m);m.clear()}
    cast(m,s,g,1,camera(g,812,390,1),flush,flush);check(m);check(s)
  }
  assert.ok(triangles>300000)
})
test('Android and browser pulses, muted sound, cancellation and disabled preference',()=>{
  const sent=[],device={navigator:{vibrate:v=>{sent.push(v);return true}},DeviceBridge:{postMessage:v=>sent.push(JSON.parse(v))}}
  const prefs={vibration:true,sound:false},g=fresh()
  g.events=[{id:'pick',x:0,z:25}]
  const f=feedback(device,prefs);f.update(g);assert.deepEqual(sent,[])
  f.start();f.update(g);f.update(g)
  assert.deepEqual(sent,[{action:'vibrate',duration:8}])
  f.stop();f.start();g.events[0].id='hurt';f.update(g)
  assert.equal(sent.at(-1).action,'vibratePattern')
  const b=feedback({navigator:device.navigator},prefs)
  b.start();b.update(g);assert.deepEqual(sent.at(-1),[33,39,58])
  b.stop();assert.equal(sent.at(-1),0)
  prefs.vibration=false;b.start();b.update(g);assert.equal(sent.at(-1),0)
})
