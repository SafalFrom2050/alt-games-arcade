import {TAU,PI,sin,cos,add,lerp,random,frame,abs,clamp,hypot,shade,max,min,blend} from './mesh.js'
import {thermals} from './soar.js'
import {rayWing} from './journeys.js'
import {islands,height} from './atlas.js'

function lamp(m,fx,cam,o,time,on,s=1){
 const P=frame(o,time*.28,0,sin(time*1.7)*.088,s)
 const c=on?0xffbc3f:0xe97948
 m.oval(o,3.7*s,4.91*s,3.7*s,(i,j)=>j%2?c:shade(c,1.19),12,7,8,
    (x,y,z)=>P(x/s,y/s,z/s))
 for(let i of [-1,1]){
   m.tube(P(0,4.1*i-.28,0),P(0,4.1*i+.28,0),2.21*s,2.21*s,0x753743,9)
   m.tube(P(0,3.72*i-.17,0),P(0,3.72*i+.17,0),2.63*s,2.63*s,0xffe596,9,8)
 }
 for(let j=0;j<6;j++){
   const a=j*PI/3,p=P(cos(a)*2.1,-4.21,sin(a)*2.1)
   m.tube(p,P(cos(a)*2.6,-7.45,sin(a)*2.6),.23*s,.093*s,0xffcd61,4,8)
 }
 for(let i of [-1,1]){
   const t=P(0,0,i*3.77)
   m.quad(add(t,[0,2*s,0]),add(t,[1.63*s,0,0]),add(t,[0,-2*s,0]),add(t,[-1.63*s,0,0]),0xfff6ae,8)
 }
 fx.billboard(cam,o,9*s,12*s,on?0xffc443:0xff614c,11)
}
export function lights(m,fx,cam,g,a){
 for(const [i,p] of a.lights.entries()){
   if(i>g.gate+3)continue
   if(i<g.gate){
     const age=g.elapsed-g.lit[i]
     if(age>23)continue
     const o=add(p,[7*sin(age*.54),age*12,3*cos(age*.71)])
     lamp(m,fx,cam,o,g.time,true)
     for(let j=0;j<7;j++)fx.billboard(cam,add(o,[4*cos(j),-j*3,4*sin(j)]),1.1,1.3,0xffc653,5)
   }else if(i===g.gate){
     lamp(m,fx,cam,p,g.time,g.chain>.28)
     for(let j=0;j<16;j++){
       const u=j*TAU/16+g.time*.28
       fx.billboard(cam,add(p,cam.right,6.42*sin(u)).map((v,k)=>v+6.42*cam.up[k]*cos(u)),.79,.79,g.lock&&!g.overheat?0xffcb53:0xfffeea,5)
     }
   }else {
     m.oval(p,2.77,4.11,2.77,0x906498,8,5)
     fx.billboard(cam,p,5,7,0x94c1ff,11)
   }
 }
}
function signal(m,fx,cam,g,zone){
 const r=random(142),t=g.time
 if(zone===7){
   for(let j=0;j<66;j++){
     const o=[r(-2050,-1380)+11*sin(t*.35+j),12+((r(0,247)+t*.91)%247),r(-430,410)]
     if(hypot(o[0]-g.x,o[2]-g.z)<175){
       if(g.id!==5)lamp(m,fx,cam,o,t+j,true,.36)
     }else{
       m.oval(o,1.23,1.86,1.23,0xffbc60,5,3,8)
       fx.billboard(cam,o,4,5,0xff5d71,7)
     }
   }
 }
 if(zone===6){
   const tower=[1680,height(1680,163)+33,163]
   const b=frame(tower,t*1.31)
   fx.billboard(cam,tower,9.7,9.7,0xffda68,5)
   for(let j=0;j<14;j++){
     const s=j*1.31+1.7
     fx.billboard(cam,b(0,0,5+j*7),s,s*.64,0xfff883,16)
   }
   for(let i=0;i<5;i++){
     const a=t*.61+i*6.55
     const X=[1616,1767,1890,1730,1795][i]+56*sin(a),Z=[-162,-58,119,67,226][i]+22*cos(a)
     for(let j=0;j<5;j++){
       const u=(t*.78+i*.721+j*.081)%1,h=sin(u*PI)*7.2-1
       if(h<-.8)continue
       const P=frame([X+r(-2,2)-j*1.23,h,Z+r(-2,2)],1.57+a,cos(u*PI)*1.21,-.21)
       const c=j%3===1?0xf2ce42:0x34c1da
       m.tube(P(0,0,-1.3),P(0,0,.3),.04,.51,c,6)
       m.tube(P(0,0,.3),P(0,0,1.19),.52,.02,0x61f3ea,6)
       m.tri(P(0,0,-1),P(0,.67,-1.66),P(0,-.67,-1.66),0xffab38)
       for(let s of [-1,1])m.tri(P(0,0,.41),P(.92*s,.1,-.51),P(0,0,-.6),0xabeef7)
       if(h<1.4)fx.billboard(cam,P(0,0,-1.62),.93,1.05,0xffffff,7)
     }
   }
 }
}

export function wind(m,fx,cam,g,q,zone){
 const t=g.time
 signal(m,fx,cam,g,zone)
 for(let [x,z,r,low,high] of thermals){
   if(hypot(x-g.x,z-g.z)>491||g.boss)continue
   for(let j=0;j<(q?7:4);j++){
     const v=(t*.083+j/7)%1,y=low+v*(high-low)
     let old
     for(let i=0;i<=17;i++){
       const u=i/17,a=u*1.76+v*8+j*3.17+t*.6,d=(.57+v*.29)*r
       const radius=.68*sin(u*PI)
       const o=[x+cos(a)*d,y+u*14,z+sin(a)*d]
       const p=add(o,[0,radius,0])
       if(old)fx.quad(old[0],old[1],p,o,0xffebb2,7)
       old=[o,p]
     }
     if(v<.93)fx.billboard(cam,old[1],1.07,1.97,0xffcf5e,5)
     for(let k=0;k<7;k++){
       const a=t*.91+j*2.97+k*1.34,d=r*(.17+.083*k)
       const p=[x+cos(a)*d,y+sin(k)*9,z+sin(a)*d]
       m.tri(p,add(p,[.19,.42,.39]),add(p,[.7*sin(a),1.21,.26]),0xffe981,8)
     }
   }
 }
 if(zone===4){
   for(const [x,y,z,r] of islands){
     if(hypot(g.x-x,g.z-z)>463)continue
     const low=max(1,height(x,z-r-12))
     for(let j=0;j<(q?35:17);j++){
       const u=(t*.27+j*.307)%1
       const p=[x+sin(21.81*j)*9,low+(y-low)*(1-u*u),z-r*1.047-14*u-3*cos(j)]
       const s=1.71+u*4
       fx.billboard(cam,p,s,s*1.28,0xcefffc,16)
     }
   }
 }
}

function ripple(m,centre,radius,hue,thick){
 let last
 for(let i=0;i<=96;i++){
   const u=TAU*i/96,x=cos(u),z=sin(u)
   const a=add(centre,[radius*x,0,radius*z]),b=add(a,[x*thick,0,z*thick])
   if(last)m.quad(last[0],last[1],b,a,i%7?0xffda7b:0xffefde,8,hue,hue,0xffffff)
   last=[a,b]
 }
}
export function manta(m,fx,cam,g){
 const b=g.boss,t=g.elapsed,P=frame(b.pos,b.yaw)
 const glow=b.phase>1?0xff91e3:0x53f9ff
 m.oval(b.pos,11.5,5.1,17.3,(i,j)=>i<4?0xbbdcff:0x392f83,14,8,0,(x,y,z)=>P(x,y,z))
 for(let k=0;k<2;k++){
   const side=k?1:-1
   const Q=(x,y,z)=>P(side*x,y,z)
   let last
   for(let i=0;i<=21;i++){
      const u=i/21,v=1-u
      const x=5+u*39,y=sin(t*2.6-u*.88+1.28)*11*u*u+u*6
      const zr=17*v**.61,zc=-4*u-3*sin(PI*u)
      const row=[Q(x,y,zc+zr),Q(x,y+4.8*v,zc+.22*zr),Q(x,y,zc-zr*1.18),Q(x,y-3.7*v,zc+.02*zr)]
      if(last){
        for(let j=0;j<4;j++){
          const n=(j+1)%4,base=j<2?0x48309a:0x276ba0
          const c=blend(base,glow,.12+.16*cos(u*16+t))
          m.quad(last[j],row[j],row[n],last[n],shade(c,.78),0,c,shade(c,1.35),c)
        }
        for(let j of [0,2])m.tube(last[j],row[j],.73,.66,glow,5,8)
        if(i%4===2)m.tube(row[0],row[1],.21,.26,glow,4,8)
      }
      last=row
   }
   let tail
   for(let i=0;i<=20;i++){
     const p=Q(2+.31*i+3*sin(t*2+i*.34),-i*.79+4.6*sin(t*2+i*.43),-11-2.53*i)
     if(tail)m.tube(tail,p,1.4-i*.061,1.36-i*.062,i%4?0x593276:glow,6,i%4?0:8)
     tail=p
   }
   m.tube(Q(4,-1,11),Q(11,3,29),3.14,0,glow,7,8)
   m.oval(Q(6.2,1.36,12.94),1.68,1.44,1.64,0xfff29a,8,5,8)
   if(b.crystal[k]>0){
     const o=rayWing(b,k,t),s=2.4+1.61*b.crystal[k]
     for(const sign of [-1,1])m.tube(o,add(o,[0,sign*(s+2.73),0]),s,0,glow,6,8)
     fx.billboard(cam,o,s*3,s*3.38,glow,7)
     fx.billboard(cam,o,s*2,s*2,0xfffbdc,5)
   }
 }
 if(!g.shield)fx.billboard(cam,P(0,0,11),14,14,0xffce5a,5)
 if(b.pulse<1.79)ripple(m,b.pos,12+18*b.pulse,0xff762c,1.24)
 for(const w of b.waves){
   ripple(m,w.pos,w.radius,0xff456b,2.7)
   const fade=clamp(1-w.radius/320)
   for(let j=0;j<65;j++){
     const a=j*TAU/65,p=add(w.pos,[cos(a)*w.radius,0,sin(a)*w.radius])
     fx.billboard(cam,p,9.16,13.2*fade,0xff538b,7)
   }
 }
}
