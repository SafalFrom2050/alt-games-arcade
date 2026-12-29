import {test} from 'node:test'
import assert from 'node:assert/strict'
import {read,save,fresh,available,finish,next,all,checkpoint,storage,Trace} from '../game/book.js'
import {rx,track,start} from '../game/ride.js'
const mem=value=>{
 const data=new Map([[storage,JSON.stringify(value)]])
 return {getItem:key=>data.get(key)??null,setItem:(key,v)=>data.set(key,v)}
}
const won={best:90,score:1800,paths:1,badges:2}
const leg={sector:2,branch:1,time:50,tries:0,counts:{glide:3},score:900}
test('malformed focus in a finished profile never selects a missing trial',()=>{
 for(const focus of [999,56,55,48.5,-1,null,'50',1e12]){
   const b=read(mem({focus,done:{47:won},check:{48:leg,55:leg,999:leg},prefs:{sfx:'no'},gear:3,suit:7}))
   assert.equal(b.focus,0)
   assert.equal(available(b,focus),false)
   assert.equal(available(b,48),true)
   assert.ok(all[next(b)])
   assert.deepEqual(b.check,{})
   assert.equal(b.prefs.sfx,true);assert.equal(b.gear,0);assert.equal(b.suit,0)
 }
 const b=read(mem({focus:50,done:{...Object.fromEntries(all.map(k=>[k.id,won]))},check:{49:leg}}))
 assert.equal(b.focus,50);assert.equal(b.check[49],undefined);assert.equal(available(b,55),true)
})
test('invalid JSON, denied writes and malformed relay records',()=>{
 const store=mem(null);store.setItem(storage,'{')
 assert.deepEqual(read(store),fresh())
 const denied={getItem:()=>{throw Error()},setItem:()=>{throw Error()}}
 assert.equal(save(read(denied),denied),false)
 const b=read(mem({check:{0:{...leg,score:-1},1:leg},done:{1:{...won,best:-120}}}))
 assert.deepEqual(b.check,{});assert.deepEqual(b.done,{})
})
test('stale mute, background save, replay reset, a fresh alternate route and focus coexist',()=>{
 const store=mem(null)
 const idle=read(store),running=read(store)
 running.tips={jump:true,wing:true}
 running.check[0]={...leg}
 running.prefs.left=true
 assert.ok(save(running,store))
 idle.prefs.sfx=idle.prefs.music=false
 assert.ok(save(idle,store))
 const nextTab=read(store)
 assert.deepEqual(nextTab.check[0],leg)
 assert.deepEqual(nextTab.tips,running.tips)
 assert.ok(nextTab.prefs.left&&!nextTab.prefs.music&&!nextTab.prefs.sfx)
 delete running.check[0];save(running,store,0)
 save(idle,store)
 assert.deepEqual(read(store).check,{})
 running.check[0]={...leg,branch:0};save(running,store,0)
 save(nextTab,store)
 assert.equal(read(store).check[0].branch,0)
 running.done[0]=won;delete running.check[0];running.focus=1;running.check[1]=leg
 save(running,store,0)
 idle.prefs.buzz=true;save(idle,store)
 const b=read(store)
 assert.equal(b.focus,1);assert.equal(b.prefs.buzz,true)
 assert.deepEqual(b.check,{1:leg});assert.equal(b.done[0].badges,2)
})
test('two branches, votes, best scores, job order and final unlock',()=>{
 const b=fresh(),store=mem(null)
 assert.equal(available(b,2),false)
 b.done[0]=b.done[1]={...won}
 assert.ok(available(b,2)&&available(b,3)&&!available(b,4))
 b.done[3]={...won};assert.equal(available(b,4),false)
 b.done[2]={...won};assert.ok(available(b,4))
 b.done[4]={...won}
 const c=track(all[5],3),p=start(c)
 p.time=29;p.score=2800
 const r=finish(b,p,{...leg,sector:3})
 assert.equal(r.first,true);assert.equal(b.votes[0],1)
 assert.ok(save(b,store))
 const again=read(store)
 p.time=33;p.score=4600
 assert.equal(finish(again,p,{...leg,sector:3,branch:0}).first,false)
 save(again,store);save(b,store)
 assert.equal(b.votes[0],1)
 assert.equal(b.done[5].paths,3);assert.equal(b.done[5].best,79)
 assert.equal(b.done[5].score,5500);assert.ok(available(b,6))
 assert.equal(available(b,48),false)
 b.done[47]=won
 for(let i=48;i<55;i++){assert.equal(available(b,55),false);assert.ok(available(b,i));b.done[i]=won}
 assert.ok(available(b,55))
})
test('a moving fork is scored against its onscreen centre',()=>{
 const j=all[11],c=track(j),p=start(c),d=c.roofs.at(-1)
 assert.ok(d.mx)
 for(const dir of [-1,1]){
   p.time=(Math.PI*2.5-d.phase)/1.52
   p.x=rx(d,p.time)+dir*.29
   assert.equal(finish(fresh(),p,checkpoint(j)).branch,dir===1?1:0)
 }
})
test('compressed ghost interpolates every tenth second, skips corrupt samples',()=>{
 globalThis.localStorage=mem(null)
 const t=new Trace()
 for(let j=0;j<=20;j++)t.push({...start(track(all[0])),time:j/10,z:10*j/10})
 t.save('.0.0.0',2);t.save('.0.0.0',4)
 assert.equal(Trace.load('.0.0.0').at(.65).z,6.5)
 localStorage.setItem(storage+'.0.0.0',JSON.stringify({data:'a'}))
 assert.equal(Trace.load('.0.0.0'),undefined)
 delete globalThis.localStorage
})
