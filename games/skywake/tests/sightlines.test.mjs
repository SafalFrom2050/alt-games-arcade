import test from 'node:test'
import assert from 'node:assert/strict'
import {camera,project} from '../game/daylight.js'
import {depart,tick,visit,objective,travel} from '../game/flight.js'
import {Mesh,dot,sub,add} from '../game/mesh.js'
import {height} from '../game/atlas.js'
import {playerDragon} from '../game/drake.js'
import {pose,preset} from '../game/photo.js'
import {leviathan} from '../game/haven.js'
import {wyrm} from '../game/guardians.js'
import {rectangle} from './framing.mjs'
import {pilot} from './pilot.mjs'

const ratios=[.42,.6,1,1.33,1.78,2.16,2.67]
test('both Haven camera presets include all moving flukes across the migration',()=>{
 const g=depart(),m=new Mesh()
 visit(g)
 for(let i=0;i<35;i++){
   g.time=i*7
   m.n=0
   leviathan(m,g)
   const view=.71+.69*Math.sin(g.time*.18)
   for(const ratio of ratios)for(const profile of [false,true]){
      const cam=pose(g,ratio,preset(view,profile))
      const b=rectangle(m,cam)
      assert(b.l>.02&&b.r<.98&&b.t>.02&&b.b<.98,JSON.stringify({ratio,i,b}))
   }
 }
})

test('photographing a dive leaves the pose, physics and journal untouched',()=>{
 const g=depart()
 for(let i=0;i<330;i++)tick(g,{turn:.25,lift:i>251?-1:.82,dash:i===250})
 const before=structuredClone(g)
 for(const ratio of ratios){
   const initial=pose(g,ratio,{zoom:1,spin:0,tilt:0})
   assert.deepEqual(initial,{...camera(g,ratio),photo:true})
   for(let i=0;i<74;i++){
     const c=pose(g,ratio,{zoom:.5+.031*i,spin:i*.71,tilt:Math.cos(i*.82)*1.6})
     assert(c.eye[1]>=.86)
     for(let a of [c.front,c.right,c.up]){
       assert(Math.abs(dot(a,a)-1)<1e-8)
     }
     assert(Math.abs(dot(c.front,c.up))<1e-8)
     assert(project(c,[g.x,g.y,g.z])[2]>0)
   }
 }
 assert.deepEqual(g,before)
})
test('guardians stay visible in combat and their animated meshes fit in the dynamic batch',()=>{
 const m=new Mesh(),fx=new Mesh()
 for(const id of [2,3,7]){
   const g=depart(undefined,id)
   let frames=0,blocked=0
   while(!g.outcome){
     tick(g,pilot(g))
     if(g.countdown||g.ticks%18||g.outcome)continue
     if(id!==7){
       m.n=fx.n=0
       wyrm(m,fx,camera(g,2),g)
       assert(m.n>9300&&m.n<16000)
       for(let i=0;i<m.n*6;i+=6)if(!Number.isFinite(m.data[i]+m.data[i+1]+m.data[i+2]))assert.fail('Invalid guardian vertex')
     }
     if(g.lock)for(const ratio of ratios){
       const c=camera(g,ratio)
       const [x,y,z]=project(c,objective(g))
       const [u,v]=project(c,[g.x,g.y+.47,g.z])
       frames++
       if(x<0||x>1||y<0||y>1||z<0||Math.hypot((u-x)*ratio,v-y)<.064*Math.min(1,ratio))blocked++
     }
   }
   assert(frames>100&&blocked<.09*frames,JSON.stringify({id,frames,blocked}))
 }
})

test('manual orbit keeps the water-level dragon ahead of the lens and Haven above terrain',()=>{
 const g=depart(),m=new Mesh()
 for(let i=0;i<22;i++)tick(g)
 playerDragon(m,g)
 const radius=844/390
 for(const spin of [270*4.91/844,-2.71,0,1,1.53,1.9,2.71]){
   const cam=pose(g,radius,{spin,tilt:-220*2.74/390,zoom:1})
   assert(Math.hypot(...sub(cam.eye,[g.x,g.y,g.z]))>11.8)
   for(let n=0;n<m.n*6;n+=6){
      const [x,y,z]=m.data.subarray(n,n+3)
      if(dot(sub([x,y,z],cam.eye),cam.front)<4)assert.fail('Camera entered the dragon')
   }
 }
 travel(g,5)
 for(let i=0;i<810;i++)tick(g)
 assert(g.orbit)
 for(let j=0;j<=40;j++){
   g.time=9+j*5.74
   for(let k=0;k<20;k++){
     const cam=pose(g,radius,{spin:k*Math.PI/10,tilt:-120*2.74/390,zoom:1})
     for(let d=0;d<=172;d+=2){
       const [x,y,z]=add(cam.eye,cam.front,d)
       if(y<Math.max(0,height(x,z)))assert.fail('Underground at '+g.time+'s heading '+k)
     }
   }
 }
})
