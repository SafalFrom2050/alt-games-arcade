// A passing coupe can challenge the driver without moving either car to a
// start grid. Build the course from the exact lane they are already on.
import {paths,nearest,wrap,clamp,mix} from './island.js'
import {ribbon,poseAt,at,project} from './roads.js'

const laps=new Map()
function lane(id){
 if(laps.has(id))return laps.get(id)
 const points=paths[id].p
 // The original coast road includes one repeated segment for smoothing.
 const end=points.findIndex(([x,z],i)=>i&&x===points[0][0]&&z===points[0][1])
 const line=ribbon(end<0?points:points.slice(0,end+1))
 line.loop=end>0
 laps.set(id,line)
 return line
}
export function meetRival(g){
 const q=nearest(g.x,g.z)
 if(q.d>=q.w||q.kind||g.air||g.contact>0||Math.abs(Math.cos(g.a-q.a))<.81)return null
 const path=lane(q.route),dir=Math.cos(g.a-q.a)>0?1:-1
 const available=dir===1?path.length-q.s:q.s
 const span=path.loop?920:Math.min(920,available-8)
 if(span<335)return null
 const points=[]
 for(let d=0;d<=span;d+=3){
  const s=q.s+d*dir
  points.push(at(path,path.loop?(s+path.length)%path.length:s))
 }
 return {line:ribbon(points),until:g.t+9,i:0}
}
export function nearbyRival(g){
 const attempt=g.challenger
 if(!attempt||g.t>attempt.until||g.nav||g.run||!g.log.traffic)return null
 const {line}=attempt
 const q=project(line,g.x,g.z,attempt.i)
 attempt.i=q.i
 if(q.d>9||q.s>line.length-245||Math.cos(g.a-poseAt(line,q.s)[2])<.56)return null
 const gap=4.8+Math.sin((attempt.until-g.t)*.82)*1.6
 return {line,s:q.s,gap,pose:poseAt(line,q.s+gap)}
}
export function duelEvent(g){
 const other=nearbyRival(g)
 if(!other)return null
 const {line,s,gap}=other
 const L=Math.min(line.length-s,420)
 const points=[]
 for(let u=0;u<L;u+=3)points.push(at(line,s+u))
 points.push(at(line,s+L))
 const track=ribbon(points)
 // Brake before corners and build speed on the straights. This plan is
 // fixed at the invitation. The rival never rubber-bands to the player.
 const level=Math.min(g.log.duels,5)
 const top=21+level*1.48,traction=(4.3+level*.24)*(1-g.climate.rain*.23)
 const cap=track.s.map(d=>{
  const span=Math.min(7,d,track.length-d)
  if(span<2)return top
  const turn=Math.abs(wrap(poseAt(track,d+span)[2]-poseAt(track,d-span)[2]))
  return clamp(Math.sqrt(traction*span*2/(.0001+turn)),7.4,top)
 })
 for(let i=cap.length-2;i>=0;i--)cap[i]=Math.min(cap[i],Math.sqrt(cap[i+1]**2+9*(track.s[i+1]-track.s[i])))
 const plan=[gap]
 let v=Math.min(cap[0],Math.max(g.speed*.88,4)),i=0
 while(plan.at(-1)<track.length){
  const d=plan.at(-1)
  while(i<track.s.length-2&&track.s[i+1]<d)i++
  v=Math.min(cap[i],v+.47)
  plan.push(Math.min(track.length,d+v*.1))
 }
 return {name:'Rolling duel',id:'duel',mode:'Roadside',task:'Beat the pink coupe',track,plan,
  limit:(plan.length-1)*.1,weather:g.climate.weather,hour:g.climate.hour,pay:90+level*12}
}
export function rivalProgress(r){
 const frame=r.time*10,i=Math.floor(frame)
 const plan=r.event.plan
 return i>=plan.length-1?plan.at(-1):mix(plan[i],plan[i+1],frame-i)
}
