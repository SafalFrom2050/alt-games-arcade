import test from 'node:test'
import assert from 'node:assert/strict'
import {hearth} from '../src/save.js'
import {key,fresh,init,read,win,finish} from '../src/play.js'
import {valleyAt} from '../src/valleys.js'
import {stage,book} from '../src/atlas.js'
function store(d=fresh()){
 const m=new Map([[key,JSON.stringify(d)]])
 return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}
}
function late(){
 const d=fresh()
 d.at=33
 for(let i=0;i<33;i++)d.done[i]=d.seen[i]=true
 d.safe[33]=stage(33).end-1;d.seen[33]=true;d.memory.run33=187
 return d
}
test('All chapter restarts discard the previous run immediately and keep records',()=>{
 for(const {id} of book){
  const start=late()
  start.at=id
  for(let i=0;i<=id;i++)start.done[i]=true
  start.memory[id]=153;start.memory['run'+id]=187;start.safe[id]=valleyAt(id)?valleyAt(id)-1:3
  if(valleyAt(id))start.walks[id]={room:0,done:'a'}
  const disk=store(start),a=hearth(disk)
  assert.equal(init(a.d,id).time,187)
  const restart=init(a.d,id,true)
  assert(!restart.val)
  a.save('restart')
  const after=init(hearth(disk).d)
  assert.equal(after.id,id);assert.equal(after.k,0);assert.equal(after.time,0)
  assert.equal(after.d.memory[id],153)
  assert(!after.d.walks[id])
 }
})
test('Last arch saves a pending question, both choices and best time survive cold reads',()=>{
 for(const choice of ['open','hearth']){
  const disk=store(late()),a=hearth(disk)
  const g=init(a.d)
  g.time=191
  finish(g);a.save()
  const b=hearth(disk)
  const w=init(b.d)
  assert.equal(w.mode,'choice');assert.equal(w.time,191)
  assert.equal(w.k,w.map.end-1)
  win(w,choice);b.save('choose')
  const r=hearth(disk).d
  assert(r.done[33]&&r.cleared&&!r.pending)
  assert.equal(r.ending,choice);assert.equal(r.memory[33],191);assert.equal(r.memory.run33,undefined)
 }
})
test('A stale tab can edit preferences without overwriting progress, even before its storage event',()=>{
 const disk=store(),a=hearth(disk),b=hearth(disk)
 b.d.safe[0]=1;b.d.seen[0]=true;b.d.memory.run0=14.2;b.save()
 a.d.muted=true;a.save()
 assert(a.conflict)
 b.observe();assert(b.d.muted)
 b.d.safe[0]=2;b.d.memory.run0=23;b.d.found[0]=true;b.save()
 a.d.safe[0]=3;a.d.memory.run0=36;a.d.gentle=true;a.save();a.save()
 let c=hearth(disk)
 assert.equal(c.d.safe[0],2);assert.equal(c.d.memory.run0,23);assert(c.d.found[0]&&c.d.muted&&c.d.gentle)
 assert(a.refresh());assert(!a.conflict);assert.deepEqual(a.d,c.d)
})
test('Intentional restart after conflicting progress retains the new page and clears only that run',()=>{
 const disk=store(late()),a=hearth(disk),b=hearth(disk)
 b.d.found[8]=true;b.save();a.observe()
 assert(a.conflict)
 init(a.d,33,true);a.save('restart')
 const c=hearth(disk)
 assert(!a.conflict&&c.d.found[8]&&c.d.done[32])
 assert.equal(init(c.d).time,0)
})
test('A deliberate alternate choice after conflict preserves unrelated unlocks',()=>{
 const disk=store(late()),a=hearth(disk),b=hearth(disk)
 let question=init(a.d)
 finish(question)
 b.d.duets[2]=true;b.save()
 a.observe();assert(a.conflict)
 win(question,'open');a.save('choose')
 const c=hearth(disk)
 assert(c.d.duets[2]);assert.equal(c.d.ending,'open');assert.equal(c.d.memory[33],187)
 assert(!c.d.pending)
})
test('Read denial, write denial and malformed saves leave a usable game',()=>{
 for(const disk of [undefined,{getItem(){throw Error()}},{getItem(){return null},setItem(){throw Error()}}]){
  const a=hearth(disk,true)
  assert(!a.ok);assert(a.d.quiet)
  a.d.safe[0]=2;a.save();a.refresh()
  assert.equal(init(a.d).k,2)
 }
 for(const raw of ['no','{}','{"version":3,"at":18,"safe":{"0":999999},"done":{"18":true}}']){
  const d=read(raw)
  assert.equal(init(d).id,0);assert.equal(init(d).k,0);assert(!d.done[18])
 }
})
