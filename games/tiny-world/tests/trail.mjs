import assert from 'node:assert/strict'
import {fresh,tick,speak,offer,craft,aim,land,health} from '../game/sim.js'
import {places as p,track,dist,bearing,stars,amber,nests,bells,relics} from '../game/yard.js'

// All navigation in this journey uses ordinary fixed-step inputs. No
// teleports or inventory edits, including the optional detours.
export function journey(check=()=>{}){
  const g=fresh()
  function tell(){
    if(g.tale){check(g.tale.title,g);g.tale=null}
    assert.ok(!g.outcome,'Fell at '+g.x+','+g.z+' '+g.reason)
    g.events.length=0
  }
  function go(dest,range=.56,fight=false,elev=0){
    if(Array.isArray(dest))dest={x:dest[0],z:dest[1]}
    let j=0
    while(dist(g,dest)>range||elev&&Math.abs(g.y-elev)>.6){
      if(++j>800)throw Error('Stuck at '+g.x.toFixed(2)+' / '+g.z.toFixed(2)+' towards '+JSON.stringify(dest))
      const a=bearing(g,dest)-g.yaw,k=dist(g,dest)>range?1:0
      tick(g,{x:Math.sin(a)*k,z:Math.cos(a)*k,strike:fight||elev&&g.alt>elev+.1,leap:elev&&g.alt<elev-.1})
      tell()
    }
    for(let j=0;j<17;j++){tick(g,{strike:fight&&g.riding!=='bram'});tell()}
  }
  function use(key){
    assert.equal(offer(g)?.[0],key,'At '+g.x+', '+g.z+' expected '+key+', got '+offer(g)?.[0])
    speak(g,key);tell()
  }
  go(p.pip,1.1);use('pip');go(p.home,1.1)
  assert.ok(craft(g,'lean'));tell();go([-5.6,15]);go([-2,14]);go([1,15.5])
  assert.ok(craft(g,'needle'));check('lance',g)
  go([8,13]);go(nests[2],1,true);go(nests[0],1,true);go(nests[1],1,true)
  assert.equal(g.webs,7);go(p.bram,1,true);use('bram')
  check('beetle',g)
  for(const pt of amber){
    go(pt,1.5)
    tick(g,{strike:true});tell()
    for(let i=0;i<22;i++){tick(g,{});tell()}
  }
  assert.equal(g.notes,1);go(p.mound,1.56);land(g);use('mound')
  check('colony',g)
  go(p.queen,1,true);use('queen')
  go(bells[1]);use('bell1')
  go(relics[5],1,true);use('button5')
  go(bells[2],1,true);use('bell2')
  go([0,0],1,true);go(bells[0],1,true);use('bell0')
  for(let i=0;i<15&&g.siege;i++){
    const target=aim(g).p;go([target.x,target.z],1,true)
  }
  assert.equal(g.siege,false)
  go(p.queen,1,true);use('queen');assert.equal(g.notes,2)
  go([-10,4]);go([-10,-6]);go(p.west,1.56);use('west')
  go([-21,-10]);go(p.moth,1);use('moth');go(p.dart,.86);use('dart')
  check('flight',g)
  for(const [i,pt] of stars.entries())go(pt,1,false,6.2+i*1.7)
  assert.equal(g.notes,3)
  go([-3,-29.6]);land(g)
  for(let i=0;i<100;i++)tick(g,{})
  check('at the bell',g)
  assert.ok(craft(g,'guard'))
  if(g.hp<health(g))craft(g,'salve')
  use('tower')
  const boss=g.enemies.find(e=>e.boss)
  for(let i=0;i<2400&&boss.hp;i++){
    const target=aim(g).p
    const a=bearing(g,target)-g.yaw,k=dist(g,target)>1.79?1:0
    const leap=g.waves.some(w=>Math.abs(dist(g,w)-w.r)<1.64)||boss.state==='leap'
    tick(g,{x:Math.sin(a)*k,z:Math.cos(a)*k,strike:true,leap})
    tell()
  }
  assert.equal(boss.hp,0);go(p.tower,2.24);use('tower')
  for(let j=0;j<320;j++)tick(g,{})
  return g
}
export function fly(g=fresh(true),offset=0){
  for(let i=0;i<2500&&!g.outcome;i++){
    const p=track[g.gate+1]
    const delta=p.y+offset-g.alt
    tick(g,{z:1,leap:delta>.06,strike:delta<-.06})
  }
  return g
}
