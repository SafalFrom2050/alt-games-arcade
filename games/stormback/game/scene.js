import {PI,sin,cos,abs,min,max,atan2,floor,clamp,mix,ease,spine,height,spot,span,active,rail} from './surf.js'
import {add,sub,unit,lerp,cross,frame,blend,white,ink,gold,tau,renderer} from './gl.js'
import {body,serpent} from './dragon.js'
import {voyageArt} from './courseArt.js'
import {world} from './archipelago.js'
import {rider} from './rider.js'
import {gifts} from './gifts.js'
// A turntable in the cloud dock. Reuse the skiff, pose and shaders from play.
function hangar(g,aspect,m,fx){
 const {angle,t,look}=g
 // Long focal length keeps the nearest foil and the off-centre helmet
 // inside the frame at every angle. Leave room for both thumb controls.
 const r=Math.max(1,1.19/aspect)*(look?14.85:13.92)
 const origin=[0,look?1.915:1.692,0]
 const eye=add(origin,[sin(angle),.148+.021*sin(t*.78),cos(angle)],r)
 const f=unit(sub(origin,eye)),right=unit(cross([0,1,0],f)),u=cross(f,right)
 const cam={eye,r:right,f,u,aspect,fy:4.44}
 const [, ,coat,,,,,c,d]=gifts[look]
 let last
 for(let j=0;j<=64;j++){
   const a=j*tau/64,ca=cos(a),sa=sin(a)
   const v=[ca*2.77,-.2,sa*2.77]
   if(last){
     m.tri([0,-.2,0],last,v,ink,0,blend(ink,coat,.43),blend(ink,coat,.36))
     m.rod(last,v,.018,.018,j%4?c:gold,4,1)
   }
   if(j%2===0){
     const q=[ca*2.56,-.193,sa*2.56]
     m.rod(v,q,.012,j%8?.013:.068,j%8?c:d,4,1)
   }
   const z=(j*.291+t*.17)%1
   fx.glow(cam,[ca*3.65,5*z-.9,sa*3.65],.086,.138,j%2?c:d)
   last=v
 }
 rider(m,fx,g,cam,false)
 return cam
}
function chase(g,aspect,title,reduced){
 const {s,t,x,path}=g
 const portrait=clamp((1.4-aspect)/.8),v=ease(g.lift/10)
 const p=spot(s,x,t,path),c=spine(s,t,path.level),f=spine(s+23,t,path.level)
 const back=10+3*portrait+v*7
 const amp=reduced?0:g.impact*.26*sin(20*t)
 const lateral=(f.x-c.x)/23
 let eye=[c.x+x*4.35-back*lateral-1.65*(1-portrait)-v*(5.7-portrait*2.3),p[1]+4.45+portrait*1.3+g.lift*.89+v*5.8+amp,s-back]
 let target=[c.x+x*3.6+lateral*7,p[1]+1.88+portrait*.32+g.lift*.56+.65*(f.y-c.y)*.45,s+5]
 if(title){
   eye=add(p,[-4.55+portrait*2.3,2.42+portrait*.9,-8.45-portrait*2])
   target=add(p,[2.65+.55*portrait,3.31+.38*portrait,4])
 }
 if(g.replay&&!reduced&&!g.result){
   const drift=sin(t*1.12)*.5+.5
   const action=active(g),room=action?ease((action.bite-s-18)/35):1
   eye[0]-=(6+5*drift)*room*(1-.34*portrait)
   eye[1]+=room*(1.7+drift)
   target[0]-=2.6*room
 }
 if(g.result==='crown'){
   const f=ease((g.outro||0)/.78)
   eye=add(eye,[f*6,f*1.48,-f*6]);target[1]+=f*3.1
 }
 if(g.result==='bite'){
   const f=ease((g.outro||0)/.54)
   eye=add(eye,[-active(g).side*f*4,f,-f*4]);target[1]+=f*2.4
 }
 if(g.run&&!reduced){
   const pitch=clamp((spine(s+45,t,path.level).y-c.y)*.044,-.47,.5)
   const sway=.58*sin(t*.77)+g.vx*.35
   eye[0]-=sway;eye[1]+=pitch+.56;target[1]+=pitch*2.81;target[0]+=.45*sway
 }
 if(g.run?.motherTime&&!reduced){
   const weight=ease((g.time-g.run.motherTime)*2)
   eye[0]-=5.7*weight;eye[2]-=2.17*weight;target[0]+=1.12*weight
 }
 if(g.run&&g.result==='crown'&&path.id%8===7){
   const dt=(g.outro||0),close=path.id===63,f=ease((dt-.61)/(close?2.39:1.81))
   const angle=(reduced?.64:close?1.27+.21*ease((dt-2.61)/2.2):1.22)*f
   const follow=add(p,[-sin(angle)*(close?7.8:13),2.71+1.37*portrait,-cos(angle)*(close?9:13)-1.18])
   eye=lerp(eye,follow,f)
   target=lerp(target,add(p,[0,close?1.87:3.72,close?-1.16:1.3]),f)
 }
 const fy=(title?1.89:1.86)-.6*portrait-v*.14-(reduced?0:g.boost*.053)
 if(!title){
   // Keep the eye above the back even on a plunging wave. Limit the angle
   // between the board and optical axis instead of limiting track pitch.
   const along=s-eye[2]
   for(const a of [.34,.58,.82,1]){
     const z=s-a*along,sp=spine(z,t,path.level),x=(mix(p[0],eye[0],a)-sp.x)/span
     if(abs(x)>1.07)continue
     const floorY=height(z,x,t,path,sp)
     const rise=(floorY-g.y+.43)/a
     eye[1]=max(eye[1],g.y+rise+.61)
   }
   const x=target[0]-eye[0],z=target[2]-eye[2],len=Math.hypot(x,z)
   const boardZ=((p[0]-eye[0])*x+along*z)/len
   const theta=atan2(g.y-eye[1],boardZ),angle=atan2(target[1]-eye[1],len)
   const low=theta+atan2(g.result==='crown'?.03:.21,fy),high=theta+atan2(.64,fy)
   const slope=clamp(angle,low,high)
   target[1]=eye[1]+Math.tan(slope)*len
 }
 const dir=unit(sub(target,eye)),r=unit(cross([0,1,0],dir)),u=cross(dir,r)
 return {eye,f:dir,r,u,fy,aspect,faceDist:33+portrait*15,faceOffset:6-portrait*14,faceY:10.95+5*portrait}
}
function marks(m,fx,g,cam){
 const {s,t,path}=g
 const P=(z,x,h=.22)=>spot(z,x,t,path,h)
 if(g.grind){
   const lane=active(g).side*.36
   let last
   for(let i=0;i<=18;i++){
     const f=i/18,q=P(mix(g.launch,g.grind,f),lane,rail(f)-.11)
     if(i){
       m.rod(last,q,.09+f*.36,.09+f*.36,white,6,0,gold)
       fx.glow(cam,add(q,[0,.35,0]),1.4,.44,0xe18a18)
     }
     last=q
   }
   for(let i=0;i<29;i++){
     const f=(t*4+i*.371)%1,o=P(s-.7,g.x,g.lift+.28)
     const q=add(o,[cos(i*5)*f*2,f*(1.8+sin(i*6)),-f*6])
     fx.rod(q,add(q,[0,.08,-.64]),.055,.004,0xffb43a,3,1)
   }
 }
 for(const k of path.gates){
   if(k.s>s+187||k.bite<s-15)continue
   if(k.s>s-28){
     for(let j=0;j<6;j++){
       const z=k.s-15+j*3.32,w=.81-j*.071
       for(let a of [-1,1]){
         const v=P(z,a*w),p=P(z+2.1,0),q=P(z+3.05,0),r=P(z+1.03,a*w)
         m.quad(v,p,q,r,0xffad23,1,white,white,0xffba29)
         m.rod(P(z,a*.91),P(z+3.32,a*.91),.11,.11,gold,5,1)
         fx.glow(cam,p,2.8,.79,0xff800b)
       }
     }
   }
   if(k.target>s-26){
     const z=k.target
     // A vertical halo remains legible when the target dips behind a ridge.
     let prevRing
     for(let j=0;j<=22;j++){
       const angle=j*tau/22
       const p=P(z,k.lane+.413*cos(angle),3.7+2.88*sin(angle))
       if(j){
         m.rod(prevRing,p,.175,.175,0xa34313,5,6)
         m.rod(add(prevRing,[0,0,-.155]),add(p,[0,0,-.155]),.111,.111,0xffed5a,4,1)
         if(j%3===0)fx.glow(cam,p,1.44,1.6,0xff802e)
       }
       prevRing=p
     }
     for(const a of [-1,1]){
       for(let j=-4;j<5;j++){
         const f=z+4*j,p=P(f,k.lane+a*.36,.16),q=P(f+3.4,k.lane+a*.36,.16)
         m.rod(p,q,.13,.13,0xb8ffff,5,1)
       }
     }
     let prev
     for(let i=0;i<=34;i++){
       const a=i*tau/34
       const p=P(z+9*cos(a),k.lane+.29*sin(a),.18)
       if(i)m.rod(prev,p,.113,.113,0xffe669,4,1)
       prev=p
     }
     {
       const y=3.69+.35*sin(4*t),p=P(z,k.lane,y)
       {m.rod(add(p,[0,-1.1,0]),p,0,.55,gold,5,1);m.rod(p,add(p,[0,1.1,0]),.55,0,white,5,1);fx.glow(cam,p,2.55,3.5,0xffaf20)}
     }
   }
   const d=k.bite-s
   if(d<120&&d>-12){
     const a=k.side
     for(let j=0;j<10;j++){
       const z=k.bite-52+j*5.5
       m.rod(P(z,-.13*a,.16),P(z+4.6,-.13*a,.16),.124,.124,0xff4256,4,1)
       if(j>3){
         m.rod(P(z,-.87*a,.16),P(z+4,-.87*a,.16),.135,.135,0x7ffff3,5,1)
         for(const l of [-1,1])m.quad(P(z,-.82*a),P(z+2.1*l,-a*.29),P(z+2.1*l+.85,-a*.29),P(z+.85,-a*.82),0xcaffef,1)
         if(j%2===0)for(let l of [-1,1])m.rod(P(z,l>0?.65*a:.14*a,.26),P(z+2.8,l>0?.14*a:.65*a,.2),.151,.15,0xff2947,5,1)
       }
       if(j>=4)m.rod(P(z,.36*a,.34),P(z+5.4,.36*a,.34),.092,.092,0xffc23e,5,1)
     }
   }
 }

}
function afterimage(m,fx,g,cam){
 const f=g.time*10,i=floor(f),a=g.ghost?.[i],b=g.ghost?.[i+1]
 if(!a||!b)return
 const z=mix(a[0],b[0],f-i)*.1,x=mix(a[1],b[1],f-i)*.01,h=mix(a[2],b[2],f-i)*.1+.21
 const diff=abs(z-g.s)
 if(z<g.s-3||diff>85||(diff<2.7&&abs(x-g.x)<.29))return
 const p=spot(z,x,g.t,g.path,h),u=add(p,[0,1.6,.14]),c=0x358db9
 fx.ball(p,.42,.16,1.4,c,8,4,1)
 fx.ball(add(u,[0,.53,0]),.42,.42,.43,c,7,4,1)
 fx.rod(add(p,[0,.74,0]),u,.28,.39,c,6,1)
 for(const a of [-1,1]){
   fx.rod(add(p,[0,0,a*.63]),add(p,[0,.89,0]),.14,.18,c,5,1)
   fx.rod(u,add(u,[a*.89,-.19,.04]),.18,.12,c,5,1)
 }
 fx.glow(cam,u,1.5,2.2,0x275498)
}
function finale(m,fx,g,cam){
 const t=g.outro||0,p=spot(g.s,g.x,g.t,g.path,.24)
 if(g.result==='bite'){
   // Only the rider's helmet comes flying out of the mouth.
   const f=clamp((t-.07)/.48)
   if(!f)return
   const o=add(p,[-active(g).side*f*5.4,1.7+sin(f*PI*.74)*4.7,-f*3.1])
   const T=frame(o,t*10,0,f*7,1.15)
   m.ball([0,0,0],.47,.51,.52,white,12,6,0,T)
   m.ball([0,.01,0],.15,.53,.55,0xff3420,9,6,0,T)
   m.ball([0,-.1,.22],.52,.26,.45,ink,10,6,0,T)
   for(const a of [-1,1])m.rod(T(a*.3,.31,0),T(a*.43,.72,-.06),.16,0,gold)
 }else{
   for(let j=0;j<88;j++){
     const f=t*(1+(j%5)*.23),r=7.6*f
     if(f>2.38)continue
     const o=add(p,[sin(j*45)*r,3+14*f-12*f*f+3*cos(j*3),cos(j*45)*r])
     const c=j%2?0xffde46:0x64ffff
     fx.rod(o,add(o,[.1,.22+f*.23,0]),.122,.01,c,3,1)
     fx.glow(cam,o,.6,.6,c)
   }
 }
}
function weather(m,fx,g,cam,low,reduced){
 const {s,t}=g
 const zone=g.path.zone??[0,4,3][g.path.level]
 const strength=[.23,.05,.16,.36,.03,.4,.14,.21][zone]
 const flash=reduced?0:max(0,strength-abs((t+.31)%(3.9+zone*.23)-.85)*2.3)+g.impact*.14
 const b=g.path.b
 // A travelling, arcing wake is generated by a real landing.
 if(g.impact>.01){
   const v=1-g.impact
   for(let a of [-1,1]){
     let prev
     for(let j=0;j<14;j++){
       const f=j/13
       const p=spot(s+f*(10+v*12),mix(g.x,a*.95,f)+sin(j*15)*v*.09,t,g.path,.21+sin(f*PI)*(.35+cos(j*17)*.29))
       if(prev)fx.rod(prev,p,.065,.085,b.light,4,1)
       if(j%2===0)fx.glow(cam,p,1.6,.8,b.tip)
       prev=p
     }
   }
 }
 if(!reduced&&g.boost>0){
   for(let i=0;i<26;i++){
     const a=i*23.24,d=7+(i*27.1+t*100)%24
     const v=add(add(cam.r.map(x=>x*cos(a)*cam.aspect),cam.u,sin(a)),cam.f,cam.fy*1.19)
     const p=add(cam.eye,v,d)
     fx.rod(p,add(p,cam.f,1.6+g.boost),.018*d/12,.001,b.light,3,1)
   }
 }
 if(flash>.06){
   for(const a of [1,-1]){
     let p
     for(let j=0;j<21;j++){
       const q=add(cam.eye,[a*(65+sin(j*23+t*2.8)*4+sin(j*.65)*8),62-j*5,123])
       if(j){fx.rod(p,q,.28,.17,0xb0fdff,3,1);fx.glow(cam,q,6,7,0x192db1)}
       p=q
     }
   }
 }
 for(let i=0;i<(low?64:127);i++){
   const z=((i*73-s*1.02-t*16)%89+89)%89-10
   const p=add(cam.eye,[(i%2?1:-1)*(3+abs(20*sin(47*i+t*.09))),cos(i*32.3)*12-3,z])
   const w=.026+.026*sin(i*.5)
   if(zone===1||zone===4||zone===6){
      const u=(zone===1?.123:.064)+.056*cos(i+3*t)
      const v=add(p,[sin(i*8+t)*1.6,4*sin(i*17+t*1.8),0])
      const col=zone===1?0xff96bb:zone===6?0xffdb77:0xbcfaff
      m.tri(add(v,[-u,-u,.07]),add(v,[u,.12,0]),add(v,[.1,-.1,u]),col,1)
      if(!low&&i%3===1)fx.glow(cam,v,.45,.63,col)
   }else if(zone===3||zone===7){
     p[1]+=sin(t*2+i*5)*2
     fx.rod(p,add(p,[.04,.36,.18]),w*1.7,0,zone===3?0xff9333:0xffec91,3,1)
     if(i%3===0)fx.glow(cam,p,.65,.79,0xef5511)
   }else fx.rod(p,add(p,[zone===2?1.1:0,zone===5?1.81:.26,1.1+g.boost*.8]),w,0,zone===5?0x76daff:i%4?b.tip:b.light,3,1)
 }

 return flash
}
export function stage(canvas){
 const gpu=renderer(canvas),{base,fx}=gpu
 return (g,title,low,reduced)=>{
   if(g.studio){gpu.render(hangar(g,canvas.width/canvas.height,base,fx),g,0);return}
   const cam=chase(g,canvas.width/canvas.height,title,reduced)
   world(base,fx,g,cam,title,low)
   body(base,fx,g,cam,low)
   serpent(base,fx,g,cam,low,title)
   if(!title)(g.run?voyageArt:marks)(base,fx,g,cam,low)
   if(!title)afterimage(base,fx,g,cam)
   if(g.result!=='bite'||!(g.outro>.045))rider(base,fx,g,cam,title)
   if(g.result&&g.result!=='lost')finale(base,fx,g,cam)
   const flash=weather(base,fx,g,cam,low,reduced)+(g.run&&g.result==='crown'&&g.path.id%8===7&&!reduced?.51*max(0,1-abs((g.outro||0)-1.47)*1.98):0)
   gpu.render(cam,g,flash)
 }
}
