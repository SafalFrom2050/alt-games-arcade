import {PI,sin,cos,abs,min,max,clamp,mix,ease,spot,spine} from './surf.js'
import {add,lerp,frame,white,ink,gold,tau} from './gl.js'
import {currentCue,flying,throwing} from './encounters.js'
import court from './daystar.js'
const mint=0x62ffed,hot=0xff5932
export function playScene(m,fx,g,k,cam,low){
 const {s,path,t,run}=g
 const P=(z,x,y)=>spot(z,x,t,path,y)
 const prop=(id,q,rot=0,scale=1,pose=null,pitch=0,bank=0)=>m.models.push({model:court[id],frame:frame(q,rot,pitch,bank,scale),pose,low})
 const state=k.i===run.i&&run.act
 const turn=state?.index||0
 if(k.until<s-1)return
 const hero=P(s,g.x,1.36+g.lift)
 const phase=clamp((g.s-k.at)/k.length)
 const focus=k.cues[min(turn,k.cues.length-1)]
 if(state){
   const swinging=state.swing&&g.time-state.swing<state.swingTime
   if(flying(focus.action)&&g.lift>1.16&&!state.exit&&!swinging){
     prop('airsail',add(hero,[0,-.69,0]),g.vx*.27,clamp(g.lift*.37),null,sin(t*3)*.085,-g.vx*.16)
   }
   if(swinging){
      const tether=P(state.anchor.loc+8,state.anchor.x,18.3)
      const d=ease(1-(g.time-state.swing)/state.swingTime)
      fx.rod(hero,tether,.052,.18*d,mint,5,1)
      fx.glow(cam,tether,4.8,5.4,0xff5a48)
   }
   if(focus.action===5){
     for(let a of [-1,1])for(let i=0;i<8;i++){
       const d=7+i*11,v=P(s+d,a*1.4,1.3),u=add(v,[a*1.81,23+7*sin(d*.64+t),.54])
       fx.rod(v,u,.11,1.55,0x137bbc,5,1)
     }
   }
   if(focus.action===4&&state.brake)for(let j=0;j<14;j++){
      const f=(t*2+j*.71)%1
      const p=add(hero,[sin(j*7)*f*1.1,-1.23+f*.81,-f*2])
      fx.rod(p,add(p,[0,.2,-.6]),.046,.017,mint,3,1)
   }
 }
 for(let j=turn;j<k.cues.length;j++){
   const o=k.cues[j],u=o.action,x=o.x,z=o.loc,d=z-s
   if(d>180)break
   // The scoring window for a cast deliberately extends behind Mina. The
   // clock, flower and their aim rings may never move between her and the
   // chase camera. Keep the next target independent of this one.
   const cast=throwing(u)&&j===turn&&state?.sent
   const flyOut=throwing(u)?max(ease((12-d)/10),cast?ease((s-state.cast)/11):0):0
   if(flyOut>=1)continue
   const p=P(z,x,o.target)
   const col=throwing(u)?gold:u===4?0x8eeaff:mint
   if(u===2)prop('turbine',P(z,0,5.7),0,1.12,{rotor:[0,0,t*(1.1+k.phase*.16)+j]})
   if(u===1)prop('seed',add(p,[0,4.2+flyOut*6,1.21]),0,1-flyOut,null,.21,sin(t+j))
   if(u===4)for(const a of [-1,1])prop('shard',P(z,x+.96*a,0),0,1.17,null,.04,-a*.24)
   if(u===6)prop('lens',add(p,[0,2.16+flyOut*7,2.51]),0,1.13*(1-flyOut),{hand:[0,0,clamp(d/68,-.2,1.53)*4.32]})
   if(u===3){
      const f=clamp(d/103),ember=add(p,[(j%2?1:-1)*9*f,21*f,17*f])
      for(let a of [-1,1]){
        const vent=add(p,[a*9,-7,0])
        fx.rod(vent,add(vent,[a*2,22+.8*sin(12*t),.12]),2.5,.18,0xff4d0a,7,1)
      }
      if(j!==turn||!state?.sent){
        m.ball(ember,1.52,1.6,1.47,0xff7423,9,5,1)
        fx.glow(cam,ember,6.3,6.3,hot);fx.rod(ember,add(ember,[0,6,10]),1.2,.02,0xf83606,7,1)
      }
   }
   if(cast)continue
   const radius=flying(u)?3.28:2.34
   let prev
   for(let a=0;a<=16;a++){
     const f=a*PI/8+t*.3,q=add(p,[radius*cos(f),radius*sin(f),0])
     if(prev)m.rod(q,prev,.14,.14,a%4?col:white,4,1)
     if(a%4===0)fx.glow(cam,q,2,2,col)
     prev=q
   }
   for(let a of [-1,1]){
      const q=add(p,[0,.7*a,0]);m.rod(q,p,.02,.54,white,5,1,col)
      if(!flying(u))for(let i=0;i<3;i++){
        const z1=z-15+5*i
        m.rod(P(z1,x+a*.33,.21),P(z1+3.6,x,.21),.17,.09,col,4,1)
      }
   }
   fx.glow(cam,p,2.71,2.88,col)
 }
 if(state)for(const shot of state.shots){
   const dt=g.time-shot.time
   if(dt>1.11||!shot.ok)continue
   const goal=P(s+52,1.43,12)
   const q=lerp(hero,goal,ease(dt)),col=shot.action===3?hot:mint
   fx.glow(cam,q,5,4.4,col)
   fx.rod(lerp(hero,goal,clamp(dt-.24)),q,.14,.6,col,5,1)
 }
}
export function keeper(m,fx,g,cam,low){
 const {run:h,path,t,s}=g
 if(!h||path.id!==63||h.part!==3)return
 const last=path.steps.at(-2)
 const z=last.at,dist=z-s
 if(dist>159||dist<0&&!h.motherTime)return
 const dt=h.motherTime?g.time-h.motherTime+(g.outro||0):0
 const leap=clamp(dt/1.19),land=ease(leap)
 const rock=.13*sin((t+(g.outro||0))*2.6)
 // Make room for the full foils and thrusters beside the outrigger.
 const lane=g.x+(g.board.name==='Manta'?.368:g.board.name==='Comet'?.338:.22)
 const landing=spot(s-1.82,lane,t,path,.21+g.lift)
 const slope=Math.atan2(spot(s-1.17,lane,t,path)[1]-spot(s-2.47,lane,t,path)[1],1.3)*land
 const start=spot((h.motherTime?s:z)+1.8,last.lane,t,path,1.66+rock)
 if(h.motherTime){
   // Start on the same rail she was waiting on, then follow the rider.
   // In portrait take the inside of the arc to leave room for both hands.
   const takeoff=ease(dt/.32)
   const reach=clamp(-.64+(cam.aspect-.58)*4.6,-.97,2.7)
   start[1]=mix(start[1],g.y+1.66,takeoff)
   start[0]=mix(start[0],landing[0]+reach*(1-land),takeoff)
 }
 const p=lerp(start,landing,land)
 p[1]+=sin(PI*leap)*3.3
 const yaw=mix(PI-.37,.13+sin(t*1.76)*.18,land)
 const board=frame(p,yaw,slope-sin(leap*tau)*.33,-g.vx*.12,1.06)
 const cuddle=leap-.15*ease((g.outro||0)/2)
 const time=t+(g.outro||0)
 const pose={robe:cuddle,reach1:cuddle,'reach-1':cuddle,face:{phase:cuddle,offset:[.05,-.61*ease((g.outro||0)*.66),0]},cape1:(time*.51)%1,'cape-1':(time*.51+.24)%1}
 m.models.push({model:court.outrigger,frame:board,low},{model:court.keeper,frame:frame(board(0,.11,0),yaw,slope,rock*.31,1.06),pose,low})
 for(const a of [-1,1]){
   const tail=board(a*.42,.14,-1.34)
   fx.rod(tail,add(tail,[0,.1,-2.9]),.124,.005,mint,4,1)
   if(leap>.7)m.rod(board(a*.34,.13,1.05),spot(s-1.05,g.x+a*.055,t,path,g.lift+.17),.087,.079,gold,5,0,white)
 }
 if(!dt){
   fx.glow(cam,add(p,[0,2.5,.7]),3.5,4,0xdf7924)
   const base=spot(z,last.lane,t,path,.2)
   for(const a of [-1,1])m.rod(add(base,[a*2.78,0,0]),add(base,[a*2.78,6,0]),.24,.09,mint,6,1)
 }
}
export function reunion(m,fx,g,cam){
 const {t,s,path}=g
 if(!g.run||path.id%8!==7||path.end-s>202)return
 const time=g.result==='crown'?g.outro||0:0
 const center=spot(path.end,0,t,path,8.3);center[2]+=8.2
 const pose={}
 for(let i=0;i<8;i++){
   pose['arc'+i]=.18*(1-ease((time-i*.092)*1.31))
   if(time>0){
     const f=ease((time-.035*i)/1.24)
     const origin=spot(g.s,g.x,t,path,1.85)
     const v=lerp(origin,center,f)
     const angle=PI*.25*i+time
     const u=add(v,[cos(angle)*f*8,sin(angle)*f*8,-.5])
     fx.glow(cam,u,3.4,3.4,i%2?mint:gold)
     if(f<.96)fx.rod(v,u,.17,.04,white,4,1)
   }
 }
 m.models.push({model:court.sunseal,frame:frame(center,0,0,.14*t+time*.39,1.12),pose})
 if(time>1.09){
   const f=clamp((time-1.09)/1.3)
   let last
   for(let j=0;j<=42;j++){
     const a=tau*j/42,r=6+ease(f)*58
     const p=add(center,[cos(a)*r,sin(a)*r,0])
     if(j)fx.rod(last,p,.74*(1-f),.63*(1-f),mint,5,1)
     last=p
   }
   fx.glow(cam,center,15,17,0x9f7431)
 }
}
