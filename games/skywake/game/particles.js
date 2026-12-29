import {TAU,PI,sin,cos,add,sub,lerp,random,frame,abs,clamp,atan2,hypot,shade,max,min,unit,cross} from './mesh.js'
import {falls,lifts} from './land.js'
import {lights,manta,wind} from './spectacle.js'
import {flockModels} from './flock.js'
import {runeHue} from './journeys.js'
import {lessons} from './lessons.js'
import {dragon,dye} from './drake.js'
import {activities,rivalAt,gateAt} from './flight.js'
import {wyrm} from './guardians.js'
import {eggs,pups,relics,region,river,width,breeds} from './atlas.js'
// Short roostertails begin exactly at the outer finger. Their curved wake
// widens behind the turn and falls back to the surface under gravity.
function spray(m,fx,cam,g,q,tips){
 const t=g.time,axes=frame([0,0,0],g.track)
 for(let index=0;index<2;index++){
   const s=index?1:-1,tip=tips[index],r=random(5241+index)
   const strength=clamp((2.59-tip[1])*.65)*clamp(g.speed/26)
   if(strength<.026)continue
   const throwUp=1+g.touchdown*.96+clamp((g.speed-32)/40)*.42
   // The outer fingers shear a fine sheet out of the surface. It rises
   // beside the moving joint, fragments into droplets and trails away.
   const curl=(u,side,up,z)=>{
     const p=add(tip,axes(s*(side+.86*u)-u*u*1.36*g.bank,0,z-u*3.82))
     p[1]=.056+strength*(.66*tip[1]*(1-u)**3+4*u*(1-u)*up*throwUp)
     return p
   }
   for(let i=0;i<(q?72:43)*strength;i++){
     const z=r(-.19,.68),side=r(-.56,.29),slope=r(-.76,1.58)
     const u=((t*r(2.9,4.27)+r())%1+1)%1
     const h=r(.76,2.26),len=r(.019,.068)
     const p=curl(u,side+slope*u,h,z),end=min(1,u+len)
     const b=curl(end,side+slope*end,h,z)
     const w=r(.015,.047)*(1-u*.75)
     m.tri(add(p,cam.right,-w),add(p,cam.right,w),b,i%4?0xc7faff:0x80d7fb,8,0xfaffff,0xd8fcff)
     if(i%2===0)fx.billboard(cam,p,w*1.33,w*1.67,0xffffff,4)
   }
   for(let j=0;j<(q?14:8)*strength;j++){
     const side=r(-.56,.23),h=r(.64,1.39),phase=t*17+j*5.41,z=r(-.26,.48)
     const v=r(-.32,.44)
     let last
     for(let n=0;n<8;n++){
       const a=n*.074,w=(.088+.086*sin(phase-n*2.48))*(1-a)
       const p=curl(a,side+v*a+.049*sin(phase-n),h+.13*cos(phase-n*2),z)
       const b=add(p,cam.right,s*w)
       if(last)fx.quad(last[0],p,b,last[1],0x9cedff,17,0xfbffff,0xefffff,0x70cddd)
       last=[p,b]
     }
   }
   const point=(a,dx,dy,z0=0)=>{
      const p=add(tip,axes(s*(a*1.36+dx-.49)-a*a*3.65*g.bank,0,z0-a*6.56+.293))
      p[1]=.076+dy*throwUp
      return p
   }
   for(let j=0;j<9*strength;j++){
     const offset=r(-.33,.28),along=r(-.39,.43)
     let last
     for(let i=0;i<=9;i++){
       const a=i/9,w=(.092+r(0,.33))*(1-a*.67)
       const h=.06+sin(a*PI)*r(.0,.16)
       const c=point(a,offset+r(-.18,.18),h,along),l=add(c,cam.right,w*s)
       if(last&&r()<.82)fx.quad(last[0],c,l,last[1],0x78cdda,17,0xd6ffff,0xefffff,0x8ee0fb)
       last=[c,l]
     }
   }
   const beads=(q?226:111)*strength
   for(let i=0;i<beads;i++){
     const a=((r()+t*r(1.76,2.66))%1+1)%1
     const w=(1-a*.79)*r(.011,.055)
     const h=a*(1-a)*r(.16,6.74)+(1-a)**5*tip[1]*r(.09,1.33)
     const p=point(a,r(-.27,.23)+a*r(-.97,1.26),h,r(-.21,.34))
     const e=point(a+.041,r(-.13,.16)+a*r(-.74,1.39),h+.15-a*.36)
     const color=i%4?0xe5ffff:0x91e6ff
     m.tri(add(p,cam.right,w),add(p,cam.right,-w),e,color,8,0xffffff,0x80daf4)
     if(i%4===0)fx.billboard(cam,p,w*1.76,w*2.5,0xeaffff,4)
     if(i%12===0)fx.billboard(cam,p,.18,.25,0xe7fffd,11)
   }
 }
}
export function effects(m,fx,cam,g,q,tips){
 const t=g.time,r=random(5)
 for(let [s,z,w] of falls){
   const x=river(z)+s*(width(z)-3)
   if(hypot(x-g.x,z-g.z)>271)continue
   for(let i=0;i<62;i++){
     let v=(t*r(.64,1.2)+r())%1
     fx.billboard(cam,[x+r(-1.1,1)-s*v*3,v*r(.8,3.9),z+r(-w,w)],1.58-v,1.6-v,0xd1f7ff,11)
   }
 }
 if(g.y<6&&g.clearance>=g.y-.01)spray(m,fx,cam,g,q,tips)
 if(!g.school&&g.id===-1&&!(g.book.eggs&1))for(let i=0;i<26;i++){
   const z=5+i*5
   if(z-g.z<3)continue
   const p=[river(z)+3.2*sin(z*.097),3+sin(i*.7+t*2)*.48,z]
   fx.billboard(cam,p,.75,.79,0xffb425,5)
 }
 if(g.school){
   const s=g.school.i,target=lessons[s].point
   if(s===1)lights(m,fx,cam,g,{lights:[target]})
   if(s===0||s===2||s===4)for(let i=0;i<13;i++){
     const p=lerp(lessons[s].start,target,i/12)
     if(p[2]<g.z+6)continue
     if(s===0)p[1]=1.68
     if(s===4)p[0]=target[0]+8*clamp((target[2]-p[2])/35)
     fx.billboard(cam,p,.64,.9,i===12?0x78f5fa:0xffdf64,5)
   }
 }else if(g.id===-1)treasures(m,fx,cam,g)
 const a=activities[g.id]
 if(a?.track)course(m,fx,cam,g)
 if(a?.lights)lights(m,fx,cam,g,a)
 if(g.boss)guardian(m,fx,cam,g)
 if(g.flame&&!a?.flock)breath(m,fx,cam,g,r)
 flockModels(m,fx,cam,g)
 weather(m,fx,cam,g,q)
 for(const p of g.puffs){
   const v=clamp(p.age/.83),gate=!!activities[g.id]?.track
   for(let j=0;j<(gate?26:38);j++){
     const a=j*7.12
     const u=gate?cam.right:[1,0,0],w=gate?cam.up:[0,0,1]
     const radius=gate?(g.id===0?7:14)+v*r(2,11):(2-v)*v*r(2,13)
     const o=add(add(p.pos,u,radius*cos(a)),w,radius*sin(a))
     o[1]+=r(-2,4)*v
     const size=(gate?.77:1.46)*(1-v)
     fx.billboard(cam,o,size,size*1.28,p.color,5)
   }
 }
 const gold=(g.book.relics&31)===31,stars=g.book.relics===127
 if(g.dash||g.speed>46||g.rollSide||gold){
   for(let index=0;index<2;index++){
     let last
     for(let i=g.paths.length;i>=0;i--){
       const f=g.paths[i],a=f?f.tips[index]:tips[index]
       const strength=f?clamp(1-(g.time-f.t)*1.98):1
       if(!strength)break
       if(gold&&i%2){
         const c=stars?[0x61fbff,0xfe92d1,0xffdb73][i%3]:0xffda4c
         fx.billboard(cam,a,.31*strength,.45*strength,c,5)
       }
       if(g.dash||g.speed>46||g.rollSide){
         const w=(.023+.064*strength)*(g.rollSide?1.38:1)
         const b=add(a,cam.up,2*w/3),d=add(a,cam.up,-w/2)
         if(last)fx.quad(last[0],b,d,last[1],g.rollSide?0xffdeb6:0xbcf7ff,17,0xffffff,0x91efff,0x8beeff)
         last=[b,d]
       }
     }
   }
 }
}

function ring(m,o,yaw,r,w,c,t,segments=36,tilt=0,vertical=r){
 const P=frame(o,yaw,tilt)
 let last
 for(let i=0;i<=segments;i++){
   const a=TAU*i/segments,x=sin(a),y=cos(a)
   const u=P(x*(r-w),y*(vertical-w),0),v=P(x*(r+w),y*(vertical+w),0)
   const k=(i+t*7)%9<2?0xfffee8:c
   if(last)m.quad(last[0],u,v,last[1],k,8,k,shade(k,.78),shade(k,.83))
   last=[u,v]
 }
}
const distance=(g,p)=>hypot(g.x-p[0],g.y-p[1],g.z-p[2])
function treasures(m,fx,cam,g){
 const t=g.time
 for(let [i,p] of eggs.entries()){
   if(g.book.eggs&1<<i||distance(g,p)>484)continue
   const c=[0xffb226,0xec5830,0x78cdff,0xff872a,0xe572fc,0x83ffbd,0x62fffa,0xffede9,0xffaa74,0x79ffcc,0xb5a2ff,0xff7ea9][i]
   const o=add(p,[0,sin(t*2)*.62,0])
   m.oval(o,1.55,2.17,1.55,(i,j)=>i===3||i===4&&j%3===0?0xffef8a:c,12,9,12,(x,y,z)=>add(o,[x*(1-y*.086),y,z*(1-y*.086)]))
   fx.billboard(cam,o,5,6,c,11)
   for(let j=0;j<9;j++){
     let a=j*TAU/9+t
     fx.billboard(cam,add(o,[3*cos(a),sin(t*2+j*.81)*2.3,3*sin(a)]),.77,1.2,0xffef78,5)
   }
 }
 for(const [i,p] of pups.entries()){
   if(g.book.pups&1<<i||distance(g,p)>389)continue
   dragon(m,p,t*.53,sin(t)*.13,0,.7,(i+1)%5,t*4,.66,0,true)
   for(let j=0;j<4;j++)ring(m,p,j*.79+t*.24,5.9,.177,0xe05a29,t,24)
   ring(m,p,t*.51,5.96,.33,0xffb12f,t,24,PI/2)
   fx.billboard(cam,p,8,8,0xff7841,11)
 }
 relics.forEach((o,i)=>{
   if(g.book.relics&1<<i||distance(g,o)>275||i===0)return
   ring(m,o,t*.61,3,.36,0x48eacf,t)
   fx.billboard(cam,o,2.9,3.2,0x67ffdd,5)
 })
}
function course(m,fx,cam,g){
 const a=activities[g.id],track=a.track
 for(let i=g.gate;i<min(g.gate+5,track.length);i++){
   const {p:o,yaw,pitch,radius,vertical}=gateAt(a,i)
   const active=i===g.gate,rune=a.runes?.[i],c=active?(runeHue[rune]||0xffb731):0x57dcec
   const P=frame(o,yaw,pitch)
   ring(m,o,yaw,radius,active?.61:.27,c,g.time,54,pitch,vertical)
   if(active){
     for(let j=0;j<12;j++){
       const b=j*TAU/12
       fx.billboard(cam,P(radius*cos(b),vertical*sin(b),0),2.3,2.3,c,5)
     }
     fx.billboard(cam,o,2.9,3,rune?c:0xffda38,5)
   }
   if(track[i+1])for(let j=1;j<7;j++){
     const p=lerp(o,track[i+1],j/7)
     fx.billboard(cam,p,.69,.74,c,5)
   }
 }
 if(!a.rival)return
 const r=rivalAt(g.id,g.elapsed)
 if(distance(g,r.o)>4.6){
   dragon(m,r.o,r.yaw,r.pitch,sin(g.time*2)*.43,.86,g.id===0?1:g.id===4?2:3,g.time*4.7,.84,0,true)
   for(const side of [-1,1]){
     let last
     for(let j=0;j<10;j++){
       const old=rivalAt(g.id,max(0,g.elapsed-j*.077))
       const f=frame(old.o,old.yaw,old.pitch),w=.31*(1-j/10)
       const p=f(3.97*side,-.43,-1),q=f((3.97+w)*side,-.43,-1)
       if(last)fx.quad(last[0],p,q,last[1],0xa3f6ff,7)
       last=[p,q]
     }
   }
 }
}
function guardian(m,fx,cam,g){
 const t=g.elapsed,o=g.boss.pos,ice=g.id===3,c=ice||g.id===7?0x95faff:0xff5823
 const yaw=atan2(g.x-o[0],g.z-o[2]),P=frame(o,yaw)
 if(g.id===7)manta(m,fx,cam,g)
 else{
   wyrm(m,fx,cam,g)
   if(g.shield){
      for(let i=0;i<6;i++)ring(m,o,i*.53+t,25,.24,0x85eeff,t,40)
      fx.billboard(cam,o,31,31,c,11)
   }
 }
 if(g.id===7&&g.volley<.72){
   const flare=11-7*g.volley
   fx.billboard(cam,P(0,0,10),flare,flare,0xff5836,5)
 }
 for(const s of g.shots){
   const v=s.dir,o=s.pos
   const tip=ice?0xe0ffff:g.id===7?0xffb7f5:0xfff79d
   const hot=ice?0x7062da:g.id===7?0xef449b:0xff6224
   const cold=ice?0x2475ca:g.id===7?0x7633ac:0xb11e21
   const a=unit(cross(v,abs(v[1])>.93?[1,0,0]:[0,1,0])),b=cross(v,a)
   const edge=(r,ang,len)=>add(add(add(o,a,cos(ang)*r),b,sin(ang)*r),v,len)
   const start=add(o,v,ice?4.8:2.41),end=add(o,v,-8.2)
   for(let j=0;j<10;j++){
      const w=j*TAU/10+t*4.63,p=edge(2.06,w,.27),q=edge(2.06,w+TAU/10,.27)
      const r=edge(1.29,w,1.67)
      m.tri(p,q,r,j%2?hot:c,8,hot,tip)
      m.tri(q,r,start,c,8,tip,0xffffff)
      m.tri(p,r,start,c,8,tip,0xffffff)
      m.tri(p,q,end,hot,8,cold,cold)
      const tail=edge(j%2?2.86:1.9,w-1.37,-6+sin(t*18+w)*3)
      fx.tri(p,q,tail,c,17,tip,cold)
   }
   fx.billboard(cam,add(start,v,.28),2.26,2.26,tip,5)
   fx.billboard(cam,o,4.81,4.81,c,11)
   fx.billboard(cam,o,7.2,7.2,hot,16)
 }
}
function breath(m,fx,cam,g,r){
 const P=frame([g.x,g.y,g.z],g.yaw,g.pitch,g.bank)
 const kind=g.book.kind,h=g.flame,t=g.time
 const a=P(0,.41,2.8),b=g.beam||P(0,.53,breeds[kind].range*(.18+.49*h))
 const dir=unit(sub(b,a)),right=unit(cross(abs(dir[1])>.94?[1,0,0]:[0,1,0],dir)),up=cross(dir,right)
 const jet=(u,x,y)=>add(add(lerp(a,b,u),right,x),up,y)
 const heat=[0xf14013,0x07abc3,0x4d81ff,0xa531ff,0xff8018][kind]
 const spark=dye[kind][6],core=[0xfff2a4,0xeaffff,0xcaffff,0xffdeff,0xfff7b1][kind]
 const bolt=kind===3,frost=kind===2,twin=kind===4
 // Golden helices, curling steam and violet forked arcs all share
 // exactly the trajectory used for hits. Keep the reticle clear.
 for(let j=0;j<(bolt?3:twin?4:5);j++){
   let last
   const steps=bolt?16:27
   for(let n=0;n<=steps;n++){
     const u=n/steps
     const b=sin(u*PI),phase=TAU*(twin?.5*j:.25*j)+u*(twin?18:9)-t*(bolt?37:twin?11:17)
     const f=sin(u*21.33+t*23+j*5.7)
     const width=h*(.038+u**.66*(bolt?.19:twin?.41:.67))*(1+.29*f)
     const wave=bolt?sin(n*9.897+Math.floor(t*15)*3.8):1
     const radius=h*(b*.86+.29*u)*(bolt?wave*(j?2.17:1.45):twin?1.48:frost?.85:.73+.28*f)
     const arc=twin||bolt||j?radius:.2*radius
     const o=jet(u,cos(phase)*arc,sin(phase)*arc+.42*b)
     const l=add(o,cam.right,-width),v=add(o,cam.right,width)
     if(last){
       if(!j||twin&&j===1)m.quad(last[0],last[1],v,l,core,8,core,spark,core)
       else fx.quad(last[0],last[1],v,l,spark,17,heat,spark,core)
       if(bolt&&j===2&&n%3===1){
         const kink=add(o,cam.up,sin(n+t*16)*3.32)
         m.tri(v,l,kink,core,8,spark,heat)
       }
     }
     last=[l,v]
     if(!j||twin&&j===1)fx.billboard(cam,o,width*4.7,width*4.7,spark,11)
   }
 }
 for(let i=0;i<(bolt?28:62);i++){
   const u=((r()+t*r(.92,1.84))%1+1)%1
   const spread=(.084+u*3.47)*h
   const o=jet(u,r(-1,1)*spread,r(-1,1)*spread+(kind?0:u*1.05))
   const w=h*(.074+u*.61)*r(.43,1.41)
   const tip=add(o,dir,w*(frost?3.2:1.97))
   m.tri(add(o,cam.right,-w*.52),add(o,cam.right,w*.52),tip,core,8,i%2?heat:spark,core)
   if(frost){
     m.tri(add(o,cam.right,-w*.42),add(o,cam.right,w*.42),add(o,dir,-1.63*w),spark,8,core,heat)
     if(i%4===0)fx.billboard(cam,o,w*1.43,w*2.58,core,5)
   }else{
     fx.billboard(cam,o,w*1.92,w*2.12,i%2?spark:heat,11)
     if(i%3===0)fx.billboard(cam,o,w*.56,w*.91,core,4)
   }
 }
 if(g.beam){
   fx.billboard(cam,b,6.63*h,7.53*h,spark,7)
   fx.billboard(cam,b,2.17*h,3.74*h,core,5)
 }
}
function weather(m,fx,cam,g,q){
 const zone=region(g.x,g.z),t=g.time
 wind(m,fx,cam,g,q,zone)
 if(zone===2)lifts(m,fx,cam,g)
 const r=random(205)
 if(zone===1){
   for(let i=0;i<97;i++){
     const a=TAU*r(),d=r(0,110),v=(r()+t*.18)%1
     const x=-848+cos(a)*d,z=-610+sin(a)*d,p=[x,202+v*231,z]
     const s=min((1-v)*5.4,hypot(p[0]-g.x,p[1]-g.y,p[2]-g.z)*.049)
     fx.billboard(cam,p,s,s*1.24,0xff7515,5)
     if(i%3===0)fx.billboard(cam,p,19,23,0x8c4a45,11)
   }
 }
 if(zone)for(let i=0;i<(q?95:50);i++){
   const drift=(o,v,s)=>(o+v+1e5)%s
   const x=g.x+drift(r(0,90)-g.x,t*3,90)-45,z=g.z+drift(r(0,90)-g.z,t*.8,90)-45
   const y=g.y+drift(r(0,60)-g.y,zone===1?t*8:-t*3,60)-30
   fx.billboard(cam,[x,y,z],.14,.24,[0,0xff9a3e,0xffffff,0xffdc93,0xffbbdb,0,0xa7ffee,0xffadb7][zone],zone===1?5:4)
 }
 for(let i=0;i<17;i++){
   const a=i*8+t*.16,flap=sin(t*4+i*2)*.89
   const p=frame([153*cos(a)+i*7,65+sin(i*20)*22,154*sin(a)+215],1.57-a,0,.23)
   for(let s of [-1,1])m.tri(p(0,0,-.4),p(0,0,.46),p(s*2,flap,-.23),0xfffeee)
 }
}
