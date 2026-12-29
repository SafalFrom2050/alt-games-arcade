import {PI,sin,cos,abs,min,max,clamp,atan2,height,spot,span,spine} from './surf.js'
import pilot from "./courier.js"
import regalia from "./regalia.js"
import {gifts} from './gifts.js'
import {sub,unit,cross,dot,frame,add,lerp,ink,white,gold,blend,tau} from './gl.js'
const red=0xff3026,crimson=0xc30d31,chalk=0xfff5dd,denim=0x253459,steel=0x57718d
// Match the Blender bind segment to the live two-bone pose. The transverse
// axes keep their width, only the long axis absorbs stretch.
function limb(T,a,b,p,q){
 const d=sub(b,a),u=unit(d),v=unit(sub(q,p))
 const x=unit(cross(u,[0,0,1])),y=cross(u,x)
 const X=unit(cross(v,[0,0,1])),Y=cross(v,X),Z=sub(q,p)
 return {world:(i,j,k)=>{
   const f=sub([i,j,k],a)
   return T(...add(add(add(p,X,dot(f,x)),Y,dot(f,y)),Z,dot(f,d)/dot(d,d)))
 }}
}
export function rider(m,fx,g,cam,title){
 const {s,x,path}=g,t=g.t+(g.outro||0),steer=clamp(g.vx/2.1,-1,1),spin=sin(PI*g.turn)
 const studio=g.studio,look=g.look||0,suit=gifts[look],paired=g.threads||0
 const p=studio?[0,0,0]:spot(s,x,g.t,path),o=[p[0],g.y+.19,s]
 const air=clamp(g.lift*.4),ground=1-air
 const ahead=spot(s+.65,x,g.t,path),back=spot(s-.65,x,g.t,path)
 const slope=studio?.06:atan2(ahead[1]-back[1],1.3)
 const bank=studio?-.056:atan2(height(s,x+.05,g.t,path)-height(s,x-.05,g.t,path),span*.1)
 const yaw=studio?0:atan2(ahead[0]-back[0]+g.vx*.35,1.3)+g.turn*tau
 const pitch=slope*ground+air*(clamp(g.vy*.02,-.54,.57)+spin*.2)
 const roll=ground*bank-.23*steer+air*(.45*spin+.1*sin(g.flight*3))
 const T=frame(o,yaw,pitch,roll,title?1.2:1.09)
 // Drop shadow is anchored to the moving skin throughout the flight.
 const radius=.78+air*.25
 let last
 if(!studio)for(let i=0;i<=20;i++){
   const ang=i*PI/10,b=spot(s+1.55*sin(ang),x+radius*cos(ang)/span,g.t,path,.085)
   if(last)m.tri(add(p,[0,.087,0]),last,b,air>.5?0x0b5465:0x102446,6)
   last=b
 }
 const comet=g.board.name==='Comet',manta=g.board.name==='Manta'
 const nozzles=a=>comet?T(a*.852,.343,-2.42):T(a*.358,.126,-1.63)
 for(const a of [-1,1]){
   const tintBase=look?a<0?suit[7]:suit[8]:g.boost?0xffac32:0x49efff
   const fuel=studio?blend(tintBase,0,.39):tintBase
   fx.glow(cam,nozzles(a),.63,.54,look?fuel:0x23baf9)
   if(!title&&!g.result){
     let tail=nozzles(a),strand=tail
     for(let j=1;j<=10;j++){
       const f=j/10,h=g.boost?1.35:.72,z=comet?2.42:1.63,w=comet?.132:.055
       const point=studio?T(a*(w*span+.53*f),.21+.38*f,-z-j*.158):
         spot(s-z-j*h,x-g.vx*.013*j+a*(w+f*.09),t,path,.23+g.lift-g.vy*air*f*.12)
       if(!studio)point[1]=max(point[1],spot(point[2],x,t,path,.1)[1])
       const tint=look===9?blend(fuel,studio?0x999742:0xfff368,.5+.48*cos(t*5-j*.77+a*2)):fuel
       const stream=look?m:fx
       stream.rod(tail,point,(1.16-f)*(studio?.065:.105),(1-f)*(studio?.065:.105),tint,4,1)
       if(paired){
          const theta=t*5.8-f*8,lat=f*(studio?1.13:1.78)
          const v=add(point,[a*lat*(.55+.58*cos(theta)),lat*(.67+.53*sin(theta)),0])
          m.rod(strand,v,.047,.035,a<0?suit[8]:suit[7],3,1)
          if(j<=paired){
             const r=.065+.035*cos(theta*2)
             m.tri(add(v,[0,r,0]),add(v,[r*a,-r,0]),add(v,[-r*a,-r,0]),suit[7],1,white,suit[8])
             if(j%3===1)fx.glow(cam,v,.23,.24,tint)
          }
          strand=v
       }
       tail=point
     }
   }
 }
 const crouch=clamp(.55*g.duck+.75*g.impact+.17*air+.032*sin(t*6)+.47*spin+.2*(g.grind?1:0))
 const lean=steer*.22-air*.16*spin,hip=[lean,1.14-.44*crouch,-.081*crouch]
 const F=frame(hip,-.32+.32*steer,.17+.42*crouch,.1-steer*.23+.42*spin)
 const position=(x,y,z)=>F(x,y-1.14,z)
 const together=g.run?.motherTime?clamp((g.time-g.run.motherTime+(g.outro||0))/.94):0
 const reunion=together*clamp((g.outro||0)*.63)
 const pose={body:{world:(...p)=>T(...position(...p))},head:{phase:crouch*.5,offset:[-.19, .23-steer*.54+1.14*reunion,steer*.17,0,0,0]}}
 const scarf=position(0,2,.1)
 for(const a of [-1,1]){
   const ankle=[.07,.37,a*.68],knee=[-.27-.21*crouch+lean*.45,.68-.137*crouch,a*(.54+crouch*.176)]
   const thigh=position(0,1.14,a*.19),joint=[-.27,.68,.54*a]
   pose['shin'+a]=limb(T,ankle,joint,ankle,knee)
   pose['trouser'+a]=limb(T,joint,[0,1.14,.19*a],knee,thigh)
   const sleeve=position(a*.35,1.81,a*.15)
   const ext=.68+.32*air+.2*abs(steer)-.21*crouch
   let elbow=add(sleeve,[a*ext*.62,-.25+.18*air-.17*steer*a,a*.32-.19*crouch])
   let hand=add(elbow,[a*ext*.48,-.14+.32*air-.27*steer*a,.26*a+.25*crouch])
   if(a<0&&spin>.01){
     hand=lerp(hand,[-.47,.15,-.52],spin)
     elbow=lerp(elbow,[-.82,.66,-.52],spin)
   }
   if(a>0&&g.grind)hand=lerp(hand,[.94,.29,-.19],.89)
   const e=[a*1.12,1.43,a*.54]
   pose['sleeve'+a]=limb(T,e,[a*.35,1.81,a*.15],elbow,sleeve)
   pose['gauntlet'+a]=limb(T,[a*1.42,1.19,a*.71],e,hand,elbow)
 }
 m.models.push({model:pilot.skiff,frame:T,pose})
 if(manta||comet){
    const phase=(t*.63)%1
    m.models.push({model:comet?regalia.comet:regalia.manta,frame:T,pose:{foil1:phase,'foil-1':phase}})
 }
 if(look){
    const flutter=(t*.68)%1
    const wing=a=>({phase:flutter,offset:[.18*air,-a*.11*steer,a*(.19*air+.46*together)]})
    m.models.push({model:regalia[suit[1]],frame:T,pose:{body:pose.body,head:pose.head,'fan-1':wing(-1),fan1:wing(1),dial:(t*.37)%1},low:!studio})
 }
 for(const a of [-1,1]){
   let last
   for(let i=0;i<=12;i++){
     const f=i/12,h=.092*(1.15-f*.49),l=f*(a>0?2.9:2.14)*(1-.71*together)*(studio?.74:1)
     const q=add(scarf,[.24*a+a*.42*f+sin(5*f+t*5)*.25*f-steer*.5*f,.054+(.44-1.19*together)*f+.26*sin(7*f-t*9+a)*f*(1-.69*together),-.29-l])
     const p=[T(q[0],q[1]-h,q[2]),T(q[0]+a*.096,q[1]+h,q[2])]
     if(last)m.quad(last[0],p[0],p[1],last[1],i===10?suit[5]:suit[3],0,i===10?white:suit[2],i===10?white:look?suit[7]:0xff5624,suit[2])
     last=p
   }
 }
}
