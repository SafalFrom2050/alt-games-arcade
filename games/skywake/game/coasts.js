import {TAU,PI,sin,cos,abs,max,min,hypot,mix,ease,clamp,random,frame,add,shade,blend,lerp} from './mesh.js'

// Hand placed islands leave a winding low route from the south cove,
// under the twin arches and around the lighthouse.
export const shoals=[
 [1464,-225,103,117,34],[1547,-179,39,41,17],[1676,-262,43,52,23],
 [1798,-211,99,83,60],[1928,-238,104,99,29],[1890,-52,99,75,26],
 [1667,-34,71,68,18],[1524,18,105,86,46],[1470,189,79,77,39],
 [1680,163,77,67,11],[1786,359,103,75,38],[1572,367,132,69,46],
 [1898,218,58,74,18],[2061,123,35,58,27],[1996,345,111,72,64],
 [2073,-35,82,99,26],[1660,-436,96,67,26],[1900,-427,112,71,59]
]
export const reaches=[
 [-1534,-318,124,107,63],[-1651,-188,38,54,11],[-1887,-262,112,92,92],
 [-2005,-79,106,122,32],[-1995,149,141,124,82],[-1789,268,118,69,37],
 [-1576,269,106,123,101],[-1456,57,102,140,57],[-1566,-44,54,71,37],
 [-1740,41,83,87,46],[-1854,406,86,74,82],[-1620,-449,78,82,96],
 [-1815,-501,138,97,49],[-1512,494,129,92,94]
]
export const arches=[
 {x:1608,z:-235,w:34,h:26,lagoon:true},
 {x:1578,z:188,w:35,h:24,lagoon:true},
 {x:1825,z:119,w:32,h:29,lagoon:true},
 {x:1995,z:171,w:32,h:24,lagoon:true}
]
export const beacons=[
 [-1720,25,-210],[-1597,53,-116],[-1574,87,8],[-1598,46,156],
 [-1758,78,207],[-1876,54,117],[-1911,82,-46],[-1799,119,-119],[-1740,157,41]
]
export function coast(x,z){
 if(abs(x)<1280||abs(z)>643)return -11
 const west=x<0,items=west?reaches:shoals
 let peak=-11
 const ripple=sin(x*.063+z*.028)*cos(z*.057-x*.009)+sin(.21*x-.067*z)*.245
 for(const [cx,cz,rx,rz,h] of items){
   if(abs(x-cx)>rx*1.3||abs(z-cz)>rz*1.3)continue
   const d=hypot((x-cx)/rx,(z-cz)/rz)+ripple*.063
   let v=mix(-11,2,ease((1.25-d)/.38))+h*ease((.87-d)/.75)
   if(west)v+=ease((.77-d)/.16)*7+ease((.47-d)/.23)*12
   else v+=ease((.72-d)/.26)*max(0,ripple)*h*.24
   peak=max(peak,v)
 }
 return peak
}
export function palm(m,r,x,y,z,s){
 const a=r(0,TAU),P=frame([x,y,z],a,0,0,s),b=r(-2.7,2.7)
 const tip=P(b,9,0)
 let last=P(0,-1,0)
 for(let j=1;j<=4;j++){
   const u=j/4,v=P(b*u*u,9*u,0)
   m.tube(last,v,(.52-.24*u)*s,(.46-.29*u)*s,j%2?0x8d5e31:0xb2814b,5)
   last=v
 }
 for(let j=0;j<10;j++){
   const a=j*TAU/10,d=r(3.8,6.2),k=j%2?0x368b53:0x8bb936
   const f=(v,w)=>{
     const dx=d*v,h=1.57*sin(PI*v)-v*(j%2?2.26:.27)
     return P(b+cos(a)*dx-sin(a)*w,9+h-abs(w)*.51,sin(a)*dx+cos(a)*w)
   }
   for(let i=0;i<3;i++){
     const u=i/3,v=(i+1)/3,w=sin(PI*v)**.46*.83
     for(let sign of [-1,1]){
       const p=f(u,0),q=f(v,0),b=f(v+.05,w*sign)
       m.quad(p,q,b,f(u+.063,sign*(i?.36:0)),shade(k,.84),0,shade(k,1.27),k,shade(k,sign>0?.76:1))
     }
   }
 }
 for(let j=0;j<3;j++)m.oval(add(tip,[cos(j*2)*.53*s,-s*.27,sin(j*2)*.53*s]),.48*s,.54*s,.48*s,0xc78325,4,2)
}
function tideArch(m,b,r){
 const P=(i,r,d,s)=>[b.x+cos(PI*i/22)*(b.w+r),sin(PI*i/22)*(b.h+r)-1,b.z+d*s]
 for(let i=0;i<22;i++){
   let w=r(7,12),d=r(4.36,5.19)
   for(const s of [-1,1]){
     const a=P(i,0,d,s),u=P(i+1,0,d,s),v=P(i+1,w,d+1,s),q=P(i,w,d+1,s)
     const c=shade(0xbfb9a1,r(.89,1.17))
     m.quad(a,u,v,q,shade(c,.72),0,shade(c,.83),c,shade(c,1.12))
     if(i<9||i>13)for(let j=0;j<3;j++){
       const z=i+r(),l=P(z,w+.13,d+1,s),t=P(z+.32,w+.24,d+1.35,s)
       m.tri(l,t,add(l,[r(-1,1),-r(1.5,5.8),s*1.4]),0x36a360,0,0xb3da45,0x234949)
     }
   }
   m.quad(P(i,0,6,-1),P(i,0,6,1),P(i+1,0,6,1),P(i+1,0,6,-1),shade(0x515d61,r(.81,1.1)))
   m.quad(P(i,w,6,-1),P(i,w,6,1),P(i+1,w,6,1),P(i+1,w,6,-1),0x719c44)
   m.quad(P(i,0,5.14,-1),P(i,0,5.14,1),P(i,w,5.14,1),P(i,w,5.14,-1),0x696752)
   if(i%5===3)palm(m,r,...P(i,w-.27,0,1),r(.62,1.14))
 }
}
function lighthouse(m,P){
 for(let i=0;i<5;i++)m.tube(P(0,i*6-.25,0),P(0,i*6+6,0),8-i,7-i,i%2?0xc9301c:0xffe9c9,14)
 m.tube(P(0,29,0),P(0,31,0),6.2,6.41,0x2b4d58,14)
 m.tube(P(0,31,0),P(0,35,0),3,3,0xffffac,10,8)
 m.tube(P(0,35,0),P(0,41,0),5.51,0,0xd73625,12)
 m.tube(P(0,39,0),P(0,46,0),.26,.18,0xffe47a,6)
 m.tri(P(0,46,0),P(0,43,0),P(7,44,0),0xfe5e52,8)
 for(let i=0;i<14;i++){
   const a=i*TAU/14,x=cos(a),z=sin(a)
   m.tube(P(x*6,30,z*6),P(x*6,32.6,z*6),.21,.18,0x263741,5)
   m.tube(P(x*3.3,31,z*3.3),P(x*3.3,35,z*3.3),.36,.21,0x293c43,4)
   m.tube(P(x*6,32.41,z*6),P(cos(a+TAU/14)*6,32.41,sin(a+TAU/14)*6),.15,.19,0x283542,4)
 }
 for(let i=0;i<4;i++){
   const h=4+i*6
   m.quad(P(-.9,h-1,i-7.58),P(.9,h-1,i-7.58),P(.9,h+1,i-7.58),P(-.9,h+1,i-7.58),0x1e4153)
 }
}
function ship(m,P,broken){
 let last
 for(let i=0;i<=14;i++){
   const u=i/14,v=sin(PI*u),w=4.3*v**.51,z=(u-.5)*28
   const row=[P(-w,5.1-2*v,z),P(-w*.72,0,z),P(0,-1,z),P(w*.72,0,z),P(w,5.1-2*v,z)]
   if(last){
     for(let j=0;j<4;j++)m.quad(last[j],last[j+1],row[j+1],row[j],j%2?0x863b25:0xa85731)
     m.quad(row[0],row[4],last[4],last[0],0xbd884d)
     for(let j of [0,4])m.tube(last[j],row[j],.26,.14,0xffcb64,5)
   }
   last=row
 }
 for(let j=0;j<2;j++){
   const z=j*9-5,h=(j?18:23)*(broken?.47:1)
   m.tube(P(0,2,z),P(0,h,z),.42,.22,0x663d28,6)
   m.tube(P(-7,h-2,z),P(7,h-2,z),.23,.21,0xa77144,5)
   if(!broken||!j){
     m.tri(P(0,h+1,z),P(0,h-1,z),P(4,h,z),0xfe4b26,8)
     const sail=(u,v)=>P((u-.5)*(12+v*2),h-2-(h-8)*v,z+sin(v*PI)*3)
     for(let n=0;n<7;n++)for(let i=0;i<4;i++){
       const u=i/4,v=n/7
       m.quad(sail(u,v),sail(u+.25,v),sail(u+.25,v+1/7),sail(u,v+1/7),shade(i%2?0xf7eacb:0xf38847,.84+n*.047))
     }
   }
 }
}
function pagoda(m,P,tiers){
 const gold=0xffb454,plum=0x652958
 for(let i=0;i<tiers;i++){
   const h=i*11,w=17-i*2.1
   const corner=(j,u,y)=>P(w*u*cos(j*PI/4),h+y,w*u*sin(j*PI/4))
   m.tube(P(0,h-1,0),P(0,h+8,0),w*.61,w*.61,0xaf4778,8)
   for(let j=0;j<8;j++){
     m.quad(corner(j,.64,2),corner(j+1,.64,2),corner(j+1,.64,6.5),corner(j,.64,6.5),0xffbd6a,8)
     m.tube(corner(j,.68,.2),corner(j,.68,8),.71,.64,plum,6)
     for(let k=1;k<=4;k++)m.tube(corner(j+k/5,.652,2),corner(j+k/5,.652,6.5),.138,.138,plum,4)
     const e=corner(j,1.24,10.3),a=corner(j+.5,1.09,8.22),b=corner(j+1,1.24,10.3)
     const tip=corner(j,.36,13.33),f=corner(j+1,.36,13.33)
     m.quad(e,a,f,tip,0x275471,0,0x3f8ea3,0x842a70,0x83a9d4)
     m.tri(a,b,f,0x287487,0,0x366382,0x9f578f)
     m.tube(e,a,.33,.31,gold,4,8);m.tube(a,b,.31,.33,gold,4,8)
     m.tube(e,add(e,[0,-2.11,0]),.091,.1,plum,4)
     m.oval(add(e,[0,-2.11,0]),.84,1.26,.84,0xff6b58,6,4,8)
   }
 }
 m.tube(P(0,tiers*11-1,0),P(0,tiers*11+16,0),3.8,0,gold,6)
 for(let j=0;j<5;j++)m.oval(P(0,tiers*11+4+j*2.3,0),3-j*.42,.64,3-j*.42,plum,6,3)
}
function willow(m,P,r){
 const c=r()<.4?0xff94ce:0x924fbd
 m.tube(P(0,-2,0),P(.38,10,0),1.57,.76,0x3c2c64,7)
 for(let i=0;i<7;i++){
   const a=i*TAU/7,w=r(5,10),h=r(11,17)
   const b=P(w*cos(a),h,w*sin(a))
   m.tube(P(0,6,0),b,.71,.43,0x4a315e,5)
   m.oval(b,w*.72,w*.38,w*.65,(k,j)=>shade(c,r(.84,1.17)*(.53+k*.145)),6,4)
   for(let j=0;j<7;j++){
     const u=add(b,[r(-3.51,3.51),0,r(-3.51,3.51)])
     const v=add(u,[.31,r(-14.1,-4.8),.43])
     m.tri(add(u,[.77,0,0]),u,v,c,0,0x793386,0x96e9ff)
     m.tri(add(u,[0,0,.76]),u,v,c,0,c,0xff9db9)
     if(j%3===1)m.oval(v,.28,.67,.3,0xffb7d1,3,2,8)
   }
 }
}
function crystal(m,P,i,r){
 const k=i%3===0?0x5addec:i%3===1?0xb278ff:0xff94bd
 for(let n=0;n<4;n++){
   let h=r(3,15),x=r(-3,3),z=r(-3,3),l=P(x,-2,z),b=P(x*1.69,h*.72,z),t=P(x*1.98,h,z)
   m.tube(l,b,h*.11,h*.109,k,5)
   m.tube(b,t,h*.109,0,k,5,8)
   m.tube(add(b,[0,-.71,0]),b,.111,h*.112,0xe6e8ff,5,8)
 }
}
export function archipelagos(create,height){
 const r=random(74133)
 for(let b of arches)tideArch(create(b.x,18,b.z,61),b,r)
 for(const [x,z,rx,rz,h] of shoals){
   const m=create(x,h*.5,z,max(rx,rz)*1.28)
   if(x===1680)lighthouse(m,frame([x,height(x,z),z]))
   for(let j=0;j<9;j++){
     const a=r(0,TAU),d=r(.56,.89),X=x+cos(a)*rx*d,Z=z+sin(a)*rz*d,Y=height(X,Z)
     if(j===3)m.far=m.n
     if(Y>1.33)palm(m,r,X,Y-1,Z,r(.84,1.81))
   }
   for(let j=0;j<6;j++){
     const a=r(0,TAU),X=x+cos(a)*rx,Z=z+sin(a)*rz,Y=height(X,Z)
     if(Y>2.6)continue
     const c=j%2?0xff826c:0xffb238
     for(let k=-2;k<=2;k++){
       const end=[X+.89*k,2+r(0,2.6)-abs(k)*.51,Z+.31*k]
       m.tube([X,-1,Z],end,.59,.41,c,5)
       m.oval(end,.43,.39,.47,0xffbf9b,5,3)
     }
   }
 }
 for(const [x,z,yaw,broken] of [[1667,-181,.71,false],[1713,8,1.28,true],[1640,276,-1.41,false],[1911,112,2.51,false]]){
   ship(create(x,7,z,36),frame([x,.12,z],yaw,broken?.16:.03,broken?-.57:0),broken)
 }
 for(const [x,z,rx,rz,h] of reaches){
   const m=create(x,h*.5,z,max(rx,rz)*1.72)
   if(x===-1740||x===-1887||x===-1576)pagoda(m,frame([x,height(x,z)-1,z]),x===-1740?4:2)
   for(let j=0;j<18;j++){
     const a=r(0,TAU),d=r(.52,.92),X=x+cos(a)*rx*d,Z=z+sin(a)*rz*d,Y=height(X,Z)
     if(Y<-.7)continue
     const P=frame([X,Y-.28,Z],a,0,0,r(.71,1.54))
     if(j===3)m.far=m.n
     if(j<5)willow(m,P,r);else crystal(m,P,j,r)
   }
 }
}
