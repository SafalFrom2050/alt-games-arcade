import {test} from 'node:test'
import assert from 'node:assert/strict'
import {unlocked,paired,dress,gifts} from '../game/gifts.js'
import {loadLog,journal,record,settleJourney,collection} from '../game/journal.js'
import {chart,voyage} from '../game/voyage.js'
import assets from '../game/regalia.js'

const storage=new Map(),key='alt.stormback.voyage.v2'
Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}})
function log(){
 const j={cache:true,records:{},saves:{},done:0};loadLog({unlocked:0},j)
 return j
}
function win(id,b,miss=0){
 const g=voyage(chart(id,b))
 g.result='crown';g.run.secret=2;g.run.miss=miss;g.time=154;g.s=g.path.end
 settleJourney(g)
 return g.results.join(' ')
}
test('archive imports, pairing before a guardian, 8 gifts and a separate 192 star reward',()=>{
 storage.set(key,JSON.stringify({records:{},done:64,look:9}))
 Object.assign(journal,log())
 assert.equal(journal.look,0)
 assert.equal(journal.done,0)
 for(let i=0;i<64;i++){
   const result=win(i,0,i===63?1:0)
   if(i===0){
     assert.match(win(i,1),/Trails saved/)
     assert.match(collection(1)[1],/Twin trails saved/)
   }
   const now=log()
   assert.equal(now.done,i+1)
   for(let j=1;j<=8;j++)assert.equal(unlocked(now,j),i+1>=j*8)
   assert.equal(unlocked(now,9),false)
   if(i%8===7){
      const id=(i+1)/8
      assert.match(result,new RegExp(gifts[id][0]))
      journal.look=id;record('wear')
      assert.equal(log().look,id)
   }
 }
 assert.equal(paired(log(),1),1)
 for(let i=1;i<63;i++)win(i,1)
 assert.match(collection(8)[1],/Try Sun rim on Flight 64/)
 assert.match(win(63,1),/All 192 stars/)
 for(let i=1;i<=8;i++)assert.equal(paired(log(),i),8)
 assert.equal(unlocked(log(),9),true)
 journal.look=9;record('wear')
 const full=log(),g={}
 dress(g,full)
 assert.deepEqual(g,{look:9,threads:8})
 // A stale reader writing a fresh setting cannot undo an earned gift.
 journal.look=0;journal.done=0;journal.records={};record()
 assert.equal(log().look,9)
 const old=JSON.parse(storage.get(key));delete old.look
 storage.set(key,JSON.stringify(old))
 assert.equal(log().look,0)
 assert.equal(unlocked(log(),9),true)
})
test('every gift and board kit has an indexed Blender model with the expected pivots',()=>{
 assert.equal(Object.keys(assets).length,11)
 for(const [,name] of gifts.slice(1)){
   const [scale,n,low,full,rig,data]=assets[name]
   assert.ok(scale>0&&n>1000&&full>=low&&low>3000)
   assert.equal(Buffer.from(data,'base64').length,n*16+full*2)
   for(const k of ['body','head','fan1','fan-1'])assert.ok(rig.some(q=>q[0]===k))
 }
 assert.ok(assets.manta[1]!==assets.comet[1])
})
