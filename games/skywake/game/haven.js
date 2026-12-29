import {Mesh,sin,cos,PI,abs,mix,clamp,lerp,shade,blend,random,frame,add} from './mesh.js'
import {rank,count,whale} from './atlas.js'
import {dragon,dye} from './drake.js'

const shape=[
 // z, centre, width, vertical radius
 [-104,14,3,1],[-91,10,6,4.6],[-77,6,8,5],[-65,3,10,7],[-50,2,14,10],
 [-33,0,19,13],[-14,0,24,16],[8,.5,26,17],[35,1,27,17],[52,2,25,16],
 [66,6,23,15],[78,9,19,12],[87,11,14,9],[93,13,9,5],[96,14,2,1]
]
const cream=0xffedce,blue=0x247ac4,bone=0xfff6dc
export function whaleFloor(t,x,z,y){
 const b=whale(t),dx=x-b.x,dz=z-b.z,s=sin(b.yaw),c=cos(b.yaw)
 const u=dx*c-dz*s,v=dx*s+dz*c
 if(v>93||v<-86||abs(u)>27)return -50
 const i=shape.findIndex(p=>p[0]>=v),l=shape[i-1],r=shape[i],q=(v-l[0])/(r[0]-l[0]),w=mix(l[2],r[2],q)
 if(abs(u)>w)return -50
 const h=mix(l[3],r[3],q)*Math.sqrt(1-(u/w)**2),m=mix(l[1],r[1],q)+b.y
 return y<m-h-1?-50:m+h+maxHill(u,v)
}
function maxHill(u,v){return 11.4*clamp(1-(u/22)**2-((v-12)/54)**2)**1.47}
function mill(m,P,x,y,z,t){
 const Q=(u,v,w)=>P(x+u,y+v,z+w)
 m.tube(Q(0,-2,0),Q(0,10,0),3.27,2.06,cream,9)
 m.tube(Q(0,9.55,0),Q(0,10.08,0),2.68,2.68,0x603c33,9)
 m.tube(Q(0,10.06,0),Q(0,13.8,0),2.84,0,0xcf4c25,9)
 m.tube(Q(0,13.28,0),Q(0,14.84,0),.32,.06,0xd4b033,6)
 m.quad(Q(3.26,0,-.85),Q(3.26,0,.78),Q(3.2,2.91,.78),Q(3.2,2.91,-.85),0x714432)
 const C=Q(2.65,9,0)
 for(let i=0;i<4;i++){
   const a=t*.63+i*PI/2,R=(r,h)=>Q(2.73,9+r*cos(a)-h*sin(a),r*sin(a)+h*cos(a))
   m.tube(C,R(8.51,0),.25,.164,0x783b23,5)
   m.quad(R(1.7,.07),R(8.34,.07),R(8.34,1.87),R(1.7,.83),0xfff4df)
   m.quad(R(7.51,.07),R(7.83,.07),R(7.83,1.82),R(7.51,1.64),0xe77c3b,8)
   for(let n=0;n<5;n++)m.tube(R(3.42+n*1.12,0),R(3.42+n*1.12,.97+n*.21),.064,.04,0x8e5936,4)
 }
 m.oval(C,.69,.69,.69,0xffc34c,7,4)
}
function house(m,P,x,y,z,s,h,r){
 const Q=(u,v,w)=>P(x+u*s,y+v*s,z+w*s)
 const wall=blend(0xe7bb84,bone,r()),roof=blend(0x9e3921,0xe9561f,r())
 const oak=0x693f31
 for(let d of [-1,1]){
   m.quad(Q(1.6*d,-3,-2),Q(1.6*d,h,-2),Q(1.6*d,h,2),Q(1.6*d,-3,2),wall,0,shade(wall,.86),wall,shade(wall,.69))
   m.quad(Q(-1.6,-3,2*d),Q(-1.6,h,2*d),Q(1.6,h,2*d),Q(1.6,-3,2*d),shade(wall,.83))
   m.tri(Q(-1.61,h,2*d),Q(1.61,h,2*d),Q(0,h+1.7,2*d),wall)
   m.quad(Q(1.94*d,h-.21,-2.3),Q(0,h+1.72,-2.3),Q(0,h+1.72,2.3),Q(1.94*d,h-.21,2.3),shade(roof,1+d*.16),0,shade(roof,1.27),shade(roof,1.13),roof)
   m.quad(Q(1.94*d,h-.36,-2.3),Q(1.94*d,h-.21,-2.3),Q(1.94*d,h-.21,2.3),Q(1.94*d,h-.36,2.3),oak)
   for(let i=0;i<h-1;i+=2.5){
     const a=h-1.67-i
     m.quad(Q(1.62,a,d-.28),Q(1.62,a+1.03,d-.28),Q(1.62,a+1.03,d+.28),Q(1.62,a,d+.28),0x233e50)
     m.quad(Q(1.63,a-.17,d-.42),Q(1.65,a,d-.42),Q(1.65,a,d+.42),Q(1.63,a-.17,d+.42),oak)
     for(const t of [-1,1])m.quad(Q(1.643,a,d+t*.29),Q(1.643,a+1.03,d+t*.29),Q(1.63,a+1.03,d+t*.49),Q(1.63,a,d+t*.49),0x43877e)
   }
   m.quad(Q(.54,0,2.04*d),Q(.54,2.03,2.04*d),Q(-.54,2.03,2.04*d),Q(-.54,0,2.04*d),oak)
 }
 m.tube(Q(0,h+1.69,-2.3),Q(0,h+1.69,2.3),.136*s,.136*s,0xef8741,6)
 m.tube(Q(-.86,h+.6,-1.43),Q(-.86,h+2.06,-1.43),.28*s,.25*s,0xf0d4b2,4)
}
function steeple(m,P,t){
 const Q=(x,y,z)=>P(-1+x,29+y,19+z)
 const base=0xf4d49d
 m.tube(Q(0,-4,0),Q(0,11,0),4.49,3.57,base,8)
 for(const j of [3,9,11])m.tube(Q(0,j-.28,0),Q(0,j,0),4.28,4.04,0xe39546,8)
 m.tube(Q(0,11,0),Q(0,17,0),4.51,0,0xcb3a21,8)
 for(let i=0;i<8;i++){
   const a=(i+.5)*PI*.25
   const p=(r,h)=>Q(r*cos(a),h,r*sin(a))
   m.tube(p(3.6,5.49),p(3.47,8.81),.71,.61,0x304a55,6)
 }
 m.tube(Q(0,16.1,0),Q(0,20.1,0),.2,.16,0x56382b,6)
 const end=Q(sin(t*2)*.87,18.45,-5)
 m.tri(Q(0,20.1,0),Q(0,17.7,0),end,0xff633d,8)
 m.oval(Q(3.88,6.91,0),.36,1.82,1.82,0xffc34c,10,6,8)
 m.oval(Q(4.14,6.91,0),.33,1.43,1.43,0x284253,10,6)
 m.tube(Q(4.51,6.91,0),Q(4.51,8.14,0),.14,.086,0xfffbdf,4,8)
 m.tube(Q(4.51,6.91,0),Q(4.51,6.46,.78),.11,.1,0xfffbdf,4,8)
}
// Only rebuild the meadow, cottages and trees when Haven levels up.
let district,districtLevel=-1
function village(stage,r,deck){
 if(stage===districtLevel&&district)return district
 const P=(x,y,z)=>[x,y,z],m=new Mesh(),field=random(934)
 // A raised meadow, with narrow runnels spilling off both sides.
 let strip
 for(let i=0;i<=29;i++){
   const z=-66+i*5,row=[]
   let idx=shape.findIndex(p=>p[0]>=z),a=shape[idx-1],c=shape[idx],f=(z-a[0])/(c[0]-a[0])
   for(let j=-9;j<=9;j++){
     const u=j/11,x=mix(a[2],c[2],f)*u,y=mix(a[1],c[1],f)+mix(a[3],c[3],f)*Math.sqrt(1-u*u)+maxHill(x,z)
     row.push(P(x,y+r(.31,.66),z))
   }
   if(strip)for(let j=0;j<18;j++){
     const path=abs(j-11-sin(z*.16)*1.33)<.61
     const k=path?0xdebb7b:shade(blend(0x46753a,0xc2d541,j/18),r(.951,1.053))
     const col=shade(k,path?1.04:field(.88,1.1))
     m.quad(strip[j],strip[j+1],row[j+1],row[j],k,0,col,col,k)
     if(!path&&j>10&&j<17&&field()<.43){
       const p=lerp(row[j],strip[j],.43)
       for(let n=0;n<6;n++){
         const q=add(p,[field(-1,1),field(.1,.8),field(-1,1)])
         m.tri(q,add(q,[.36,.32,.39]),add(q,[.42,.11,-.35]),n%2?0xffdb39:0xfffae1,8)
       }
     }
   }
   strip=row
 }

 for(let i=0;i<36;i++){
   const z=r(-47,63),x=r(-10,11),y=deck(x,z)
   if(i%3===0||abs(x)<4)house(m,P,x,y,z,r(.7,1.42),r(2.4,5.9),r)
   else m.tube(P(x,y-.8,z),P(x,y+r(5,11),z),1.54,.08,0x33643b,7)
 }
 // Orchard, terraces and pots run along the sunward parapet.
 for(let i=0;i<28;i++){
   const z=field(-30,55),x=field(10,15),y=deck(x,z)
   if(i%3===0){
     m.tube(P(x,y,z),P(x,y+field(4,9),z),1.07,.1,0x2d6837,6)
   }else{
     m.tube(P(x,y-.42,z),P(x,y+2,z),.32,.19,0x814a24,5)
     m.oval(P(x,y+2.7,z),1.63,1.44,1.7,i%5?0x84b936:0xf9939c,6,4)
   }
 }
 for(let i=0;i<23;i++){
   const z=-29+i*3.52,x=16+sin(i*.47)*1.4,y=deck(x,z)
   m.tube(P(x,y,z),P(x,y+1.48,z),.19,.15,0xffd994,5)
   if(i<22){
     const u=16+sin((i+1)*.47)*1.4
     m.tube(P(x,y+1.24,z),P(u,deck(u,z+3.52)+1.24,z+3.52),.105,.1,0xffddb6,4)
   }
 }
 house(m,P,-5,deck(-5,12),12,1.33,6.9,r)
 for(let i=0;i<stage;i++){
   const Q=(x,y,z)=>P(12+x,deck(12,-9+i*5)+y,-9+i*5+z)
   m.tube(Q(0,0,0),Q(0,6,0),.18,.18,0x9b5532)
   m.tri(Q(0,6,0),Q(0,4,0),Q(.75,5,3),[0xff8545,0xfeda54,0x6bf7f6,0xf398ff,0xff4040,0x6ad8ff,0xddfff5,0xffa73b,0x6be5ac][i],8)
   house(m,P,-13,deck(-13,-7+i*6),-7+i*6,1.1,4,r)
 }

 districtLevel=stage
 district=m
 return m
}
// Cache the rigid hide. Only vertices from the aft rings bend with
// the flukes, so a distant whale avoids rebuilding thousands of spots.
let hide
function shell(){
 const m=new Mesh(),r=random(321)
 const skin=(s,a)=>{
   const [z,c,w,h]=s
   return [w*sin(a),c+h*cos(a),z]
 }
 let last
 for(const s of shape){
   const row=[]
   for(let j=0;j<=48;j++)row.push(skin(s,j*PI/24))
   if(last)for(let j=0;j<48;j++){
     const a=(j+.5)*PI/24,c=cos(a),d=sin(a)
     const belly=c<-.34
     let k=belly?blend(0x6686bf,0xfff8db,.22+.46*d):blend(0x041b4b,0x1581db,clamp(.13+c*.9+d*.34))
     k=shade(k,r(.95,1.04))
     if(c>.39)k=blend(k,0x64d1ff,.146)
     m.quad(last[j],last[j+1],row[j+1],row[j],k,belly?0:18,shade(k,belly?.94:1.04),k,k)
     if(belly&&s[0]>-33)m.tube(last[j],row[j],.144,.15,0x657fab,4)
     if(abs(c+.34)<.068&&s[0]>52){
       m.tube(last[j],row[j],.45,.46,0x102845,5)
       m.tube(add(last[j],[0,.51,0]),add(row[j],[0,.51,0]),.21,.17,0x419ade,4)
     }
     if(c>-.08&&c<.65&&r()<.45){
       const a=lerp(last[j],row[j],r(.19,.85))
       m.oval(a,r(.35,.86),r(.28,.71),.69,0x8fdefb,5,3)
     }
   }
   if(s[0]===-33)m.flexEnd=m.n
   last=row
 }
 m.seed=r(0,4294967296)
 return m
}
// Farther hatchlings have articulated silhouettes at about 20 pixels
// across. The normal small rig takes over when the camera gets close.
function young(m,o,yaw,i,t,cam){
 const phase=t*5+i,kind=i%5
 if(cam&&Math.hypot(o[0]-cam.eye[0],o[1]-cam.eye[1],o[2]-cam.eye[2])<39){
   dragon(m,o,yaw,.09,-.32,.68,kind,phase,.86,0,true)
   return
 }
 const P=frame(o,yaw,.09,-.32,.68),[dark,back,horn,web,tip]=dye[kind]
 const head=P(0,.54,2.63),hip=P(0,0,-1.37),top=P(0,.69,.04),bottom=P(0,-.46,-.12)
 const tail=P(sin(phase*.51)*.42,-.19,-4.16)
 for(const s of [-1,1]){
   const shoulder=P(s*.52,.12,.22)
   m.tri(head,top,shoulder,horn,0,back,dark);m.tri(top,hip,shoulder,back,0,dark,dark)
   m.tri(head,bottom,shoulder,back,0,tip,dark);m.tri(bottom,hip,shoulder,horn,0,dark,horn)
   m.tri(hip,P(.27*s,.15,-1.4),tail,dark,0,back,web)
   const wrist=P(s*2.43,.73+sin(phase),.67),end=P(s*5.62,2.16*sin(phase-.78)-.36,-1)
   const edge=P(s*2.79,-.03+sin(phase-.69),-1.92)
   m.tri(shoulder,wrist,edge,back,0,back,web)
   m.tri(shoulder,edge,hip,web,0,tip,dark)
   m.tri(wrist,end,edge,back,0,horn,tip)
   m.tri(wrist,P(s*3.83,sin(phase-.6)*1.42,-1.72),end,web,0,tip,back)
 }
}
export function leviathan(m,g,close=true,mist,cam){
 const t=g.time,b=whale(t),P=frame([b.x,b.y,b.z],b.yaw)
 const deck=(x,z)=>{
   const p=P(x,0,z)
   return whaleFloor(t,p[0],p[2],b.y+44)-b.y
 }
 const sway=z=>sin(t*.92+z*.024+1.95)*8*clamp((-z-42)/58)**2
 if(!hide)hide=shell()
 const start=m.n*6
 m.place(hide,[b.x,b.y,b.z],b.yaw)
 for(let j=0;j<hide.flexEnd*6;j+=6)m.data[start+j+1]+=sway(hide.data[j+2])
 for(let sign of [-1,1]){
   const Q=(x,y,z)=>P(sign*x,y,z)
   const eye=Q(23.63,6.2,63),blink=1-.947*clamp((cos(.85*t+2.33)-.997)*333)
   m.oval(eye,2.05,1.87*blink,2.12,0x0f3569,10,6)
   for(let i=0;i<12;i++){
     const a=i*PI/12,b=(i+1)*PI/12
     const lid=h=>Q(24.06-.35*cos(h),6.19+1.84*blink*sin(h),63+2.55*cos(h))
     m.tube(lid(a),lid(b),.24,.24,0x3896cc,4)
   }
   m.oval(Q(24.91,6.39,63.3),1.26,1.28*blink,1.47,0x0f2343,9,5)
   if(blink>.45)m.oval(Q(26.06,6.93,63.7),.46,.46,.46,0xffffff,7,4,8)
   // broad, layered pectoral fins and horizontal tail flukes
   for(const tail of [false,true]){
     let last
     for(let i=0;i<=16;i++){
       const u=i/16,l=sin(u*PI)**.69
       const x=tail?2+39*u:17+45*u
       const z=tail?-88-38*u+7*l:41-63*u+7*l
       const y=tail?11+u*10+13*l+sway(-97):-1.9-21*u+u*sin(t*.82)*6+3.3*l
       const h=(tail?17:16)*l+3*(1-u),row=[]
       for(let j=0;j<10;j++){
         const a=j*PI/5
         row.push(Q(x,y+cos(a)*(.26+4.3*l)+sin(a)*3.17*l,z+h*sin(a)))
       }
       if(last)for(let j=0;j<10;j++){
         const k=(j+1)%10,c=j>=2&&j<=7?(j===2?0xfff0cf:0xa3d5f4):j===0?0x479edb:blue
         m.quad(last[j],last[k],row[k],row[j],c,j>=2&&j<=7?0:18,shade(c,j===1?1.55:1.12),shade(c,1.12),c)
         if(j===0||j===9){
           const v=.43+.22*sin(10.73*u+j)
           const x=lerp(last[j],last[k],v),y=lerp(row[j],row[k],v)
           const width=.44*l
           m.quad(add(x,[0,.12,0]),add(y,[0,.12,0]),add(y,[0,.16,width]),add(x,[0,.16,width]),0x76d5ff,8)
         }
         if(j===1||j===8)m.tube(last[k],row[k],.28,.32,j===1?0xfff0bf:0x98e8ff,5)
       }
       last=row
     }
   }
 }
 m.place(village(rank(g.book),random(hide.seed),deck),[b.x,b.y,b.z],b.yaw)
 for(let k=0;k<4;k++){
   const z=[-28,-22,6,44][k],x=[15.6,16.5,21.4,21.3][k],w=k===1?.64:1.49
   const y=deck(x,z)+1.01
   const point=(u,s,j)=>{
     const flow=(1-u)**2
     return P(x+10.12*sin(u*1.67)+.41*sin(j*3),y-4*u-(34-j*1.1)*u*u,
       z+(j-2)*w*.47+s*w*.33*(.11+.89*flow)-u*u*(3+j*.89)+sin(u*7+t*3+j)*(.066+.28*u))
   }
   for(let j=0;j<5;j++){
     for(let i=0;i<9;i++)m.quad(point(i/9,-1,j),point(i/9,1,j),point((i+1)/9,1,j),point((i+1)/9,-1,j),0xdffaff,2)
   }
   if(mist)for(let i=0;i<13;i++){
     const v=((t*.79+i*.27)%1+1)%1
     const p=point(.68+v*.34,0,i%5)
     const d=.48+sin(v*PI)*2.92
     const offset=add(p,[sin(i)*v*2,0,cos(i*1.31)*v*3.75])
     mist.billboard(cam,offset,d,d*1.62,0xc6eafa,16)
     if(close)mist.billboard(cam,p,.088,.21,0xe1ffff,4)
   }
 }
 steeple(m,P,t)
 mill(m,P,9,deck(9,47),47,t)
 mill(m,P,4,deck(4,-35),-35,t+2)
 const friends=close?count(g.book.pups)+count(g.book.eggs):0
 for(let i=0;i<friends;i++){
   const a=t*.49+i*2.4
   young(m,P(cos(a)*30,33+i%3*4,36*sin(a)),b.yaw-a,i,t,cam)
 }
}
