import {height,mix} from './island.js'
import {Mesh,pose} from './mesh.js'
import {cableGates,cablePosition} from './events.js'
import {poseAt,sunRoad,sunChecks} from './roads.js'

// Both stations stand off the tarmac. The line crosses the switchbacks twice.
// Keep the track cable above the orchard, even at full load near the summit.
export const stations=[[144,48,2],[-127,79,195]]
const [low,high]=stations
const wire=new Mesh()
wire.rod(low,high,.09,'353045')
for(const [x,y,z] of stations){
 const ground=height(x,z)
 wire.post(x,ground-1,z,.67,y-ground+1,'425369',8,.45)
 wire.box(x,y-.18,z,2.5,.54,2.5,'1b3448')
 wire.box(x,y+.26,z,2.55,.35,2.55,'ff6833')
 wire.post(x,ground-.2,z,1.22,2.2,'e9d096',8,.98)
}
wire.seal()

function cabin(color){
 const m=new Mesh()
 m.box(0,-4.3,0,4.7,3.9,4.35,color)
 m.box(0,-3.91,0,4.8,1.87,4.44,'173451')
 m.box(0,-4.93,0,4.82,.18,4.46,'ffe9ae',5)
 for(const s of [-1,1]){
   for(const p of [-1.1,1.1]){
     m.box(s*2.41,-3.92,p,.11,1.86,.13,'f4c87d')
     m.box(p,-3.92,s*2.23,.12,1.86,.14,'f4c87d')
   }
   m.rod([s*1.65,-2.22,0],[s*.53,-.19,0],.12,'22293a')
 }
 m.box(0,-2.36,0,5.17,.37,4.74,color,5)
 m.box(0,-.17,0,2,.47,.61,'293045')
 m.box(0,-6.27,0,4.27,.27,3.88,'22293a')
 return m.seal()
}
const express=cabin('ff331a'),local=cabin('ffae38')
export function cableway(g,t,draw){
 draw(wire)
 const drawCar=(m,u)=>draw(m,pose(mix(low[0],high[0],u),mix(low[1],high[1],u),mix(low[2],high[2],u),-.62))
 if(g.race)drawCar(express,cablePosition(g))
 else{
   let u=.5-.49*Math.cos(t*.073)
   drawCar(local,.01+.47*u)
   drawCar(express,.52+.47*u)
 }
}

const sky='53ffe0',cream='fff9d7',ink='0d3953',gold='ffbf31'
function gateMesh({pose:[x,z,a],finish}){
 const m=new Mesh(), y=height(x,z), c=Math.cos(a),s=Math.sin(a)
 const P=(k,h,d=0)=>[x+k*c+d*s,y+h,z-k*s+d*c]
 const color=finish?gold:sky
 for(const n of [-1,1]){
   const v=9.55*n
   m.rod(P(v,-2.4),P(v,6.65),.21,ink)
   m.rod(P(v,1),P(v,6.68),.225,color,5)
   m.rod(P(v,6.6),P(n*8.18,8),.24,color,5)
   m.quad(P(v,3),P(v+1.4*n,3.44),P(v+1.4*n,6.6),P(v,6.6),ink)
   for(const h of [3.3,4.42,5.54]){
     m.quad(P(v,h,-.05),P(v+1.4*n,h+.47,-.05),P(v+1.4*n,h+.9,-.05),P(v,h+.43,-.05),color,5)
   }
 }
 m.rod(P(-8.3,8),P(8.3,8),.22,color,5)
 if(finish){
   for(let row=0;row<2;row++)for(let i=0;i<24;i++){
     const x=(i-12)*.66,y=6.5+row*.66
     m.quad(P(x,y),P(x+.66,y),P(x+.66,y+.66),P(x,y+.66),(row+i)%2?ink:cream,5)
   }
 }else{
   m.quad(P(-2,8),P(2,8),P(1.39,6.85),P(-1.39,6.85),ink)
   for(const n of [-1,1])m.quad(P(0,7.44,-.05),P(n*1.17,7.86,-.05),P(n*1.17,7.46,-.05),P(0,7.04,-.05),color,5)
 }
 // A line painted on the camber also reads when the arch is above the phone.
 function ground(k,d){
   const p=P(k,0,d)
   p[1]=height(p[0],p[2])+.072
   return p
 }
 for(let k=-9.5;k<9.5;k+=1)m.quad(ground(k,-.28),ground(k+1,-.28),ground(k+1,.28),ground(k,.28),color,5)
 return m.seal()
}
const arches=cableGates.map(gateMesh)

// Mark the useful handbrake window on the approach to Mill Slide.
function slideStripes(){
 const m=new Mesh()
 for(let i=0;i<3;i++){
   const [x,z,a]=poseAt(sunRoad,sunChecks[1]-24+i*2.65)
   const c=Math.cos(a),s=Math.sin(a)
   const P=(d,n,k)=>{
     const u=x+c*d*n+s*k,v=z-s*d*n+c*k
     return [u,height(u,v)+.082,v]
   }
   for(const side of [-1,1])for(let d=1.8;d<5.6;d+=1.9){
     m.quad(P(d,side,-.38),P(d+1.9,side,-.38),P(d+1.9,side,.38),P(d,side,.38),i===1?cream:sky,5)
   }
 }
 return m.seal()
}
const stripes=slideStripes()
export function routeMarkers(m,g,draw){
 if(!g.nav||g.finale||g.newView>=0||g.nav.offroad!=null&&g.nav.d>12)return
 if(g.race){
   for(let i=g.race.next;i<Math.min(g.race.next+2,arches.length);i++)draw(arches[i])
 }
 // Arrows stay fixed to the surface. Leave a clear patch right under the car.
 if(g.rally&&g.phase===1)draw(stripes)
 for(const [x,z,a,metres] of g.nav.arrows){
   if((g.rally&&metres>sunChecks[g.phase]+1)||g.race?.missed)continue
   if((x-g.x)**2+(z-g.z)**2<22)continue
   const c=Math.cos(a),s=Math.sin(a)
   const P=(k,d)=>{
     const u=x+c*k+s*d,v=z-s*k+c*d
     return [u,height(u,v,g.sky)+.165,v]
   }
   for(const side of [-1,1]){
     const k=side*1.19
     m.quad(P(k,-1.29),P(0,.21),P(0,.62),P(k,-.88),ink,5)
     m.quad(P(k,-.88),P(0,.62),P(0,1.43),P(k,-.07),sky,5)
   }
 }
}
