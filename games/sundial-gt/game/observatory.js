// The last loop winds around a working clock. All scenery here belongs to
// the sky road. None of it enters the ordinary terrain or navigation graph.
import {TAU,skyway,skySurface,skyHeight} from './island.js'
import {poseAt} from './roads.js'
import {Mesh,pose,local} from './mesh.js'
const brass='efa943',pearl='ffefca',copper='a55c50',ink='382758',teal='2f747e',glass='56fbd4'
const X=-894,Z=-714
const dial=(a,r,y)=>[X+r*Math.sin(a),y,Z+r*Math.cos(a)]

// One post office at the terminus. The envelope seal echoes the mark on
// Mara's van. Leave a clear lane through the whole canopy.
function postOffice(m){
 const L=skyway.length,[x,z,a]=poseAt(skyway,L)
 const y=skyHeight(L),base=pose(x,y,z,a)
 const P=(u,h,v)=>local(base,u,h,v)
 const rect=(l,b,r,t,d,col,k=0)=>m.quad(P(l,b,d),P(r,b,d),P(r,t,d),P(l,t,d),col,k)
 for(const d of [6,18]){
  for(const b of [-1,1]){
   const u=b*9.2
   m.tube(P(u,-8,d),P(u,9.6,d),.74,.56,pearl,8)
   for(const h of [0,1,7.75,9.13])m.tube(P(u,h,d),P(u,h+.39,d),.82,.8,brass,8)
   m.rod(P(u,5,d),P(u*.56,9,d),.26,teal)
   m.rod(P(u*.88,9.21,d),P(u*.88,7.29,d),.12,copper)
   m.tube(P(u*.88,6.26,d),P(u*.88,7.34,d),.36,.53,pearl,6,5)
   m.tube(P(u*.88,7.34,d),P(u*.88,7.75,d),.61,.16,copper,6)
   m.tri(P(u*1.19,10,d),P(0,13.6,d),P(0,10,d),teal)
  }
  rect(-10,8.6,10,10.2,d,teal)
  rect(-10,8.6,10,8.93,d,brass,5)
  rect(-2.13,9.43,2.13,12.16,d-.25,brass)
  rect(-1.89,9.62,1.89,11.98,d-.29,pearl,5)
  for(const b of [-1,1])m.rod(P(1.85*b,11.95,d-.36),P(0,10.53,d-.36),.115,teal)
  m.tube(P(0,10.62,d-.49),P(0,10.62,d-.32),.31,.31,'df4f37',8)
 }
 for(const b of [-1,1]){
  m.quad(P(0,13.71,4.6),P(0,13.71,19.4),P(11*b,9.86,19.4),P(11*b,9.86,4.6),copper)
  for(let j=0;j<=5;j++){
   const d=4.6+j*2.96
   m.rod(P(0,13.81,d),P(11*b,9.96,d),.13,brass,5)
  }
  for(let j=0;j<4;j++){
   const f=j*5
   m.rod(P(b*9,1,f),P(b*9,1,f+5),.096,brass,5)
   m.rod(P(b*9,0,f),P(b*9,1.3,f),.126,teal)
  }
 }
 m.quad(P(-11,-.22,-1),P(11,-.22,-1),P(11,-.22,23),P(-11,-.22,23),ink,15)
 for(let i=0;i<22;i++){
  const u=i-11
  if(i%2===0)m.quad(P(u,-.18,1),P(u+1,-.18,1),P(u+1,-.18,2),P(u,-.18,2),brass,5)
 }
 m.rod(P(0,13.95,4.6),P(0,13.95,19.4),.32,brass)
 m.tube(P(0,13.7,10),P(0,17.35,10),1.65,.46,teal,8)
 m.tube(P(0,17.3,10),P(0,20.8,10),.51,0,brass,8,5)
 return base
}

function armillary(){
 const m=new Mesh()
 for(let i=0;i<3;i++){
  const path=a=>{
   const d=i*TAU/3,r=17+3*i
   return [r*(Math.cos(a)*Math.cos(d)-Math.sin(a)*Math.sin(d)*.43),
    r*Math.sin(a)*.9,r*(Math.cos(a)*Math.sin(d)+Math.sin(a)*Math.cos(d)*.43)]
  }
  for(let j=0;j<39;j++){
   const p=path(j*TAU/39)
   m.rod(p,path((j+1)*TAU/39),i===1?.32:.22,i===1?pearl:brass,5)
   if(j%13===0)m.post(p[0],p[1]-1,p[2],1.24,2,i===1?glass:brass,7,.8,5)
  }
 }
 m.post(0,-8,0,.3,8,'ffd58a',9,7.4,5)
 m.post(0,0,0,7.4,8,'fff3b8',9,.3,5)
 return m.seal()
}

export function observatory(m,h){
 const base=postOffice(m)
 const deck=(r,k,height,col,top=r,mat=0)=>m.post(X,h+k,Z,r,height,col,26,top,mat)
 for(const [r,d,c] of [[133,0,'514271'],[123,.2,'69558d'],[96,.4,'504571'],[76,.5,'4a366b'],[61,.6,'382d59']]){
  deck(r,.66+d,.15,c)
  deck(r,.77+d,.06,brass,r,5)
  deck(r-.54,.83+d,.09,c)
 }
 deck(42,1.25,2.7,ink,39);deck(39,3.95,1.21,brass,36)
 deck(36,5.16,1.22,teal,34)
 deck(21,6.38,9,pearl,18)
 deck(19,15.38,.85,brass)
 deck(16,16.23,12,ink,13)
 deck(15,28.23,1.3,brass,17)
 deck(16.5,29.53,4.5,teal,12)
 deck(12,34.03,6.26,brass,4)
 const beacons=[]
 for(let j=0;j<13;j++){
  const a=j*TAU/13
  const [x,,z]=dial(a,30,h)
  beacons.push([x,h+25.5,z])
  m.rod(dial(a,35,h+1.62),dial(a,130,h+1.62),.25,brass,5)
  m.post(x,h+6.2,z,2.76,1.3,copper,8,2.1)
  m.post(x,h+7.5,z,1.89,15.5,pearl,8,1.26)
  m.post(x,h+23,z,1.89,1.4,brass,8,2)
  m.post(x,h+24.4,z,1.53,4,ink,6,.84)
  m.post(x,h+28.4,z,1.68,3.28,teal,8,.12)
  m.rod(dial(a,30,h+23),dial(a+TAU/13,30,h+23),.46,brass)
  m.rod(dial(a,17,h+15),dial(a,14,h+28),.6,glass,5)
  m.rod(dial(a,36,h+7),dial(a,40,h+4),.36,brass)
 }
 // Keep spires and tiny offshoots out of both the lane and chase camera.
 for(let j=0;j<158;j++){
  const a=j*2.4,r=48+((j*47)%89),[x,,z]=dial(a,r,h)
  if((skySurface(x,z)?.d??99)<19||Math.hypot(x+912,z+661)<27)continue
  const tall=5+j%9*1.42
  for(let i=-1;i<=1;i++){
   const x1=x+2.52*i,z1=z+Math.sin(a)*i*2.27,y=tall*(i?.53:1)
   m.post(x1,h+1,z1,1.65,y*.66,i?'794593':'7053ae',5,1.4)
   m.post(x1,h+1+y*.66,z1,1.4,y*.34,i?'fe88bc':glass,5,0,5)
  }
 }
 return {base,beacons,orb:armillary(),y:h+61}
}
export function windClock(clock,g,time,draw,m,glow,cam,plume){
 const {base,beacons,orb,y}=clock
 const t=time
 draw(orb,pose(X,y+1.8*Math.sin(t*.82),Z,t*.25))
 if(g.nav.s<290)return
 const done=g.run?.next||0
 for(const [i,[x,h,z]] of beacons.entries()){
  if(i>=done)break
  m.post(x,h-1.2,z,1.71,4.25,glass,6,.98,5)
  plume(glow,x,h+1,z,10,13,glass,cam,10,.58)
 }
 plume(glow,X,y,Z,48,48,'ffca63',cam,10,.82)
 if(g.nav.s<1270)return
 // Letters stream out of the sorting office as the last bell rings.
 for(let j=0;j<(g.outcome?42:13);j++){
  const p=((t*.114+j*.618)%1),u=(j%2?-1:1)*(4+12*p)
  const q=local(base,u+Math.sin(j+t)*1.6,5+Math.sin(p*Math.PI)*11,8-p*31)
  const plane=pose(...q,j+t*1.23,Math.sin(j*12+t)*.24,Math.cos(j+t*1.88)*.6)
  const P=(x,y,d=0)=>local(plane,x,y,d)
  m.quad(P(-.55,.32),P(.55,.32),P(.55,-.32),P(-.55,-.32),pearl,5)
  m.tri(P(-.55,.32,-.012),P(0,-.105,-.012),P(.55,.32,-.012),'f1bc62',5)
 }
}
