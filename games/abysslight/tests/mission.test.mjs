import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {update,dive,target,select,home,nearest,hint} from '../src/dive.js'
import {charts,unlocked,rigs,isPod} from '../src/atlas.js'
import {dist,pos} from '../src/math.js'
import {resolution} from '../src/quality.js'
import {progress,library,key,numberOfCrew,imprints,record} from '../src/progress.js'
const at=k=>{
 let id=k==='E'?0:charts.find(c=>c.points.some(p=>p.k===k)).id
 let g=dive(id)
 g.i=g.path.findIndex(p=>p.k===k)
 g.danger=[];g.rocks=[];g.vents=[];g.air=[]
 g.started=true
 if(k==='E'){g.selected='echo';g.i=0}
 Object.assign(g,pos(target(g)));g.z-=7.2
 return g
}
const run=(g,n,c={})=>{for(let i=0;i<n;i++){update(g,c)}}
test('resolution responds to sustained stalls, ignores spikes and restores sharpness',()=>{
 const quality=resolution()
 for(let i=0;i<83;i++)quality.sample(i%21?1/30:1/8)
 assert.equal(quality.scale,1)
 for(let i=0;i<20;i++)quality.sample(1/18)
 assert.equal(quality.scale,.77)
 for(let i=0;i<24;i++)quality.sample(1/17)
 assert.equal(quality.scale,.55)
 quality.reset()
 for(let i=0;i<800;i++)quality.sample(1/60)
 assert.equal(quality.scale,1)
 assert.equal(quality.low,false)
 quality.reset()
 for(let i=0;i<18;i++)quality.sample(1/14)
 assert.equal(quality.scale,.62)
 assert.equal(quality.low,true)
 for(let i=0;i<24;i++)quality.sample(1/19)
 assert.equal(quality.scale,.46)
 for(let i=0;i<79*8;i++)quality.sample(1/60)
 assert.equal(quality.low,true)
 for(let i=0;i<79*2;i++)quality.sample(1/60)
 assert.equal(quality.low,false)
})
test('power and inertia, vertical limits, ping stays local and quiet flight is viable',()=>{
 let g=dive(0)
 run(g,100,{go:1});assert.equal(g.z,0)
 update(g,{ping:true});run(g,301)
 run(g,120,{go:1,boost:true});assert.ok(g.z>11)
 run(g,680,{lift:1});assert.equal(g.y,20);assert.equal(g.origin.z,0);assert.ok(g.speed<.01)
 assert.equal(g.stats.ping,1)
})
test('Mara directs the pilot to close range before requesting the tether',()=>{
 const g=dive(0),p=target(g)
 Object.assign(g,pos(p),{started:true,reveal:10,time:12})
 g.z-=119
 assert.match(hint(g),/Close to 13/)
 g.z+=106
 assert.doesNotMatch(hint(g),/hold the tether/i)
 g.z+=.01
 assert.match(hint(g),/hold the tether/i)
 g.light=false
 assert.equal(hint(g),'Switch the lamp on')
})
test('G, L, E reject generic tether, wrong light, missing seed and no forward movement',()=>{
 for(const k of ['G','L','E']){
   let g=at(k),i=g.i
   g.light=false;run(g,130,{tether:true});assert.equal(g.i,i);assert.equal(g.secret,false)
   if(k==='G'){
     g.z+=3;run(g,12);assert.equal(g.i,i)
     run(g,21,{go:1});assert.ok(g.i>i)
   }
   if(k==='L'){
     update(g,{ping:true,light:true});assert.equal(g.i,i)
     run(g,79);g.seed=true;update(g,{ping:true});assert.equal(g.i,i+1)
   }
   if(k==='E'){update(g,{ping:true});assert.ok(g.secret)}
 }
})
test('hatch demands a sustained horizontal pull, and mirrors need direct illumination',()=>{
 let g=at('W'),i=g.i
 update(g,{tether:true});run(g,132,{tether:true,lift:1})
 assert.equal(g.i,i)
 run(g,147,{tether:true,go:-1});assert.equal(g.i,i+1)
 g=at('C');i=g.i;g.yaw=Math.PI;run(g,168);assert.equal(g.i,i)
 g.yaw=0;run(g,152);assert.equal(g.i,i+1)
})
test('a silent transmitter rejects recent sonar and motion',()=>{
 const g=at('X'),i=g.i;g.light=false
 run(g,300,{ping:true,tether:true})
 assert.equal(g.i,i)
 run(g,142,{tether:true,lift:1})
 assert.equal(g.i,i)
 run(g,180,{tether:true})
 assert.equal(g.i,i+1)
})
test('every sealed hatch has room for a full reverse pull from any bearing',()=>{
 for(const {id} of charts){
  const g=dive(id)
  for(const p of g.path.filter(q=>q.k==='W')){
   for(const r of g.rocks)assert.ok(Math.hypot(p.x-r.x,p.z-r.z)-r.r>=15+7+1.46)
  }
 }
})
test('release a loaded winch beyond the latch range',()=>{
 const g=at('W');g.z-=7.7
 update(g,{tether:true});run(g,60,{tether:true,go:-1})
 assert.ok(g.tension>.1);run(g,120)
 assert.equal(g.hold,0);assert.equal(g.tension,0)
})
test('hunter hysteresis, lost sight and rock protection against a charging needle',()=>{
 const g=dive(5)
 const h=g.danger[0];g.danger=[h];g.rocks=[];g.vents=[];g.light=false
 Object.assign(h,{x:0,y:0,z:31})
 for(let i=0;i<70;i++)update(g,{go:1,boost:i%2===0})
 assert.equal(g.stats.scare,1);assert.equal(h.mode,'chase')
 assert.equal(h.reason,'Boost heard')
 g.rocks=[{x:0,z:15,h:5,r:4}]
 update(g,{go:1,boost:true})
 assert.equal(h.mode,'search')
 Object.assign(h,{mode:'rush',z:22,vz:-17,vx:0,vy:0,t:1.18})
 run(g,80)
 assert.ok(h.z>18);assert.equal(g.stats.hits,0);assert.equal(h.mode,'cool')
})
test('air gardens are one-use, detours preserve main progress and onboard crew',()=>{
 const g=dive(1);const a=nearest(g)
 g.oxygen-=60;const old=g.oxygen
 select(g,'air');Object.assign(g,pos(a));update(g)
 assert.ok(g.oxygen>old+43);assert.ok(a.used);assert.equal(g.selected,'route')
 run(g,4);assert.ok(g.oxygen<old+44)
 select(g,'extra');Object.assign(g,pos(g.extra));run(g,91,{tether:true})
 assert.equal(g.i,0);assert.ok(g.bonus);assert.equal(g.found[0],g.extra.name)
})
test('prism and line gun unlock a one-plate, single-use shortcut after the branches meet',()=>{
 const g=dive(16)
 g.i=g.path.length;g.homeward=true;g.danger=[]
 const plates=g.hull
 select(g,'shortcut')
 assert.equal(target(g).k,'K')
 Object.assign(g,pos(g.shortcut));run(g,90,{tether:true})
 assert.equal(g.hull,plates-1);assert.equal(g.cut,true)
 assert.ok(dist(g,home)<98)
 select(g,'shortcut');assert.equal(target(g),home)
})
test('branches, 91 distinct survivors and cumulative records including all endings',()=>{
 const s=progress(null)
 assert.equal(unlocked(1,s),false)
 const crew=new Set()
 for(const q of [0,2,1,3,5,4,6,7]){
   if(q===2){assert.equal(unlocked(5,s),true);assert.equal(unlocked(15,s),false)}
   for(const c of charts.slice(q*5,q*5+5)){
     assert.ok(unlocked(c.id,s))
     for(const p of c.points)if(isPod(p.k)){assert.ok(p.name);crew.add(p.name.split(' · ')[0])}
     const g=dive(c.id)
     g.bonus=true;g.time=144;g.result='won';record(s,g)
     g.bonus=false;g.secret=true;g.time=176;record(s,g)
     assert.equal(s.records[c.id].best,144)
   }
 }
 assert.equal(crew.size,91);assert.equal(numberOfCrew(s),91)
 assert.equal(imprints(s).filter(Boolean).length,8)
 assert.equal(unlocked(40,s),false)
 assert.equal(rigs.length,6)
})
test('restoring in-flight motion, invalid saves and stale tab checkpoint isolation',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}
 global.window={localStorage:storage}
 const a=library();a.save.mid=dive(0);a.save.mid.flight='one';a.sync(true)
 const b=library()
 assert.equal(b.save.mid.tank,a.save.mid.tank)
 a.save.mid.time=128;a.sync();b.save.options.vibrate=false;b.sync()
 let ss=JSON.parse(map.get(key))
 assert.equal(ss.mid.time,128)
 for(const invalid of [{hull:12},{region:99},{x:'-7'},{i:-1}]){
   const res=progress(JSON.stringify({...ss,mid:{...ss.mid,...invalid}}))
   assert.equal(res.mid,null)
 }
 a.save.mid=null;a.sync();b.sync();assert.equal(JSON.parse(map.get(key)).mid,null)
 assert.equal(progress('{x').mid,null)
 storage.setItem=()=>{throw Error('quota')};a.sync();assert.equal(a.blocked,true)
 delete global.window
})
test('all indexed Blender meshes have finite positions and valid triangle indices',async()=>{
 const src=f=>readFile(new URL('../art/reef.'+f,import.meta.url))
 const m=JSON.parse(await src('json')),b=await src('bin')
 assert.ok(Object.keys(m).length>=27)
 for(const [kind,offset,n,size,r] of Object.values(m)){
   for(let i=0;i<n;i++){
      let p=i*20+offset
      assert.ok(Number.isFinite(b.readFloatLE(p)+b.readFloatLE(p+4)+b.readFloatLE(p+8)))
   }
   for(let j=0;j<size;j++)assert.ok(b.readUInt16LE(offset+20*n+2*j)<n)
   // Triangle-constant materials make the provoking vertex irrelevant for flat shading.
   const mat=j=>b[offset+20*b.readUInt16LE(offset+20*n+2*j)+19]
   for(let j=0;j<size;j+=3)assert.ok(mat(j)===mat(j+1)&&mat(j+1)===mat(j+2))
   assert.equal(size%3,0);assert.ok(r>0)
 }
})
test('MP3s embedded intact and standalone has no runtime network assets',async()=>{
 const html=await readFile(new URL('../../../dist/abysslight.html',import.meta.url),'utf8')
 for(let name of ['shelf','hymn','chase','return','cry']){
   const song=await readFile(new URL('../audio/'+name+'.mp3',import.meta.url))
   assert.equal(html.split(song.toString('base64')).length,2)
 }
 assert.ok(!/<(script|img|audio|link|video) [^>]*(src|href)=["']https?:/i.test(html))
})
