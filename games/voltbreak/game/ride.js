// Simulation units are metres and seconds. All collision and swing code runs at 120 Hz.
export const dt=1/120
const {sin,cos,abs,hypot,min,max,PI,sign}=Math
export const clamp=(v,a=0,b=1)=>min(b,max(a,v))
export const types={
 j:['Leap',9],h:['Step up',8],n:['Needle',11],t:['Tram',11],b:['Hurdle',10],e:['Cut inside',9],
 g:['Open wing',24],f:['Wind shear',27],p:['Thermal',35],d:['Duck under',22],v:['Lift deck',21],
 s:['Cable',40],k:['Long swing',51],a:['Moving hook',44],i:['Iris',44],
 w:['Wall left',30],r:['Wall right',30],c:['Carve',29],o:['Fan vault',10],u:['Rising tram',23],
 l:['Low drop',16],q:['Split towers',24],x:['Express',38],m:['Freight',12],y:['Skim',10]
}
export const usesHook=k=>'skaix'.includes(k),usesWing=k=>'gfplsduvq'.includes(k),usesWall=k=>'wrc'.includes(k)
const event=(p,type,n=1)=>{p.events.push([type,n])}
const hash=n=>{let v=sin(n*95.2745)*34252.666;return v-Math.floor(v)}
export function track(job,sector=0,branch=0){
 const code=job.routes[sector===1?1+branch:sector===0?0:sector+1],d=job.district
 let seed=job.id*4237+sector*953+(sector===1?branch*37:0)
 let a={x:0,y:0,start:-11,end:34,w:8.9,tram:sector===0||job.id<3||d===4||d===7}
 const roofs=[a],turns=[],delta=job.id<3?0:d<4?1:2
 let bias=sector===1?(branch?1:-1):0
 for(let j=0;j<code.length;j++){
   const k=code[j],rand=()=>hash(seed++),dir=bias|| (rand()<.5?1:-1)
   const z=a.end,wall=usesWall(k)?(k==='w'?-1:k==='r'?1:dir):0
   const gap=types[k][1]+(k==='j'&&job.id===0?-2:0)+(usesHook(k)?delta:0)
   const first=job.id<2,last=j===code.length-1
   let shift=(first?1.8:3.2+rand()*(2.4+d*.43))*dir
   if(wall)shift=wall*3.8
   if(k==='e'||k==='q')shift=dir*7.5
   if(k==='n')shift=dir*5
   if(k==='p')shift=dir*3
   if(!first&&usesHook(k))shift=dir*(7+rand()*(3+d*.81))
   if(!first&&'fgul'.includes(k))shift=dir*(4.8+rand()*(2+d*.45))
   if(j===0&&job.id===0&&sector===0)shift=0
   if(abs(a.x+shift)>19&&abs(a.x)>5)shift=-shift
   const x=a.x+shift,start=z+gap,move='tvuam'.includes(k)
   let y=a.y+(k==='h'?1.55:k==='p'?3.42:k==='l'?-4.2:k==='d'?-2.5:0)
   if(y===a.y&&abs(y)>2)y-=sign(y)*.54
   const w=last?15:first?12:k==='n'?5.7:move?8.6:10.8-d*.28
   let length=last?(sector===0?79:37):(first?44:34)+rand()*11+('bemoy'.includes(code[j+1])?12:0)
   if(k==='s'||k==='a'||k==='i')length+=5
   const b={x,y,start,end:start+length,w,tram:'tuxm'.includes(k),mx:'tam'.includes(k)?2.62:0,my:'vu'.includes(k)?1.24:0,phase:rand()*6.28}
   if(wall&&shift*wall<0)b.x=a.x+wall*3.8
   const ax=(b.x+a.x)*.5,ay=a.y+13,az=z+15.5
   const pickup=[b.x,y+1.34,start+(last?9.5:length*.61)]
   const beat={a,b,k,gap,z,wall,dir:sign(b.x-a.x)||1,index:j,ax,ay,az,pickup,anchor:usesHook(k),wind:k==='f'?-dir*(4+d*.46):0}
   if(wall)beat.wx=a.x+wall*4.05
   if(job.id>=14&&'ks'.includes(k)&&!job.trial){
      beat.outer=[ax-6.75*beat.dir,ay+2.3,az+2.5]
   }
   turns.push(beat);roofs.push(b);a=b;bias=0
 }
 return {job,sector,branch,turns,roofs,end:a.start+(sector===0?60:15)}
}
export const rx=(a,t)=>a.x+(a.mx?a.mx*sin(t*1.52+a.phase):0)
export const ry=(a,t)=>a.y+(a.my?a.my*sin(t*1.31+a.phase):0)
export const hx=(a,t)=>a.ax+(a.k==='a'?3.6*sin(t*1.39+a.index):0)
export const gateX=(a,t)=>a.ax+1.76*sin(t*1.53+a.index)
export const widthAt=(a,t)=>a.k==='i'?3.65+1.1*sin(t*2.4):3.15+.72*cos(t*1.94)
export const railX=(a,t)=>rx(a.a,t)+3.73*sin(t*2.1+a.index)
export function start(course,gear=0){
 return {course,gear,x:0,y:0,z:0,vx:0,vy:0,speed:11.4,index:0,ground:true,time:0,stride:0,
   wall:0,wallTime:0,rope:null,glide:false,wing:0,landing:0,steer:0,roll:0,spin:0,
   lastWing:false,lastHook:false,coyote:0,events:[],score:0,combo:0,high:0,
   counts:{},lift:1,stamps:[],status:'go',near:{},hints:{},armed:true}
}
export function credit(p,key,score=100){
 p.counts[key]=(p.counts[key]||0)+1
 p.combo++;p.high=max(p.high,p.combo)
 p.score+=Math.round(score*(1+.12*min(p.combo-1,12)))
 event(p,key,p.combo)
}
function crash(p,why){
 if(p.status!=='go')return
 p.status='fail';p.reason=why;event(p,'fall')
}
export const barCenter=(a,t)=>a.k==='m'?railX(a,t):rx(a.a,t)-a.dir*1.8
export const barZ=a=>a.z-19
export function step(p,cmd){
 if(p.status!=='go')return
 const h=dt,c=p.course,a=c.turns[p.index],deck=c.roofs[p.index],oldY=p.y,oldZ=p.z
 p.time+=h
 const t=p.time,px=rx(deck,t),py=ry(deck,t)
 const take=!!cmd.wing&&!p.lastWing,shoot=!!cmd.hook&&!p.lastHook
 p.lastWing=!!cmd.wing;p.lastHook=!!cmd.hook
 const steer=clamp(cmd.x||0,-1,1),pitch=clamp(cmd.y||0,-1,1)
 p.steer+=(steer-p.steer)*h*14
 if(p.ground){
   p.x+=px-rx(deck,t-h);p.y=py
   p.coyote=.132;p.lift=1;p.armed=true;p.tricked=false
   p.stride+=h*p.speed/6.6
   if((p.stride% .5)<h*p.speed/6.6)event(p,'step')
 }else p.coyote-=h
 p.hopBlend=clamp((p.hopBlend||0)+(!p.ground&&!p.wall?h*11:-h*13))
 p.landing=max(0,p.landing-h*3.72);p.skim=max(0,(p.skim||0)-h*3.1)
 p.spin=max(0,p.spin-h*2.35)
 p.roll=p.spin?2*PI*(1-p.spin)*p.spinDir:0
 p.speed+=((14.8+max(0,pitch)*(p.gear===3?5.7:4.1)+(p.gear===3?.7:0)+min(0,pitch)*(p.ground?15.5:2))-p.speed)*h*(p.ground?(pitch<-.5?5:1.06):.29)
 const dist=a?a.z-p.z:999
 const canHook=a?.anchor&&p.armed&&dist<=(p.gear===1?17:12.6)&&p.z<a.az+1&&p.y>a.a.y-6
 p.reach=clamp((p.reach||0)+(p.rope?h*10:-h*6.7))
 if(p.rope)p.reel=[...p.rope]
 p.wallCam=(p.wallCam||0)+(p.wall-(p.wallCam||0))*h*9
 if(p.wall&&a&&a.b.start-p.z>16&&(take||cmd.jump))event(p,'wait')
 else if((take||cmd.jump||shoot&&canHook)&&(p.ground||p.wall||p.coyote>0)){
    const kick=p.wall
    p.ground=false;p.wall=0;p.coyote=0;p.vy=kick?8.8:9.52;p.y+=.022
    p.speed+=kick?1.35:.41;p.air=0
    if(kick){p.kicked=p.index;p.vx=-kick*4.5;credit(p,'kick',170)}
    else event(p,'jump')
 }else if(cmd.trick&&!p.wall&&!p.rope&&!p.ground&&!p.tricked&&p.air>.115){
    p.spin=1;p.spinDir=p.steer<0?-1:1;p.tricked=true
    event(p,'roll')
 }
 if(!p.rope&&cmd.hook&&canHook&&!p.ground){
    p.cut=!!a.outer&&steer*a.dir<-.66
    p.rope=p.cut?[...a.outer]:[hx(a,t),a.ay,a.az]
    p.length=hypot(p.x-p.rope[0],p.y+1.3-p.rope[1],p.z-p.rope[2])
    p.armed=false;p.gliding=false;p.wall=0
    event(p,'catch')
 }
 if(p.rope&&(!cmd.hook||p.z>p.rope[2]+10.7||p.time-p.attached>2.6)){
    const offset=p.z-p.rope[2]
    const sweet=offset>=-.46&&offset<=6.48
    const force=clamp(1-abs(offset-3.1)/14)
    p.speed+=sweet?3:1.5*force
    if(sweet&&p.cut){p.speed+=2.8;credit(p,'stamp',280);event(p,'cut')}
    p.vy=clamp(p.vy*.45+force*7.6,-9,11)
    if(offset>=-4&&offset<=9)credit(p,sweet?'snap':'swing',sweet?280:145)
    else {
      if(offset>9&&p.course.job.id>1){
        p.speed*=.52;p.vy=-6.6;p.lift=.16
      }
      event(p,'slack')
    }
    p.rope=null;if(offset<=9||c.job.id<=1)p.lift=1;p.air=.29
 }
 if(!p.rope)p.attached=p.time
 p.air=p.ground?0:(p.air||0)+h
 const fly=!p.ground&&!p.wall&&!p.rope&&cmd.wing&&p.lift>0&&p.air>.21
 if(fly&&!p.glide)event(p,'open')
 if(fly)p.sail=(p.sail||0)+h
 p.glide=fly
 p.wing+=clamp((fly?1:0)-p.wing,-h*6.8,h*5.8)
 const drift=a&&a.wind&&p.z>a.z-2&&p.z<a.b.start?a.wind:0
 const side=(p.gear===2?12.2:p.gear===3?9.4:10.75)
 p.vx+=((steer*side+drift)-p.vx)*h*(p.ground?11.8:p.rope?4:6.8)
 if(p.rope){
    // Reel the line in toward its working length. Only the outward radial
    // component is removed. Tangential momentum carries through release.
    if(!p.cut)p.rope[0]=hx(a,t)
    const dx=p.x-p.rope[0],dy=p.y+1.3-p.rope[1],dz=p.z-p.rope[2]
    const r=hypot(dx,dy,dz)||1
    p.length=max(11.15,p.length-h*12.1)
    p.vy-=h*23
    const radial=(dx*p.vx+dy*p.vy+dz*p.speed)/r
    const torque=clamp((r-p.length)*11+radial,0,38)
    p.vy-=dy/r*torque*h*13
    p.vx-=dx/r*torque*h*8
    p.speed-=dz/r*torque*h*6
    p.speed+=h*2.8
    p.vy=clamp(p.vy,-12,14)
 }else if(fly){
    const thermal=a?.k==='p'&&p.z>a.z+1&&p.z<a.z+21&&abs(p.x-a.ax)<5.6
    const sink=thermal?4.25:-(p.gear===2?.86:1.22)+pitch*.35
    p.vy+=(sink-p.vy)*h*(p.vy>sink?3.5:7)
    p.lift-=h*(p.gear===2?.36:.45)
    if(thermal&&!p.near['th'+p.index]){credit(p,'thermal');p.near['th'+p.index]=1}
 }else if(!p.ground&&!p.wall)p.vy-=h*22.45
 p.speed=clamp(p.speed,0,p.gear===3?28:26)
 p.x+=p.vx*h;p.z+=p.speed*h;p.y+=p.vy*h
 // Rails on the decision platform let a held thumb pick either route
 // all the way to the arch. The approach and landing are still open.
 if(!a&&!c.sector&&p.ground&&abs(p.x-px)>deck.w/2-.68){
    p.x=px+sign(p.x-px)*(deck.w/2-.68);p.vx=0
 }
 if(p.ground&&(p.z>deck.end+.2||abs(p.x-px)>deck.w/2+.18)){
    p.ground=false;p.air=0
 }
 if(p.index){
    const last=c.turns[p.index-1]
    if(!p.stamps[p.index-1]&&abs(p.z-last.pickup[2])<1.15&&abs(p.x-px)<1.83&&abs(p.y-py)<2.8){
       p.stamps[p.index-1]=1;credit(p,'stamp',180)
    }
 }
 if(!p.ground&&!p.wall&&p.vy<=0&&p.z<deck.end+.22&&p.z>deck.start-.2&&abs(p.x-px)<deck.w*.5&&oldY>=py-.06&&p.y<=py+.01){
    p.y=py;p.vy=0;p.ground=true;p.sail=0;p.landing=.65;p.air=0;event(p,'land')
 }
 if(a){
    const {k,b,z,wall}=a
    const bx=rx(b,t),by=ry(b,t),gap=b.start-p.z
    // The fork's high safety net comes into play only after flying over
    // the landing stripe inside the net. A missed approach is still a fall.
    if(!c.sector&&p.index===c.turns.length-1&&gap<=0){
       if(abs(p.x-bx)<b.w*.5&&p.y>=by-.06&&p.y<=by+10.5)p.inside=true
       if(p.inside&&abs(p.x-bx)>b.w*.5-.68){
          p.x=bx+sign(p.x-bx)*(b.w*.5-.68);p.vx=0
       }
    }
    const impact=p.vy<=0&&gap<2.72&&p.y-by<1.2
    p.prepare=impact&&!p.ground?clamp(1-max(0,p.y-by)/1.22)*clamp(1-max(gap,0)/2.72):0
    if(wall&&!p.ground&&p.z>z-1.2&&p.z<b.start-4&&p.kicked!==p.index){
       const dx=wall*(a.wx-p.x)
       if(!p.wall&&dx<1.46&&dx>-.58&&p.y>deck.y-1.4){
          p.wall=wall;p.wallTime=0;credit(p,'wall',170)
       }
       if(p.wall){
          p.wallTime+=h
          p.x=a.wx-wall*.41;p.vx=0;p.vy=.32;p.y+=(deck.y+1.2-p.y)*h*3
          p.speed=min(23,p.speed+h*4.2);p.stride+=h*2.47
          if(steer*wall<-.52||p.wallTime>1.92){p.wall=0;p.kicked=p.index;p.vy=2.6}
       }
    }else if(p.wall){p.wall=0;p.vy=2.7;p.coyote=.11}
    if('bemo'.includes(k)){
       const bz=barZ(a),dx=abs(p.x-barCenter(a,t)),dz=abs(p.z-bz)
       const hgt=k==='o'?1.36:1.06
       if(dz<.87&&dx<(k==='b'?8:2.37)&&p.y<py+hgt)crash(p,k==='b'?'Jump over the red barrier.':'Jump or steer past the red panel.')
       else if(oldZ<=bz&&p.z>bz&&(dx<2.8||k==='b'))credit(p,k==='o'?'vault':'brush',160)
    }
    if(k==='q'||k==='i'){
       const gz=z+a.gap*.54,dx=abs(p.x-gateX(a,t)),limit=widthAt(a,t)
       if(abs(p.z-gz)<2.72&&dx>limit-.23)crash(p,'Aim between the pink strips. The towers slide.')
       if(oldZ<gz&&p.z>=gz){
          if(dx<(c.job.district<4?1.82:1.51))credit(p,'thread',220)
          else event(p,'wide')
          if(dx>limit-1.42)credit(p,'brush',170)
       }
    }
    if(k==='d'&&abs(p.z-z-15)<1.3&&p.y>deck.y+1.73)crash(p,'Fold the wing under the red bridge. Open it again after.')
    if(!p.ground&&!p.wall&&p.vy<=0&&gap<.29&&p.z<b.end&&abs(p.x-bx)<b.w*.5+.17&&p.y<=by+.05&&
      (oldY>=by-.09||gap>-.81&&p.y>by-1.12)){
        if(p.y<by-.1||gap>-.86||k==='y'||k==='i'||k==='s'&&c.job.id===0){
          credit(p,'skim',175);p.skim=1
        }
        if(p.sail>.38)credit(p,'glide',110)
        p.sail=0
        if(p.tricked&&p.spin===0)credit(p,'trick',215)
        if(p.tricked&&p.spin>.13){p.speed*=.82;p.combo=0;event(p,'stumble')}
        p.index++;p.ground=true;p.rope=null;p.vy=0;p.y=by;p.wall=0;p.landing=1
        event(p,'land');p.air=0
    }
    if(gap< -2&&p.y<by-2.1)crash(p,abs(p.x-bx)>b.w*.5?'Steer toward the landing stripe.':'Leave closer to the edge for more distance.')
    if(p.z>b.end+1)crash(p,'Brake on approach. Touch down on the lit roof.')
 }
 if(p.y<deck.y-6.6||abs(p.x)>46)crash(p,a?.anchor?'Hold the cable near the edge. Release on lime, then hold wing.':a?.wall?p.kicked===p.index?'Kick later, then hold wing toward the roof.':'Steer into the striped wall after takeoff.':a&&usesWing(a.k)?'Hold the wing through the gap.':'Jump at the yellow takeoff marks.')
 if(p.z>=c.end&&p.ground&&p.index===c.turns.length){p.status='done';event(p,'finish')}
 return p
}
