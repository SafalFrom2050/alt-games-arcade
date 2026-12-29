import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../game/world.js'

const sample=(quality='auto')=>{
 Object.assign(globalThis,{innerWidth:392,innerHeight:720,devicePixelRatio:2.75})
 const w={canvas:{},p:{quality},scale:1,mean:16,count:0,misses:0}
 const advance=(dt=1/60,count=1)=>{
   for(let i=0;i<count;i++)World.prototype.resize.call(w,dt,true)
   return [w.canvas.width,w.canvas.height,w.low]
 }
 return {w,advance}
}
test('a single stall cannot trigger a backing-store resize at the decision boundary',()=>{
 for(const fps of [60,50,42]){
   const {advance}=sample()
   const size=advance(1/fps,65)
   assert.deepEqual(advance(.125),size)
   assert.deepEqual(advance(1/fps,66),size)
 }
})
test('sustained slow frames still reduce load and full resolution comes back',()=>{
 const {advance}=sample()
 const full=advance(1/60,66)
 const down=advance(1/30,66)
 const deeper=advance(1/30,66)
 assert(down[0]<full[0]&&deeper[0]<down[0]&&deeper[2])
 assert.deepEqual(advance(1/60,66*10),full)
})
test('quality presets keep the same dimensions under heavy load and rotation',()=>{
 for(const quality of ['eco','fine']){
   const {advance}=sample(quality)
   const normal=advance(1/60,66)
   assert.deepEqual(advance(.125,132),normal)
   globalThis.innerWidth=720;globalThis.innerHeight=392
   assert.deepEqual(advance(),[normal[1],normal[0],quality==='eco'])
 }
})
