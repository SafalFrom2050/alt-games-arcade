import {m4,mul,point,view,PI,C,S,clamp,mix,ease,TAU} from './matrix.js'
import {rig,idle} from './rig.js'
import {rivals} from './book.js'
const add=(a,b,v=1)=>a.map((x,i)=>x+b[i]*v)
const sub=(a,b)=>add(a,b,-1)
const len=v=>Math.hypot(...v)
const unit=v=>v.map(x=>x/(len(v)||1))
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const lerp=(a,b,t)=>add(a,sub(b,a),t)
function arc(v,w,p){
 const a=unit(v),b=unit(w),k=cross(a,b),c=clamp(dot(a,b),-.99999,1)
 const m=[]
 for(const q of [[1,0,0],[0,1,0],[0,0,1]]){
  const h=cross(k,q);m.push(...add(add(q,h),cross(k,h),1/(1+c)),0)
 }
 m.push(0,0,0,1)
 return mul(m4(...p),mul(m,m4(...p.map(n=>-n))))
}
function transform(r,model,names,m){
 for(const name of names)if(r.joints[name]){
   const i=model.bones.findIndex(k=>k[0]===name)
   r.mat[i]=r.joints[name]=mul(m,r.joints[name])
 }
}
// Solve the elbow bend, with slight extension through the wraps to keep
// the palm on the moving seal at contact.
export function reach(r,model,s,want,t=1,tip=[0,-.292,.152]){
 if(!t)return
 const a='arm'+s,b='elbow'+s,c='fist'+s
 const x=point(r.joints[a]),y=point(r.joints[b]),z=point(r.joints[c],...tip)
 const goal=lerp(z,want,t),d=unit(sub(goal,x))
 let L=len(sub(y,x)),M=len(sub(z,y)),D=clamp(len(sub(goal,x)),.48,L+M+.36)
 const end=add(x,d,D)
 const extension=Math.max(0,D-L-M+.012)
 L+=extension*.45;M+=extension*.55
 const A=clamp((L*L-M*M+D*D)/(2*D),-L,L)
 const h=Math.sqrt(Math.max(0,L*L-A*A))
 const pole=add(sub(y,x),[model.bones.some(k=>k[0]==='seal1')?s:-s,-.56,0],t*.47)
 const middle=add(add(x,d,A),unit(add(pole,d,-dot(pole,d))),h)
 const m=arc(sub(y,x),sub(middle,x),x)
 transform(r,model,[a,'shell'+s,'seal'+s,'wing'+s],m)
 const l=mul(m4(...sub(middle,y)),arc(sub(z,y),sub(end,middle),y))
 transform(r,model,[b,c],l)
 transform(r,model,[c],m4(...sub(end,point(r.joints[c],...tip))))
 return len(sub(goal,end))
}
export const scaleFor=[1.344,1.29,1.42,1.22,1.32,1.29,1.32,1.37,1.29,1.2]
const identity=m4()
export function actors(bank,g,t,show=false){
 const boss=g.spec.rival,name=rivals[boss][0],mh=bank.Keeper,mb=bank[name]||bank.Stag
 const v=scaleFor[boss],status=g.status,wind=status==='wind',wait=status==='rest'
 const old=g.impact,ageAt=old?g.time-old.at:8
 const release=ageAt<.233?1-ease(ageAt/.233):0
 const token=release?old.token:g.token,intent=release?old.intent:g.intent
 const hero=idle(t,false),foe=idle(t,true),s=(release?old.dir:g.dir)||1
 const phase=g.phase
 const attack=release?release*(old.cut?ease((.227-old.left)/.227):1):wind?ease((.227-g.left)/.227):0
 const gather=wind?ease(g.clock/g.dur):0
 const coil=release?(old.cut?ease(old.clock/.402)*release*(1-attack):0):wind?ease(Math.min(g.clock,ageAt-.233)/.402)*(.706+.294*gather)*(1-attack):0
 const jump=wind&&!release&&intent==='dodge'?S(PI*clamp(g.clock/g.dur))*ease((ageAt-.233)/.216):0
 const recoilSide=old?.dir||1
 const fake=token==='F'&&!release&&wind?ease(1-Math.abs(g.clock/g.dur-.485)/.155):0
 const overhead=(token==='G'||token==='D')?coil:0
 const sweep=intent==='dodge'?coil:0
 const beat=S(t*(boss===4?2.05:boss===7?4.02:3.41))
 const down=status==='won'?ease(g.clock/1.14):status==='shift'?S(PI*clamp(g.clock/g.dur))*.423:0
 const fall=status==='lost'?ease(g.clock/1.1):0
 const hurt=g.hit>0?S(PI*clamp(1-g.hit/(g.hitLength||.28))):0
 const recoil=old?.clean?S(PI*clamp(ageAt/(old.token==='J'?.48:.643))):0
 const stag=boss===0
 const horn=stag&&token==='a'
 const body=foe.chest
 const drive=(intent==='dodge'?.964:.446)*attack
 const knocked=Math.max(recoil,hurt*.57)
 const pedal=old?S(PI*clamp(ageAt/.51)):0
 body[0]=.126+([.015,-.06,.103,-.14,-.09,.14,.008,.183,-.15,.02][boss])+.167*fake-.105*overhead+.024*S(t*2.3)+.31*attack-.235*coil-.32*knocked+down*.94
 body[1]=.154+s*(.463*coil-.41*attack-.331*fake+.207*sweep)+.155*knocked*recoilSide+.093*S(t*2.5)
 if(intent==='strike')body[1]=mix(body[1],.54,coil)
 if(boss===2)body[0]+=.303*sweep
 if(boss===3){body[0]-=.101*coil;body[1]=mix(body[1],.36,coil*.65)}
 if(boss===4)body[0]+=.174*coil
 body[2]=s*(.11*coil-.136*attack)-.255*knocked*recoilSide+down*.33
 body[4]+=.13*coil-.12*attack-.11*fake+([0,.15,-.122,.245,.184,-.14,.11,-.1,.164,.012][boss])+.082*beat+.073*gather*coil
 if(boss===6){body[2]+=.11*beat;body[3]=beat*.147}
 foe.head=[-.05+.41*(horn?attack:0)-.19*coil+.28*down,-body[1]*.69,-s*.106*hurt]
 foe.rotor[2]*=1+phase*.3
 const heavy=g.action==='bloom'
 const isPunch=heavy||g.action==='punch'
 const age=g.age||0
 const jab=isPunch?(age<g.lead?ease(age/g.lead):1-ease((age-g.lead)/((g.busy-g.lead)*.87))):0
 const prep=isPunch?S(PI*clamp(age/g.lead)):0
 const ageGuard=g.time-(g.catchAt??-3)
 const parry=Math.max(ease(ageGuard/Math.max(.017,Math.min(.098,g.untilImpact||.098)*.76))*(1-ease((ageGuard-.394)/.18)),g.flash>0&&ageGuard<.57?release:0)*(1-jab)
 const slip=S(PI*clamp((g.time-(g.dashAt??-2))/.527))*(1-jab)
 const roll=slip*(g.evadeDir||1),arm=g.arm||1
 const head=hero.head,chest=hero.chest
 chest[0]+=.265*jab-.21*g.hurt/.39+.54*fall+.23*slip
 chest[1]=-.209+.122*S(t*3.56)+arm*(prep*.27-jab*.594)-roll*.507
 chest[2]=-.168*arm*jab+.341*roll+fall*.27+.057*S(t*4.093)
 chest[4]+=.186*jab-.21*slip+.1*parry
 head[1]=-chest[1]*.61;head[0]=-.16+.23*parry
 hero.bud[6]=1+g.pollen*.0018+g.bloom*.269
 hero.bud[3]=hero.bud[4]=hero.bud[5]=0
 hero.bud[0]+=.38*prep-.643*jab-.276*parry
 hero.bud[2]+=.48*roll-.21*arm*jab
 const hitSide=-arm
 const hb=show?0:(.952+Math.max(0,v-1.28)*2)*jab
 let hz=1.856-hb-jab*(knocked*.94+.25)+.12*prep+.18*slip+fall*.36
 // Keep the cockpit on the outside of a cross. Drive the shoulder inward
 // and take up the last span with the existing mechanical step and elbow.
 let hx=1.14*roll+jab*(hitSide*.224-.425)+S(t*1.06)*.036
 let bz=-1.78+drive-.81*knocked-down*.74+.084*S(t*1.24)
 const bx=-.34*knocked*recoilSide+.12*S(t*.85)
 for(const i of [-1,1]){
   const active=i===s,side=i===arm
   const h=hero['arm'+i],e=hero['elbow'+i]
   const ready=1-Math.max(jab,parry,fall)
   h[0]=mix(-.32-.31*parry-.247*jab+.147*prep,h[0],ready)
   h[1]*=ready+.143*parry
   h[2]+=.139*i*parry+.163*roll
   e[0]=mix(-.866-.723*parry,e[0],ready)
   if(side){h[0]+=.32*prep-.166*jab;e[0]-=.232*prep}
   hero['fist'+i][2]+=i*(side?.935*jab:.133*prep)
   hero['silk'+i][0]+=.48*jab-.38*prep+.26*slip
   hero['silk'+i][2]+=.435*roll-.19*arm*jab
   const f=foe['arm'+i],p=foe['elbow'+i]
   const lifted=1-Math.max(coil,attack,knocked,down)
   // Each school holds its weight and its lead hand differently.
   const shoulder=[-.42,-.61,.034,-.67,-.56,-.291,-.415,-.336,-.186,-.679][boss]
   const guard=[-.933,-.747,-.941,-.771,-.413,-1.08,-1.3,-1.031,-.852,-1.53][boss]
   const reachOut=i<0&&[0,1,3,4,6].includes(boss)
   f[0]=mix(-.16,shoulder+.125*beat+.228*i-(reachOut?.365:0),lifted)
   f[1]*=lifted
   f[2]+=i*lifted*([0,.142,.107,.319,.276,.119,.031,.132,.085,-.071][boss]+.066*beat)
   p[0]=mix(-.51,guard-.22*i+(reachOut?.287:0)-.117*beat,lifted)
   foe['fist'+i]=[reachOut?-lifted*.69:-.137,reachOut?.423*lifted:.091*i,.513*attack*i]
   foe['silk'+i][0]+=(.329*attack+.196*jump-.33*knocked-.374*down)
   foe['silk'+i][2]+=s*(.243*coil-.361*attack)+.168*knocked
   f[0]-=overhead*(token==='G'?1.957:active?1.52:.08)+(active?fake*.768:0)
   f[2]+=i*(.58*sweep+.14*beat*(boss===1||boss===3?1:.26))
   if(boss===2){p[0]+=.54*sweep;f[2]+=i*.517*sweep}
   if(boss===3){f[0]-=1.055*coil;f[2]-=.51*i*coil;p[0]-=.87*coil}
   if(boss===4){f[0]-=coil*.72;f[2]+=1.11*coil*i;p[0]+=.376*coil}
   if(boss===7){p[0]+=.411*sweep;f[0]-=.34*sweep}
   if(boss===5){p[0]-=.21;f[2]+=.255*i}
   if(boss===9){p[0]-=.44;f[0]-=.091}
   if(token==='J'&&!active)p[0]-=attack*.781
   f[0]+=(active?-.691*coil-.67*attack:.236*coil)+.19*knocked+.38*down
   f[2]+=i*((active?.696:.14)*coil+.44*knocked+.27*jump)
   p[0]-=(active?coil*.83+.34*attack:0)+(i===recoilSide?0:.36)*knocked
   if(intent==='strike'){
     const show=ease(coil*1.383)
     f[0]=mix(f[0],.085,show)
     f[2]=mix(f[2],i*.584,show)
     p[0]=mix(p[0],-.645,show)
   }
   foe['shell'+i]=[0,0,.095*i*S(t*1.63)+.16*i*coil]
   foe['wing'+i]=[.084*S(t*1.9),i*(.29*S(t*1.65)+(boss===3?-.24:.64)*coil),.25*i*attack]
   foe['horn'+i]=[.05*S(t*2)+.12*attack,.077*i*coil,i*.08*S(t*1.2)]
   const broken=g.weak[i===1?1:0]>=3
   foe['seal'+i]=[0,0,broken?0:t*.87,0,0,0,broken?.36+(g.breakSide===i?.64*ease((g.broken-.41)/.19):0):1]
   // Split steps, toe lift and weight shift
   const step=.312*jab+.335*slip+.057*S(t*4.126)
   hero['hip'+i][2]+=.117*i*slip+.142*i*jab
   hero['hip'+i][0]+=(i===arm?-1:1)*step
   hero['knee'+i][0]+=step*.43+fall*.93
   hero['foot'+i][0]-=step*.43
   foe['hip'+i][0]+=i*(recoilSide*pedal*.422-s*.23*attack)
   foe['knee'+i][0]+=i===recoilSide?pedal*.59+down*.9:down*.73
 }
 const foeRoot=m4(bx,-.102+v*.076*jump-down*1.39,bz,0,-.047,0,v)
 const B=rig(mb,foeRoot,foe)
 let H=rig(mh,m4(hx,-.081-fall*.68,hz,0,PI,0),hero)
 const socket=dir=>dir===0?point(B.joints.rotor,0,0,.161):point(B.joints['seal'+dir],0,0,.112)
 // The knuckles meet the guard lip. The sight tracks the recessed lamp.
 const lamp=dir=>dir===0?point(B.joints.rotor,0,0,.054):point(B.joints['seal'+dir],0,0,.139)
 const target=socket(g.aim||0)
 let error=0,touch=null
 if(jab>0){
   const aim=add(target,[0,0,.213])
   // The rear boot pushes the suit into a long diagonal step for high seals.
   const shoulder=point(H.joints['arm'+arm])
   const delta=sub(aim,shoulder)
   // Leave space for the folded elbow at point-blank range.
   const gap=Math.max(0,.627+delta[2])*jab
   hz+=gap;delta[2]-=gap
   const extra=Math.max(0,len(delta)-2.165)*jab
   if(extra+gap>.001){
      const offset=unit(delta)
      hx+=extra*offset[0];hz+=extra*offset[2]
      H=rig(mh,m4(hx,-.081-fall*.68+extra*offset[1],hz,0,PI,0),hero)
   }
   error=reach(H,mh,arm,aim,jab)
   touch=point(H.joints['fist'+arm],0,-.292,.152)
   if(heavy)reach(H,mh,-arm,add(aim,[.39*arm,0,.06]),jab)
 }
 if(attack>0&&jab<.995){
   const dest=[s*.573+(intent==='dodge'?s*(1-attack)*1.17:0),2.93+(token==='D'?.82*(1-attack):0),.96]
   if(!horn){
     reach(B,mb,s,dest,attack*(1-jab),[0,-.355,.313])
     if(jab<.015)touch=point(B.joints['fist'+s],0,-.355,.313)
   }else if(jab<.015)touch=point(B.joints['horn'+s],s*.79,.67,-.025)
   if(parry>0&&(!release||!old?.cut))error=reach(H,mh,-s,add(horn?point(B.joints['horn'+s],s*.79,.67,-.025):point(B.joints['fist'+s],0,-.355,.313),[0,0,.136]),attack*parry*(1-jab))
 }
 return {B,H,hero:[hx,.64,hz],foe:[bx,.87,bz],name:bank[name]?name:'Stag',error,touch,target,socket,
  attack,jab,parry,wind,coil,knocked,roll,lamp}
}
export function camera(g,t,aspect,mode,reduce,orbit=0,pan=0){
 const wide=clamp((aspect-.497)*1.08),title=mode==='title',forge=mode==='forge'
 const zoom=reduce?0:(g.hit*.66+g.flash*.27+g.bloom*.106)
 const kick=reduce?0:g.shake*.051
 let a=(mode==='duel'?.805:.755)+orbit+(reduce?0:.036*S(t*.69)),d=mix(10.64,9.52,wide)*(1-zoom*.24)
 let y=mix(5.26,4.99,wide)+(mode==='duel'?.454:0),ty=mix(3.43,3.613,wide)
 let fov=mix(1.228,1.001,wide)*Math.max(1,Math.min(1.22,.473/aspect))
 let tx=.104+g.slide*.12
 if(title){a=.839+.165*S(t*.365);y=2.953;ty=3.681;d*=1.018}
 if(forge){a=.7;d=aspect>1?7.62:9.8;y=2.87;ty=1.97;tx=0;fov=aspect>1?.874:1.03}
 const pos=[S(a)*d,y+kick*S(t*131),C(a)*d]
 const cam=view(pos,[tx+kick*C(t*137),ty+kick*S(t*175),0],fov,aspect)
 const dx=forge&&aspect>=1?.51:title&&aspect>=1?.397:0
 const dy=forge&&aspect<1?.486:mode==='duel'?.03:0
 for(let j=0;j<16;j+=4){cam.vp[j]+=dx*cam.vp[j+3];cam.vp[j+1]+=dy*cam.vp[j+3]}
 return cam
}
