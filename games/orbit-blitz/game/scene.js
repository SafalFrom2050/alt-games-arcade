import {GPU,PI,TAU,sin,cos,min,max,hypot,clamp,mul,pose,project,camera,rgb,palette,lerp,abs} from './gl.js'
import {sky,pitch,venues,bleachers,random} from './paint.js'
export const names=['Pip','Koa','Miri','Bram','Nox','Tavi','Ollo','Fenn','Uma','Zig','Dusk','Sol']
const teams=[palette('13f3ff','005dea','f9ff44','80ffff'),palette('ff3d5c','a41153','fffbb3','ff806b')]
const white='ffffff',home='4affff',away='ff5763',sun='ffdb33'
export const team=s=>s?away:home
export class Scene{
 constructor(g,assets){
  this.gl=new GPU(g,assets);this.g=g;this.index=-1;this.frame=0;this.trail=[]
  this.star=Array.from({length:70},(_,i)=>[sin(32*i),cos(7*i),sin(i),cos(15*i)])
 }
 world(i){
  if(i===this.index)return
  this.index=i;this.v=venues[i];const gpu=this.gl
  this.sk=gpu.texture(sky(i),this.sk);this.pitch=gpu.texture(pitch(i),this.pitch)
  this.fans=gpu.texture(bleachers(i),this.fans)
  this.venue=palette(this.v[8],this.v[2],this.v[4],'fff98a')
 }
 actor(id,s,base,t,act={}){
  const gl=this.gl
  let {stride=0,power=0,kick=0,dive=0,jump=0,poseArm=0,turn=0,smile=0,look=0,lean=0,blink=true}=act
  let b=sin(stride),l=cos(stride),bat=blink&&kick<.15?clamp((sin(t*2.37+id*11)-.989)*94):0
  const actions={
   1:[turn*.23,.105+power*.22-kick*.24-dive*.66+lean,turn*.28-.054*b*power],
   2:[look,-.075-power*.2+.029*sin(t*4)-lean*.7+kick*.25,.056*sin(t*3)-turn*.2],
   13:[.05*sin(5*t),-.183*power+.084*sin(6*t+stride)-.17*kick,.082*sin(4*t)+.083*turn],
   14:[0,0,0,1,1-.715*bat,1,0,0,bat>.58?-.156:.017*bat],
   17:[0,0,0,1,1,1,0,0,bat>.58?0:-.136],
   15:[.54*sin(stride+t*4)+turn*.25,.38*power+.19*sin(t*5),.238*sin(t*4)],
   16:[0,0,0,1,.867+smile*.171+.024*sin(t*4),1,0,0,.009*(1-smile)]
  }
  for(let j=0;j<2;j++){
   const side=j?1:-1,v=side*b*power,u=max(0,side*l)*power
   actions[3+j]=[0,.85*v-.13+side*kick*.39,.225*side+.12*v+side*(.11*power+.75*kick+.96*dive+2.05*jump+poseArm)]
   actions[5+j]=[0,-.37-.73*power-.16*v,-side*.21]
   // The striking foot must keep its reach across every running phase.
   const run=j?1-clamp(kick*1.1)**2:1
   actions[7+j]=[0,-.91*v*run-.13-power*.16+(j?-1.34:.19)*kick-dive*(j?1.21:1.58)-jump*j*.95,side*(.10+.17*kick+.095*power+.14*jump)]
   actions[9+j]=[0,.21+u*1.04*run+.056*power+.69*jump+(j?-.09:1.39)*dive]
   actions[11+j]=[0,.075-(.31*u+.14*v)*run]
  }
  Object.assign(actions,act.custom||{})
  gl.kit(teams[s],act.echo);gl.rig('Flight suit',base,actions);gl.mesh('Flight suit');gl.mesh(names[id])
 }
 backdrop(t,homePage){
  const b=this.gl,ar=this.ar,scale=homePage?1:.8
  const w=min(1,ar*.58*scale),h=min(1,1.72/ar*scale),u=clamp(.5-w*.5+sin(t*.12)*.022,0,1-w),v=homePage?.002:.025
  b.quad([-1,1,.99999],[1,1,.99999],[1,-1,.99999],[-1,-1,.99999],white,1,u,v,u+w,v+h)
  b.flush(2,this.sk,false)
 }
 planet(t,x,y,z,size,open=0){
  const b=this.gl
  const eye=.47+.16*sin(t*2)+.55*open
  b.kit(palette(this.v[5],this.v[6],this.v[8],'ffffff'))
  b.mesh('Luma',pose(x,y+sin(.9*t)*size*.027,z,x>0?-.55:x<0?.12:0,x>0?-.42:x<0?-.13:.19,.085*sin(t*.69),size),{
   1:[0,0,0,1,clamp(eye,.035,1.1),1],2:[sin(t*.98)*.27,.087*sin(t*2)],3:[0,0,0,1,.14+open*.87,1]})
 }
 park(t,{close=false,low=false,cheer=0,arena=0}={}){
  const b=this.gl,v=this.v
  b.quad([-10,-.01,-15],[10,-.01,-15],[10,-.01,15],[-10,-.01,15],white)
  b.flush(1,this.pitch)
  b.kit(this.venue)
  const landmark=v[9]
  if(!close){
   const side=this.ar>1.18
   this.planet(t,side?25:-2.06,side?-1.66:4.58,side?-19:-32,side?6.46:5.35,cheer)
   b.kit(this.venue)
   if(!low)for(let j=-1;j<=1;j++){
    b.mesh('Terrace',pose(j*5.28,2.76+.12*sin(t*3+j)+cheer*(.52+sin(t*12+j)*.23),-17.19,0,0,0,1.16))
   }
  }
  for(let s of [-1,1]){
   b.mesh('Beacon',pose(s*9.1,0,-14.89))
   if(!close)b.mesh('Beacon',pose(s*10.3,0,-6,-s*1.06,0,0,.72))
   for(let j=0;j<(low?2:4);j++){
    let x=s*(close?6+j*5.76:10+j*5.97),z=-27+6*cos(j*4.2+t*.18),y=3+3*sin(j*2.51+arena+t*.26+s*1.273)
    const base=pose(x,y,z,t*(j%2?.11:-.13),0,.14*sin(j+t*.4),.94+.36*cos(j*1.85+arena+.42*s))
    if(landmark==='Ring engine')b.mesh(landmark,base,{1:[0,0,t+s]})
    else b.mesh(landmark,base)
   }
  }
  b.mesh('Leaf ferry',pose(sin(.136*t+.8)*14,9.7+.7*sin(t*.4),-21,cos(t*.132)*.2,0,sin(t*.4)*.08,1.1))
  // The ribbon boards, seating and spectator waves follow the walls.
  const wall=(x,z,X,Z,dx,dz,count,near=false)=>{
   for(let j=0;j<count;j++){
    const P=(q,y,o)=>[lerp(x,X,(j+q)/count)+o*dx,y,lerp(z,Z,(j+q)/count)+o*dz]
    const color=(j%2?home:away)
    const height=near?.08:.64
    b.quad(P(0,0,0),P(1,0,0),P(1,height,.12),P(0,height,.12),'171e50')
    b.quad(P(0,height,.12),P(1,height,.12),P(1,height,.26),P(0,height,.26),color)
    if(near)continue
    for(let k=0;k<4;k++){
     let u=(k+(t*.9%1))/4
     b.quad(P(u,.51,.067),P(u+.075,.51,.067),P(u+.022,.14,0),P(u-.053,.14,0),color,.84)
    }
    const h=2.69+.038*sin(j+t*4)+cheer*.13*sin(t*11+j)
    if(cheer>0)for(let k=0;k<10;k++){
     const f=k*.1,peak=h+.24+cheer*(.42+.38*cos(k*31+t*12+j))
     b.quad(P(f,h,2.66),P(f+.057,h,2.66),P(f+.074,peak,2.66),P(f+.027,peak,2.66),k%3===0?sun:color)
    }
    b.quad(P(0,h+.16,2.87),P(1,h+.16,2.87),P(1,h+.32,2.87),P(0,h+.32,2.87),v[8])
    b.flush()
    b.quad(P(0,h+.16,2.87),P(1,h+.16,2.87),P(1,.56,.39),P(0,.56,.39),white)
    b.flush(1,this.fans)
    if(j%2===1){
     const k=.2*sin(t*5+j)+cheer*.5
     b.quad(P(.51,h,2.63),P(.52,h,2.63),P(.52,h+1.63,2.63),P(.51,h+1.63,2.63),white)
     b.quad(P(.52,h+1.63,2.63),P(.82,h+1.51+k,2.61),P(.82,h+.93+k,2.61),P(.52,h+.91,2.63),color)
    }
   }
  }
  wall(-10,-15,10,-15,0,-1,4)
  wall(-9,14,9,14,0,1,4,true)
  for(let s of [-1,1])wall(s*9,-14,s*9,14,s,0,5)
  b.flush()
  b.kit(teams[1]);b.mesh('Posts',pose(0,0,-14))
  if(!close){
   b.kit(teams[0])
   if(this.cz<3.2)b.mesh('Posts',pose(0,0,14,PI))
   else {
    for(const s of [-1,1]){
     b.ring(s*3.18,.03,14,.13,home,.17)
     b.quad([s*3.11,0,14],[s*3.27,0,14],[s*3.27,2.91,14],[s*3.11,2.91,14],home,.52)
    }
    b.quad([-3.16,.042,14],[3.16,.042,14],[3.16,.042,14.22],[-3.16,.042,14.22],home)
    b.flush(0,null,false)
   }
  }
  if(!low){
   for(let s of [-1,1]){
    b.billboard(9.1*s,6.76,-15,3.3,2.5,'ffeaca',.66)
    if(!close)b.billboard(s*10.1,4.86,-6,2,1.5,'fffadf',.6)
   }
   b.flush(3,null,false,true)
  }
 }
 sun(x,y,z,r,t,glow=1){
  const b=this.gl
  b.kit(teams[0]);b.mesh('Sunseed',pose(x,y,z,t*3.1,t*2.7,.34,r*2))
  b.billboard(x,y,z,r*2.57,r*2.57,'ffb507',glow*.71)
  b.billboard(x-r*.47,y+r*.56,z+r*.8,r*.72,r*.72,'fff9ac',.89)
  b.flush(3,null,false,true)
 }
 title(t,ar,mode='title',id=0,index=0,buddy=1){
  this.ar=ar;this.world(index)
  const b=this.gl,wide=ar>1.15,hero=mode==='title'||mode==='poster',cup=mode==='cup',solo=mode==='solo'
  const left=mode==='panel'||solo||cup
  const compact=wide&&innerWidth<=600&&left
  let shift=wide?(compact?.595:left?.495:-.425):0
  const fov=2*Math.atan((wide?(compact&&cup?3.06:2.25):hero?max(3.46,1.715/ar):4.22)/6)
  const cam=camera([0,1.91,6],[0,wide?1.94:left?.2:mode==='poster'?2.32:2.01,0],ar,fov,shift)
  b.begin(cam,this.v[3]);this.backdrop(t,true)
  this.park(t,{close:true,arena:index})
  const m=sin(t*2.2)
  if(cup){
   this.planet(t,0,wide?5.34:4.42,-10.77,2.63,index===7?1:.49)
   b.kit(this.venue);b.mesh('Wake Cup',pose(0,.628+.068*m,0,.52*t,0,.06,.683))
   for(const s of [-1,1])this.actor(s<0?id:buddy,0,pose(s*1.11,.33+abs(sin(t*4+s))*.16,-.18,-s*.31,-.08,s*.12,.662),t,{smile:1,jump:.92})
   b.billboard(0,1.94,.64,1.18,1.18,'ffe238',.58);b.flush(3,null,false,true)
  }else if(solo){
   b.ring(0,.579,0,.01,'292566',.96,.95);b.ring(0,.591,0,.86,home,.073);b.flush()
   this.actor(id,0,pose(0,.61,0,.56*sin(t*.75),0,0,1.08),t,{look:.12,smile:.86,poseArm:.19+.12*m})
  }else{
   const k=wide?1:mode==='poster'?.952:.88
   for(let j=0;j<3;j++)b.ring(-.18,.01,.48,.01,'18103d',1.16-j*.27,.18)
   b.flush(0,null,false)
   this.actor(id===7?2:7,1,pose(1.38,1.16-m*.086,-1.89,-.62,-.05,.32,k*.9),t,{stride:4.2+t*.24,power:1,poseArm:.46,look:.25})
   this.actor(id,0,pose(-.24,.72+.048*m,.27,.33,-.26,.27,k*1.12),t,{stride:1.5,power:.71,kick:.84,smile:1,look:-.3,poseArm:.27,custom:{3:[.36,.89,-1.21],4:[-.57,-.62,1.26],8:[0,-1.49,.26],10:[0,.25],2:[-.28,.219+.048*m,-.18]}})
   const X=.568*k,Y=1.348+.085*m,Z=2.06
   for(let j=0;j<3;j++){
    const col=[sun,'fffbe7',home][j],pts=[]
    for(let i=0;i<=22;i++){
     let a=i/22
     let x=X+2.86*a,y=Y+(1.17+j*.15)*a*a-.33*a+j*.13,z=Z-3.5*a
     let p=[x,y,z],q=[x,y+(.19-j*.05)*(1-a),z]
     if(i)b.quad(...pts,q,p,col,1-a*.82)
     pts[0]=p;pts[1]=q
    }
   }
   b.flush(0,null,false)
   this.sun(X,Y,Z,.455*k,t*.21,.75)
  }
  for(let i=0;i<29;i++){
   const [a,c,d,e]=this.star[i],x=a*2.66+sin(t*.5+i)*.17,y=1.9+c*2.09+.42*cos(t*.71+i),z=d*2.5,w=.031+.024*e
   if(abs(x)<.78)continue
   b.quad([x,y,z],[x+w,y+w*.44,z],[x+w*2,y+w*2.4,z],[x+w,y+2*w,z],[home,sun,away][i%3],.9)
  }
  b.flush(0,null,false)
 }
 match(m,t,ar,opt={}){
  this.ar=ar;this.world(m.arena)
  const {ball,players}=m,b=this.gl,focus=players[m.active],portrait=ar<.96
  const x=ball.x,z=ball.z
  const cx=clamp((x*.85+.15*focus.x)*(portrait?.8:.39),-3.62,3.62)
  let cz=clamp(z*.74+focus.z*.26,-7.7,11)
  if((this.lastM!==m&&!opt.replay)||opt.snap||this.cx===undefined){this.cx=cx;this.cz=cz;this.lastM=m}
  this.cx=lerp(this.cx,cx,opt.follow??.26);this.cz=lerp(this.cz,cz,opt.follow??.26)
  const px=this.cx,pz=this.cz,angle=opt.replay
  const cam=opt.camera|| (angle?camera([px+5.45*angle,4.17,pz+7.02],[x*.81,1,z*.75+pz*.25],ar,portrait?1.46:1.04):
    camera([px,portrait?11.84:12.9,pz+(portrait?10.74:11.67)],[px,0,pz-(portrait?3.2:2.13)],ar,portrait?clamp(1.21+.75*(.83-ar),1.23,1.63):clamp(1.29-(ar-1)*.23,1.04,1.28)))
  this.cm=cam.vp
  if(opt.measure)return
  b.begin(cam,this.v[3]);this.backdrop(t,false)
  this.park(t,{low:opt.low,cheer:opt.goal??0,arena:m.arena})
  this.cm=cam.vp
  for(const p of [...players,ball]){
   const c=p===ball?.46:.79
   for(let j=0;j<3;j++)b.ring(p.x+.11,.023,p.z,c*.01,'090931',c*(1-j*.22),.19,0,TAU,15)
  }
  const active=players[m.active]
  for(const p of players){
   if(opt.clean)continue
   const on=p===active
   b.ring(p.x,.039,p.z,on?.824:.648,on?'faff5d':team(p.side),on?.119:.085,on?1:.85)
   if(on)b.ring(p.x,.045,p.z,1.005,'fffeec',.038,.92)
  }
  for(const w of m.wells){
   const c=w.repulse?'ff678d':'ab79ff'
   b.ring(w.x,.031,w.z,.001,w.repulse?'7c1a45':'391568',w.r*1.68,.48)
   for(let j=0;j<4;j++){
    const a=t*(w.repulse?-4:4)+j*PI*.5
    b.ring(w.x,.048,w.z,w.r*1.39,c,.102,.96,a,1.14,8)
    b.ring(w.x,.051,w.z,w.r*(1.52+(t*.81%1)),c,.037,.5,a,.98,7)
   }
   b.ring(w.x,.06,w.z,w.r*.61,white,.059)
   for(let j=0;j<14;j++)b.ring(w.x,.068,w.z,w.r*2.05,c,.046,.79,j*TAU/14,.24,3)
   for(let j=0;j<3;j++){
    const a=j*TAU/3,flip=w.repulse?1:-1
    const V=(u,v)=>[w.x+w.r*(sin(a)*u+cos(a)*v),.072,w.z+w.r*(cos(a)*u-sin(a)*v)]
    const d=1.25+flip*(opt.reduced?0:((t*1.33)%1-.5)*.59)
    b.quad(V(d,-.225),V(d+.295*flip,0),V(d,.225),V(d,.225),white,.92)
   }
  }
  for(const pad of m.pads||[]){
   const c=pad.cool?'637695':sun
   b.ring(pad.x,.046,pad.z,.62,c,.087)
   for(let j=-1;j<=1;j++){
    const x=pad.x+.295*j,z=pad.z
    b.quad([x-.12,.05,z+.17],[x+.028,.05,z+.17],[x+.12,.05,z-.17],[x-.03,.05,z-.17],c)
   }
  }
  b.flush(0,null,false)
  for(const w of m.wells){
   b.kit(palette('9749fa','bf5dff','f99ef9','ffeaff'))
   b.mesh('Ring engine',pose(w.x,.157,w.z,t*1.77,.47,0,.34*w.r),{1:[.68,t*3,1.12]})
   b.billboard(w.x,.56,w.z,1.45,1.31,w.repulse?'ff506a':'bd66ff',.91)
  }
  b.flush(3,null,false,true)
  for(const p of players){
   const k=clamp(hypot(p.vx,p.vz)/6.8)
   const kick=sin(1.84*clamp(p.kick/.34))-(p.charge||0)*.38,dive=sin(PI*clamp(p.slide/.36)),hurt=sin(PI*clamp(p.stun/.52))
   const joy=opt.goal&&m.scorer===p.side?max(0,sin(t*9)):0
   const speed=opt.reduced?0:1
   const rise=.054*abs(sin(p.walk))*k*(1-dive)+joy*.68*speed+(p.lift||0)
   const base=pose(p.x,rise-.29*dive**3-.085*hurt,p.z,p.face,-hurt*.41,dive*.06,(p.scale||1)*.88)
   this.actor(p.id,p.side,base,t,{echo:p.echo,power:k*(1-dive),stride:p.walk,kick,dive,jump:joy,turn:clamp(p.twist||0,-1,1),smile:joy||k,lean:p.charge?.17:0})
  }
  if(opt.line)for(let i=0;i<opt.line.length;i++){
   const [x,y,z]=opt.line[i]
   b.billboard(x,y,z,.126,.126,i%3?white:opt.line.pass?home:sun,1)
  }
  const trail=opt.trail||[]
  for(let i=1;i<trail.length;i++){
   const [x,y,z]=trail[i],q=i/trail.length,w=.255*q
   b.billboard(x,y,z,w*1.95,w*1.95,sun,q*.7)
  }
  b.flush(3,null,false,true)
  // Render a small outlined ball silhouette through players who obscure the dribble.
  const g=this.g
  g.depthMask(false);g.depthFunc(g.GREATER)
  for(let j=0;j<20;j++){
   const pt=(i,r)=>[x+r*sin(i*TAU/20),ball.y+cam.up[1]*r*cos(i*TAU/20),z+cam.up[2]*r*cos(i*TAU/20)]
   b.quad(pt(j,.39),pt(j,.504),pt(j+1,.504),pt(j+1,.39),white,.99)
   b.quad(pt(j,.39),pt(j+1,.39),[x,ball.y,z],[x,ball.y,z],sun,.94)
   if(j%4===0){b.vertex(pt(j,.199),rgb('452356'));b.vertex(pt(j+4,.199),rgb('452356'));b.vertex([x,ball.y,z],rgb('452356'))}
  }
  b.flush(0,null,false)
  g.depthFunc(g.LEQUAL);g.depthMask(true)
  this.sun(x,ball.y,z,.442,t,.73)
  for(let p of opt.fx||[])b.billboard(p.x,p.y,p.z,p.size,p.size,p.c,p.a)
  b.flush(3,null,false,true)
  if(!opt.clean)for(let p of players){
   const [x,y,z]=[p.x,2.44+(p.lift||0),p.z],c=p===active?'ffff55':team(p.side)
   if(p===active)b.quad([x-.263,y+.34,z],[x+.263,y+.34,z],[x,y,z],[x,y,z],c)
   else if(!p.side)b.quad([x-.217,y+.17,z],[x,y+.4,z],[x+.217,y+.17,z],[x,y-.06,z],c)
   else for(let k of [-.114,.114])b.quad([x+k-.06,y+.26,z],[x+k+.073,y+.26,z],[x+k+.013,y,z],[x+k-.12,y,z],c)
  }
  b.flush(0,null,false)
  if(opt.flash&&!opt.reduced){
   for(let i=0;i<64;i++){
    const [a,c,d,e]=this.star[i],x=a*9,y=(1+c)*3.6+2.88-opt.flash*3,z=ball.z*.77+6*d,w=.089+e*.054
    b.quad([x,y,z],[x+w,y+w*.44,z],[x+w*2,y+w*2.4,z],[x+w,y+2*w,z],[home,sun,away][i%3])
   }
   b.flush()
  }
 }
}
