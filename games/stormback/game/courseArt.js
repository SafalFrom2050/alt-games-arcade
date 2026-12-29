import {PI,sin,cos,abs,min,max,floor,clamp,mix,ease,spot,span,rail} from './surf.js'
import {add,sub,unit,lerp,cross,frame,blend,white,ink,gold,tau} from './gl.js'
import {eventAt,isJaw,isTrail,isFlight,trackLane} from './voyage.js'
import {playScene,keeper,reunion} from "./theatre.js"
import city from './islands.js'
const mint=0x62ffed,signal=0xff2549,red=0xa51740,brass=0xffa224,deep=0x102661
export function voyageArt(m,fx,g,cam,low){
 const h=g.run,{t,s,path}=g
 keeper(m,fx,g,cam,low);reunion(m,fx,g,cam)
 const P=(z,x=0,y=.2)=>spot(z,x,t,path,y)
 const prop=(name,p,k=1,spin=0,pose=null,tilt=0)=>m.models.push({model:city[name],frame:frame(p,spin,0,tilt,k),pose,low})
 function ray(p,k,turn=0){
    const phase=t*.837%1
    prop('ray',p,k,turn,{wing1:phase,'wing-1':phase},.21*sin(t*4))
 }
 function halo(p,r,c=gold,wide=1){
    let prev
    const n=low?14:21
    for(let i=0;i<=n;i++){
      const a=i*tau/n+t*.28
      const q=add(p,[cos(a)*r*wide,sin(a)*r,0])
      if(i)m.rod(prev,q,.17,.17,i%5?c:white,4,1)
      if(i%4===1)fx.glow(cam,q,1.57,1.57,c)
      prev=q
    }
 }
 const lamp=(p,c=mint)=>{
    const tip=add(p,[0,1,0]),foot=add(p,[0,-.92,0])
    m.rod(foot,p,0,.66,c,6,0,white);m.rod(p,tip,.66,0,white,6,1,c)
    fx.glow(cam,p,2.29,2.56,c)
 }
 function arrow(z,x,c,w=.32){
    for(const a of [-1,1]){
      m.quad(P(z,x+a*w),P(z+1.92,x),P(z+2.84,x),P(z+.93,x+a*w),c,1,white,white,c)
    }
 }
 function pathLine(z,len,lane,col=.0,width=.052,y=.18,n=9){
   for(let j=0;j<n;j++){
     const at=z+len*j/n,to=at+len/n
     m.quad(P(at,lane-width,y),P(at,lane+width,y),P(to,lane+width,y),P(to,lane-width,y),col,1)
   }
 }
 for(let i=max(0,h.i-1);i<path.steps.length;i++){
   const k=path.steps[i],{c,at,target,lane,side,length}=k,d=at-s,done=i<h.i||i===h.i&&h.good
   if(d>182)break
   if(k.until<s-26)continue
   if(k.c==='s'){playScene(m,fx,g,k,cam,low);continue}
   if(path.id===63&&k.part===3&&k.c==='c')continue
   if(isFlight(c)){
      if(d>-31){
        for(let j=0;j<6;j++)arrow(at-17+j*3.44,lane*.31,j%2?gold:0xffd31e,.73-j*.047)
        for(const a of [-1,1])pathLine(at-18,24,a*.91,gold,.032)
        fx.glow(cam,P(at,lane*.31,.66),5.1,1.16,0xff9c19)
      }
      const high='waf'.includes(c),cliff=c==='a'||c==='w',color=done?mint:gold
      if(target>s-24){
         if(cliff){
            // The opening sits at the playable height. A roof and solid abutments
            // bracket the gap, with open water below a failed approach.
            const y=c==='a'?9.86:13.5
            const p=P(target,lane,y)
            prop('passage',p,1.06)
            halo(p,4.01,color,1.08)
            if(!done)lamp(p)
         }else if(c==='f'){
            const z=target+clamp((target-s)/90)*12
            const p=P(z,trackLane(k,s),7+.68*sin(t*4))
            if(!done){ray(p,1.1,PI);halo(p,3.52,mint)}
         }else{
            const p=P(target,lane,3.12)
            halo(p,2.65,color,1.08)
            if(!done){
              if(c==='k')prop('lock',p,1,t*.7)
              else lamp(p,c==='t'?0xff7feb:gold)
            }
            for(const a of [-1,1])pathLine(target-20,40,lane+a*.397,mint,.028,.19)
            for(let j=0;j<18;j++){
              const a=tau*j/18,b=a+tau/18
              m.rod(P(target+10*sin(a),lane+.38*cos(a)),P(target+10*sin(b),lane+.38*cos(b)),.097,.097,color,4,1)
            }
         }
         if(c==='w'){
           for(let j=0;j<4;j++){
              const z=at+20+j*16
              for(const a of [-1,1]){
                const p=P(z,.89*a,.94)
                fx.rod(p,add(p,[a*.4,5+sin(j+t*5),.35]),.25,.01,0x66d9ff,4,1)
              }
           }
         }
      }
   }else if(isJaw(c)){
      const safe=-.52*side
      pathLine(at-66,67,side*-.13,signal,.023,.24,17)
      pathLine(at-52,53,.36*side,gold,c==='g'?.083:.035,.31,14)
      for(let j=0;j<7;j++){
        const z=at-36+j*5
        if(c!=='g')arrow(z,safe,mint,.3)
        else arrow(z,.36*side,gold,.29)
        for(const a of [-1,1])m.rod(P(z,.7*side+a*.115,.24),P(z+3,.7*side-a*.115,.24),.086,.086,signal,3,1)
      }
      if(g.grind&&i===h.i){
        let prev
        for(let j=0;j<=16;j++){
           const f=j/16,p=P(mix(g.launch,g.grind,f),side*.36,rail(f)-.11)
           if(prev)m.rod(prev,p,.215,.22,white,6,0,gold)
           prev=p
        }
      }
   }else if(c==='r'){
      let prev
      for(let j=0;j<=25;j++){
        const f=j/25,z=at+f*length,p=P(z,lane,2.5*sin(PI*f)+.1)
        if(j){
          m.rod(prev,p,.32,.32,deep,6)
          m.rod(add(prev,[0,.26,0]),add(p,[0,.26,0]),.118,.118,mint,5,1)
        }
        if(j%6===3){
          m.rod(p,P(z,lane,-.65),.14,.27,gold,5)
          fx.glow(cam,p,1.91,1.02,0x21dfff)
        }
        prev=p
      }
      for(let j=0;j<7;j++)arrow(at-21+4*j,lane,mint,.27)
   }else if(isTrail(c)){
      for(let j=0;j<=20;j++){
         const z=at+length*j/20,x=trackLane(k,z)
         if(z<s-9)continue
         const p=P(z,x,.32)
         if(j%2===0)arrow(z,x,mint,.26)
         if(j%5===0)for(const a of [-1,1]){
           const a0=P(z,x+a*.42),a1=add(a0,[0,2.17,0])
           m.rod(a0,a1,.118,.047,deep,5)
           fx.glow(cam,a1,1.28,1.76,mint)
           m.rod(a1,add(a1,[0,.62,0]),.28,.15,mint,5,1)
         }
         if(c==='v'&&j%2===1){
            const v=add(p,[(.5-(j*.13+t*1.8)%1)*16,1.74+sin(j),0])
            fx.rod(v,add(v,[3.5,.51,.61]),.053,.001,0x6ceeff,4,1)
         }
      }
      if(c==='m'&&!done){
        const z=min(at+length+4,max(at,s+24))
        ray(P(z,trackLane(k,z),3),.72)
      }
   }else if(c==='x'){
      for(const a of [-1,1]){
        const col=a===-1?mint:gold
        halo(P(at,a*.53,3.32),3,col)
        for(let j=0;j<7;j++)arrow(at-35+j*5,a*.5,col)
        prop(a===-1?'junk':'ray',P(at,a*.57,8),a===-1?.26:.94,.25)
      }
   }else{
      const p=P(at,lane,1.81),col=c==='p'||c==='e'?signal:mint
      for(let j=0;j<5;j++)arrow(at-22+5*j,lane,col,.28)
      if(c==='d'){
        for(const a of [-1,1]){
          const edge=P(at,lane+.46*a,1)
          m.rod(edge,P(at,a*1.31,1),.87,1.17,red,7,0,signal)
        }
        const a=P(at,lane,2.62)
        m.rod(add(a,[-8,0,0]),add(a,[8,0,0]),.36,.38,signal,8)
        m.rod(add(a,[-3,0,-.35]),add(a,[3,0,-.35]),.11,.11,mint,4,1)
      }else if(!done&&c==='c'){
        prop('pod',p,.84,t*1.93)
        halo(p,1.97,mint)
      }else if(c==='e'||c==='p'){
        if(c==='e'&&!done)prop('junk',add(p,[0,1.65,11]),.45,-.6)
        const f=clamp(d/91),head=add(p,[side*f*9,21*f+5*sin(f*PI),f*38])
        if(!done){
          fx.rod(add(head,[side*4,12,11]),head,.08,.46,signal,6,1)
          fx.glow(cam,head,3.63,3.3,0xff4b12);lamp(head,signal)
          halo(p,1.9+f*3,col)
        }else{
          const arc=add(p,[side*12,12,19])
          fx.rod(p,arc,.45,.82,mint,6,1)
          fx.glow(cam,arc,6,6,0xffac32)
        }
      }
   }
 }
 const sec=path.sections[h.part]
 if(h.part<3&&sec.end-s<187){
    prop('portico',P(sec.end,0,0),.92)
    for(const a of [-1,1])fx.glow(cam,P(sec.end,1.55*a,7),3,11,h.focus>=sec.hits?mint:gold)
 }
 if(g.grind){
   for(let j=0;j<26;j++){
     const f=(t*4+j*.371)%1,p=P(s-.5,g.x,g.lift+.31)
     const q=add(p,[cos(j*4)*f*2,f*(1.7+sin(j*6)),-f*6])
     fx.rod(q,add(q,[0,.08,-.64]),.058,.004,g.grind?gold:mint,3,1)
   }
 }
 if(h.rescues>0&&!h.motherTime&&h.rescues<31){
   const p=P(s-1.85,g.x+.21,g.lift+2.18+.22*sin(t*4))
   ray(p,.22,-.07)
 }
}
