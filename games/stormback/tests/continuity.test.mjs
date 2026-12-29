import {test} from 'node:test'
import assert from 'node:assert/strict'
import {journeyStep,chart,eventAt,voyage} from '../game/voyage.js'
import {pilot} from './flight.mjs'
import {playScene} from '../game/theatre.js'
import court from '../game/daystar.js'
import {initTrial} from '../game/encounters.js'
import {height,spot} from '../game/surf.js'
import {Mesh} from '../game/gl.js'
import {serpent} from '../game/dragon.js'

test('the last ring of Asha’s neck stays inside the moving body at both detail levels',()=>{
 const m=new Mesh(32000),fx=new Mesh(16000),skin=m.skin=new Mesh(8192)
 m.models=[];skin.indices=new Uint16Array(48000)
 const g=voyage(chart(63,1),0,0,3)
 g.index=g.path.gates.length;g.run.i=g.path.steps.length
 for(const low of [true,false])for(const t of [0,3,6,9,12])for(const remaining of [62,0]){
   g.s=g.path.end-remaining;g.t=t;g.outro=remaining?0:3.5
   m.n=fx.n=skin.n=skin.count=m.models.length=0
   serpent(m,fx,g,{eye:[0,0,g.s-13],r:[1,0,0],u:[0,1,0]},low)
   // The body extends 13 m beyond the bell. Check the actual indexed
   // vertices of the open end against an inscribed circle in each section.
   const stride=9,ring=low?13:19
   assert.ok(skin.n>=ring*stride)
   for(let i=skin.n-ring*stride;i<skin.n;i+=stride){
     const [x,y,z]=skin.a.subarray(i,i+3)
     const axis=spot(z,0,t,g.path,-8.2)
     assert.ok(z>g.path.end&&z<g.path.end+10)
     assert.ok(Math.hypot(x-axis[0],y-axis[1])<8.1)
   }
 }
})

test('continuous fang descents and controlled contact on every story branch',()=>{
 let descents=0,entries=0,ticks=0
 for(let id=0;id<64;id++)for(let side=0;side<=1;side++){
    const g=voyage(chart(id))
    let n=0,input,exit=0,roars=0
    while(!g.result&&g.time<250){
       const k=eventAt(g),oldY=g.y,oldLift=g.lift,grind=g.grind
       if(!(n++%4))input=pilot(g,side)
       journeyStep(g,input)
       input.up=input.trick=false;ticks++
       if(Math.abs(g.y-oldY)>1||Math.abs(g.lift-oldLift)>.65)assert.fail('Board snap on '+(id+1)+' at '+g.time)
       if(grind&&!g.grind&&k.c==='g'){exit=g.time;descents++}
       if(exit){
          if(k?.c==='s'&&g.run.act?.exit){assert.ok(!g.run.exit);entries++}
          if(g.events.includes('land')){
             assert.ok(g.time-exit>.24&&g.time-exit<.75)
             assert.equal(g.lift,0);assert.equal(g.y,height(g.s,g.x,g.t,g.path));exit=0
          }else if(g.time-exit>.75)assert.fail('Delayed contact on '+(id+1))
       }
       if(g.events.includes('roar')&&['g','b'].includes(k?.c))roars++
       assert.ok(g.events.filter(e=>e==='pop').length<2)
       g.events.length=0
    }
    assert.equal(g.result,'crown');assert.equal(exit,0)
    assert.equal(roars,g.path.gates.length)
 }
 console.log(ticks,'steps,',descents,'fang landings')
 assert.ok(descents>240&&entries>0)
})
test('clock and seed clear the sight line before either a hit or a miss',()=>{
 for(const [id,model] of [[15,court.seed],[55,court.lens]]){
   const g=voyage(chart(id,1)),k=g.path.acts[0]
   g.run.i=k.i;g.run.part=k.part;initTrial(g,k)
   const o=k.cues[0]
   for(const sent of [true,false])for(const gap of [27,9,2,0,-4,-9]){
     g.s=o.loc-gap
     const m={models:[],rod(){},glow(){},ball(){}}
     g.run.act.sent=sent;g.run.act.cast=o.loc-13
     playScene(m,m,g,k,{},false)
     const props=m.models.filter(x=>x.model===model).map(x=>x.frame(0,0,0)[2]-g.s)
     assert.ok(props.every(d=>d>2))
     if(gap>2)assert.ok(props.some(d=>d<40))
     if(k.cues[1].loc-g.s<180)assert.ok(props.some(d=>d>45))
   }
 }
})
