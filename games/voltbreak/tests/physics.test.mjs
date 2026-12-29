import {test} from 'node:test'
import assert from 'node:assert/strict'
import {all} from '../game/book.js'
import {met,rule} from '../game/jobs.js'
import {start,step,track,gateX} from '../game/ride.js'
import {pilot} from './pilot.mjs'
const routes=all.flatMap(job=>(job.trial?[[3,0]]:[[0,0],[1,0],[1,1],[2,0],[3,0]]).map(([i,b])=>track(job,i,b)))
const advance=(p,cmd,n=4)=>{
 for(let i=0;i<n;i++){
   step(p,cmd)
   cmd.trick=cmd.jump=false
 }
}
test('every route needs live input',()=>{
 assert.equal(routes.length,248)
 for(const c of routes){
   const p=start(c)
   advance(p,{},120*12)
   assert.equal(p.status,'fail',c.job.name)
 }
})
test('two thirds of a steering input retains two thirds of the lateral speed',()=>{
 const response=x=>{
   const p=start(routes[0]);advance(p,{x},36);return p.vx
 }
 assert.ok(Math.abs(response(1)*2/3-response(2/3))<1e-6)
 assert.equal(response(-1),-response(1))
 const stop=start(routes[0]);advance(stop,{y:-1},300)
 assert.ok(stop.speed<.01&&stop.z<3)
})
test('the advanced cable rewards an aimed gold ring on a timed release',()=>{
 const c=routes.find(c=>c.turns[0].outer)
 const run=cut=>{
   const p=start(c),a=c.turns[0]
   for(let i=0;i<600&&p.status==='go'&&!p.counts.snap;i++){
     const cmd=pilot(p)
     if(cut&&cmd.hook&&p.armed)cmd.x=-a.dir
     advance(p,cmd)
   }
   return p
 }
 const blue=run(false),gold=run(true)
 assert.equal(gold.counts.snap,1);assert.equal(blue.counts.snap,1)
 assert.ok(gold.cut&&gold.events.some(([k])=>k==='cut'))
 assert.equal(gold.counts.stamp,1);assert.equal(blue.counts.stamp,undefined)
 assert.ok(gold.speed>blue.speed)
})
test('early second taps cannot throw the courier off a wall',()=>{
 const cList=routes.filter(c=>c.job.id>=2&&c.job.id<=7)
 let taps=0
 for(const c of cList){
    const p=start(c);let kick=0
    for(let f=0;f<4500&&p.status==='go';f++){
       const cmd=pilot(p,{tricks:c.job.goal.key==='trick'})
       if(c.turns[p.index]?.wall&&cmd.jump&&p.ground)kick=f+5
       if(kick&&f===kick){cmd.jump=true;taps++}
       advance(p,cmd)
    }
    assert.equal(p.status,'done',c.job.name+' '+p.reason)
 }
 assert.equal(cList.length,30);assert.ok(taps>=20)
})
test('a wide safe pass misses the precision chevrons on all five thread jobs',()=>{
 const jobs=all.slice(0,48).filter(j=>j.goal.key==='thread')
 assert.equal(jobs.length,5)
 for(const job of jobs){
   const c=track(job,3),a=c.turns.find(a=>a.k==='i'||a.k==='q')
   const through=offset=>{
      const p=start(c)
      Object.assign(p,{index:a.index,z:a.z+a.gap*.54-.062,ground:false,x:gateX(a,1)+offset,time:1,y:a.a.y+1.42})
      step(p,{})
      return p
   }
   assert.equal(through(0).counts.thread,1)
   const wide=through(1.96)
   assert.equal(wide.status,'go')
   assert.ok(wide.events.some(([n])=>n==='wide'))
   assert.equal(wide.counts.thread,undefined)
   assert.equal(through(5).status,'fail')
 }
})
test('Lo has a fixed timetable, sprint beats all three races and riding the brake loses the finale',()=>{
 const results=[]
 for(const c of routes.filter(c=>!c.job.trial&&c.sector===3&&c.job.goal.key==='race')){
    const times=[]
    for(const y of [-.06,0,.32]){
      const p=start(c)
      for(let f=0;f<4000&&p.status==='go';f++)advance(p,{...pilot(p),y})
      assert.equal(p.status,'done',c.job.name+' '+p.reason)
      times.push(+p.time.toFixed(3))
      if(y>0)assert.ok(met(p))
      if(c.job.id===44&&y<0)assert.ok(!met(p))
      if(c.job.id===26&&y===0)assert.ok(met(p))
    }
    results.push([c.job.name,rule(start(c)).limit,...times])
 }
 console.log('Time limit, light brake, neutral and 32% sprint',results)
 assert.equal(results.length,3)
})
