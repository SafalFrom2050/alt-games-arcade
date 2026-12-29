// Project the actual moving dragon vertices, including the forked tail.
import {playerDragon} from '../game/drake.js'
import {camera} from '../game/daylight.js'
import {Mesh,min,max} from '../game/mesh.js'
import {depart,tick} from '../game/flight.js'
import {pilot} from './pilot.mjs'

export function rectangle(m,cam){
 let l=1,r=0,t=1,b=0
 const {eye,front,right,up,lx,ly}=cam
 const a=m.data
 for(let i=0;i<m.n*6;i+=6){
   const x=a[i]-eye[0],y=a[i+1]-eye[1],z=a[i+2]-eye[2]
   const d=x*front[0]+y*front[1]+z*front[2]
   const u=.5+.5*lx*(x*right[0]+y*right[1]+z*right[2])/d
   const v=.5-.5*ly*(x*up[0]+y*up[1]+z*up[2])/d
   l=min(l,u);r=max(r,u);t=min(t,v);b=max(b,v)
 }
 return {l,r,t,b}
}
export function survey(id,step=9,input=pilot){
 const g=depart(undefined,id),m=new Mesh()
 const summary=[844/390,16/9,4/3,390/844].map(ratio=>({ratio,clipped:0,worst:0,when:0,frames:0}))
 let climb=0,distance=0,actual=0
 for(let i=0;i<10300&&!g.outcome;i++){
   const y=g.y,z=g.z,x=g.x
   tick(g,input(g,i))
   actual=Math.hypot(g.x-x,g.y-y,g.z-z)
   climb=max(climb,Math.abs(y-g.y))
   distance=max(distance,actual)
   if(i%step===0){
     m.n=0
     playerDragon(m,g)
     for(const s of summary){
       const box=rectangle(m,camera(g,s.ratio))
       const radius=max(box.r,1-box.l,box.b,1-box.t)
       s.frames++
       if(radius>s.worst){s.worst=radius;s.when=g.elapsed}
       if(radius>1)s.clipped++
     }
   }
 }
 return {climb,distance,summary}
}
