import {test} from 'node:test'
import assert from 'node:assert/strict'
import {writeFile,mkdir} from 'node:fs/promises'
import {logbook,regions} from '../game/atlas.js'
import {chart,region,journeyStep,eventAt,voyage} from '../game/voyage.js'
import {simulate,pilot} from './flight.mjs'
import {height,boards} from '../game/surf.js'
const choices=[0,1]
test('all regions have matching assets, distinct branches and attainable goals',()=>{
 assert.equal(regions.length,8)
 assert.equal(logbook.length,64)
 const scores=new Set()
 for(const [i,row] of logbook.entries()){
    for(const score of row.slice(2)){
       assert.ok(!scores.has(score));scores.add(score)
    }
    const b=region(i),paths=choices.map(branch=>chart(i,branch))
    assert.ok(b.crest>=0&&b.crest<8&&b.sky&&b.scales&&b.light&&b.armor)
    assert.ok(typeof regions[i>>3][4]==='string'&&typeof regions[i>>3][5]==='string')
    const z=paths[0].sections[1].start+300
    assert.ok(Math.abs(height(z,0,1,paths[0])-height(z,0,1,paths[1]))>15)
    for(const p of paths){
      assert.equal(p.sections.length,4)
      assert.ok(p.acts.length>=(i%8===7?3:1))
      for(const s of p.sections){
        const events=p.steps.filter(e=>e.part===s.part)
        assert.ok(events.filter(e=>e.focus).length>=s.hits)
        assert.ok(s.need<=events.length)
        assert.ok(events.every(e=>e.until<s.end&&e.start<e.at))
      }
    }
 }
 assert.equal(scores.size,320)
})
test('all 128 branches on three boards, no passive clears, measured single-path totals',async()=>{
 const report=[]
 for(const [board,tool] of [[0,0],[1,0],[2,5]]){
   const flights=logbook.map((row,id)=>{
     const both=choices.map(side=>simulate(id,side,board,tool))
     for(const run of both){
        assert.ok(run.win,JSON.stringify(run))
        assert.equal(run.actual,run.branch)
        assert.deepEqual(run.miss,[])
        assert.ok(run.notes>=2)
        assert.equal(run.parts.length,4)
     }
     return {flight:id+1,name:row[0],durations:both.map(f=>f.time),min:Math.min(...both.map(f=>f.time)),notes:both.map(f=>f.notes)}
   })
   const zones=regions.map(([name],i)=>({name,seconds:flights.slice(i*8,i*8+8).reduce((s,f)=>s+f.min,0)}))
   const seconds=zones.reduce((s,z)=>s+z.seconds,0)
   report.push({board:boards[board].name,tool,seconds,zones,flights})
   assert.ok(seconds>8000)
   console.log(boards[board].name,Math.round(seconds),'seconds',zones.map(z=>Math.round(z.seconds)).join(' '))
 }
 for(const strategy of ['steer','blind','tap']){
    for(let i=0;i<64;i++)for(const b of choices)assert.equal(simulate(i,b,0,0,strategy).win,false)
 }
 await mkdir(new URL('../dist/',import.meta.url),{recursive:true})
 await writeFile(new URL('../dist/routes.json',import.meta.url),JSON.stringify(report,null,2))
})
test('guardian checkpoints can be flown individually. Skipping Mother or the last seal fails',()=>{
 for(const b of choices)for(let id=7;id<64;id+=8)for(let part=1;part<=3;part++)assert.ok(simulate(id,b,0,0,'clean',part).win)
 for(const b of choices)for(const skip of ['k','c','']){
    const g=voyage(chart(63,b),0,0,3)
    let i=0,input
    while(!g.result&&g.time<100){
       if(!(i++%4)){
         const k=eventAt(g)
         input=pilot(g,b)
         if(k?.i>=g.path.steps.length-2&&k.c===skip)input={down:true,steer:skip==='c'?-1:0}
       }
       journeyStep(g,input)
       g.events.length=0;input.up=input.trick=false
    }
    assert.equal(g.result,skip?'lost':'crown')
    if(!skip)assert.equal(g.y,height(g.s,g.x,g.t,g.path))
 }
})
