import test from 'node:test'
import assert from 'node:assert/strict'
import {depart,tick,lessonFlight,journal,activities} from '../game/flight.js'
import {lessons,fullMarks,cue,guidance} from '../game/lessons.js'
import {breeds,region} from '../game/atlas.js'
import {Mesh} from '../game/mesh.js'
import {playerDragon} from '../game/drake.js'
import {pilot} from './pilot.mjs'

function instruction(g){
 const i=g.school.i,p=lessons[i].point,d=p?p[2]-g.z:0
 return [{lift:-.78},{fire:g.lock},{dash:d<51},{lift:d<37?.8:0},
   {roll:d<33?-1:0},{brake:true,turn:1},{lift:g.school.dove?.95:-1}][i]
}
function run(g,fn){
 let input={}
 for(let n=0;n<2380&&!g.outcome;n++){
   if(n%8===0)input=fn(g)
   tick(g,input)
   assert.equal(typeof cue(g),'string')
 }
 return g
}
test('seven flight lessons need active input, use all seven regions and leave exploration rewards untouched',()=>{
 const book=journal()
 const places=new Set()
 for(const [i,a] of lessons.entries()){
   const g=lessonFlight(book,i)
   assert.equal(region(g.x,g.z),a.zone)
   places.add(a.zone)
   assert.equal(g.countdown,2)
   run(g,()=>({}))
   assert.equal(g.outcome,'lost',a.name)
   assert(!g.dirty)
   assert.equal(g.book.marks,0)
   assert(!g.book.crest)
   assert.deepEqual(g.book,journal())
 }
 assert.equal(places.size,7)
})
test('every breed can complete all lessons and toggle the Sunburst pattern on the same moving mesh',()=>{
 const record=journal()
 for(let kind=0;kind<breeds.length;kind++){
   const b=journal();b.kind=kind
   for(const [i,a] of lessons.entries()){
     const g=run(lessonFlight(b,i),instruction)
     assert.equal(g.outcome,'win',breeds[kind].name+' · '+a.name)
     assert.equal(g.firstWin,true)
     assert.equal(g.book.marks,(1<<(i+1))-1)
     assert.equal(g.book.crest,i===lessons.length-1)
     assert(g.dirty)
     if(i===6)assert(!g.signals.includes('dash'))
   }
   const retry=run(lessonFlight(b,3),instruction)
   assert(!retry.firstWin)
   assert.equal(retry.book.marks,fullMarks)
   const g=depart(b),m1=new Mesh(),m2=new Mesh()
   playerDragon(m1,g)
   b.crest=false
   playerDragon(m2,g)
   assert.equal(m1.n,m2.n)
   let special=0
   for(let i=0;i<m1.n;i++){
     if(m1.words[i*6+3]>>>24===20)special++
     assert.notEqual(m2.words[i*6+3]>>>24,20)
     for(let j=0;j<3;j++)assert.equal(m1.data[i*6+j],m2.data[i*6+j])
   }
   assert(special>1500)
   assert.equal(journal(JSON.stringify(b)).crest,false)
   assert.equal(b.wins,0);assert.equal(b.eggs,0);assert.equal(b.pups,0)
   assert.deepEqual(b.times,record.times)
 }
 assert(!journal('{"marks":126,"crest":true}').crest)
})
test('the roll cue works on all breeds with immediate and delayed reactions',()=>{
 for(let kind=0;kind<breeds.length;kind++)for(let delay of [0,9,27,45,63]){
   const g=lessonFlight(undefined,4)
   g.book.kind=kind
   let shown=0
   for(let frame=0;frame<900&&!g.outcome;frame++){
     if(!shown&&cue(g)==='Swipe left on Dash')shown=frame
     tick(g,{roll:shown&&shown+delay===frame?-1:0})
   }
   assert(shown>200)
   assert.equal(g.outcome,'win',breeds[kind].name+' at '+delay+' ticks')
 }
 assert.match(guidance(lessons[0],true),/up or hold W/)
 assert.match(guidance(lessons[3],true),/down to climb/)
 assert.match(guidance(lessons[0],false),/down or hold S/)
})

test('all nine challenges accept a pilot that corrects at most five times per second',()=>{
 for(const [id,a] of activities.entries()){
   const g=depart(undefined,id)
   let input={}
   for(let i=0;i<10000&&!g.outcome;i++){
     if(i>=226&&(i-226)%18===0)input=pilot(g)
     tick(g,input)
   }
   assert.equal(g.outcome,'win',a.name+' at 200 ms cadence')
 }
})
