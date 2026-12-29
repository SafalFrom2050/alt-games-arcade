import {objective,depart,DT,tick} from '../game/flight.js'
import {angle,clamp,hypot,atan2,abs} from '../game/mesh.js'

export function aim(g,p=objective(g)){
 const [x,y,z]=p
 const yaw=atan2(x-g.x,z-g.z),pitch=atan2(y-g.y,hypot(x-g.x,z-g.z))
 const error=angle(yaw-g.yaw)
 const turn=clamp(error*3.45-g.turn*.29,-1,1)
 return {turn,lift:clamp(pitch/1.105,-1,1)}
}
export function pilot(g){
 const a=aim(g)
 if(g.boss){
   a.fire=g.lock&&(!g.shield||g.id===7)&&g.heat<.9
   a.dash=g.shots.some(s=>hypot(s.pos[0]-g.x,s.pos[1]-g.y,s.pos[2]-g.z)<23)
 }
 if(g.id===0)a.dash=[0,4,8].includes(g.gate)
 if(g.id===1)a.dash=[0,4,8,13,16].includes(g.gate)
 if(g.id===4)a.dash=[0,3,7,10,14,17].includes(g.gate)
 if(g.id===5||g.id===8)a.fire=g.lock
 if(g.id===6){
   a.fire=[0,7,12].includes(g.gate)
   a.dash=[5,11].includes(g.gate)
 }
 return a
}
export function course(id,spec=pilot){
 const g=depart(undefined,id)
 for(let i=0;i<12000&&!g.outcome;i++){
   tick(g,spec(g))
   g.signals=[]
 }
 return g
}
export function keyboard(g){
 const input=pilot(g)
 const goal=aim(g)
 input.turn=abs(input.turn)<.076?0:Math.sign(input.turn)
 input.lift=abs(goal.lift-g.pitch/1.105)<.028?0:Math.sign(goal.lift-g.pitch/1.105)
 return input
}
