// Sample the production animation at 30 fps for Blender's editable timeline.
// All kit joints stay posed so artists can unhide any part of the Kit collection.
import {courierPose} from '../../game/moss-pose.js'
import {joints} from '../../game/moss-data.js'
const pose=courierPose()
const g={x:0,y:0,z:0,a:0,yaw:-Math.PI,step:0,vy:0,speed:0,lift:0,swing:0,hurt:0,job:{},
  tools:{needle:true,guard:true,cloak:true,bow:true}}
const sat=x=>Math.max(0,Math.min(1,x))
const smooth=x=>sat(x)**2*(3-2*sat(x))
const frames=[]
for(let i=0;i<=240;i++){
  const t=i/30
  // Two seconds of running with a small hop, then settle into the first pose.
  const phase=sat((t-4.48)/.79)
  g.lift=g.y=.386*4*phase*(1-phase)
  g.vy=(1-2*phase)*3.32
  g.speed=4.3*smooth((t-3.22)/.51)*smooth((6.68-t)/.72)
  g.step+=g.speed/30*3.34
  const cam={title:t<3.17,size:1}
  // Settle secondary motion by easing to the bind-facing idle clock.
  const base=t<=6.7?t:6.7+(t-6.7)*.34
  const m=Array.from(pose(g,base,cam))
  const face=Array.from(cam.expression)
  if(t>6.7){
    const u=smooth((t-6.7)/1.3)
    const init=frames[0]
    for(let k=0;k<m.length;k++)m[k]+=u*(init.m[k]-m[k])
    for(let k=0;k<4;k++)face[k]+=u*(init.face[k]-face[k])
  }
  frames.push({m,face})
}
process.stdout.write(JSON.stringify({names:Object.keys(joints),frames}))
