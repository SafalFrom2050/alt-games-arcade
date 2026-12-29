import {newGame,tick} from '../game/voyage.js'
import {defaults,maxHull} from '../game/log.js'
import {jobGoal,tales} from '../game/expeditions.js'
import {repair} from '../game/battle.js'
import {clamp,bearing,distance,wrap} from '../game/sea.js'
import {pathToFileURL} from 'node:url'

// A slow, sampled helmsman for both node and real pointer tests. Does not
// change position, clock, rewards or enemies. No knowledge of RNG or wind.
export function commands(s){
  const {goal,kind,hp,max,trim,cool,danger,rum}=s
  if(!goal||s.clock<0||s.outcome)return {}
  const gap=distance(s,goal),rel=wrap(bearing(s,goal)-s.a)
  const steer=err=>clamp(err*2.3-s.yaw*.22,-1,1)
  let turn=steer(rel),sail=2,fire=false,boost=false
  if(goal.foe){
    if(gap<104){
      sail=0;turn=0;fire=true
      if(danger){
        fire=false;sail=2
        boost=true
      }
    }else if(Math.abs(rel)>1.4)sail=0
  }else if(kind==='light'||kind==='crab'){
    if(gap<40)sail=1
    if(gap<18)sail=0
  }else if(kind==='stealth'&&s.seen)sail=1
  else if(kind==='race'||kind==='eruption'){
    boost=gap>49&&Math.abs(rel)<.12
  }
  if(kind==='escort'&&!goal.foe&&gap<18)sail=0
  if(kind==='tow'&&s.crossed){turn=0;sail=1}
  return {trim:sail,turn,fire,boost,repair:hp<max*.58&&rum>0}
}
export function read(g){
  const p=g.p,j=g.job,goal=jobGoal(g)
  return {x:p.x,z:p.z,a:p.a,trim:p.trim,speed:p.speed,yaw:p.yaw,hp:p.hp,max:maxHull(g.b),rum:g.b.rum,cool:p.cool,
    goal:goal&&{x:goal.x,z:goal.z,foe:g.foes.includes(goal)},kind:j.kind,clock:g.clock,outcome:g.outcome,
    seen:j.watch.some(w=>w.seen),danger:g.foes.some(e=>e.charge?.t<0),crossed:j.nodes[j.index]?.crossed}
}
export function play(id,book=defaults(),sample=13,trace=false){
  const g=newGame(book,'tale-'+id)
  for(let i=0;!g.outcome&&i<7500;i+=sample){
    const s=read(g),input=commands(s)
    if(trace&&i%(sample*6)===0)console.log(g.clock.toFixed(2),g.job.index,g.p.x.toFixed(0),g.p.z.toFixed(0),g.p.hp,g.p.trim,g.p.speed.toFixed(1),s.goal?distance(g.p,s.goal).toFixed(0):'-',g.foes.map(e=>e.hp),g.job.search.toFixed(2),g.job.boat?.hp)
    if(input.repair)repair(g)
    for(let j=0;j<sample&&!g.outcome;j++)tick(g,input)
  }
  return g
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  for(const q of tales)if(!process.argv[2]||+process.argv[2]===q.id){
    const g=play(q.id,defaults(),+(process.argv[3]||13),!!process.argv[2])
    console.log(q.id,q.kind,g.outcome,g.job.index,g.clock.toFixed(1),g.p.hp,g.p.x.toFixed(0),g.p.z.toFixed(0))
  }
}
export function guideBell(d){
  const sign=d.outward?1:-1
  const next=d.gates.filter(g=>(g.z-d.z)*sign>=-20).sort((a,b)=>(a.z-b.z)*sign)[0]
  const x=next?next.x:d.outward?d.goal:180
  const mine=d.mines.find(m=>!m.spent&&(m.z-d.z)*sign<41&&(m.z-d.z)*sign>-19)
  if(!mine||Math.abs(x-mine.x)>43)return x
  return Math.max(46,Math.min(313,mine.x+(x<mine.x?-58:58)))
}
