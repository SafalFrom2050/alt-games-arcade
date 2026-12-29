import {PI,tau,add,sub,clamp,cos,sin,abs,max,min,mix,tint} from './engine.js'
import {rx,ry,hx,gateX,widthAt,barCenter,barZ,usesWing} from './ride.js'
import {kite} from './pose.js'
const yellow=tint(0xe8ff40),aqua=tint(0x40fff3),white=tint(0xfffde2),red=tint(0xff285a),ink=tint(0x180e31),gold=tint(0xff9d20)
const grey=tint(0x54688e),terra=tint(0x9f5464)
const rnd=n=>{let v=sin(n*47.35)*73433;return v-Math.floor(v)}
const kits=[
 ['stall','vent','ribs','riser'],['planter','sprout','stall','planter'],['vent','ribs','arrays','vent'],['arrays','riser','sprout','arrays'],
 ['riser','stall','ribs','stall'],['vent','arrays','ribs','sprout'],['riser','arrays','ribs','vent'],['arrays','riser','planter','ribs']]
function chevron(g,x,y,z,w,c,a=1,turn=0){
 const h=w*.66
 for(let s of [-1,1]){
    const side=s*w,depth=turn*side
    g.patch([x+side,y,z-h-depth],[x+side,y,z-h*.58-depth],[x,y,z+h*.42],[x,y,z],c,a)
 }
}
function roof(g,p,r,j,low){
 const t=p.time,c=p.course,d=c.job.district,begin=j===0,last=j===c.turns.length
 const x=rx(r,t),y=ry(r,t),len=r.end-r.start,z=(r.end+r.start)/2,w=r.w*.5
 const near=r.start-p.z<67,sz=begin?1.1:w/2.35
 if(r.tram){
    // Articulated train with continuous running boards and twin induction tracks.
    for(let s of [-1,1]){
       g.put('rail',[x+w*.66*s,y-3.65,z],undefined,[.67,1,len/20+1.6])
       if(near)for(let k=0;k<9;k++){
          const u=z+(k-4)*4
          g.line([x+w*s,y-1,u],[x+w*s,y-1,u-1.5],.12,aqua,.86,.04)
       }
    }
    for(let i=0;i<len-3;i+=4.1){
       const u=r.start+i
       for(let s of [-1,1]){
          const h=x+s*w*.55,f=x+s*w*.69
          g.patch([h,y+.022,u],[f,y+.022,u+.26],[f,y+.022,u+1.82],[h,y+.022,u+1.71],ink,.41)
          g.patch([h,y+.024,u],[f,y+.024,u+.26],[f,y+.024,u+.46],[h,y+.024,u+.2],g.palette.neon,.78)
       }
    }
    if(near){
       if(begin){
         for(let s of [-1,1]){
           const u=x+s*(w+.42),z=r.start+26
           g.put('collector',[u,y,z])
           g.line([u,y+4.29,r.start-5],[u,y+4.29,r.end+2.5],.076,ink,.98)
           g.line([u,y+.02,z],[u-s*.8,y-.27,z],.83,grey,.97)
           g.halo([u,y+4.26,z-.76],.63,aqua,.45)
           for(let k=0;k<7;k++){
              let a=(t*3+k*.4)%1
              const q=[u+.24*sin(k)*a,y+4.26-a*a*.6,z-.76-a*2.77]
              g.line(q,add(q,[0,-.086,-.47]),.06,aqua,1-a,0)
           }
         }
       }
       if(begin||!low)for(let k=1;k<len/12;k+=2)g.put('hatch',[x,y+.02,r.start+10*k])
    }
    const n=Math.round(len/21)
    for(let k=0;k<n;k++)g.put('tram',[x,y,r.start+len*(k+.5)/n],undefined,[w/2.34,1,len/n/19.35])
 }else{
    g.put('terrace',[x,y,z],undefined,[w/5,1,len/20])
    if(near){
       // Different racing surfaces by route. Off-path roofs carry life and machinery.
       const style=(d+j+c.sector)%4
       for(let k=0;k<len-1;k+=2){
         let u=r.start+k
         if(style===1)g.patch([x-w+.51,y+.012,u],[x+w-.51,y+.012,u],[x+w-.51,y+.012,u+1.96],[x-w+.51,y+.012,u+1.96],terra,.58)
         if(style===2)for(let s of [-1,1])g.patch([x+s*.08,y+.012,u],[x+s*w*.76,y+.012,u],[x+s*w*.76,y+.012,u+1.89],[x+s*.08,y+.012,u+1.89],aqua,.25)
         if(style===3&&k%4===0)g.line([x-w*.89,y+.04,u],[x+w*.89,y+.04,u],.09,white,.58)
       }
       for(let s of [-1,1]){
          const plaza=x+s*(w+2.05)
          const u=z+(s===1?1:-1)*len*.087
          g.put('terrace',[plaza,y-.46,u],undefined,[.436,.88,len*.036])
          for(let k=0;k<(low?2:4);k++){
             const seed=j*14+d*43+s*4+k
             const key=kits[d][Math.floor(rnd(seed)*4)],sz=.83+.22*rnd(seed+7)
             const zz=u+(k-1.46)*len*.154
             g.put(key,[plaza+s*.24,y-.44,zz],[0,s===1?0:PI,0],sz)
             if(k===1||k===3)g.put('neighbor',[plaza-s*1.33,y-.43,zz-.93],[0,-s*1.08,0],.92)
             if(k===0&&!low)g.put('riser',[plaza-s*1.52,y-.47,zz-1.57],[0,s<0?PI:0,0],.91)
          }
       }
    }
 }
 const strip=r.start+.26
 g.patch([x-w*.95,y+.04,strip],[x+w*.95,y+.04,strip],[x+w*.95,y+.04,strip+.62],[x-w*.95,y+.04,strip+.62],aqua,.88)
 if(j){
   let u=c.turns[j-1].pickup[2]
   if(!p.stamps[j-1]&&u>p.z+1.02){
     const q=[x,y+1.35+.13*sin(t*3+j),u]
     g.put('stamp',q,[0,t*2.39,.15*sin(t)])
     g.halo(q,1.5,yellow,.3)
   }
 }
 if(!last){
   const b=c.turns[j],turn=(b.b.x-x)/b.gap
   const dx=b.wall?b.wall*.59:clamp(turn*1.27,-.54,.54)
   const col=b.anchor?aqua:yellow
   for(let i=0;i<3;i++)chevron(g,x+w*dx*(1-i*.24),y+.045,r.end-.92-i*1.89,1.27,col,1-i*.19,dx*.74)
   for(let s of [-1,1]){
      const h=x+w*.87*s
      g.patch([h-.12,y+.043,r.end-5],[h+.12,y+.043,r.end-5],[h+.12,y+.043,r.end-.07],[h-.12,y+.043,r.end-.07],col,.93)
   }
   g.patch([x-w*.91,y+.039,r.end-.48],[x+w*.91,y+.039,r.end-.48],[x+w*.91,y+.039,r.end-.04],[x-w*.91,y+.039,r.end-.04],yellow,.96)
   if(!r.tram&&!b.wall&&r.end-p.z>3){
     g.put('riser',[x-w-.32,y,r.end-.86],[0,PI,0],.77)
     g.put('riser',[x+w+.32,y,r.end-.86],undefined,.77)
   }
 }else{
   g.put('gate',[x,y,c.end])
   if(!c.sector){
     for(let s of [-1,1])for(let j=0;j<3;j++)chevron(g,x+s*(1.6+j*.54),y+.061,c.end-6+j*2,1.15,s<0?aqua:yellow,.97,.45*s)
     g.line([x,y+.04,r.start],[x,y+.04,c.end],.12,white,.7)
     for(let s of [-1,1]){
       const col=s<0?aqua:yellow,edge=x+s*(w-.23)
       g.line([edge,y+.77,r.start],[edge,y+.77,c.end],.16,col,.95)
       g.patch([edge,y+.78,r.start],[edge,y+10.5,r.start],[edge,y+10.5,c.end],[edge,y+.78,c.end],col,.11)
       g.line([edge,y+10.5,r.start],[edge,y+10.5,c.end],.098,col,.72)
       for(let k=0;k<6;k++){
          const z=r.start+12*k
          g.line([edge,y+.77,z],[edge,y+10.5,z],.055,col,.64)
       }
       for(let k=0;k<=10;k++){
          const z=c.end-6*k
          g.line([edge,y,z],[edge,y+.77,z],.16,col,.96)
          if(k>=2&&k%2===0)chevron(g,x+s*2.48,y+.065,z,1.04,col,.89,.52*s)
       }
     }
   }
   const anchor=[x,y+1.34,c.end]
   for(let k=0;k<24;k++){
      const h=rnd(k)*4.21
      g.line([x-5+k*.427,y,c.end],[x-5+k*.427,y+h,c.end],.16,yellow,.45,0)
   }
   g.halo(anchor,6,g.palette.neon,.39)
 }
}
function crossing(g,p,a){
 const t=p.time,d=p.course.job.district,low=g.low
 const {z,k,b,wall}=a
 const y=ry(a.a,t),x=rx(a.a,t),h=y+.12,u=z+a.gap*.5
 if(a.anchor){
    const xx=hx(a,t),q=[xx,a.ay,a.az],v=p.index===a.index
    g.put('claw',[a.ax,y,a.az])
    g.line(q,[xx,y+18,a.az],.21,ink)
    g.put('magnet',q,[0,0,.05*sin(t*2)])
    if(a.outer){
       g.put('magnet',a.outer,[0,0,-.21*a.dir],.79,gold,2)
       g.line(a.outer,[a.outer[0],y+18,a.az],.15,ink)
       g.halo(a.outer,2.62,gold,.51)
       g.put('stamp',add(a.outer,[0,-2.66,0]),undefined,.72)
    }
    g.halo(q,3.4,aqua,.42)
    if(v&&!p.rope&&p.armed)g.halo(q,1.31,yellow,.86+.11*sin(t*12))
    if(p.rope&&v){
       for(let i=-1;i<=1;i+=2){
         g.line([xx+i*1.1,a.ay-3,a.az+1],[xx+i*2,a.ay-3,a.az+6.4],.09,yellow,.96,.31)
       }
    }
 }else if(wall){
    g.put('wall',[a.wx+wall*.54,y-1,u-1],undefined,[1,1,(a.gap-2)/20])
    g.put('stack2',[a.wx+wall*6.71,y+6.47,u],undefined,[.93,1,1.81])
    if(p.wall&&a.index===p.index){
      for(let j=0;j<11;j++){
        let q=[a.wx,y+.8+rnd(j),p.z-rnd(j+t)*2.1]
        g.line(q,add(q,[-wall*.23,.25,-.71]),.047,yellow,1,0)
      }
    }
 }else if(k==='p'){
    g.put('turbine',[a.ax,y-2,u-6])
    for(let i=0;i<19;i++){
       const l=i*2.38+t*1.57,h=(i+t*4.3)%9
       const q=[a.ax+4.15*cos(l),y-1+h,u-6+4.15*sin(l)]
       g.line(q,add(q,[-1.4*sin(l),2,1.4*cos(l)]),.11,aqua,.69,0)
    }
 }
 if(k==='i'||k==='q'){
   const xx=gateX(a,t),gz=z+a.gap*.54,w=widthAt(a,t)
   for(let s of [-1,1]){
     const edge=xx+s*w
     const inner=xx+s*(d<4?1.82:1.51)
     g.line([inner,y-.1,gz],[inner,y+6,gz],.092,yellow,.77,.25)
     for(let j=0;j<3;j++){
       const pt=[inner,y+1.35+j*1.37,gz]
       g.line(add(pt,[s*.49,.42,0]),pt,.108,yellow,.97,.78)
       g.line(add(pt,[s*.49,-.42,0]),pt,.108,yellow,.97,.78)
     }
     g.put('stack0',[edge+s*6.45,y+19+sin(t+s)*4,gz],undefined,[.98,.87,.48])
     g.line([edge,y-6,gz-2.9],[edge,y+17,gz-2.9],.29,red)
     for(let j=0;j<4;j++){
        const q=[edge,y+.22+j*3,gz-3]
        g.halo(q,.97,red,.83,2.7)
     }
   }
 }
 if(k==='d'){
    // Once the shoulder clears the far edge, the bar is behind Kite.
    // Cull it before it can pass through the landscape chase camera.
    if(p.z<=z+16.5)g.put('barrier',[a.ax,y+4.08,z+15],undefined,[3.5,1,1.7])
    for(let s of [-1,1])g.put('stack1',[a.ax+s*14,y+8,z+15])
 }
 if(k==='f')for(let i=0;i<26;i++){
    const x=a.ax+((rnd(i)*18+t*9)%18-9)*Math.sign(a.wind)
    const q=[x,y+8*rnd(i+29)-2,z+2+(a.gap-4)*rnd(2*i+7)]
    g.line(q,add(q,[Math.sign(a.wind)*3,0,0]),.056,white,.16,.71)
 }
 if('bemo'.includes(k)){
    const q=[barCenter(a,t),y+(k==='o'?.61:.44),barZ(a)]
    g.put('barrier',q,undefined,[k==='b'?2:.57,k==='o'?.81:.65,1])
    if(k==='o'){
       g.put('fan',add(q,[0,-.19,-.32]),undefined,.32)
       g.put('blades',add(q,[0,-.19,-.31]),[0,0,t*4],.32)
    }
    g.halo(add(q,[0,0,-.9]),1.8,red,.46)
 }
 if(a.index===p.index&&!p.ground&&p.z>z-1){
   const glow=a.anchor?aqua:yellow
   const q=[rx(b,t),ry(b,t)+.24,b.start]
   g.halo(q,3.2,glow,.38,1)
 }
 if(k==='l'||k==='u')g.put('arch',[a.ax,y+4,u],[0,0,t*.11],.73)
}
function landmark(g,p,d,t,low){
 const c=p.course,q=c.end-p.z
 const z=c.end+33,x=c.roofs.at(-1).x
 if(q<205){
   if(d===0){
     g.put('arch',[x,13,z],[0,0,.05*t])
     g.put('tram',[x+cos(t)*28,12,z],[0,PI/2,0],1.33)
   }
   if(d===1||d===3)for(let s of [-1,1]){
     g.put(d===1?'orchid':'oasis',[x+s*19,10+4*sin(t*.44+s),z],[0,s*.08*t,.06*cos(t)],2.6)
   }
   if(d===2||d===5){
     g.put('fan',[x,12,z],undefined,3.26)
     g.put('blades',[x,12,z],[0,0,d===2?t:-t],3.26)
   }
   if(d===4)for(let i=0;i<3;i++)g.put('ferry',[x+sin(t*.25+i)*19,i*11,z+i*14],[0,1.53,.04],1.21)
   if(d>=6){
     g.put('arch',[x,12,z],[0,0,t*.3],1.1)
     if(d===7)for(let i=0;i<12;i++){
        const a=i*PI/6+t*.14
        g.put('sunblade',[x-3*sin(a),12+3*cos(a),z+1],[.23,0,a],1.43)
     }
     if(d===6)for(let i=0;i<4;i++)g.put('arch',[x,12,z+12+i*9],[0,0,t*.2+i*.5],1.05-.12*i)
   }
 }
 const j=Math.floor(p.z/61)
 for(let i=j;i<=j+2;i++){
    const side=i%2===0?1:-1
    const a=c.turns.find(a=>a.z>i*61)
    const xx=(a?.ax??c.roofs.at(-1).x)+side*(d===5?42:19+4*sin(i))
    g.put(d===1?'orchid':d===3?'oasis':d===4?'riser':d===5?'ferry':d===7?'sunblade':'stack'+d%4,[xx,-7-5*cos(i),i*61+17],[0,t*.024,0],d===4?3.5:1.07)
    if(d===2||d===6){
      const q=[xx,3,i*61+17]
      g.put('fan',q,[0,-side*.62,0],1.68)
      g.put('blades',q,[0,-side*.62,t],1.68)
    }
 }
}
export function course(g,p){
 const c=p.course,low=g.low
 for(let j=Math.max(0,p.index-1);j<c.roofs.length;j++){
    const r=c.roofs[j]
    if(r.end<p.z-6&&j<p.index)continue
    if(r.start-p.z>(low?119:165))break
    if(r.end>=p.z-6)roof(g,p,r,j,low)
    if(c.turns[j])crossing(g,p,c.turns[j])
 }
 landmark(g,p,c.job.district,p.time,low)
 if(!p.ground){
    const b=c.roofs[p.index+1]
    if(b&&p.z>b.start)g.halo([p.x,ry(b,p.time)+.053,p.z],.87,ink,.63,1.29,true)
 }
}
export function effects(g,p,opts){
 const {t,still,other}=opts
 if(other&&abs(p.z-other.z)<80&&Math.hypot(p.x-other.x,p.z-other.z)>1.66)kite(g,other,t,{ghost:true})
 if(p.sparks?.length)for(const e of p.sparks){
    let k=t-e.t
    if(k<0||k>.54)continue
    for(let i=0;i<12;i++){
       const a=i*8.75,v=1.71+.61*cos(i)
       let q=[e.x+v*sin(a)*k,e.y+v*cos(a)*k+1.3*k,e.z+(v+4)*k]
       g.line(q,add(q,[.14*sin(a),.14*cos(a),-.27]),.053,e.c,1-k*1.81,0)
    }
 }
 if(still)return
 if(p.speed>17||p.glide||p.rope){
   const f=clamp((p.speed-12)/14)
   for(let i=0;i<20;i++){
     const a=i*4.12
     let q=[p.x+cos(a)*3.47,p.y+1.72+sin(a)*3.71,p.z+((rnd(i)+t*1.37)%1)*12-2]
     g.line(q,add(q,[0,0,3]),.018,white,.49*f,0)
   }
 }
}
