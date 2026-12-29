import {step,choose,newGame,duel} from '../game/game.js'
import {destination,shielded} from '../game/missions.js'
// A route through two blocks, any local objectives and the landmark.
// The driver supplies only stick and action inputs to the real simulation.
export function pilot(g){
  const p=g.p
  let goal
  const phase=g.boss?'boss':p.stage>=3&&shielded(g)?'objectives':p.stage>=4&&!g.mark.dead?'mark':p.z>6&&p.stage<2?'lane':'blocks'
  if(phase==='objectives')goal=destination(g)
  if(phase==='boss')goal=g.boss
  if(phase==='mark')goal=g.mark
  if(phase==='lane')goal={x:0,z:-45}
  if(!goal){
    let cost=Infinity
    for(const o of g.objects){
      if(o.dead||o.min>p.stage||o.food<3||o.type==='copter'||o.type==='node')continue
      const d=Math.hypot(p.x-o.x,p.z-o.z)
      const n=(d+1)/(o.food**.61)
      if(n<cost){goal=o;cost=n}
    }
  }
  if(!goal)goal=g.mark
  if((g.city>=2||g.circuit)&&g.boss){
    const line=g.warnings.find(w=>w.o===g.boss&&w.type==='lane'&&w.t>.08)
    if(line){
      const a=Math.atan2(line.x-line.sx,line.z-line.sz)
      const nx=Math.cos(a),nz=-Math.sin(a)
      const side=(p.x-line.sx)*nx+(p.z-line.sz)*nz
      const sign=side<0?-1:1
      if(Math.abs(side)<line.r+p.size*.29+4)return {x:nx*sign,z:nz*sign,fling:true,power:true}
      return {power:true,stomp:true}
    }
    const wave=g.warnings.find(w=>w.o===g.boss&&w.type==='wave')
    if(wave){
      const d=Math.hypot(wave.x-p.x,wave.z-p.z)
      const eta=wave.D-wave.t+d/(wave.speed||36)
      if(eta>.02&&eta<1.28)return {power:true,stomp:eta<.29}
    }
  }
  const x=goal.x-p.x,z=goal.z-p.z,n=Math.max(1,Math.hypot(x,z))
  return {x:x/n,z:z/n,stomp:true,fling:g.time>4&&g.time%.95<.12,power:true}
}
export function duelRoute(power,previous=null,gift=0,driver=pilot){
  const g=duel(power,0,previous,gift),inputs=[]
  for(let i=0;i<5200&&!g.end;i++){
    if(i%12===0)inputs.push(driver(g))
    step(g,inputs.at(-1));g.events.length=0
  }
  return {g,inputs}
}
export function drive(city,power=0){
 const g=newGame(city)
 let pick=0,resume=0
 const stages=[],inputs=[],marks=[]
 for(let i=0;i<15500&&!g.end;i++){
   if(g.mutation){choose(g,power);pick=inputs.length;resume=i%12}
   if(i%12===0||!inputs.length)inputs.push(pilot(g))
   step(g,inputs.at(-1));g.events.length=0
   stages[g.p.stage]??=g.time.toFixed(1)
   if(g.time>marks.length*6)marks.push([g.p.x.toFixed(1),g.p.z.toFixed(1),g.p.stage,g.p.hp,g.p.meal.toFixed(0),g.mark.hp,g.boss?.hp])
 }
 return {g,stages,inputs,marks,pick,resume}
}
