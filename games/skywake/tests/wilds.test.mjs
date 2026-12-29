import test from 'node:test'
import assert from 'node:assert/strict'
import {depart,tick,travel,journal,activities} from '../game/flight.js'
import {whale,breeds,pups,rank,relics} from '../game/atlas.js'
import {canFly} from '../game/flock.js'
import {camera,project} from '../game/daylight.js'
import {Mesh,frame,pack,hypot} from '../game/mesh.js'
import {landmarks,terrain} from '../game/land.js'
import {leviathan} from '../game/haven.js'
import {pilot,keyboard} from './pilot.mjs'

test('a companion requires a real rescue, follows between regions and points at an uncollected seal',()=>{
 const g=depart()
 assert.equal(g.book.partner,-1)
 for(let i=0;i<=pups.length;i++){
   assert(!canFly(g.book,i))
   assert.equal(journal(JSON.stringify({partner:i})).partner,-1)
 }
 for(let i=0;i<8*90;i++)tick(g,{fire:g.lock})
 assert.equal(g.book.pups,1)
 assert(canFly(g.book,0))
 g.book.partner=0
 tick(g)
 assert.equal(g.friend.id,0)
 assert(!g.friend.signal)
 g.book.relics=0
 travel(g,0)
 tick(g)
 assert(g.friend.signal)
 assert(g.signals.includes('chime'))
 assert(hypot(g.friend.o[0]-relics[0][0],g.friend.o[2]-relics[0][2])<52)
 for(let i=0;i<180;i++)tick(g)
 assert(g.book.relics&1)
 assert(!g.friend.signal)
 travel(g,7);tick(g)
 assert(hypot(g.friend.o[0]-g.x,g.friend.o[2]-g.z)<35)
 const loaded=journal(JSON.stringify(g.book))
 assert.equal(loaded.partner,0)
 const challenge=depart(loaded,0)
 for(let i=0;i<420;i++)tick(challenge)
 assert(!challenge.friend)
 g.book.partner=-1;tick(g);assert(!g.friend)
})

test('unmarked rescues lock, cool down if interrupted and release the target on success',()=>{
 const g=depart()
 for(let i=0;i<760&&!g.lock;i++)tick(g)
 assert(g.lock)
 g.nav=null
 for(let i=0;i<29;i++)tick(g,{fire:true})
 assert(g.chain>.3&&g.pup===0)
 tick(g);assert(g.chain<.32)
 for(let i=0;i<58;i++)tick(g,{fire:true})
 assert.equal(g.book.pups,1)
 assert.equal(g.pup,-1)
 assert.equal(g.chain,0)
 assert(!g.lock)
})

function migrate({time=0,kind=0,call=true,control=pilot,observe=false}={}){
 const g=depart(undefined,8,time)
 g.book.kind=kind
 let seen=0,total=0
 for(let i=0;i<9900&&!g.outcome;i++){
   const input=control(g)
   if(!call)input.fire=false
   tick(g,input)
   if(observe&&i%5===0&&g.flock.length){
     const cam=camera(g,844/390)
     for(const f of g.flock){
       const [u,v,d]=project(cam,f.o)
       total++
       if(u>0&&u<1&&v>0&&v<1&&d>=7)seen++
     }
   }
 }
 if(observe)assert(seen>total*.72,'Flock visible in only '+seen+' of '+total+' samples')
 return g
}

test('all five breeds can call a visible flock home, earn Nimbus and keep the unlock',()=>{
 for(let kind=0;kind<breeds.length;kind++){
   const g=migrate({kind,control:keyboard,observe:true})
   assert.equal(g.outcome,'win',breeds[kind].name)
   assert.equal(g.book.visits,1)
   assert.equal(g.gate,3)
   assert(g.signals.includes('call'))
   assert(g.bond>.89)
   assert(canFly(g.book,pups.length))
   g.book.partner=pups.length
   assert.equal(journal(JSON.stringify(g.book)).partner,pups.length)
   const lost=migrate({kind,call:false})
   assert.equal(lost.outcome,'lost')
   assert.equal(lost.bond,0)
   assert(!lost.book.wins&&!lost.book.visits)
   assert(!canFly(lost.book,pups.length))
 }
})

test('the moving village can be reached with the flock at 24 different whale phases',()=>{
 for(let time=0;time<235;time+=10){
   const g=migrate({time})
   assert.equal(g.outcome,'win','Phase '+time)
   assert(g.elapsed<activities[8].limit)
   assert.equal(g.bumps,0)
   const w=whale(g.time)
   assert(hypot(g.x-w.x,g.y-w.y-28,g.z-w.z)<55)
 }
})

test('packed static vertices preserve world coordinates, colour, material, slopes and texture coordinates',()=>{
 let count=0
 function roundtrip(mesh){
   const packed=pack(mesh),pigment=new Uint32Array(packed.buffer)
   assert.equal(packed.byteLength,mesh.n*16)
   for(let i=0;i<mesh.n;i++){
     const j=i*8,k=i*6,tag=packed[j+3]
     const x=packed[j]/128+512*((tag>>4)-5)
     const y=packed[j+1]/48,z=packed[j+2]/128+512*((tag&15)-6)
     assert(tag>=2)
     assert(Math.abs(x-mesh.data[k])<.008)
     assert(Math.abs(y-mesh.data[k+1])<.011)
     assert(Math.abs(z-mesh.data[k+2])<.008)
     assert.equal(pigment[i*4+2],mesh.words[k+3])
     assert(Math.abs(packed[j+6]/32767-mesh.data[k+4])<.000017)
     assert(Math.abs(packed[j+7]/32767-mesh.data[k+5])<.000017)
   }
   count+=mesh.n
 }
 for(const {mesh} of landmarks())roundtrip(mesh)
 for(const [x,z] of [[0,0],[-17,1],[16,0],[6,8],[-6,-6],[-7,7]]){
   for(const q of [0,1,2])roundtrip(terrain(x,z,q))
 }
 assert(count>600000)
})

test('cached village transforms preserve pigment and the moving whale grows at every level',()=>{
 const m=new Mesh(1),local=new Mesh()
 local.tri([2,3,-2],[3,4,-1],[2,2,-1],0x2fa6ca,12)
 m.place(local,[987,333,-735],1.723,.75,-.96)
 const p=frame([987,333,-735],1.723,.75,-.96)(2,3,-2)
 for(let i=0;i<3;i++)assert(Math.abs(p[i]-m.data[i])<.0001)
 assert.equal(m.words[3],local.words[3])
 let previous=0
 for(let stage=0;stage<=9;stage++){
   const g=depart(),n=stage*6
   g.book.pups=(1<<Math.min(10,n/2))-1
   g.book.eggs=(1<<Math.max(0,Math.min(12,n-20)))-1
   g.book.wins=(1<<Math.max(0,Math.min(9,(n-32)/2)))-1
   g.book.relics=(1<<Math.max(0,n-50))-1
   assert.equal(rank(g.book),stage)
   for(let time of [0,81,165]){
     g.time=time
     m.n=0;leviathan(m,g,false)
     for(let i=0;i<m.n;i++)for(let k=0;k<3;k++)assert(Number.isFinite(m.data[6*i+k]))
     if(!time){assert(m.n>previous);previous=m.n}
   }
 }
})
