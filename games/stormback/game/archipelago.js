import {sin,cos,min,max,clamp,floor,spine,spot,PI} from './surf.js'
import {frame,add,lerp} from './gl.js'
import city from './islands.js'
export const landmarks=['harbor','garden','mill','forge','ice','atoll','archive','sun']
export function world(m,fx,g,cam,title,low){
 const {t,s,path}=g,zone=path.zone??[0,4,3][path.level],end=path.end-s
 const prop=(id,p,rot=0,k=1,pose=null,roll=0,lite=low)=>{
   if(id!=='portico'&&id!=='shrine'&&id!=='ray'){
     // Reserve an unobstructed tube for the camera. The moving surface and a
     // near tower can otherwise cross when the two branches rise or dive.
     const sign=p[0]<spine(p[2],0,path.level).x?-1:1
     const c=spine(p[2],0,path.level),relative=(p[0]-c.x)*sign
     const radius=({sun:28,archive:18,garden:18,harbor:24,junk:12,crag:16,ice:24,mill:16,atoll:18,forge:21}[id]||18)*k
     const limit=radius+30
     if(relative<limit)p[0]+=sign*(limit-relative)
   }
   m.models.push({model:city[id],frame:frame(p,rot,0,roll,k),pose,low:lite})
 }
 const arch=(z,h=0)=>prop('portico',spot(z,0,t,path,h))
 const leg=path.id||0
 // Fixed landmarks in cloud space. The moving serpent passes between them.
 for(let j=floor((s-40)/56);j<=(s+275)/56;j++){
   const z=j*56+16,d=z-s,a=(j+leg)%2?1:-1
   if(d<-21||title&&d<48)continue
   const type=landmarks[zone],major=(j+leg)%3!==0
   const geo=spine(z,0,path.level).ground
   const p=[(geo?.x||0)+a*(zone>5?72+7*cos(j*2.37):57+8*cos(j*2.37)), (geo?.y||0)-16+13*sin(j*2.311+leg)+1.2*sin(t*1.3+j),z]
   const scale=1.13+.36*cos(j*4.3)
   prop(major?type:zone===0?'garden':zone===5?'ice':'crag',p,-.33*a+j*.3,scale,{windmill:[0,0,t*1.17+j]},0,low||d>115)
   if(!low||d<154){
     prop((j+leg)%3===1?type:zone===3?'forge':zone===7?'archive':zone===1?'mill':'crag',[(geo?.x||0)-a*(71+13*sin(j*2.14)),(geo?.y||0)+9+29*cos(j*2.11),z+26],j,1.6+.66*sin(j*7.6),{windmill:[0,0,t+j]},0,true)
   }
   if(d>5&&d<171&&(j+leg)%2===0){
      const ship=[(geo?.x||0)-a*(39+6*sin(t*.32+j)),(geo?.y||0)+8+13*cos(j*.77)+2*sin(t+j),z-18*sin(j+t*.31)]
      prop('junk',ship,.68*a+j,.66+.34*cos(j*4),null,.094*sin(t*1.55+j))
   }
   if(!title&&!path.story&&d>0&&d<160&&end>190&&j%6===2)arch(z)
 }
 if(!title&&end<266&&end>0)for(const a of [-1,1]){
    prop(landmarks[zone],add(spot(path.end+26,0,t,path),[43*a,-15,0]),a*.44,2.1,{windmill:[0,0,t]})
 }
 if(!low||title||g.air)for(let i=0;i<(low?2:5);i++){
   const a=i%2?1:-1,f=(t*.64+i*.11)%1
   const p=add(cam.eye,[a*(15+i+4*cos(i+t)),4+sin(i-t)*5,18+((i*24+99-t*11%99)%99)])
   prop('ray',p,.48*sin(i+t*.4),.58,{wing1:f,'wing-1':f},.3*cos(i+t))
 }
 if(!title&&end<245){
   const o=spot(path.end,0,t,path)
   if(path.story)o[2]+=4.7
   prop('shrine',o,0,1,{bell:clamp((g.outro||0)*.79)})
   fx.glow(cam,add(o,[0,6,-2.5]),5.4,5.4,0xfa7716)
 }
}
export function vanes(m,g,stop,low){
 const {path,t,s}=g
 const interval=low?22:18
 for(let i=floor((s-12)/interval);i*interval<min(stop,s+138);i++)for(const a of [-1,1]){
    const z=i*interval+a*3+sin(i*13)*3
    const c=spine(z,t,path.level),p=spot(z,a*1.22,t,path,-.68)
    if(c.ground?.span>.09||z>path.end-31)continue
    const size=.69+.22*sin(i*2.78)+.44*(i%3===0)
    const F=frame(p,0,.18*sin(i+t*1.33),(.29*sin(i+t*2)-.14)*a,size)
    m.models.push({model:city.plume,frame:(x,y,z)=>F(x*a,y,z),low:low||z-s>65})
 }
}
