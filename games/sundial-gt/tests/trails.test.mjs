import test from 'node:test'
import assert from 'node:assert/strict'
import {DT,newDrive,recover,setDestination,tick} from '../game/drive.js'
import {firstTrail,paths,height,solids,surface,wrap} from '../game/island.js'
import {roadFeedback} from '../game/haptics.js'
import {province} from '../game/province.js'
import {found,visible,guide,trailRoads,ribbon,poseAt,at,project,directions} from '../game/roads.js'
import {trails} from '../game/trails.js'
import {pilot,detourInputs} from './pilot.mjs'

const world=province({textures:false})
const gas={turn:0,gas:1,lock:false}
const roll=(g,steps,input=gas)=>{for(let i=0;i<steps;i++)tick(g,input)}
const route=(i,branch=false)=>ribbon(paths[firstTrail+i*2+Number(branch)].p)

test('the backroads are connected, graded, free of obstructing scenery and fit the mobile mesh budget',()=>{
  let metres=0
  for(const [i,t] of trails.entries()){
    const road=trailRoads[i],spur=route(i,true)
    assert.equal(road.crests.length,i+1)
    assert.ok(t.rollers.length>=5)
    for(const s of road.crests){
      const y=height(...at(road,s))
      assert.ok(y-height(...at(road,s-9))>1)
      assert.ok(y-height(...at(road,s+9))>.55)
    }
    for(const p of [spur.p[0],spur.p.at(-1)])assert.equal(project(road,...p).d,0)
    const [x,z]=t.hideaway
    assert.ok(project(road,x,z).d>30)
    assert.ok(project(spur,x,z).d<.01)
    for(const r of [road,spur]){
      metres+=r.length
      for(const o of solids)assert.ok(project(r,o.x,o.z).d-Math.hypot(o.r,o.w)>4.25)
      for(let s=1;s<r.length;s++){
        const pt=at(r,s),y=height(...pt)
        assert.ok(y>5&&Math.abs(y-height(...at(r,s-1)))<.47)
        assert.notEqual(surface(...pt),2)
      }
      assert.ok(directions([320,-210],r.p.at(-1)))
    }
  }
  assert.ok(metres>1210&&metres<1300)
  assert.ok(world.ground.data.length/9<65535)
  const vertices=world.tiles.reduce((n,t)=>n+(t.geo.data.length+t.mid.data.length+t.near.data.length)/9,0)
  assert.ok(vertices<540000)
})

test('holding Gas from either trailhead jumps and lands on dirt with no steering correction',()=>{
  for(let i=0;i<2;i++){
    const g=newDrive('free',{},i)
    let lift=0
    while(!g.touchdown&&g.t<7){
      tick(g,gas)
      lift=Math.max(lift,g.lift)
      assert.ok(g.y>=g.floor-.00001)
      if(g.air){
        assert.ok(g.air.time<2)
        assert.equal(g.rear.length,0)
        assert.equal(g.skid,0)
      }
    }
    assert.ok(lift>2.5&&lift<4.2)
    assert.ok(g.touchdown?.clean&&g.touchdown.record)
    assert.ok(g.jumpBest>23&&g.jumpBest<33)
    assert.ok(g.touchdown.time>1&&g.touchdown.time<1.55)
    assert.ok(g.nav.d<1&&g.spring<0&&g.bounce<0&&g.heave>0)
    assert.equal(g.kind,1)
    assert.equal(g.hits,0)
    assert.equal(g.score,0)
    assert.equal(g.events.filter(([name])=>name==='land').length,1)
    roll(g,35)
    assert.equal(g.air,null)
    assert.ok(Math.abs(g.spring)<.12)
    const retry=newDrive('free',g,i)
    roll(retry,755)
    assert.equal(retry.touchdown.record,false)
    assert.equal(retry.jumpBest,g.jumpBest)
  }
})

test('tyre controls do not change the flight path, and midair recovery cannot earn distance',()=>{
  const a=newDrive('free',{},0),b=newDrive('free',{},0)
  roll(a,585);roll(b,585)
  assert.ok(a.air&&b.air)
  const smoke=a.puffs.length,skids=b.skids.length
  roll(a,85)
  roll(b,85,{gas:-1,turn:1,lock:true})
  assert.notEqual(a.steer,b.steer)
  assert.deepEqual([a.x,a.y,a.z,a.a],[b.x,b.y,b.z,b.a])
  assert.ok(a.puffs.length<=smoke&&b.skids.length<=skids)
  recover(b)
  assert.equal(b.air,null)
  assert.equal(b.lift,0)
  assert.equal(b.speed,0)
  assert.equal(b.touchdown,null)
  assert.equal(b.jumpBest,0)
  assert.ok(b.nav.s<trailRoads[0].crests[0]-35)
  roll(b,690)
  assert.ok(b.touchdown?.clean)
  assert.equal(b.hits,0)
})

test('a late recovery resets the jump and a detour recovery follows the current direction',()=>{
  for(const i of [0,1]){
    const g=newDrive('free',{},i)
    roll(g,i===0?716:676)
    assert.ok(g.air&&g.air.metres>22)
    recover(g)
    assert.ok(g.nav.s<trailRoads[i].crests[0]-40)
    assert.equal(g.jumpBest,0)
    const b=newDrive('free',{},i)
    for(const input of detourInputs(i)){
      roll(b,6,input)
      if(b.onSpur&&b.trailS>42)break
    }
    assert.ok(b.onSpur)
    const {x,z,a}=b
    recover(b)
    assert.ok(Math.abs(wrap(b.a-a))<.16)
    assert.ok(Math.hypot(x-b.x,z-b.z)<1)
  }
})

test('routing back from a trail switches to the outbound arrows after reaching the start',()=>{
  for(const i of [0,1]){
    const g=newDrive('free',{},i)
    roll(g,371)
    g.a=wrap(g.a+Math.PI)
    setDestination(g,-1,i)
    assert.ok(g.nav.entry&&g.nav.approach>20)
    recover(g)
    for(let j=0;j<750&&g.nav.entry;j++)tick(g,gas)
    assert.equal(g.nav.entry,null)
    assert.equal(g.nav.route,trailRoads[i])
    assert.ok(g.nav.s<10)
  }
})

test('the two main trails and their detours work both ways and secrets stay off normal routes',()=>{
  for(let i=0;i<2;i++){
    const g=newDrive()
    setDestination(g,-1,i)
    assert.ok(g.nav.approach>60)
    assert.deepEqual(pilot(g,{top:21,limit:100}).contacts,[])
    assert.ok(!g.nav&&g.jumpBest>10&&!g.hollows)
    for(const spur of [false,true])for(const reversed of [false,true]){
      const a=newDrive(),line=route(i,spur)
      const path=reversed?ribbon(line.p.slice().reverse()):line
      const [x,z,angle]=poseAt(path,0)
      Object.assign(a,{x,z,a:angle,nav:{...guide(path),offroad:i,approach:0}})
      recover(a)
      const p=pilot(a,{top:21,limit:85})
      assert.ok(!a.nav&&a.hits===0&&p.maxError<2.5)
      assert.equal(found(a,9+i),spur)
      assert.equal(visible(a,9+i),spur)
      assert.equal(a.jumpBest>0,!spur)
      assert.equal(a.score,0)
    }
  }
})

test('roller runs at low speed stay grounded and faster runs earn longer clean jumps',()=>{
  for(const i of [0,1]){
    let previous=0
    for(const top of [10,17,27]){
      const g=newDrive('free',{},i)
      const p=pilot(g,{top,record:true,limit:90})
      const player=newDrive('free',{},i)
      let landings=0
      for(const input of p.inputs){
        const prev=player.touchdown
        roll(player,6,input)
        if(player.touchdown!==prev)landings++
      }
      assert.equal(g.nav,null)
      assert.equal(g.hits,0)
      assert.equal(landings,top===10?0:trails[i].jumps.length)
      if(top===10)assert.equal(g.jumpBest,0)
      else assert.ok(g.jumpBest>previous+5)
      previous=g.jumpBest
    }
  }
})

test('driving each unsigned loop earns one new postcard and the second one unlocks Lagoon',()=>{
  let book={}
  for(const id of [1,0,1]){
    const g=newDrive('free',book,id)
    const already=found(g,9+id)
    const cards=[]
    for(const input of detourInputs(id)){
      roll(g,6,input)
      if(g.newView>=0){cards.push(g.newView);g.newView=-1}
    }
    assert.equal(g.hits,0)
    assert.deepEqual(cards,already?[]:[9+id])
    assert.equal(g.stamps,128)
    assert.equal(g.secret,false)
    assert.ok(found(g,9+id)&&visible(g,9+id))
    assert.equal(g.paint,g.hollows===3?'lagoon':'orange')
    book=g
  }
  for(const activity of ['cable','sun','tour','free']){
    const g=newDrive(activity,book)
    assert.equal(g.paint,'lagoon')
    assert.equal(g.hollows,3)
    assert.equal(g.jumpBest,book.jumpBest)
    assert.equal(g.score,0)
  }
})

function pulses(hz,mode='road',max=50){
  const messages=[],g=newDrive('free',{},0)
  const h=roadFeedback({DeviceBridge:{postMessage:m=>messages.push([g.t,g.lift,JSON.parse(m).duration])}})
  h.select(mode);h.start(g)
  for(let n=1;n<=120*10;n++){
    tick(g,{...gas,gas:Math.min(1,Math.max(0,(max-g.speed)*.85+.28))})
    h.sample(g,DT)
    if(n%(120/hz)===0)h.update(g,g.t*1000)
    if(g.touchdown&&g.t-g.touchdown.at>.24)break
  }
  assert.ok(g.touchdown?.clean)
  const {at}=g.touchdown
  assert.ok(messages.every(([,lift])=>lift===0))
  const before=messages.length
  h.stop();h.start(g);h.update(g,g.t*1000+200)
  assert.equal(messages.length,before)
  return messages.filter(([t])=>t>=at).map(([,_,ms])=>ms)
}
test('the motor is silent in flight, then gets one speed-dependent landing pulse with no replay',()=>{
  for(const hz of [20,30,60,120]){
    assert.deepEqual(pulses(hz),[51])
    assert.deepEqual(pulses(hz,'strong'),[66])
    const light=pulses(hz,'road',14)
    assert.ok(light.length===1&&light[0]>=30&&light[0]<51)
    assert.deepEqual(pulses(hz,'crashes'),[])
    assert.deepEqual(pulses(hz,'off'),[])
  }
})
