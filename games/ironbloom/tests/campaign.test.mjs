import test from 'node:test'
import assert from 'node:assert/strict'
import {book,unlocked,next,sealPattern} from '../game/book.js'
import {plan,input,tick,windowFor,correct,snapshot} from '../game/duel.js'
import {savegame,restore,KEY,record,buy,bank} from '../game/save.js'
import {decide,run,play} from './pilot.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
test('stale mute and background saves never take a later checkpoint',()=>{
 global.matchMedia=()=>({matches:false})
 let raw=null
 global.localStorage={getItem:()=>raw,setItem:(k,v)=>{raw=v}}
 const a=savegame(),b=savegame()
 const p={phase:1,hull:72,frame:0,graft:0,level:0}
 b.data.intro=true;b.data.checkpoint=p;b.data.settings.south=true;b.save('start')
 a.data.settings.mute=true;a.save()
 assert.equal(JSON.parse(raw).checkpoint.phase,1)
 assert.equal(savegame().data.intro,true)
 assert.equal(a.data.settings.south,true)
 assert.equal(b.data.settings.mute,false)
 const prior=b.data.last
 a.data.checkpoint=null;a.save('start')
 b.data.checkpoint=p;b.save('phase',prior)
 assert.equal(savegame().data.checkpoint,null)
 assert.equal(savegame().data.settings.mute,true)
 assert.equal(savegame().data.intro,true)
})
test('an early guard or missed second hook never freezes control lockouts',()=>{
 const g=plan(0)
 for(let i=0;i<5000&&g.status!=='won';i++){
  if(g.lesson){
    assert.equal(g.cd+g.stun+g.stop,0)
    assert(input(g,correct(g)))
  }else if(g.turn===1&&g.status==='rest'&&i%12===0)input(g,'guard')
  else if(g.turn!==2&&i%4===0&&decide(g))input(g,decide(g))
  tick(g);g.events.length=0
 }
 assert(g.damage>0);assert.equal(g.status,'won')
})
test('all 512 itineraries reach the pump and leave one alternate per district',()=>{
 for(let mask=0;mask<512;mask++){
  const r={}
  for(const {id,step,zone} of book){
   if(step===((mask>>zone)&1?2:3))continue
   assert(unlocked(r,id))
   if(step!==3)assert.equal(next(r,-1),id)
   r[id]={stars:1}
  }
  assert.equal(Object.keys(r).length,54);assert.equal(next(r,-1),-1)
  assert(book.every(q=>unlocked(r,q.id)))
 }
})
test('district-specific Ivo phrases and the shared final rhythm',()=>{
 const signatures=book.filter(q=>q.rival===9).map(q=>sealPattern(q,0))
 assert.equal(signatures.length,new Set(signatures).size)
 assert.equal(sealPattern(book[61],2),sealPattern(book[62],3))
 assert.equal(new Set([0,1,2,3].map(i=>sealPattern(book[62],i))).size,4)
 const all=book.slice(1).flatMap(q=>q.phrases.map((_,i)=>sealPattern(q,i)))
 assert.equal(all.length,155)
 assert(new Set(all).size>=143)
})
test('second-bell recovery advances story, Iron repeats, a double earns pollen',()=>{
 for(const mode of ['story','iron'])for(const both of [true,false]){
   const g=plan(28,0,0,mode)
   let pair=null,checked=false
   for(let i=0;i<20000&&!checked;i++){
     if(g.lock&&g.status==='wind'&&g.token==='J'&&g.echo===2&&!pair){
       pair={pos:g.lock.pos,twin:g.twin||0}
       g.pollen=0
     }
     if(i%4===0&&(both||!pair||g.echo===1)){
       const k=decide(g);if(k)input(g,k)
     }
     const second=g.echo===1
     tick(g)
     if(pair&&second&&g.events.some(e=>e.type==='parry')){
       assert.equal(g.lock.pos,pair.pos+Number(both||mode==='story'))
       assert.equal(g.twin||0,pair.twin+Number(both))
       assert.equal(g.pollen,both?38:13)
       checked=true
     }
     g.events.length=0
   }
   assert(checked)
 }
})
test('all fights on default, offensive, iron and earliest flash',()=>{
 const data={}
 for(const [name,frame,graft,mode] of [['starter',0,0,'story'],['hammer',1,2,'story'],['iron',0,0,'iron'],['flash',0,0,'story']]){
   const r=run(frame,graft,mode,name==='flash'?g=>g.status==='wind'&&g.left<=windowFor(g)&&!g.block&&!g.dodge&&!g.cd?correct(g):decide(g):decide)
   assert(r.every(x=>x.status==='won'&&x.damage===0),name+' misses '+JSON.stringify(r.filter(x=>x.damage||x.status!=='won').slice(0,4)))
   let min=0,max=0,total=0
   for(const {id,elapsed} of r){
    total+=elapsed
    if(id%7===2){min+=Math.min(elapsed,r[id+1].elapsed);max+=Math.max(elapsed,r[id+1].elapsed)}
    else if(id%7!==3){min+=elapsed;max+=elapsed}
   }
   data[name]={min,max,total,r}
   console.log(name,'route range / all minutes',...[min,max,total].map(v=>(v/60).toFixed(2)))
 }
 mkdirSync(new URL('../dist/',import.meta.url),{recursive:true})
 writeFileSync(new URL('../dist/routes.json',import.meta.url),JSON.stringify(data,null,2))
})
test('starter can earn the last star by saving Bloom on the first duel',()=>{
 const g=play(plan(0),d=>decide(d)==='bloom'?correct(d):decide(d))
 assert.equal(g.status,'won');assert.equal(g.damage,0);assert(g.parts>=g.phases)
})
test('mashing and ignoring an interrupt cannot clear the campaign',()=>{
 const noFuse=run(0,0,'story',g=>g.status==='wind'&&g.intent==='strike'?'guard':decide(g))
 assert.deepEqual(noFuse.filter(x=>x.status==='won').map(x=>x.id),[0])
 const mash=run(0,0,'story',g=>['left','guard','east','core','right','bloom'][Math.floor(g.elapsed*6)%6])
 assert(mash.every(x=>x.status!=='won'))
})
test('perfect catches, stomps and echo flashes stay synchronized',()=>{
 let count=0,left=0,right=0
 const g=plan(62)
 play(g,decide,360,d=>{
   for(const e of d.events){
     if(e.type==='tell'&&d.token==='T'){
       if(d.dir<0)left++;else right++
       if(d.evadeDir)assert.equal(d.dir,-d.evadeDir)
     }
     if(e.type==='flash'&&d.echo===1)count++
   }
 })
 assert(count>0&&left>0&&right>0)
 assert.equal(g.twin,count)
})
test('recovery breaks shoulders and offers a trade of damage for heat',()=>{
 const g=plan(1)
 while(g.status!=='rest'){if(g.status==='wind'&&g.left<.14&&!g.block)input(g,'guard');tick(g)}
 assert.equal(g.counter,1);assert.notEqual(g.target,0)
 while(g.stop||g.cd>0)tick(g)
 g.heat=68;input(g,'core');for(let i=0;i<30;i++)tick(g)
 assert.equal(g.heat,0);assert.equal(g.cap-g.life,9)
 const shell=plan(35,1,4)
 while(shell.status!=='rest')tick(shell)
 shell.pollen=100
 for(let i=0;i<48;i++)tick(shell)
 assert(!shell.open);assert(!input(shell,'bloom'));assert.equal(shell.pollen,100)
})
test('storage corruption, session fallback, checkpoint reload, no duplicate salvage',()=>{
 let raw='{broken'
 global.matchMedia=()=>({matches:false})
 global.localStorage={getItem:k=>raw,setItem:(k,v)=>{assert.equal(k,KEY);raw=v}}
 const {data:s,save}=savegame(),g=plan(0)
 let cp
 play(g,decide,100,d=>{if(d.events.some(e=>e.type==='checkpoint'))cp=snapshot(d)})
 s.checkpoint=cp;save()
 const c=savegame().data.checkpoint
 assert.equal(c.phase,1);const resumed=play(plan(0,0,0,'story',false,c))
 assert.equal(resumed.status,'won')
 record(s,g);const coins=bank(s);assert(coins>=4)
 assert.equal(record(s,resumed).gain,0);assert.equal(bank(s),coins)
 assert(!buy(s,'frame',1));record(s,play(plan(1)));assert(buy(s,'frame',1))
 save();const reloaded=savegame().data
 assert.equal(reloaded.frame,1);assert.equal(reloaded.checkpoint,null)
 global.localStorage={getItem(){throw Error()},setItem(){throw Error()}}
 assert.equal(savegame().ok,false)
 const state=restore({records:Object.fromEntries(book.map(({id})=>[id,{stars:3}])),wake:100,endings:[0,1]})
 assert.equal(state.wake,100);assert.equal(state.endings.length,2)
})
