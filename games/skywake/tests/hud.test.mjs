import test from 'node:test'
import assert from 'node:assert/strict'
import {instruments} from '../game/charts.js'
import {depart,tick,lessonFlight} from '../game/flight.js'
import {camera} from '../game/daylight.js'
import {pilot} from './pilot.mjs'

function display(g,w=320,h=568){
 const labels=[],colors=[]
 const c=new Proxy({
   createRadialGradient:()=>({addColorStop(){}}),
   measureText(v){return {width:String(v).length*size()*.61}},
   stroke(){colors.push(c.strokeStyle)},
   fillText(v,x,y){
     assert(Number.isFinite(x)&&Number.isFinite(y))
     assert(size()>=11,'Unreadable '+v)
     labels.push(String(v))
   }
 },{get:(obj,k)=>k in obj?obj[k]:()=>{}})
 function size(){return parseFloat(c.font.split(' ')[1])}
 instruments(c,w,h,g,camera(g,w/h),{left:0,top:0,bottom:0,right:0},null)
 return {text:labels.join(' '),colors}
}
test('thermal lockout cannot ask the player to fire, including on real first-volley and festival encounters',()=>{
 for(let id of [2,5]){
   const g=depart(undefined,id)
   let samples=0
   for(let i=0;i<2200&&!g.outcome;i++){
     tick(g,{...pilot(g),fire:true})
     if(!g.overheat||!g.lock)continue
     const {text,colors}=display(g)
     assert.doesNotMatch(text,/Hold Fire|Fire!|Fire at crystal/)
     assert(!colors.includes('#ffe566'))
     assert.match(text,/Cooling|Volley incoming/)
     samples++
   }
   assert(samples>25)
 }
})
test('the same cooldown applies to rescues, lessons, calls and runes, with priority for incoming waves',()=>{
 const rescue=depart()
 for(let i=0;i<655;i++)tick(rescue)
 assert(rescue.lock)
 const paper=lessonFlight(undefined,1)
 const vault=depart(undefined,6),ray=depart(undefined,7),flock=depart(undefined,8)
 flock.flock=[{o:[0,0,0],lag:66}];flock.gate=1
 for(const g of [paper,vault,ray,flock,rescue]){
   Object.assign(g,{lock:true,overheat:1.1,countdown:0})
   const {text}=display(g)
   assert.match(text,/Cooling/)
   assert.doesNotMatch(text,/Hold Call|Hold Fire|Fire!|Fire at crystal/)
 }
 ray.boss.pulse=.37
 assert.match(display(ray).text,/Shockwave/)
 ray.boss.waves=[{pos:[ray.x,ray.y,ray.z],hit:false,radius:15}]
 assert.match(display(ray).text,/Dash now/)
 ray.energy=.04
 assert.match(display(ray).text,/Climb now/)
})
test('narrow HUD displays readable lines for the longest free flight messages',()=>{
 const g=depart()
 for(const label of ['Flying as Sundiver','Tilt unavailable · Drag to fly','Moonstone egg found','Vesper rescued  ·  10 / 10','Eclipse · Blazing speed and violet lightning']){
   g.notice=2;g.note=label
   const {text}=display(g)
   assert(text.includes(label.split(' ')[0]))
 }
})
