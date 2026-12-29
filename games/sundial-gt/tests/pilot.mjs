// Test driver. Provide the same throttle, steering and handbrake as a player.
// It cannot change the car, award a checkpoint, rewind or skip a physics step.
import {wrap,clamp,surface,paths,firstTrail} from '../game/island.js'
import {at,bearing,project,ribbon,guide,trailRoads} from '../game/roads.js'
import {DT,tick,newDrive} from '../game/drive.js'
import {light} from '../game/events.js'

// Plan an optional detour without changing what the player's map shows.
// Only accelerator, steering and brake inputs are replayed on the real car.
export function detourInputs(index,top=22){
  const main=trailRoads[index],spur=paths[firstTrail+2*index+1].p
  const q=project(main,...spur[0])
  const route=ribbon([...main.p.slice(0,q.i+1),...spur])
  const planner=newDrive('free',{},index)
  planner.nav={...guide(route),offroad:index,approach:0}
  return pilot(planner,{top,limit:70,record:true}).inputs
}

function speedPlan({p,s,length},top,lateral) {
  const limits=p.map((point,i)=>{
    const d=Math.min(12,s[i],length-s[i])
    if(d<2)return top
    const turn=wrap(bearing(point,at({p,s,length},s[i]+d))-bearing(at({p,s,length},s[i]-d),point))
    const gravel=surface(...point)===1
    return clamp(Math.sqrt(lateral*(gravel?.63:1)*d/(Math.abs(turn)+.0001)),5.9,top*(gravel?.82:1))
  })
  for(let i=p.length-2;i>=0;i--){
    limits[i]=Math.min(limits[i],Math.sqrt(limits[i+1]**2+2*5.3*(s[i+1]-s[i])))
  }
  return limits
}

export function pilot(g,{top=21,lateral=4.7,look=.9,slide=0,duration=.23,first=59,limit=360,step=6,driveOnly=false,record=false}={}) {
  const path=g.nav.route, speeds=speedPlan(path,top,lateral)
  let i=g.nav.i,maxError=0,lockStart=-1,peakSlip=0,crashes=g.hits,stamps=g.stamps
  const inputs=[],contacts=[],photos=[],trace=[]
  for(let frame=0;frame*DT<limit;frame+=step) {
    if(g.hits!==crashes){contacts.push([g.message,g.x,g.z,g.speed]);crashes=g.hits}
    if(g.stamps!==stamps){photos.push(g.lastStamp);stamps=g.stamps}
    if(g.finale||g.outcome||!g.nav||g.hits>4)break
    if(g.ready&&g.speed<.37){light(g);break}

    const q=project(path,g.x,g.z,i),v=g.speed,left=path.length-q.s
    i=q.i
    maxError=Math.max(maxError,q.d)
    peakSlip=Math.max(peakSlip,g.drift)
    const aim=at(path,q.s+Math.max(6.5,v*look))
    const a=wrap(bearing([g.x,g.z],aim)-g.a)
    const turn=clamp(a/((.27+1/(1+v*.51))*.81),-1,1)
    let target=speeds[i]
    if(g.rally){
      target=q.s<first?40:top
      if(left<56)target=Math.min(target,Math.sqrt(2*7.65*Math.max(0,left-.5)))
    }
    const delivery=['parcel','courier'].includes(g.run?.id)
    if(delivery&&left<85)target=Math.min(target,Math.sqrt(2*4.3*Math.max(0,left-2)))
    let gas=clamp((target-v)*.69+.13,-1,1)
    if(delivery&&left<4)gas=-1
    if(g.rally&&left<1.4&&v<2.3)gas=-1
    if(slide>0&&q.s>=slide&&lockStart<0)lockStart=g.t
    const input={turn,gas:driveOnly?1:gas,lock:lockStart>=0&&g.t<lockStart+duration||g.run?.id==='downhill'&&gas<-.2&&Math.abs(turn)<.3}
    if(record){
      inputs.push(input)
      if(frame%60===0)trace.push([g.t,q.s,g.x,g.z,v*3.6,g.drift*180/Math.PI,q.d,turn,gas,g.phase].map(a=>+a.toFixed(2)))
    }
    for(let n=0;n<step;n++)tick(g,input)
    g.events.length=0
  }
  return {inputs,contacts,photos,maxError,peakSlip,trace}
}
