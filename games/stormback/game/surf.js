// Coordinates are metres along the serpent (s), metres above the cloud datum (y)
// and a fraction of the rideable span (-1..1). The renderer samples this same skin.
export const {sin,cos,PI,abs,max,min,exp,hypot,sqrt,atan2,floor}=Math
export const clamp=(a,x=0,y=1)=>min(max(a,x),y), mix=(a,b,k)=>a+(b-a)*k
export const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
export const DT=1/120
export const span=6.6
export const beasts=[
 {name:'Kairo',place:'Sunbreak',distance:3,pace:41,wind:0,sides:[1,-1,1],sky:'./dawn.webp',scales:0x1ba9bb,armor:0x14406a,light:0x65ffef,fin:0xff5145,tip:0xffc451},
 {name:'Vesper',place:'Polar veil',distance:4,pace:47,wind:1,sides:[-1,1,1,-1],sky:'./aurora.webp',scales:0x767eee,armor:0x331c69,light:0x70ffcc,fin:0xd346ed,tip:0x94fff7},
 {name:'Raku',place:'Ashfall',distance:5,pace:53,wind:2,sides:[1,1,-1,1,-1],sky:'./ash.webp',scales:0xd24237,armor:0x351946,light:0xffd055,fin:0xff8325,tip:0xfff3a2}
]
export const boards=[
 {name:'Sunfish',color:0xff4329,need:0,kick:0,grip:1,boost:0,desc:'Balanced ride'},
 {name:'Manta',color:0x56f7ff,need:1,kick:1.4,grip:1.24,boost:-2,desc:'More lift and sharper turns'},
 {name:'Comet',color:0xffbc23,need:2,kick:-1,grip:.88,boost:7,desc:'Faster boosts, wider turns'}
]
export function course(level=0,code=0){
 const b=beasts[level], gates=[]
 let seed=code
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let s=68
 for(let i=0;i<b.distance;i++){
   const side=code?(next()>.5?1:-1):b.sides[i]
   const bite=s+170+level*13+(code?floor(next()*25):0)
   const lane=(i===0&&!code&&!level)?0:(code?(next()>.5?1:-1):i%2?-1:1)*.53
   const target=s+70+level*7
   gates.push({s,side,bite,lane,target,i})
   s=bite+123+level*9+(code?floor(next()*32):0)
 }
 return {level,b,gates,end:s+18,code}
}
export function wake(path,board=0){
 return {path,board:boards[board],s:0,t:0,time:0,v:29,x:0,vx:0,y:height(0,0,0,path),vy:0,charge:0,duck:0,
    released:false,down:false,air:false,diving:false,flight:0,lift:0,launch:0,startY:0,apex:0,
    boost:0,impact:0,grind:0,snap:0,combo:0,points:0,gold:0,jumps:0,fangs:0,escaped:0,longest:0,
    index:0,launchAt:-1,passed:-1,pulse:-200,turn:0,style:0,spins:0,grab:0,missed:false,
    toast:'',note:'',timer:0,events:[],result:'',trace:[]}
}
export function terrain(z,k){
 if(typeof k!=='object')return {x:0,y:0,span:0,bank:0}
 const {zone,id,route,fork,join}=k
 const side=route?1:-1
 const branch=ease((z-fork)/177)*ease((join-z)/194)
 const bend=(z-fork)*.0128,phase=id*.57
 let x=side*branch*(32+sin(bend+phase)*11),y=branch*(side*26+sin(bend*.8+phase)*13),bank=0,span=0,kind=-1
 for(const a of k.acts)if(z>=a.start-15&&z<=a.until+22){
   const f=clamp((z-a.at)/a.length),angle=f*PI*2
   span=ease((z-a.at)/52)*ease((a.until-z)/52);kind=a.kind
   const stage=sin(PI*f)
   x+=span*[11*sin(angle),21*cos(angle*1.62),16*sin(angle*1.54),11*sin(angle),21*cos(angle*1.46),16*sin(angle),13*cos(angle),12*sin(angle)][kind]
   y+=stage*[-41*sin(angle*.64+.3),17*cos(angle*1.6),41,18*cos(angle),-22,-47,26*cos(angle),50][kind]
   bank=span*(kind===4?3.54:1.77)*sin(angle*1.65)
   break
 }
 if(!span&&branch>.32){
   // The leeward ferry road and the upper chain of suspension spans.
   const period=route?475:567
   const q=((z-fork)+300)%period
   span=ease((branch-.32)*3)*ease((q-52)/51)*ease((period-97-q)/55)
   kind=route?8:9
 }
 if(!span)for(const ev of k.passes)if(z>=ev.at-11&&z<=ev.until+6){
   const end=ev.c==='r'?ev.until:ev.target+3
   span=ease((z-ev.at)/19)*ease((end-z)/20)
   kind=ev.c==='r'?10:11
   break
 }
 return {x,y,span,kind,bank}
}
export function spine(z,t,k=0){
 if(typeof k==='object'){
   const {zone,id}=k,ground=terrain(z,k)
   const a=z*(.021+.001*(id%6))+t*.63+id*.59,b=z*.047-t*.63+id
   const peak=sin(z*.004+id*5+t*.11),tight=1+.22*peak
   const l=z*(.023+.002*(zone%4))+t*.74+id*1.13,yaw=z*.012+id*.62+t*.31
   return {x:ground.x+(10+zone*.62)*sin(a)*tight+4*sin(b)+9*sin(yaw),y:ground.y+(5+zone*.48)*cos(l)+2.11*sin(b)+10*peak+5*sin(yaw),
    ground,bank:ground.bank+1.38*sin(a*1.25)+.48*sin(b),slope:-(5+zone*.48)*(.023+.002*(zone%4))*sin(l)+.099*cos(b)+.04*cos(z*.004+id*5+t*.11)+.06*cos(yaw)}
 }
 const a=z*.027+t*.59,b=z*.051-t*.72
 return {x:(9+k*1.3)*sin(a)+3.6*sin(b),y:(4.2+k*.8)*cos(z*.034+t*.94)+1.3*sin(z*.057-t*.53),bank:.88*sin(a*1.3)+.32*sin(b)}
}
export function ramp(z,path){
 for(const g of path.pads||path.gates){
   const d=z-g.s
   if(d>-24&&d<18)return 4.8*ease((d+24)/27)*(1-ease((d-1)/17))
 }
 return 0
}
export function height(z,x,t,path,p=spine(z,t,path.level)){
 return p.y+p.bank*x-1.78*x*x+ramp(z,path)*(1-.18*x*x)
}
export function spot(z,x,t,path,h=0){
 const p=spine(z,t,path.level)
 return [p.x+x*span,height(z,x,t,path,p)+h,z]
}
export const active=g=>g.path.gates[g.index]
export const windowOpen=(g,k=active(g))=>!!k&&g.s>=k.s-15&&g.s<=k.s+5&&g.launchAt!==k.i
export function fangWindow(g,k=active(g)){
 return !!k&&g.s>k.bite-34&&g.s<k.bite-4&&abs(g.x*k.side-.36)<.22
}
export const rail=f=>3.45*ease(f)+.6*sin(f*PI)
function popup(g,title,description,length=1.05){
 g.toast=title;g.note=description;g.timer=length
}
function award(g,pts){g.points+=Math.round(pts*(1+min(6,g.combo)*.25))}
export const score=g=>floor(g.s)+g.points
function launch(g,k){
 const fang=fangWindow(g,k)
 if(!fang&&!windowOpen(g,k))return
 const sweet=1-clamp(abs(g.s-k.s+4)/18)
 g.air=true;g.diving=false;g.flight=0;g.launch=g.s;g.apex=g.startY=g.y;g.lift=0
 g.turn=0;g.grab=0;g.style=0
 g.launchAt=k.i
 if(fang){
   g.rise=0;g.grind=k.bite+1
   g.events.push('grind')
 }else{
   const ahead=height(g.s+g.v*.08,g.x,g.t+.08,g.path)
   // Extra lift decays in the first quarter-second, after clearing the crest.
   const now=height(g.s+g.v*DT,g.x+g.vx*DT,g.t+DT,g.path)
   g.rise=max(0,(ahead-g.y)/.08-9,(now-g.y)/DT-7)
   g.vy=19+sweet*3+g.charge*1.8+g.board.kick
   g.missed=false;g.events.push('pop')
 }
 g.charge=0
}
function land(g,z){
 const distance=g.s-g.launch
 const k=active(g), aimed=k&&abs(g.s-k.target)<18&&abs(g.x-k.lane)<.39
 const clean=g.diving&&g.down&&distance>12
 g.air=false;g.vy=0;g.y=z;g.impact=1;g.jumps++
 g.longest=max(distance,g.longest);g.pulse=g.s
 const spun=g.turn>=1
 if(spun)g.spins++
 const pts=floor(distance*2)+(clean?160:0)+(aimed?300:0)+(spun?250:0)
 g.events.push(aimed&&clean?'perfect':'land')
 if(aimed&&clean)g.gold++
 if(clean){g.combo++;g.boost=1.5;g.v+=8}else{g.combo=0;g.v*=.86}
 const prev=g.points;award(g,pts)
 popup(g,(spun?'360  ·  ':'')+(clean?(aimed?'Perfect':'Stomped'):'Soft landing'),Math.round(distance)+' m  ·  +'+(g.points-prev))
 g.turn=0;g.lift=0;g.grab=0
}
export function cue(g){
 if(g.result)return ''
 const k=active(g)
 if(!k)return 'Ride to the bell'
 if(g.grind)return 'Fang grind'
 if(g.air){
   if(g.vy>2&&!g.diving)return g.style?'Spin • press to dive':'Float • swipe up to spin'
   return g.down?'Hold through landing':'Press to dive'
 }
 const d=k.bite-g.s
 if(d<=111){
   if(g.x*k.side<-.24)return 'Hold your line'
   if(fangWindow(g)&&g.down)return 'Release for fang grind'
   return k.side>0?'‹  Drag left to escape':'Drag right to escape  ›'
 }
 if(windowOpen(g))return g.down?'Release to launch':'Hold, then release'
 if(k.s>g.s)return g.down?(k.s-g.s>69?'Drag to line up':'Release on gold'):'Hold to build speed'
 return 'Hold + drag to carve'
}
// Explicit signal flags preserve a quick press/release between two physics steps.
// A cancelled gesture has neither a release edge nor leap momentum.
export function step(g,input,dt=DT){
 if(g.result)return
 const {path}=g,k=active(g)
 g.t+=dt;g.time+=dt
 g.timer-=dt;g.impact=max(0,g.impact-3.4*dt);g.boost=max(0,g.boost-dt);g.snap=max(0,g.snap-2.6*dt)
 if(input.up&&k&&!g.air)launch(g,k)
 g.down=input.down
 if(g.air&&input.trick&&!g.grind&&g.vy>0)g.style=1
 if(g.air&&input.down&&!g.grind)g.diving=true
 g.duck+=((input.down?1:0)-g.duck)*min(1,12*dt)
 if(!g.air)g.charge=clamp(g.charge+(input.down?1.55:-3)*dt)
 const steering=clamp(input.steer||0,-1,1)
 const wind=path.b.wind*.22*sin(g.s*.055+g.t)
 const desired=g.grind?0:steering*(g.air?1.35:2.35)*g.board.grip+wind
 g.vx+=(desired-g.vx)*min(1,dt*(g.air?6:12))
 g.x=clamp(g.x+g.vx*dt,-.96,.96)
 const target=path.b.pace+(input.down?4:-5)+(g.boost>0?13+g.board.boost:0)
 g.v+=(target-g.v)*dt*(g.air?.4:1.14)
 if(!g.air)g.v+=dt*clamp((g.y-height(g.s+1,g.x,g.t,path))*12,-5,5)
 g.s+=g.v*dt
 const z=height(g.s,g.x,g.t,path)
 if(g.air){
   g.flight+=dt
   if(g.grind){
     const f=clamp((g.s-g.launch)/(g.grind-g.launch))
     g.x=mix(g.x,k.side*.36,.21)
     g.y=height(g.s,g.x,g.t,path)+rail(f)
     if(g.s>=g.grind){g.grind=0;g.vy=15;g.fangEnd=k.bite;g.fangs++;g.combo++;award(g,650);g.boost=2;g.v+=10;g.events.push('fang');popup(g,'Fang grind','Bite turned into boost')}
   }else{
     if(g.style)g.turn=clamp(g.turn+dt*max(1.45,(1-g.turn)*max(0,-g.vy)/max(.08,g.lift)*1.4))
     g.vy-=dt*(g.diving&&input.down&&g.flight>.25?46:26)
     g.y+=(g.vy+(g.rise||0))*dt
     g.rise=(g.rise||0)*exp(-9*dt)
     // The spring-loaded fin carries the board clear of a fast rising wave
     // even if a carve changes the local slope just after the takeoff.
     const clearance=1.8*(1-exp(-8*g.flight))*(1-ease((g.flight-.24)/.26))
     if(g.flight<.5)g.y=max(g.y,z+clearance)
     g.apex=max(g.apex,g.y)
     g.lift=max(0,g.y-z)
     if(g.y<=z)land(g,z)
   }
   g.lift=max(0,g.y-z)
 }else g.y=z
 if(k){
   if(g.s>k.s+5&&g.passed<k.i){
     g.passed=k.i
     if(g.launchAt!==k.i){g.combo=0;g.missed=true;popup(g,'Fin missed','Lift your thumb on gold',1.3)}
   }
   if(g.s>=k.bite-108&&g.s-g.v*dt<k.bite-108)g.events.push('roar')
   if(g.s>=k.bite&&g.escaped===k.i){
     g.snap=1;g.events.push('snap')
     if(g.x*k.side>-.13&&!g.grind&&g.lift<12){
       g.result='bite';g.events.push('fail')
     }else{
       if(!g.grind){g.combo++;award(g,200);popup(g,'Escaped','Chain × '+(1+min(6,g.combo)*.25))}
       g.escaped++
       if(!g.grind)g.index++
     }
   }
 }
 if(g.index<g.escaped&&!g.grind)g.index=g.escaped
 if(g.s>=path.end){
   g.s=path.end;g.y=height(g.s,g.x,g.t,path)
   g.result='crown';g.events.push('bell');award(g,1000+max(0,path.end/30-g.time)*75)
 }
 if(g.pulse>0)g.pulse+=dt*86
 if(g.trace.length<=floor(g.time*10))g.trace.push([Math.round(g.s*10),Math.round(g.x*100),Math.round(g.lift*10)])
}
