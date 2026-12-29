import {abs,hypot,sin,cos,clamp,lerp,max,min,PI} from './gl.js'
import {roster,STEP} from './rules.js'
export const sideOf=slot=>slot<0?-1:slot>>1
export const dir=p=>p.side?1:-1
export const gravity=m=>m.rule===5?8.8:15.6
export const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const wind=(m,t)=>m.arena===5?sin(t*.73+m.phase)*9:0
export function wells(m,t,arr=[]){
 const j=m.arena,v=t*(.73+.08*m.pattern)+m.phase
 const flip=(m.rule===7||j===7)&&Math.sin(t*1.22)<0
 const h=(x,z,r=1,rep=false)=>{
  const i=idx++;arr[i]??={}
  const w=arr[i];w.x=x;w.z=z;w.r=r*(m.rule===3?1.25:1);w.repulse=rep!==flip
 }
 let idx=0
 switch(j){
  case 0:h(4.74*cos(v),-3.94+3.58*sin(v*.71));break
  case 1:for(let s of [-1,1])h(s*(3.73+2.64*cos(v)),s*(2.67+sin(v)*2));break
  case 2:h(4.15*sin(v),4*cos(v*.68),1.26,true);break
  case 3:h(-5.84,6.34*sin(v));h(5.84,6.34*cos(v),1,true);break
  case 4:for(let s of [-1,1])h(s*4.12*cos(v*.55),s*6.62,.97+.24*sin(v*3+s));break
  case 5:h(-3.84*cos(v),-4.18,.87,true);h(3.84*cos(v),4.18,.87);break
  case 6:for(let s of [-1,1])h(s*4.64*cos(v*.72),s*5.42*sin(v*.72),1,s>0);h(0,0,.75);break
  case 7:for(let s of [-1,1])h(s*(2.92+1.34*sin(v)),-6*cos(v)*s,.9,s<0);h(5.42*cos(v),0,.87);break
 }
 return arr
}
export function attach(m,p,d=0){
 const b=m.ball,by=sin(p.walk*2)
 const angle=p.face
 b.x=clamp(p.x+sin(angle)*(.92+.053*by),-8.61,8.61)
 b.z=clamp(p.z+cos(angle)*(.92+.053*by),-13.66,13.66)
 b.y=.439+abs(by)*.105
 b.vx=p.vx;b.vz=p.vz;b.vy=0
}
// A charge drives height and velocity. Horizontal input steers the post.
// Beyond the aiming arc the shot switches to a reflected target on the boards.
export function strike(m,p,aim=0,curl=0,charge=0){
 const src=m.ball,g=dir(p),z=g*14-src.z,range=abs(z)
 const bank=abs(aim)>1.12
 let x=clamp(aim,-1,1)*2.54*clamp(.61+.91*charge+.034*(9-range),.32,1)
 if(bank)x=Math.sign(aim)*(17.26-clamp((abs(aim)-1.34)*9,-2.32,2.32))
 const speed=(12.81+11.18*charge)*(bank?1.16:1)*roster[p.id][4]*(p.id===11&&m.combo>0?1.2:1)*(p.boost>0?1.12:1)
 const offset=x-src.x,travel=hypot(offset,z)/speed
 const spin=curl*roster[p.id][5]*17
 const dx=offset-(bank?.04:.29)*spin*travel*travel
 const len=hypot(dx,z)||1
 const air=clamp(.25+charge*1.74,0,2.18),flight=max(.145,travel*1.073)
 const vy=min(4+4.81*charge,air/flight+gravity(m)*flight*.5)
 return {...src,vx:dx/len*speed,vz:z/len*speed,vy,spin,rail:bank,bank:false,via:false,kind:'shot',last:p.slot,age:0,goal:-1,impact:'',owner:-1,lock:0}
}
export function thread(m,p,lead=0,chip=false){
 const buddy=m.players[p.slot^1],b=m.ball
 const speed=(m.tactic===3&&!p.side?19.87:16.82)*(p.boost>0?1.12:1)
 const T=dist(b,buddy)/speed
 const x=clamp(buddy.x+buddy.vx*T*.73+lead*1.58,-8.3,8.3)-b.x
 const z=clamp(buddy.z+buddy.vz*T*.73,-12.73,12.73)-b.z
 const l=hypot(x,z)||1,duration=l/speed
 const vy=chip||p.id===4?min(8.55,duration*gravity(m)*.47+2.45):min(3.2,duration*gravity(m)*.27)
 return {...b,owner:-1,last:p.slot,age:0,vx:speed*x/l,vy,vz:speed*z/l,kind:'pass',chip:chip||p.id===4,spin:0,goal:-1,bank:false,via:false,impact:'',lock:0}
}
export function fly(m,b,h,t,stars){
 b.age+=h;b.lock-=h;b.impact=''
 b.vx+=(wind(m,t)+b.spin)*h;b.spin*=1-1.38*h
 const factor=b.kind==='pass'?.52:1
 for(const w of stars){
  const dx=w.x-b.x,dz=w.z-b.z,r=max(.01,hypot(dx,dz))
  if(r>4.45*w.r||b.y>3.21)continue
  const power=(1-r/(4.45*w.r))**2*(m.players[b.last]?.id===8?136:68)*(w.repulse?-1:1)*factor
  b.vx+=power*dx/r*h;b.vz+=power*dz/r*h
  if(r<2.05*w.r)b.via=true
  const core=.61*w.r
  if(r<core&&b.y<1.52&&b.lock<=0){
   const along=(dx*b.vx+dz*b.vz)/r
   if(along>0){
    const adjust=min(14,along*1.16)
    b.vx-=dx/r*adjust;b.vz-=dz/r*adjust
    const s=dx*b.vz-dz*b.vx<0?-1:1
    b.vx-=dz/r*7*s;b.vz+=dx/r*7*s
    b.vy=max(4.6,b.vy);b.lock=.23;b.impact='well'
   }
  }
 }
 const v=hypot(b.vx,b.vz)
 let drag=min(1-(b.y<.425?(m.arena===3?.35:1.18):.125)*h,34/max(.1,v))
 b.vx*=drag;b.vz*=drag
 b.x+=b.vx*h;b.z+=b.vz*h;b.vy-=gravity(m)*h;b.y+=b.vy*h
 if(b.y<.405){
  b.y=.405;b.vy=b.vy< -1.56?-b.vy*.47:0
  if(b.vy>1.72)b.impact='bounce'
 }
 if(abs(b.x)>8.63){
  const u=m.players[b.last]?.id===9
  b.x=Math.sign(b.x)*(17.26-abs(b.x));b.vx*=(u?-1.13:m.arena===3?-1:-.905)
  b.spin*=-.64;b.bank=true;b.impact='bank'
  if(u)b.vy=max(3,b.vy)
 }
 if(abs(b.z)>=13.69){
  const side=Math.sign(b.z)
  if(abs(b.x)<=3.02&&b.y<=2.99){
   if(abs(b.z)>=14)b.goal=side<0?0:1
  }else{
   const post=abs(b.x)<3.63&&b.y<3.58
   b.z=side*(27.38-abs(b.z));b.vz*=-.77;b.impact=post?'post':'board'
   if(post)b.vx+=Math.sign(b.x)*2
  }
 }
}
export function preview(m,aim,curl,charge,pass=null){
 const p=m.players[m.active]
 if(m.ball.owner!==p.slot)return []
 const b=pass?thread(m,p,pass.lead,pass.chip):strike(m,p,aim,curl,charge),line=[],list=[]
 const mate=m.players[p.slot^1]
 for(let i=1;i<=162;i++){
  const t=m.t+i*STEP
  fly(m,b,STEP,t,wells(m,t,list))
  if(!(i%2))line.push([b.x,b.y,b.z])
  if(pass&&i>4&&hypot(b.x-mate.x-mate.vx*b.age,b.z-mate.z-mate.vz*b.age)<1.32)break
  if(b.goal>=0||b.impact==='board'||b.impact==='post')break
 }
 return line
}
