// Roadside life is evaluated from the drive clock. Menus freeze ferries,
// rivals, traffic, racing ghosts and parcel drops together.
import {TAU,clamp,mix,wrap,height,landHeight,paths,nearest,skyway} from './island.js'
import {Mesh,pose,local,tint,blend,identity} from './mesh.js'
import {ribbon,poseAt,destinations,found} from './roads.js'
import {road,calendar,activeMeet,meets,salvage,garageSites,speedTraps,barriers,runTarget,echoAt,discovered,isEscape} from './voyage.js'
import {regions,regionAt,convoyColors} from './archipelago.js'
import {nearbyRival} from './rolling.js'
import {fords,floodLevel,fordDepth} from './voyage.js'
import {summitTrack,highRail,underCover} from './passages.js'
import {apparitions} from './apparitions.js'
const dark='111829',glass='335279',cream='fff0c4',chrome='b5cfde',mint='42ffce',red='fa392b',gold='ffbc26',pink='ff438f',blue='3396f2',ice='72eaff'
const shade=(x,y,z)=>[x,height(x,z)+y,z]
const range=(g,x,z)=>Math.hypot(g.x-x,g.z-z)
const lane=(q,b)=>[q[0]+Math.cos(q[2])*b,q[1]-Math.sin(q[2])*b,q[2]]
const cars=new Map()
const tarmac=ribbon(paths[0].p)
const carsByArea=['', 'rim','bay','coast','basin']
function silhouette(color,type){
 const key=color+type
 if(cars.has(key))return cars.get(key)
 if(type==='bike'){
  const bike=new Mesh()
  for(const dir of [-1,1]){
   const z=dir*.689
   bike.tube([-.128,.314,z],[.128,.314,z],.325,.325,dark,12)
   bike.tube([-.136,.314,z],[.136,.314,z],.213,.213,chrome,10)
   bike.rod([0,.318,z],[0,.774,z*.69],.075,chrome)
   bike.rod([0,.728,-.2],[dir*.22,.522,.14],.11,dark)
   bike.rod([dir*.22,.522,.14],[dir*.23,.22,-.11],.093,dark)
   bike.rod([dir*.205,1.291,.023],[dir*.292,1.05,.47],.074,color)
  }
  bike.box(0,.56,-.06,.41,.37,1.01,dark)
  bike.box(0,.742,.011,.473,.203,1.265,color)
  bike.box(0,1.025,.49,.655,.073,.178,dark)
  bike.box(0,.962,.578,.32,.196,.089,cream,5)
  bike.box(0,.679,-.73,.294,.19,.145,red,5)
  bike.tube([0,.793,-.18],[0,1.353,.073],.172,.25,color,8)
  bike.post(0,1.364,.117,.204,.255,cream,9,.189)
  bike.post(0,1.613,.117,.189,.089,cream,9,.105)
  bike.box(0,1.539,.239,.345,.114,.185,dark,2)
  cars.set(key,bike.seal())
  return bike
 }
 const m=new Mesh(),bus=type==='bus',van=type==='post'||type==='van',echo=type==='echo'
 const wide=bus?1.17:van?.994:.937,len=bus?3.98:van?2.14:2.09,cap=bus?2.83:van?2.07:1.319
 const k=echo?5:0
 m.box(0,.469,0,wide*1.93,.514,len*1.93,color,k)
 m.box(0,.742,0,wide*2,.293,len*1.908,color,k)
 m.box(0,.243,0,wide*1.71,.21,len*2,dark)
 if(van||bus){
  m.box(0,cap/2+.342,-.118,wide*1.899,cap-.842,len*2-.48,van?cream:color)
  m.box(0,cap-.39,0,wide*1.92,.549,len*2-.575,dark,2)
  m.box(0,cap-.079,-.081,wide*1.95,.226,len*2-.381,cream)
  m.box(0,1.073,-.111,wide*1.922,.184,len*2-.393,van?'056079':chrome)
  if(type==='post'){
   m.box(0,2.153,1.04,.88,.166,.374,gold,5)
   m.box(0,1.006,-len-.01,.8,.398,.046,cream)
   for(const b of [-1,1])m.rod([0,.94,-len-.04],[b*.38,1.226,-len-.04],.034,'056079')
  }
 }else{
  const A=(b,s)=>[b*.831,.879,1.146*s-.146],B=(b,s)=>[b*.681,cap,.553*s-.18]
  for(const b of [-1,1]){
   m.quad(A(b,-1),A(b,1),B(b,1),B(b,-1),glass,echo?k:2)
   m.quad(A(-1,b),A(1,b),B(1,b),B(-1,b),dark,echo?k:2)
   m.rod(A(b,1),B(b,1),.048,color,k)
   m.rod(A(b,-1),B(b,-1),.07,color,k)
   m.box(.955*b,.923,.427,.174,.115,.13,color,k)
  }
  m.box(0,cap,-.171,1.42,.076,1.19,color,k)
  if(type==='duel')m.box(0,1.038,-1.833,1.987,.092,.335,dark)
 }
 for(const b of [-1,1]){
  for(const s of [-1,1]){
   const z=s*len*.628,x=b*wide
   m.tube([x*.75,.327,z],[x,.327,z],.342,.342,dark,10)
   m.tube([x,.327,z],[x*1.018,.327,z],.222,.222,echo?ice:chrome,8,echo?5:4)
  }
  m.box(b*wide*.661,.697,len*.966,.42,.151,.138,'fff4c5',5)
  m.box(b*wide*.673,.723,-len*.978,.434,.14,.126,type==='post'?gold:echo?ice:red,5)
 }
 m.box(0,.504,-len*.987,.487,.143,.074,cream)
 m.box(0,.551,len*.979,.71,.172,.101,dark)
 if(echo)for(let j=8;j<m.data.length;j+=9)m.data[j]=12.014
 cars.set(key,m.seal())
 return m
}
function auto(draw,g,q,color,type='saloon',ghost=false){
 const [x,z,a]=q,d=range(g,x,z)
 if(d>258||d<2.61&&type!=='post')return
 const s=Math.sin(a),c=Math.cos(a),y=height(x,z,g.sky)
 const floor=(b,k)=>height(x+b*c+k*s,z-b*s+k*c,g.sky)
 const p=(floor(0,1.34)-floor(0,-1.34))/2.68,r=(floor(.83,0)-floor(-.83,0))/1.66
 draw(silhouette(color,type),pose(x,y+.06,z,a,p,r),ghost)
}
function convoy(draw,g,r){
 for(const p of g.peers||[]){
  if(range(g,p.x,p.z)<2.8||p.sky!==g.sky)continue
  draw(silhouette(convoyColors[p.tone],'duel'),pose(p.x,p.y+.05,p.z,p.a,p.p,p.r))
 }
}
function cruise(draw,g,t){
 const i=regionAt(g.x,g.z)
 const routes=[i?road(carsByArea[i]):tarmac]
 if(i===2)routes.push(road('metro'),road('crown'))
 for(const [k,track] of routes.entries()){
  const L=track.length,n=k?5:11
  for(let j=0;j<n;j++){
   const dir=j%2===0?-1:1
   const dist=(L*4+L*(j+.3)/n+dir*(t*(12+j%4*2.25)+31*i))%L
   const q=poseAt(track,dist)
   if(range(g,q[0],q[1])>220)continue
   const p=lane(q,dir*(k?2.81:2.23))
   if(dir<0)p[2]+=Math.PI
   const style=j%5===2?'bike':i===2&&j%4===1?'bus':j%6===3?'van':j%3?'saloon':'duel'
   auto(draw,g,p,[cream,'e75033','65a88e','4793df','7b82aa',gold][(j+i+k)%6],style)
  }
 }
 const challenger=nearbyRival(g)
 if(challenger)auto(draw,g,lane(challenger.pose,-2.56),pink,'duel')
}
function pole(m,x,y,z,color,symbol,t){
 m.box(x,y+1.23,z,.121,3.88,.12,dark)
 m.box(x,y+2.31,z,.152,1.7,.159,color,5)
 m.post(x,y+3.2,z,.62,.92,dark,8,.62)
 m.post(x,y+3.82,z,.67,.184,color,8,.67,5)
 if(symbol)m.post(x,y+4.55+.14*Math.sin(t*2),z,.035,.55,color,4,.41,5)
}
function roadside(m,draw,g,t){
 for(const site of garageSites){
  const [x,z]=site.point
  if(range(g,x,z)>112||site.region===0)continue
  const q=nearest(x,z)
  const b=lane([q.x,q.z,q.a],q.w+5.444)
  const y=height(b[0],b[1])
  const col=g.log.garages&1<<site.region?mint:gold
  pole(m,b[0],y,b[1],col,true,t)
 }
 for(const mnt of meets){
  const [x,z]=mnt.p
  if(range(g,x,z)>149||!activeMeet(g,mnt))continue
  const q=nearest(x,z)
  for(let i=-2;i<=2;i++){
   const [u,v,a]=lane([q.x+Math.sin(q.a)*3.3*i,q.z+Math.cos(q.a)*3.3*i,q.a],-q.w-3.18)
   if(nearest(u,v).d<q.w+.77||height(u,v)<.78)continue
   auto(draw,g,[u,v,a+1.22],[gold,'9e6aea',pink,blue,mint][i+2],i?'saloon':'duel')
  }
  const [X,Z]=lane([x,z,q.a],-(q.w+4.51))
  pole(m,X,height(X,Z),Z,pink,true,t)
 }
 for(const d of salvage){
  const [x,z]=d.p
  if(discovered(g.log,d.car)||range(g,x,z)>184)continue
  const q=nearest(x,z),y=height(x,z)
  auto(draw,g,[x,z,q.a+.27],'94634f','rust')
  const root=pose(x,y,z,q.a+.27),P=(u,h,v)=>local(root,u,h,v)
  for(const b of [-1,1]){
   m.quad(P(b*1.1,.375,-1.46),P(b*.72,1.49,-.76),P(b*.73,1.48,.59),P(b*1.023,.729,1.673),'488782')
   m.quad(P(0,1.483,-.79),P(b*.72,1.49,-.76),P(b*.73,1.48,.59),P(0,1.49,.59),'599e8f')
  }
  m.post(x,y+2.26+.23*Math.cos(t*2),z,.03,.71,gold,4,.49,5)
  m.post(x,y+2.97+.23*Math.cos(t*2),z,.49,.71,cream,4,.03,5)
 }
 for(const e of calendar){
  const [x,z,a]=poseAt(e.track,0)
  if(e.id==='hour'||range(g,x,z)>128||e.id==='market')continue
  const q=nearest(x,z)
  const [u,v]=lane([x,z,a],q.w+1.95)
  const color=g.log.records[e.id]?mint:gold
  const P=(b,h,k)=>[u+b*Math.cos(a)+k*Math.sin(a),height(u,v)+h,v-b*Math.sin(a)+k*Math.cos(a)]
  m.rod(P(0,-.25,0),P(0,4.41,0),.062,dark)
  for(let k=0;k<4;k++)for(let j=0;j<3;j++){
   const p=(v,w)=>P(v*.43,4.39-w*.405,.23*Math.sin(t*3+v*1.3))
   m.quad(p(k,j),p(k+1,j),p(k+1,j+1),p(k,j+1),(j+k)%2?dark:color,5)
  }
 }
 for(let i=0;i<speedTraps.length;i++){
  const [x,z]=speedTraps[i]
  if(range(g,x,z)>170)continue
  const q=nearest(x,z),col=g.log.stunts&1<<i?mint:'ff5937'
  for(const side of [-1,1]){
   const [u,v]=lane([x,z,q.a],(q.w-.61)*side),y=height(u,v)
   m.box(u,y+.74,v,.157,1.74,.16,cream)
   m.box(u,y+1.74,v,.451,.616,.45,dark)
   m.box(u,y+1.899,v,.49,.159,.49,col,5)
  }
 }
}
function railway(m,draw,g,t){
 if(g.z>1060){
  const pos=g.run?.id==='summit'?runTarget(g):(t*17+290)%(summitTrack.length+236)-97
  for(let j=0;j<4;j++){
   const u=pos-13.3*j
   if(u<0||u>summitTrack.length)continue
   const [x,y,z,a]=highRail(u)
   if(range(g,x,z)>400)continue
   const pitch=(highRail(Math.min(u+6,summitTrack.length))[1]-highRail(Math.max(0,u-6))[1])/12
   draw(train(j),pose(x,y,z,a,pitch))
  }
 }
 if(g.x<745)return
 const rail=road('metro')
 const express=g.run?.id==='express'
 const s=express?runTarget(g):(t*24+378)%(rail.length+451)-149
 for(let j=0;j<6;j++){
  const position=s-j*13.3
  if(position<0||position>=rail.length-2)continue
  const [x,z,a]=lane(poseAt(rail,position),11)
  if(range(g,x,z)>462)continue
  draw(train(j),pose(x,20.24,z,a))
 }
}
const rollingStock=[]
function train(id){
 if(rollingStock[id])return rollingStock[id]
 const m=new Mesh()
 m.box(0,1.94,0,3.79,3.81,12.76,cream)
 m.box(0,.61,0,4.03,.84,12.86,'322657')
 m.box(0,1.24,0,3.94,.44,12.89,pink,5)
 m.box(0,2.41,0,3.92,1.43,12.879,dark)
 for(let j=0;j<6;j++)m.box(0,2.43,5.23-j*2.08,3.968,1.07,1.62,j%3===0?'ffb45b':'ffe9aa',5)
 m.box(0,3.843,0,3.882,.318,12.86,'5f6493')
 m.box(0,4.141,0,2.91,.336,6.34,glass)
 for(const b of [-1,1]){
  m.box(0,2.4,6.44*b,3.28,1.173,.121,glass,2)
  m.box(0,2.432,6.505*b,1.46,.421,.043,gold,5)
  for(const d of [-1,1])m.box(d*1.45,1.05,b*6.521,.493,.41,.164,b>0?cream:red,5)
 }
 return rollingStock[id]=m.seal()
}
const ferryPorts=[[-489,148,-1.63],[-119,967,Math.PI],[964,203,-1.04],[-964,-43,1.5],[117,-959,.41]]
let ship
function ferry(){
 if(ship)return ship
 const m=new Mesh()
 m.box(0,.41,0,16,5,52,'263650')
 m.box(0,2.91,0,16.2,1.88,52.2,'dc4321')
 m.box(0,4.35,0,16.5,1.23,52.36,cream)
 m.box(0,6.3,-2,14.4,3.18,40,cream)
 m.box(0,7.1,-2,14.6,1.42,40.3,'17324a')
 m.box(0,9.33,-3,13.2,1.81,31,cream)
 m.box(0,10.84,9,14.21,1.27,7.32,'33579a')
 m.box(0,11.68,9,14.71,.78,7.88,cream)
 m.post(0,11.94,9,.236,9,cream)
 m.post(0,20.94,9,.65,.71,red,8,.66,5)
 for(let b of [-1,1]){
  for(let i=-8;i<=8;i++)m.box(b*7.29,7.16,i*2.35-2,.19,.865,1.298,'faefa6',14)
  m.box(5.94*b,10,-12,1.53,7.57,3.192,'344267')
  m.box(5.94*b,13.543,-12,1.61,1.9,3.37,'e54d25')
 }
 return ship=m.seal()
}
function harbour(m,draw,g,t){
 for(let i=0;i<ferryPorts.length;i++){
  const [x,z,a]=ferryPorts[i]
  if(range(g,x,z)>600)continue
  const race=g.run?.id==='ferry'&&i===0
  const dist=race?clamp((g.run.time-48)/15)**2*116:(1-Math.cos(t*.053+i))**2*67
  const p=pose(x+Math.sin(a)*dist,.3*Math.sin(t*.75+i),z+Math.cos(a)*dist,a,0,Math.sin(.96*t)*.012)
  draw(ferry(),p)
  for(const side of [-1,1])for(let k=0;k<7;k++){
   const u=9+Math.sin(k+t)*1.08+k*1.61,v=-18-k*5
   m.tri(local(p,u*side,.65,v),local(p,(u+3)*side,.54,v-4),local(p,(u-1)*side,.58,v-3),'8adee7')
  }
 }
}
let plane
function aircraft(m,draw,g,t){
 const area=regionAt(g.x,g.z),region=regions[area]
 const a=t*.032+area*1.71
 const x=region.x+Math.sin(a)*503,z=region.z+Math.cos(a)*330
 const y=(area===1?227:141)+49*Math.sin(a*1.7)
 if(!plane){
  const p=new Mesh()
  p.tube([0,0,-8],[0,0,5],.33,1.14,cream,10)
  p.tube([0,0,5],[0,0,7.4],1.14,.12,red,10)
  p.box(0,.91,2,1.61,1.09,3.71,'39618c',2)
  p.tri([0,0,-7.8],[0,3.47,-6.9],[0,0,-3.4],red)
  for(let b of [-1,1]){
   p.quad([0,0,2],[b*11,.54,.51],[b*11,.54,-1.15],[0,0,-2.24],cream)
   p.box(b*9.44,.476,-.366,2.86,.14,1.626,red)
   p.tri([0,.24,-7.88],[b*4.93,.28,-7.12],[0,.27,-4.83],cream)
   p.box(b*11,.52,-.116,.274,.23,.659,b<0?red:mint,5)
   p.tube([b*3.9,0,-1.19],[b*3.9,0,2.25],.51,.47,red)
  }
  plane=p.seal()
 }
 draw(plane,pose(x,y,z,Math.atan2(Math.cos(a)*503,-Math.sin(a)*330),.052,.216))
}
function gateVisuals(m,draw,g,t,balloons,cam){
 const r=g.run
 if(!r||g.outcome)return
 const end=r.gates.length-1
 for(let i=r.next;i<=Math.min(end,r.next+1);i++){
  const gate=r.gates[i],drop=r.id==='hunter'&&gate.check
  const [x,z,a]=lane(gate.pose,gate.side)
  if(range(g,x,z)>325)continue
  const y=height(x,z,g.sky),last=i===end
  const park=last&&(r.id==='courier'||r.id==='parcel')
  const col=g.sky?gold:drop||last?gold:mint
  const P=(b,h,k=0)=>{
   const u=x+b*Math.cos(a)+k*Math.sin(a),v=z-b*Math.sin(a)+k*Math.cos(a)
   return [u,height(u,v,g.sky)+h,v]
  }
  if(park){
   for(let j=0;j<48;j++){
    const pt=(a,d)=>P(Math.sin(TAU*a/48)*d,.14,Math.cos(TAU*a/48)*d)
    m.quad(pt(j,8.57),pt(j,9.08),pt(j+1,9.08),pt(j+1,8.57),j%3?gold:cream,5)
   }
   m.post(x,y+3.045+.25*Math.sin(t*2),z,.04,1.46,gold,5,1.02,5)
   continue
  }
  const w=g.sky?7.8:drop?3.75:underCover(x,z)?6.65:9.78
  if(drop||g.sky){
   const point=(j,d)=>[x+Math.cos(a)*d*Math.sin(TAU*j/48),y+.45+d*Math.cos(TAU*j/48),z-Math.sin(a)*d*Math.sin(TAU*j/48)]
   for(let j=0;j<48;j++){
    m.quad(point(j,w-.154),point(j,w+.142),point(j+1,w+.142),point(j+1,w-.154),j%9===1?cream:col,5)
    if(g.sky&&j%3===0)m.rod(point(j,w+.14),point(j,w+.54),.058,cream,5)
   }
   if(drop){
    const dy=y+1.36+.29*Math.sin(t*3.28)
    m.box(x,dy,z,1.52,1.24,1.51,'f58121')
    m.box(x,dy,z,.273,1.263,1.541,cream)
    m.box(x,dy,z,1.554,1.284,.228,cream)
   }
  }else{
   for(const b of [-1,1]){
    const d=b*Math.min(w-.68,last?8.97:8.52)
    const p=P(d,0)
    m.box(p[0],p[1]+2.58,p[2],.275,6.97,.263,dark)
    m.box(p[0],p[1]+2.94,p[2],.311,5.866,.301,col,5)
    m.quad(P(d,2.76),P(d,6.23),P(d-b*1.18,6.23),P(d-b*1.18,3.73),col,5)
    m.quad(P(d,3.9),P(d,4.8),P(d-b*1.2,5.69),P(d-b*1.2,4.82),dark)
   }
   if(last||gate.check){
    m.rod(P(-9,6.35),P(9,6.35),.19,col,5)
    for(let j=-9;j<9;j+=1)m.quad(P(j,6.24),P(j+1,6.24),P(j+1,5.67),P(j,5.67),j%2?dark:cream,5)
   }
  }
  for(let k=-w;k<w-.1;k+=1){
   const n=Math.min(w,k+1)
   m.quad(P(k,.123),P(n,.123),P(n,.123,.49),P(k,.123,.49),Math.trunc(k)%2===0&&last?cream:col,5)
  }
 }
 if(r.id==='hunter'){
  const [x,z,a]=poseAt(r.event.track,clamp(g.nav.s+94,94,r.event.track.length))
  const [u,v]=lane([x,z,a],(cam.aspect>1.1?29:12)*Math.cos(t*.25))
  balloons(m,t,cam,[[u,height(x,z)+(cam.aspect>1.1?27:38),v,8,1]])
 }
 if(r.id==='market')for(const hazard of barriers(r)){
  if(hazard.used)continue
  const [x,z]=hazard.p,y=height(x,z)
  m.box(x,y+.131,z,1.266,.251,1.212,dark)
  m.post(x,y+.22,z,.636,1.23,'ff4e22',8,.11,5)
  m.post(x,y+.716,z,.451,.38,cream,8,.287,5)
 }
}
// Cache the lava paths against the fixed terrain once. Leave the actual
// road clear and animate just the highlights over the moving clock.
let magma
function lavaPaths(){
 const mesh=new Mesh(),spots=[]
 for(let j=-4;j<4;j++){
  const f=j*.58+.12
  let last
  for(let k=0;k<=20;k++){
   const a=f+.06*Math.sin(k*1.15+j*14)+.021*Math.cos(j*3+k*2)
   const r=46+k*2.8,X=72+Math.sin(a)*r,Z=1414+Math.cos(a)*r
   const q=nearest(X,Z)
   if(q.d<q.w+6)break
   const p=[X,landHeight(X,Z)+.53,Z]
   if(last){
    mesh.rod(last,p,1.16-k*.039,'f04014',5)
    spots.push([[last[0],last[1]+.81,last[2]],[X,p[1]+.81,Z],k+2*j])
   }
   last=p
  }
 }
 return {mesh:mesh.seal(),spots}
}
function eruption(m,overlay,g,t,cam,plume,draw){
 if(range(g,72,1414)>685)return
 const y=landHeight(72,1414)+81,active=g.run?.id==='ashfall'
 for(let j=0;j<22;j++){
  const u=(t*.11+j*.236)%1,h=y+u*(active?101:59),r=10+u*(active?65:32)
  const x=72+Math.sin(j*4.68)*r*.45-u*49,z=1414+Math.cos(j*3.68)*r*.55
  plume(overlay,x,h,z,r,r*.96,active?'514453':'8f6870',cam,9,.74*(1-u))
 }
 if(!active)return
 plume(overlay,72,y+9,1414,83,56,'ff5921',cam,10,.99)
 plume(overlay,72,y+20,1414,35,56,'ffb743',cam,10,.9)
 magma??=lavaPaths()
 draw(magma.mesh,identity)
 for(const [p,q,k] of magma.spots)if(Math.sin(k-t*3)>.17)m.rod(p,q,.37,'ffb324',5)
 for(let j=0;j<43;j++){
  const u=(t*.316+j*.319)%1,a=j*2.399,k=u*(65+29*Math.sin(j*12))+12
  const x=72+k*Math.sin(a),z=1414+k*Math.cos(a),h=y+238*u*(1-u)-39*u
  m.box(x,h,z,1.4,1.83,1.9,'ff5a15',5)
  plume(overlay,x,h,z,5,6,'ff5120',cam,10,.74)
 }
}
function floodTrail(m,overlay,g,t,cam,plume){
 const r=g.run
 for(const [s,w,start] of fords){
  if(s-g.nav.s>169||s-g.nav.s<-w-13)continue
  const depth=floodLevel(r.time,start)
  if(depth<.035)continue
  const P=(d,u,y=0)=>{
   const bank=.39*Math.sin(d*1.65+t*1.65)+.71*Math.cos(d*.6)-1.7*Math.sin(d*.39+t*.57)
   const edge=1.72*Math.sin(u*.48+d*.26)+.59*Math.cos(u*1.21-t*1.72)
   const [x,z]=lane(poseAt(r.event.track,s+d+edge),u+bank)
   const ripple=Math.cos(t*6+d*1.1-u*.62)*.034
   const level=.17+depth*.22+ripple
   return [x,height(x,z)+level*clamp((10.1-Math.abs(u))*.47)*clamp((w+.85-Math.abs(d))*.46)+y,z]
  }
  for(let d=-w;d<w;d+=3){
   const next=Math.min(w,d+3)
   for(let j=-12;j<12;j+=3){
    m.quad(P(d,j),P(d,j+3),P(next,j+3),P(next,j),d%2?'267585':'277d8e',16)
    if(d===-w||next===w){
     const edge=d===-w?-w+.8:w-.8
     m.rod(P(edge,j,.062),P(edge,j+3,.062),.062,'acded5')
    }
   }
   for(let j=0;j<3;j++){
    const u=(t*(3.1+j*.5)+d*83.3+2000+j*4.7)%16-9
    m.rod(P(d+j*.7,u,.066),P(d+j*.7,u+1.16,.07),.044,'91cecc')
   }
  }
  for(const b of [-1,1]){
   for(let j=0;j<4;j++){
    const x=-w+(j+.5)*w*.5
    m.rod(P(x,b*7.1),P(x,b*7.1,.76),.164,'f1d5b6')
    m.rod(P(x,b*7.1,.66),P(x,b*7.1,.91),.18,gold,5)
   }
  }
 }
 const power=fordDepth(g)*clamp(g.speed/14)
 if(power<.01||g.air)return
 const root=pose(g.x,g.y,g.z,g.a,g.pitch)
 for(let j=0;j<15;j++)for(const b of [-1,1]){
  const f=(j*.376+t*2.55)%1
  const p=local(root,b*(1.04+power*f*2.67),.25+4.26*power*f*(1-f),1.56-5.85*f)
  plume(overlay,...p,.73+f,.62+f*.81,'dafaff',cam,9,.72*(1-f)*power)
  if(j%2===0)m.rod(p,[p[0]+b*.06,p[1]-.044,p[2]+.03],.036,'e8ffff',5)
 }
}
function surge(m,overlay,g,t,cam,plume){
 const r=g.run,s=runTarget(g)
 if(s<1||Math.abs(s-g.nav.s)>172)return
 const storm=r.id==='storm',col=storm?'3db9bb':'ac5134'
 for(let j=0;j<14;j++){
  const q=poseAt(r.event.track,s-j*1.85)
  for(let k=-4;k<=4;k++){
   const [x,z]=lane(q,3.718*k)
   const y=height(x,z)+Math.cos(k+t*3)*.401
   m.box(x,y-1.43,z,4.74,storm?5.17:6.9,4.74,storm?(j%3?col:'2d87a2'):'8b3726',storm?16:0)
   if(j<3){
    const h=y+1.68+Math.sin(k*5.39+t*4.52+j)*.49
    plume(overlay,x,h,z,4.47,storm?2.31:7.4,storm?'b8f6fd':'513e47',cam,9,.75)
    m.box(x,h,z,1.31,.16,1.33,storm?'edfffe':'ff6023',5)
   }
  }
 }
}
export function living(m,overlay,g,cam,draw,t,plume,balloons){
 if(g.showroom||g.rally||g.race||g.finale||cam.intro>.87)return
 const r=g.run
 if(!g.sky){
  railway(m,draw,g,t)
  harbour(m,draw,g,t)
  aircraft(m,draw,g,t)
  eruption(m,overlay,g,t,cam,plume,draw)
 }
 convoy(draw,g,r)
 if(!r){
  if(!g.sky){
   if(g.log.traffic)cruise(draw,g,g.t)
   roadside(m,draw,g,g.t)
   apparitions(m,overlay,draw,g,cam,t,plume)
  }
  return
 }
 gateVisuals(m,draw,g,t,balloons,cam)
 if(r.id==='storm')floodTrail(m,overlay,g,t,cam,plume)
 if(isEscape(r))surge(m,overlay,g,t,cam,plume)
 if(['rival','duel','market','ghost','hour'].includes(r.id)){
  const track=r.event.track
  const target=runTarget(g)
  const d=r.id==='market'?target-11:target
  const finish=track.length-g.nav.s
  const p=lane(poseAt(track,r.id==='hour'?Math.min(d+6,track.length):Math.max(0,d)),r.id==='hour'?-2.22-1.76*clamp(1-finish/31):r.id==='ghost'?1.5:-2.56)
  if(r.id==='market'&&d<0){
   p[0]+=Math.sin(p[2])*d;p[1]+=Math.cos(p[2])*d
  }
  const col=r.id==='ghost'?ice:r.id==='market'?blue:r.id==='hour'?cream:pink
  auto(draw,g,p,col,r.id==='ghost'?'echo':r.id==='hour'?'post':'duel',r.id==='ghost')
  const y=height(p[0],p[1],g.sky)
  if(r.id==='ghost'||g.sky){
   const root=pose(p[0],y,p[1],p[2])
   for(const side of [-1,1]){
    const tail=local(root,side*.72,.82,-2.17)
    const color=g.sky?gold:'2b8cff'
    m.box(...tail,.52,.17,.176,color,5)
    plume(overlay,...tail,.84,.53,color,cam,10,.93)
    plume(overlay,...tail,2.48,1.74,color,cam,10,.56)
   }
   if(!g.sky){
    for(let i=1;i<=5;i++)for(const b of [-1,1])plume(overlay,...local(root,b*.72,.75,-2.17-i*.75),.73-i*.094,.26,'36baff',cam,10,.67-i*.07)
   }
  }
  if(r.id==='market'){
   for(const b of [-1,1])m.box(p[0]+.34*b*Math.cos(p[2]),y+1.48,p[1]-.34*b*Math.sin(p[2]),.37,.17,.43,b<0?red:blue,5)
  }
 }
 const echo=echoAt(r.tape,r.time)
 if(echo&&!g.outcome)auto(draw,g,echo,'6ffbd5','echo',true)
}
