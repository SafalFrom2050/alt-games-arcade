import test from 'node:test'
import assert from 'node:assert/strict'
import {stations,frontsAt,zoneAt,daylight,swell,distance,eddies,shoals,isles,ports,chartSites} from '../game/sea.js'
import {defaults,restore,price,purchase,upgrades,fullGuide} from '../game/log.js'
import {newGame,tick,navigate,offer,commit} from '../game/voyage.js'
import {sighting,excursion,watchWorld,watchCamera,aimGlass,followAnimal,filePlate} from '../game/atlas.js'
import {camera} from '../game/scenery.js'
import {wildlifeMesh,harbourObject} from '../game/relics.js'
import {vessel} from '../game/ship.js'

test('stations are navigable, clear of shoals and restored as real pilot routes',()=>{
  assert.equal(new Set(stations.map(s=>s.isle)).size,12)
  for(const o of stations){
    assert.equal(zoneAt(o),o.region,o.name)
    for(const obstacle of [...isles,...shoals,...eddies])assert.ok(distance(o,obstacle)>obstacle.r+29,o.name)
    assert.equal(chartSites[o.id],o)
    const b=defaults()
    let g=newGame(b)
    navigate(g,o.id);g.auto=true
    for(let j=0;j<120;j++)tick(g)
    commit(g)
    g=newGame(restore(b))
    assert.ok(g.auto&&g.goal===o)
    while(g.auto&&!g.outcome&&g.age<250)tick(g)
    assert.equal(offer(g),o,o.name)
    assert.equal(g.p.trim,0)
  }
})
test('twelve distinct animal poses stay in the lens in both orientations and cannot be earned with a stationary view',()=>{
  const kinds=new Set()
  for(const station of stations){
    kinds.add(station.species)
    const m=wildlifeMesh(station.species)
    assert.ok(m.length%27===0&&m.length>27*75&&m.length/27<3500)
    assert.ok(m.every(Number.isFinite),station.name)
    const q=excursion(station)
    for(let j=0;j<900;j++)followAnimal(q)
    assert.equal(q.t,0)
    assert.ok(q.waiting)
    for(let t=0;t<station.limit*1000;t+=229){
      const plate=excursion(station,t+2)
      const o=sighting(plate)
      for(const [w,h] of [[320,568],[844,390]]){
        const point=watchCamera(plate,w,h).project(o.x,o.y,o.z)
        assert.ok(Math.abs(point.x-w/2)<1e-6&&Math.abs(point.y-h/2)<1e-6)
      }
      assert.ok(Math.abs(o.tilt)<.65)
    }
    for(const delay of [0,22,61,122,240,317]){
      const f=excursion(station)
      aimGlass(f,.375,0)
      for(let j=0;j<delay;j++)followAnimal(f)
      const subject=sighting(f)
      aimGlass(f,subject.pan-f.pan,subject.tilt-f.tilt)
      while(!f.done)followAnimal(f)
      assert.equal(f.done,'gone',station.name)
      assert.equal(filePlate(defaults(),f),false)
    }
  }
  assert.equal(kinds.size,12)
  assert.ok(harbourObject('dolphin').every(Number.isFinite))
})
test('patient tracking wins a plate, restores the exact subject and unlocks changes to the hull once per region',()=>{
  let book=defaults()
  for(const site of stations){
    const old=book.gold
    assert.equal(price(book,'livery'+(site.region+1)),Infinity)
    for(const turn of [25,14,9]){
      const q=excursion(site)
      let step=0
      while(!q.done){
        if(step++%turn===0){
          const o=sighting(q)
          aimGlass(q,o.pan-q.pan,o.tilt-q.tilt)
        }
        followAnimal(q)
      }
      assert.equal(q.done,'photo',site.name)
      assert.equal(filePlate(book,q),true)
      assert.equal(filePlate(book,q),false)
      assert.equal(book.gold,old+site.reward)
      const best=book.plates[site.index]
      assert.ok(best<=Math.round(q.t*1000))
      const restored=restore(JSON.parse(JSON.stringify(book)))
      assert.equal(restored.plates[site.index],best)
      const shot=watchWorld(newGame(book),excursion(site,best)).animal
      assert.deepEqual(shot,sighting(excursion(site,restored.plates[site.index])))
      book=restored
    }
    assert.equal(book.livery,Math.floor((site.index+1)/3))
    if(site.index%3===2){
      assert.ok(fullGuide(book,site.region))
      assert.ok(purchase(book,'livery0'))
      assert.ok(purchase(book,'livery'+(site.region+1)))
    }
  }
  assert.equal(book.livery,4)
  assert.equal(restore({...book,plates:[0,NaN,-1,Number.MAX_VALUE]}).livery,0)
})
test('all ten equipment lines change the fitted mesh at every rank',()=>{
  const b=defaults()
  for(const [key] of upgrades){
    let mesh=vessel(2,false,false,0,b)
    for(let i=1;i<=3;i++){
      b[key]=i
      const next=vessel(2,false,false,0,b)
      assert.ok(next.every(Number.isFinite))
      assert.ok(next.length%27===0&&next.length/27<17000)
      assert.ok(next.length!==mesh.length||next.some((x,i)=>x!==mesh[i]),key+' '+i)
      mesh=next
    }
  }
  const plain=vessel(3,false,false,0,b)
  for(let i=1;i<=4;i++){
    const coloured=vessel(3,false,false,0,{...b,livery:i})
    assert.ok(coloured.some((x,j)=>plain[j]!==x))
  }
})
test('each forecast arrow matches the storm eight seconds later, with regional weather and waves',()=>{
  for(const t of [0,65,129,514,1336]){
    const fronts=frontsAt(t),next=frontsAt(t+8)
    assert.equal(fronts.length,4)
    for(const o of fronts){
      assert.ok(Math.hypot(next[o.index].x-o.nextX,next[o.index].z-o.nextZ)<1e-8)
      assert.equal(zoneAt(o),o.index)
      assert.ok(Number.isFinite(swell(o.x,o.z,t,1)))
      const light=daylight(o,t)
      assert.ok(light.night>=0&&light.night<=1)
    }
  }
  for(const o of frontsAt(34)){
    const g=newGame({...defaults(),time:34,x:o.x,z:o.z,trim:0})
    for(let j=0;j<70;j++)tick(g)
    assert.ok(g.storm>.32,o.name)
    assert.ok(Number.isFinite(g.p.pitch+g.p.roll))
  }
})
test('a dolphin keeps its own trajectory after the ship turns, and re-entry leaves spray',()=>{
  const g=newGame()
  for(let i=0;i<115;i++)tick(g)
  const first=g.pod[0]
  assert.ok(first.height>0)
  const a=first.a,heading=g.p.a
  for(let j=0;j<77;j++)tick(g,{turn:-1})
  assert.ok(Math.abs(g.p.a-heading)>.8)
  assert.equal(first.a,a)
  assert.ok(first.pitch<0)
  assert.ok(g.fx.some(f=>f.kind==='splash'&&f.value===.52))
})
test('the finale frames the actual sinking location, lets shells land and strikes Last Light once',()=>{
  const g=newGame({...defaults(),stage:6,tier:2,trim:0})
  g.fallen={x:56,z:75,side:1}
  g.outcome='victory';g.storm=1
  g.shells.push({hostile:true,damage:9000,time:.4,age:0,tx:g.p.x,tz:g.p.z})
  let bells=0
  for(let i=0;i<258;i++){
    tick(g)
    bells+=g.sounds.filter(k=>k==='bell').length;g.sounds=[]
    if(i===100)for(const [w,h] of [[390,844],[844,390]]){
      const c=camera(g,w,h)
      const a=c.project(g.fallen.x,7,g.fallen.z),b=c.project(g.p.x,9,g.p.z)
      for(const v of [a,b])assert.ok(v.x>0&&v.x<w&&v.y>0&&v.y<h)
      assert.ok(a.x>b.x)
    }
  }
  assert.equal(bells,1)
  assert.equal(g.p.hp,100);assert.equal(g.shells.length,0);assert.equal(g.storm,0)
})
