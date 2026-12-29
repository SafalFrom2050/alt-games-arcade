import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newGame,step,changeSize,summon} from '../game/game.js'
import {cities,allCities,skins,object,makeCity,random,sizes} from '../game/world.js'
import {courses,shielded,actionable,destination,command,touchesRay} from '../game/missions.js'
import {onWater} from '../game/districts.js'
import {nearby,dynamic,sweep,trajectory,launch,fracture,tumble,separate,traffic,dropSpan,panelFlight,panelStep} from '../game/kinetics.js'
import {collect,loadBook,writeBook,countBits,unlocked} from '../game/progress.js'
import {batches,indexMesh} from '../game/mesh.js'
import {mochi,machine} from '../game/actors.js'
import {prop,tower} from '../game/city.js'
import {camera,fallCut,gateOpening} from '../game/render.js'
import {drive} from './pilot.mjs'

function run(g,frames,input={}){
 for(let i=0;i<frames;i++){step(g,input);g.events.length=0}
}
const scenarios=[]
test('Near gates slide the beam away before their posts reach the view of Mochi',()=>{
 const g=newGame(3,'race',2),gate=g.race.gates[4]
 const p=g.p
 p.stage=3;p.size=10.5
 p.x=gate.x;p.z=gate.z-29
 const a=gateOpening(gate,p,camera(g,0,320/568,false))
 assert.equal(a.bar,0,'Southbound Midtown approach')
 assert.ok(a.rise<1)
 const reverse=gateOpening(gate,p,camera(g,0,320/568,false,{az:Math.PI,zoom:.73}))
 assert.deepEqual(reverse,{bar:1,rise:1})
 for(const c of cities){
   const game=newGame(c.id,'race')
   const p=game.p
   for(const q of game.race.gates){
     p.size=sizes[q.index<2?2:q.index<5?3:4]
     p.stage=sizes.indexOf(p.size)
     let previous=1
     for(let i=76;i>=10;i--){
       p.x=q.x;p.z=q.z-q.r*i/10
       const cam=camera(game,0,.51,false)
       const o=gateOpening(q,p,cam)
       assert.ok(o.rise>0&&o.rise<=1&&o.bar>=0&&o.bar<=1)
       assert.ok(o.bar<=previous+1e-7)
       if(o.rise<.999)assert.equal(o.bar,0)
       if(i<=21)assert.equal(o.bar,0)
       previous=o.bar
     }
     p.z=q.z+q.r*2.1
     assert.deepEqual(gateOpening(q,p,camera(game,0,.51,false)),{bar:1,rise:1})
   }
 }
})
test('The Reykjavík house that fell across the race camera cuts away only in the sight line',()=>{
 const house=newGame(8,'race').roofs.find(o=>o.x===18.5&&Math.abs(o.z+64.54)<.01)
 assert.ok(house)
 const o={...house,angle:.22985,tilt:1.1276,age:.133}
 const cam={ex:10.796,ey:17.618,ez:-50.146},p={x:9.016,y:1.516,z:-71.282,size:4.8}
 assert.equal(fallCut(o,cam,p),0)
 assert.equal(fallCut(o,cam,{...p,x:-19}),1)
 assert.equal(fallCut({...o,x:o.x+40},cam,p),1)
 assert.equal(o.angle,.22985)
})
test('Indexed vertices reproduce every original triangle and face normal byte for byte',()=>{
 let before=0,after=0
 for(const {mesh} of batches().bins){
   const {vertices,indices}=indexMesh(mesh)
   assert.ok(vertices.length/6<65536&&indices.length%3===0)
   const output=new Float32Array(mesh.length)
   for(let i=0;i<indices.length;i++)for(let j=0;j<6;j++)output[i*6+j]=vertices[indices[i]*6+j]
   assert.deepEqual(output,mesh)
   before+=mesh.byteLength
   after+=vertices.byteLength+indices.byteLength
 }
 assert.ok(after<before*.6)
})
test('Volt strikes each eligible neighbour once per pulse, even if the first target survives',()=>{
 const g=newGame(0,'free',3)
 g.p.power=2
 g.objects=[object('tower',0,43),object('tower',9,43),object('tower',-9,43)]
 run(g,1,{power:true})
 const arcs=g.effects.filter(e=>e.type==='arc')
 assert.equal(new Set(arcs.map(e=>e.b)).size,3)
 assert.equal(arcs.length,3)
 assert.deepEqual(g.objects.map(o=>o.hp),[2,2,2])
 assert.ok(arcs.slice(1).every((e,i)=>e.x===arcs[i].b.x&&e.z===arcs[i].b.z))
})
for(const cfg of cities){
 const id=cfg.id
 test(cfg.name+' · all three mutations can earn a clear from the festival',()=>{
   for(const power of [0,1,2]){
     const {g,stages}=drive(id,power)
     assert.equal(g.end,'win',cfg.name+' mutation '+power)
     assert.ok(g.mark.dead&&g.boss.dead)
     assert.equal(g.secured,cfg.tasks?.length||0)
     assert.ok(!shielded(g))
     assert.ok(stages.length>=5)
     assert.equal(g.p.power,power)
     assert.equal(g.receipt.reduce((a,x)=>a+x,0),g.score)
     assert.ok(g.collisions>0&&g.punts>0)
     assert.ok(g.time<cfg.time)
     assert.ok(g.bits.length<=259&&g.wrecks.length<=10&&g.panes.length<=24)
     const {score}=g
     run(g,180,{power:true,fling:true})
     assert.equal(g.score,score)
     scenarios.push(g.p.stage)
   }
 })
 test(cfg.name+' · every souvenir has a route, an unlock and its own timed record',()=>{
   const g=newGame(id,'hunt'),p=g.p,book=loadBook({})
   assert.equal(g.remaining,cfg.challenge)
   let input
   for(let t=0;t<cfg.challenge*60+600&&!g.end;t++){
     if(t%9===0||!input){
       const o=g.stars[g.pin],x=o.x-p.x,z=o.z-p.z,d=Math.max(.01,Math.hypot(x,z))
       input={x:x/d,z:z/d,power:true,stomp:true,fling:true}
     }
     step(g,input);g.events.length=0
   }
   assert.equal(g.end,'win')
   assert.equal(g.found,7)
   assert.equal(p.stage,5)
   collect(book,g)
   assert.ok(unlocked(book,id+1))
   assert.equal(book.hunt.filter(Boolean).length,1)
   assert.equal(book.wins,0)
 })
 test(cfg.name+' · gates in order, real opponent, clean finish, record and unattended loss',()=>{
   const g=newGame(id,'race'),p=g.p,a=g.race,b=loadBook({})
   run(g,60,{fling:true,x:1})
   assert.equal(g.odometer,0)
   assert.equal(g.flings,0)
   let input
   for(let n=0;n<12000&&!g.end;n++){
     if(n%12===0){
       const q=destination(g),x=q.x-p.x,z=q.z-p.z,d=Math.max(.01,Math.hypot(x,z))
       input={x:x/d,z:z/d,power:true,stomp:true,fling:d>p.size*1.5}
     }
     step(g,input)
     assert.ok(a.meter>=0&&a.meter<=1)
     g.events.length=0
   }
   assert.equal(g.end,'win')
   assert.ok(a.elapsed>15&&a.lead>=0)
   assert.equal(a.gate,courses[id].length)
   assert.ok(a.splits.every((s,j)=>!j||s>a.splits[j-1]))
   assert.equal(p.stage,4)
   assert.ok(g.flings>7&&g.p.power===0)
   assert.equal(g.found,0)
   collect(b,g)
   assert.equal(b.race[id],Math.round(g.time*1000))
   assert.equal(b.wins,0)
   assert.equal(b.best,0)
   const slow=newGame(id,'race')
   run(slow,9000)
   assert.equal(slow.end,'behind')
   assert.equal(slow.race.gate,0)
   assert.equal(slow.race.next,courses[id].length)
   assert.ok(a.elapsed<slow.race.elapsed)
   collect(b,slow)
   assert.equal(b.race[id],Math.round(g.time*1000))
 })
}
test('A 76 m Leviathan can be earned without sandbox size controls',()=>{
 assert.ok(scenarios.includes(6))
 const g=newGame(7,'free',5)
 const test=sizes.length-1
 changeSize(g,test)
 run(g,138)
 assert.equal(g.p.stage,6)
 assert.ok(g.p.size>75.9)
 changeSize(g,7);changeSize(g,-1);changeSize(g,.25)
 assert.equal(g.p.stage,6)
})
test('The nine maps cover new land and water, traffic stays on lanes, no mission is buried',()=>{
 const layouts=new Set()
 for(const c of cities){
   const g=newGame(c.id,'free')
   layouts.add(JSON.stringify([g.axes,g.rows]))
   assert.ok(g.X*g.Z>105*105*2.7)
   assert.ok(g.objects.length>1400)
   assert.ok(g.bridges.every(b=>!onWater(g,b.x,b.z)))
   assert.ok(!onWater(g,g.mark.x,g.mark.z))
   for(const o of [...g.nodes,...g.stars,g.mark]){
     assert.ok(Math.abs(o.x)<g.X&&Math.abs(o.z)<g.Z)
     assert.ok(g.roofs.every(b=>Math.abs(o.x-b.x)>b.w/2||Math.abs(o.z-b.z)>b.d/2))
   }
   for(const q of courses[c.id])assert.ok(Math.abs(q[0])<g.X&&Math.abs(q[1])<g.Z)
   assert.equal(new Set(courses[c.id].map(p=>p.join(','))).size,courses[c.id].length)
   for(let j=0;j<1000;j++){
     g.time+=.08;traffic(g,.08)
     for(const n of g.nodes.filter(o=>o.sweep))assert.ok(onWater(g,n.x,n.z))
     if(j%80===0)for(const vehicle of g.traffic){
       const {axis,lo,hi}=vehicle.route
       assert.ok(vehicle[axis]>=lo&&vehicle[axis]<=hi)
       if(vehicle.type!=='barge')assert.ok(!onWater(g,vehicle.x,vehicle.z))
     }
   }
 }
 assert.equal(layouts.size,9)
})
test('Bridge travel is faster than swimming. Both routes return to dry land',()=>{
 const swim=z=>{
   const g=newGame(0,'free',2)
   g.p.x=104;g.p.z=z;g.objects=[]
   run(g,2*60,{x:1})
   const mid={x:g.p.x,water:g.p.water,d:g.swam}
   run(g,230,{x:1})
   assert.ok(g.p.x>136&&g.p.water<.03)
   return mid
 }
 const wet=swim(0),dry=swim(34)
 assert.ok(wet.water>.98&&wet.d>5)
 assert.ok(wet.x+1<dry.x&&dry.water<.02)
})
test('A fractured bridge breaks once, changes swimming and scores on the same frame',()=>{
 const g=newGame(0,'free',3),q=g.bridges[0],p=g.p
 p.x=q.x;p.z=q.z
 g.objects=g.traffic=[]
 run(g,46,{stomp:true})
 assert.equal(q.stress,1)
 assert.equal(g.spans,0)
 assert.equal(p.wet,false)
 run(g,69,{stomp:true})
 assert.equal(g.spans,1)
 assert.ok(q.broken&&p.wet)
 assert.equal(g.score,230)
 assert.equal(g.receipt[1],230)
 run(g,166,{stomp:true})
 assert.ok(q.splashed&&p.water>.95)
 assert.equal(g.score,230)
 assert.equal(g.spans,1)
 const other=newGame(0,'free',4)
 assert.ok(!other.bridges[0].stress&&!onWater(other,q.x,q.z))
 other.p.x=q.x;other.p.z=q.z
 run(other,40,{stomp:true})
 assert.ok(other.bridges[0].broken)
})
test('Cars stop at damaged banks. Boats keep their route. Both bridge orientations work',()=>{
 for(const c of cities){
   const g=newGame(c.id,'free',4)
   for(const q of g.bridges){
     const axis=q.ns?'z':'x',r=(q.ns?q.d:q.w)/2
     const boats=g.traffic.filter(o=>o.type==='barge')
     const autos=[-1,0,1].map(k=>{
       const car=object('taxi',q.x,q.z)
       car[axis]+=k*(r+8)
       car.speed=-6*k
       car.route={lo:q[axis]-r-19,hi:q[axis]+r+19,axis}
       return car
     })
     g.traffic=[...boats,...autos]
     assert.deepEqual(dropSpan(g,q),[autos[1]])
     assert.deepEqual(dropSpan(g,q),[])
     assert.ok(boats.every(o=>o.route))
     assert.ok(onWater(g,q.x,q.z))
     for(let n=0;n<180;n++){
       traffic(g,1/30)
       assert.ok(autos[0][axis]<q[axis]-r)
       assert.ok(autos[2][axis]>q[axis]+r)
     }
   }
 }
})
test('Towers can cut a crossing. Pickup and race routes keep theirs intact',()=>{
 const g=newGame(0,'free',3),q=g.bridges[0]
 g.objects=g.traffic=[]
 const o=object('tower',q.x-31,q.z)
 o.h=36;o.dead=true
 fracture(o,q.x-49,q.z)
 g.falls.push(o)
 run(g,100)
 assert.ok(q.broken&&q.splashed&&g.spans===1)
 for(const kind of ['hunt','race']){
   const runGame=newGame(0,kind)
   runGame.p.x=q.x;runGame.p.z=q.z
   runGame.p.stage=5;runGame.p.size=41
   run(runGame,327,{stomp:true})
   assert.ok(!runGame.bridges[0].stress)
 }
})
test('Mission shields hold at maximum size. Rio gates enforce order and bells require a stomp',()=>{
 for(const c of cities.slice(3)){
   const g=newGame(c.id,'tour',6)
   g.p.x=g.mark.x;g.p.z=g.mark.z+g.mark.r+2
   run(g,100,{stomp:true,fling:true})
   if(shielded(g))assert.equal(g.mark.hp,g.mark.max)
 }
 const g=newGame(6,'tour',3)
 g.p.x=g.nodes[1].x;g.p.z=g.nodes[1].z
 run(g,5,{stomp:true,fling:true})
 assert.equal(g.secured,0)
 assert.ok(!actionable(g,g.nodes[1]))
 const t=newGame(4,'tour',3)
 t.p.x=t.nodes[0].x;t.p.z=t.nodes[0].z
 run(t,10,{power:true})
 assert.equal(t.secured,0)
 run(t,31,{stomp:true})
 assert.equal(t.secured,1)
 assert.ok(t.warnings.some(w=>w.type==='wave'))
})
test('Each new guardian announces a distinct, finite attack with a safe warning interval',()=>{
 const first=['lane','beam','lane','feather','beam','rock']
 const second=['lane','wave','wave','bomb','beam','rock']
 for(const city of [3,4,5,6,7,8]){
   const g=newGame(city,'tour',4)
   g.objects=[];summon(g)
   const o=g.boss;o.spawn=0;o.z=11;o.wait=0
   step(g)
   assert.equal(g.warnings[0].type,first[city-3])
   assert.ok(g.warnings.every(w=>w.D>=.81&&Number.isFinite(w.x+w.z)))
   run(g,40)
   assert.equal(g.p.hp,6)
   g.warnings=[];o.turn=2;command(g,o)
   assert.equal(g.warnings[0].type,second[city-3])
   if(city===3)assert.equal(g.warnings.length,2)
   if(city===5)assert.equal(g.warnings.length,2)
 }
 const beam={x:0,z:0,r:100,t:1,D:1,sustain:1,a:0,arc:Math.PI/2,width:2,arms:1}
 assert.ok(touchesRay(beam,{x:0,z:20,size:10}))
 assert.ok(!touchesRay(beam,{x:20,z:0,size:10}))
 beam.t=2
 assert.ok(touchesRay(beam,{x:20,z:0,size:10}))
})
test('Swept shots stop at an intervening wall and keep a fixed ballistic aim',()=>{
 const g=newGame(0,'free',2)
 const goal=object('van',0,6),wall=object('house',0,19)
 wall.w=7;wall.d=.15;wall.h=21
 g.objects=[goal,wall]
 const shot=launch(g.p,object('scooter',1,28),goal,32,Math.PI)
 goal.x=12
 const z=shot.z,vy=shot.vy,dt=.1
 assert.equal(trajectory(g,shot,dt),null)
 assert.ok(Math.abs(shot.x)<1e-9)
 assert.ok(shot.z<z)
 assert.ok(Math.abs(shot.vy-(vy-shot.gravity*dt))<1e-6)
 assert.equal(trajectory(g,shot,.28),wall)
 assert.ok(shot.z>19)
 assert.equal(sweep(wall,0,28,44,0,0,-100,.08),Infinity)
 assert.ok(sweep(wall,0,3,44,0,0,-100,.08)<.251)
 assert.ok(sweep(goal,12,1,20,0,0,-100,.08)<.14)
})
test('Vehicle launch, deck impact, and scoring work in a controlled two-object scene',()=>{
 const g=newGame(0,'free',2),van=object('van',5,28),stop=object('house',13,28)
 stop.w=1;stop.d=12;stop.h=12
 g.objects=[van,stop]
 for(let i=0;i<44&&!g.punts;i++)run(g,1,{stomp:true})
 assert.ok(van.dead&&g.punts===1&&g.wrecks.length===1)
 assert.equal(stop.hp,stop.max)
 assert.ok(g.wrecks[0].vx>0)
 run(g,85)
 assert.equal(g.collisions,1)
 assert.equal(g.wrecks.length,0)
 assert.equal(stop.hp,1)
 assert.equal(g.count,1)
 assert.equal(g.score,van.value)
})
test('Tall window banks outlive dust, hit the street once and crack a passing vehicle',()=>{
 const g=newGame(0,'free',3),o=object('tower',0,0)
 Object.assign(o,{w:14,d:12,h:95,hp:4,max:5})
 const b=panelFlight(o,-15,0,1,0xffffff)
 assert.ok(b.vx>0&&b.x>0&&b.y>70)
 const copy={...b},contacts=[]
 for(let i=0;i<300&&copy.t>0;i++){
   const hit=panelStep(g,copy,1/60)
   if(hit)contacts.push({x:copy.x,z:copy.z,hit,i})
 }
 assert.equal(contacts.length,1)
 assert.ok(contacts[0].i>2*60)
 assert.equal(contacts[0].hit,'ground')
 assert.ok(copy.landed&&copy.t<=0)
 const van=object('van',contacts[0].x,contacts[0].z)
 g.traffic=[];g.objects=[van]
 g.panes.push(b)
 run(g,100)
 assert.equal(g.panes.length,1)
 assert.equal(van.hp,3)
 run(g,168)
 assert.equal(g.panes.length,0)
 assert.equal(van.hp,2)
})
test('A panel falling into a canal sinks. Crossing the same point on an intact bridge bounces it',()=>{
 const g=newGame(0,'free',3),o=object('tower',0,0)
 Object.assign(o,{w:8,d:10,h:72,hp:3,max:5})
 const b=panelFlight(o,0,-15,-1,0xffffff)
 assert.ok(b.z>0&&b.vz>0)
 for(const z of [0,34]){
   const p={...b,x:119,z,vx:0,vz:0}
   let impact
   for(let frame=0;frame<300&&!impact;frame++)impact=panelStep(g,p,1/60)
   assert.equal(impact,z?'ground':'water')
   assert.equal(p.landed,!!z)
   assert.equal(p.t===0,!z)
 }
})
test('Taller sections tip later and transmit impulses away from the source',()=>{
 const time=h=>{
   const a=object('tower',3,9)
   a.h=h;fracture(a,0,9)
   assert.ok(Math.abs(a.tilt-Math.PI/2)<.001)
   let j=0
   while(!tumble(a,1/60)&&j<120)j++
   assert.ok(j<120&&a.struck)
   for(let i=0;i<60;i++)assert.equal(tumble(a,1/60),false)
   assert.equal(a.crush,1)
   return j
 }
 assert.ok(time(82)>time(9))
 const p={x:0,z:1,vx:-6,vz:1}
 separate(p,{x:0,z:0,w:6,d:6},0,0,0,1)
 assert.equal(p.z,4)
 assert.equal(p.vx,-6)
})
test('Spatial cells never drop a candidate, including pulled and moving objects',()=>{
 const g=newGame(7,'free'),rng=random(456)
 const t=g.roofs[3]
 dynamic(g,t);dynamic(g,t)
 t.x=5;t.z=6
 assert.equal(nearby(g,5,6,9).filter(o=>o===t).length,1)
 for(let i=0;i<190;i++){
   const x=rng()*g.X*2-g.X,z=rng()*g.Z*2-g.Z,r=rng()*126
   const sample=nearby(g,x,z,r),set=new Set(sample)
   assert.equal(sample.length,set.size)
   for(const o of g.objects)if(Math.hypot(x-o.x,z-o.z)<r+o.r)assert.ok(set.has(o))
 }
})
test('Old saves extend in place, preserve independent audio, and validate all nine bits',()=>{
 let save='{"city":2,"wins":7,"skin":3,"finds":[4,5,7],"times":[149222,88000,160000],"hunt":[55000],"sound":false}'
 const host={localStorage:{getItem:()=>save,setItem:(_,s)=>{save=s}}}
 const b=loadBook(host)
 assert.deepEqual(b.finds,[4,5,7,0,0,0,0,0,0])
 assert.equal(b.sound,false)
 assert.equal(b.music,false)
 assert.equal(b.visor,false)
 assert.equal(b.skin,3)
 assert.equal(countBits(b.wins),3)
 b.music=true
 for(let i=0;i<9;i++){
   collect(b,{city:i,mode:'tour',found:7,end:'win',time:cities[i].time-.2})
   collect(b,{city:i,mode:'hunt',found:7,end:'win',time:cities[i].challenge-.1})
   collect(b,{city:i,mode:'race',found:0,end:'win',time:90.24})
 }
 b.visor=true;b.skin=9;b.city=8
 assert.ok(writeBook(b,host))
 assert.deepEqual(loadBook(host),b)
 assert.equal(b.wins,allCities)
 assert.equal(countBits(b.wins),9)
 assert.ok(skins.every((_,i)=>unlocked(b,i)))
 save='{"wins":512,"skin":10,"city":-1,"finds":[8,7.1],"times":[1e12],"race":[-4],"visor":true}'
 assert.deepEqual(loadBook(host),loadBook({}))
})
test('Every sight, prop, guardian rig and growth stage emits finite meshes and fits the camera',()=>{
 const b=batches(),draw=b.draw
 b.draw=(kind,color,...args)=>{
   if(!Number.isInteger(color)||!args.every(v=>Number.isFinite(v)))assert.fail('Invalid mesh '+[kind,color,...args])
   return draw(kind,color,...args)
 }
 for(const cfg of cities){
   const g=newGame(cfg.id,'free',3)
   for(const o of g.objects){
     if(o.type==='mark'||o.w)tower(b,g,o,2)
     else prop(b,o,4,g.city,2)
     b.clear()
   }
   summon(g)
   const o=g.boss
   o.spawn=0;o.wind=.72
   machine(b,o,2.1)
   assert.ok(b.bins.reduce((n,v)=>n+v.n,0)>20)
   b.clear()
 }
 for(let i=0;i<sizes.length;i++){
   const g=newGame(0,'free',i)
   g.visor=true
   mochi(b,g,1.7)
   for(const bin of b.bins){
     assert.ok(bin.array.subarray(0,bin.n*16).every(Number.isFinite))
   }
   b.clear()
   for(const aspect of [.43,.72,1.78,2.36]){
     const v=camera(g,1.7,aspect,false)
     const head=v.project(0,sizes[i],28),foot=v.project(0,0,28)
     assert.ok(head.y>.24&&foot.y-head.y>.11&&foot.y<.76)
   }
 }
})
