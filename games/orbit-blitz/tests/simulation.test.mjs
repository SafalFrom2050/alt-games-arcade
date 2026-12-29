import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {match,advance,snapshot,afterGoal,goal,kickoff} from '../game/league.js'
import {STEP,roster} from '../game/rules.js'
import {wells,attach,fly,strike,preview} from '../game/ball.js'
import {pilot,play} from './pilot.mjs'
import {fixture,level,settle,initial,victory,unlocked,clean,career,medalCount} from '../game/cup.js'
import {lessonSpec,passed} from '../game/school.js'
test('each academy lesson passes with the advertised input at its opening setup',()=>{
 for(let i=0;i<7;i++){
  const m=match(lessonSpec(i))
  for(let t=0;t<205&&!m.ended;t++){
   const u=[
    {shoot:t===0},{pass:t===19,chip:true},
    {hold:t<26,shoot:t===26,aim:-1.34},
    {hold:t<26,shoot:t===26,aim:1},
    {z:-1,tackle:t===22},{x:1,z:-1,dash:t===1},
    {pass:t===0,shoot:t===59,aim:1}
   ][i]
   advance(m,u)
   if(m.scorer>=0){afterGoal(m);break}
  }
  assert(passed(m)&&m.ended,'lesson '+i)
 }
})
const check=(p,msg)=>assert.ok(Number.isFinite(p),msg)
test('complete career, route seals and terminal link condition',()=>{
 let r=initial(),ids=new Set,seconds=0
 for(let i=0;i<64;i++)for(const alt of [false,true]){
  const spec=fixture(i,alt)
  if(alt&&!spec.split)continue
  ids.add([spec.arena,spec.style,spec.rule,spec.rivals].join(':'))
  if(!alt)seconds+=spec.seconds
  const m=match(spec)
  m.score=[4,0];m.ended=true
  if(i===63)assert.equal(victory(m),false)
  if(spec.task===11)assert(m.pads.length>=2)
  for(const key in m.stats[0])m.stats[0][key]=9
  assert(victory(m))
  const pay=settle(r,m)
  assert.equal(pay.stars,3)
  assert.equal(settle(r,m),pay)
  r=clean(JSON.parse(JSON.stringify(r)))
  assert.equal(level(r),i+1)
 }
 assert.equal(ids.size,80);assert.equal(r.matches,80);assert.equal(seconds,5704)
 assert.equal(r.badges.length,12);assert.equal(medalCount(r),240)
 for(let i=0;i<12;i++)assert(unlocked(r,i))
})
test('alt route counts and rematch loss cannot remove a seal',()=>{
 const r=initial()
 for(let i=0;i<3;i++){let m=match(fixture(i,true));m.score=[3,0];settle(r,m)}
 const before=medalCount(r)
 settle(r,match(fixture(2,true)))
 assert.equal(medalCount(r),before);assert.equal(level(r),3)
 assert(!r.records['2']&&r.records['2b'])
})
test('save rejection, corrupt records, stale independent profiles',()=>{
 let raw='bad'
 const box={getItem:()=>raw,setItem:(k,v)=>{raw=v}}
 const a=career(box),b=career(box)
 assert.equal(level(a.r),0)
 const m=match(fixture(0));m.score=[5,0];settle(a.r,m);a.write()
 b.r.prefs.mute=true;b.write()
 assert.equal(level(career(box).r),1);assert.equal(career(box).r.prefs.mute,true)
 assert.deepEqual(clean({version:1,squad:[15,null],records:{18:{stars:3}}}).squad,[0,1])
 assert.equal(career({getItem(){throw Error()}}).write(),false)
})
test('fixed input bends through the actual moving core at the buzzer',()=>{
 const m=match({arena:6,seed:4,difficulty:.22,style:6,seconds:58*STEP+.05})
 for(let t=0;t<58;t++)advance(m,{x:1,z:-1,dash:t===0,hold:t>=38})
 const charge=m.players[0].charge
 assert(charge>.38&&charge<.41)
 const pred=preview(m,-1,1,charge)
 advance(m,{shoot:true,aim:-1,curl:1})
 for(let i=2;i<=145&&m.scorer<0;i++){
  advance(m)
  if(!(i%2))assert(pred[i/2-1].every((v,j)=>Math.abs(v-[m.ball.x,m.ball.y,m.ball.z][j])<1e-9))
 }
 assert(m.events.some(e=>e.kind==='well'));assert.equal(m.scorer,0)
 assert(m.goals[0].corner&&m.goals[0].well&&m.grace)
 assert(Math.abs(m.ball.x-2.67)<.02)
 afterGoal(m);assert(m.ended)
})
test('overtime own goals are single and cannot farm special medals',()=>{
 const m=match({rule:1,seconds:.07})
 for(let t=0;t<12;t++)advance(m)
 assert(m.overtime)
 Object.assign(m.ball,{bank:true,via:true,x:2.25,y:2,last:2})
 goal(m,0);afterGoal(m)
 assert(m.ended);assert.deepEqual(m.score,[1,0])
 for(let stat of ['well','bank','late','corner'])assert.equal(m.stats[0][stat],0)
})
test('shot preview and wall bounces, high and low shots across every park',()=>{
 let count=0,banks=0,cores=0
 for(let arena=0;arena<8;arena++)for(const x of [-8.38,-5,0,6,8.38])for(const curl of [-1,0,1])for(const aim of [-1.38,-1,0,1,1.38]){
  let m=match({arena,rule:arena,seed:4})
  const p=m.players[0]
  Object.assign(p,{x,z:-4,face:x>0?1.57:-1.57});attach(m,p)
  const b=strike(m,p,aim,curl,.71),v=preview(m,aim,curl,.71)
  let stars=[]
  for(let i=1;i<=v.length*2;i++){
   let t=STEP*i;fly(m,b,STEP,t,wells(m,t,stars))
   if(b.impact==='bank')banks++
   if(b.impact==='well')cores++
   if(i%2===0)assert.deepEqual(v[i/2-1],[b.x,b.y,b.z])
   assert(Math.abs(b.x)<=8.631&&b.y>=.4)
   if(i===1&&Math.abs(aim)<=1)assert(!b.bank)
  }
  count++
 }
 assert.equal(count,600);assert(banks>100&&cores>0)
})
test('first pass can be tapped before the opening set time, then switches',()=>{
 const m=match()
 advance(m,{pass:true});for(let j=0;j<39;j++)advance(m)
 assert.equal(m.active,1);assert.equal(m.stats[0].passes,1)
 const next=snapshot(m);const old=JSON.stringify(next)
 kickoff(m,1);assert.equal(m.stats[0].streak,0);assert.equal(JSON.stringify(next),old)
})
test('charging is earned in play, no caller-supplied power',()=>{
 const a=match(),b=match()
 advance(a,{shoot:true,charge:1});advance(b,{shoot:true})
 assert.deepEqual(a.ball,b.ball)
})
test('distinct press decisions, defence, interceptions and inactive player',()=>{
 let histories=[]
 for(let style of [1,7]){
  const m=play({difficulty:.84,style,seconds:30},'wing')
  histories.push(m.goals);assert(m.stats[1].shots>0)
 }
 assert.notDeepEqual(histories[0],histories[1])
 const m=play({difficulty:.81,seconds:30},'idle')
 assert(m.stats[1].goals>0&&m.stats[0].shots===0)
})
test('all models, indexed meshes and rigid animation bindings in the actual export',async()=>{
 const raw=await readFile(new URL('../game/orbit.bin',import.meta.url))
 let n=raw.readUInt32LE(0),list=JSON.parse(raw.subarray(4,4+n).toString())
 for(const [key] of roster){
  const joints=list[key][3]
  assert.equal(joints.length,18)
  assert.deepEqual(joints,list['Flight suit'][3])
  assert.deepEqual(joints[17].slice(0,2),['lids',2])
 }
 for(const name of ['Luma','Wake Cup','Posts','Terrace','Sunseed','Flight suit'])assert(list[name])
 for(const [key,[off,nv,ic,rig]] of Object.entries(list)){
  const start=4+n+off
  for(let i=0;i<nv;i++)assert(raw[start+16*i+13]<rig.length,key)
  for(let i=0;i<ic;i++)assert(raw.readUInt16LE(start+16*nv+i*2)<nv,key)
 }
})
test('seeded physical match snapshots remain finite',()=>{
 for(let a=0;a<8;a++){
  let m=match({...fixture(8*a+7),squad:[a,11-a]})
  for(let j=0;j<2700;j++){
   let u=pilot(m);advance(m,u)
   for(let p of [m.ball,...m.players]){check(p.x,'x');check(p.z,'z');assert(Math.abs(p.x)<9&&Math.abs(p.z)<15)}
   if(m.scorer>=0)afterGoal(m)
  }
 }
})
