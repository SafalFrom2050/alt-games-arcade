import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {book} from '../game/book.js'
import {plan,input,tick,correct,windowFor} from '../game/duel.js'
import {actors} from '../game/motion.js'
import {point} from '../game/matrix.js'
import {Particles} from '../game/particles.js'

const raw=readFileSync(new URL('../game/giants.ib',import.meta.url))
const bank=JSON.parse(raw.subarray(4,4+raw.readUInt32LE()))

// Run the production particle placement code with the actual rig and poses.
// Capture the bright hand light, skipping only the final graphics submission.
function inspect(g){
 const a=actors(bank,g,g.time)
 let light=null
 const fx=Object.assign(Object.create(Particles.prototype),{
   f:{gl:{},horizon(){}},chips:[],bursts:[],count:0,
   puff(p,w,h,angle,type,color){
     assert.ok(p.every(Number.isFinite))
     if(color===0x78fff5)light=p
   }
 })
 fx.render(g,g.time,a,false,false)
 return {a,light}
}

test('Light stays on the catching hand across a change of tell, including a core strike',t=>{
 let poses=0,centers=0,echoes=0,finale=0
 for(const {id} of book){
   const g=plan(id)
   for(let i=0;i<360*120&&g.status!=='won'&&g.status!=='lost';i++){
     if(i%2===0&&!g.cd&&!g.stop&&!g.stun&&!g.block&&!g.dodge&&g.swing<=0){
       if(g.lesson||g.status==='wind'&&g.left<=windowFor(g))input(g,correct(g))
       else if(g.status==='rest'&&g.open&&g.left>.28){
         if(g.pollen>=100)input(g,'bloom')
         else if(g.heat<72)input(g,correct(g))
       }
     }
     tick(g)
     if(g.events.some(e=>['tell','parry','hit','bloom','phase','checkpoint'].includes(e.type))){
       const {a,light}=inspect(g)
       poses++
       if(a.parry>.02&&a.jab===0&&g.guardDir){
         assert.deepEqual(light,point(a.H.joints['fist'+(-g.guardDir)],0,-.193,.21))
         if(g.dir===0){
           centers++
           if(id===62)finale++
         }
         if(g.echo===1&&g.dir===-g.guardDir)echoes++
       }
     }
     g.events.length=0
   }
   assert.equal(g.status,'won','Duel '+id)
 }
 t.diagnostic(`${poses} poses across ${book.length} fights, ${centers} direct core transitions (${finale} in the finale), ${echoes} echo catches`)
 assert.ok(finale>0&&echoes>0)
})

test('An early guard during a center tell never selects fist0',()=>{
 const g=plan(62)
 Object.assign(g,{status:'wind',token:'s',intent:'strike',dir:0,left:1,dur:1,clock:0,lesson:''})
 assert.equal(input(g,'guard'),true)
 for(let i=0;i<16;i++)tick(g)
 assert.equal(g.guardDir,0)
 const {a,light}=inspect(g)
 assert.deepEqual(light,point(a.H.joints['fist-1'],0,-.193,.21))
})
