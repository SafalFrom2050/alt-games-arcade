import {along,dist,smooth,clamp,sample} from './land.js'
import {valleyBound,valleyTravel,valleyInfo} from './valleys.js'
import {maxHp,bond,bearing,towards,angle,atEdge,answer,wake,stepQuest,monsters,hurt,hit,slash,use,note,cue,target} from './play.js'
export function norm(v,f){return clamp((v.l*f-v.a.r+1)/(v.l-v.a.r-v.b.r+2))}
export function fraction(v,t){return (v.a.r-1+(v.l-v.a.r-v.b.r+2)*t)/v.l}
export function sway(v,f){
 const t=norm(v,f)
 if(v.mode==='^'){
  const sign=v.a.seed<.5?-1:1
  const bend=v.b.seed<.35?.92:v.b.seed<.65?1.41:1.07
  return sign*(Math.sin(t*Math.PI*2*bend)*4.33+Math.sin(t*Math.PI*3)*.85)*clamp((1-t)*5)
 }
 if(v.mode==='=')return (v.b.seed<.5?1:-1)*Math.sin(t*Math.PI*(v.a.seed<.42?1:2))*(3.34+.79*v.b.seed)
 return v.mode==='~'?Math.sin(t*Math.PI)*3.31:0
}
export function bridgePoint(v,t){
 let f=fraction(v,t),k=sway(v,f)
 return {...atEdge(v,f,k),y:smooth(v.a.y,v.b.y,f)+(v.mode==='^'?3.4*Math.sin(Math.PI*t):v.mode==='='?.18*Math.sin(Math.PI*t):0)}
}
function rescue(g,v){
 const {p}=g
 g.fall=.45;g.shake=.18;g.bridge=null
 if(g.shelter){g.shelter=false;note(g,'Lin’s glass caught you',2.5)}
 else {p.inv=p.dash=0;hurt(g)}
 const a=v.a
 p.x=a.x;p.z=a.z;p.y=a.y;p.vx=p.vz=0;g.lift=g.hop=0;g.buddy.x=p.x;g.buddy.z=p.z+1
 cue(g,'splash')
}
export const gates=[.22,.5,.78]
export function crossing(g,dt,nx,nz){
 const {at,p,map,d}=g,v=at.in
 let [f,w]=along(v,nx,nz),t=norm(v,f),s=sample(map,nx,nz),mode=v.mode
 if(!g.bridge&&s.edge?.spur&&s.depth>.25)return null
 if(!v.gap||t<=0||t>=1||Math.abs(w)>10&&!g.bridge){
  if(g.bridge&&(t>=1||t<=0)){
   if(t>=1){
    if(mode==='^'&&g.bridge.rings<(d.gentle?1:2)){
     rescue(g,v);note(g,'Catch '+(d.gentle?'one ring':'two rings')+' to reach the shore',3.6);return false
    }
    cue(g,'land');g.p.cuddle=.6
   }
   g.bridge=null;g.lift=g.hop=0
  }
  return null
 }
 let offset=Math.abs(w-sway(v,f))
 if(!g.bridge&&offset>2.69)return null
 if(!g.bridge){
  if(mode==='!'&&p.dash<=0){note(g,'Dash from the gold lip',1);return false}
  if((mode==='^'||mode==='=')&&!p.form){note(g,'Call Ride at the gold lip',1);return false}
  g.bridge={age:0,air:1,marks:0,last:0,rings:0,v}
  g.hop=mode==='!'?.86:0;if(mode!=='!')cue(g,mode==='^'?'fly':'dash')
 }
 let b=g.bridge;b.age+=dt;b.t=t;b.offset=offset
 if(mode==='!'){
  g.lift=Math.sin(t*Math.PI)*2.1
  if(b.age>1.34||offset>2.95){rescue(g,v);return false}
 }else if(mode==='^'){
  let j=b.marks
  b.air-=dt*(d.gentle?.14:.217)
  if(j<3&&t>=gates[j]){
   b.marks++
   if(offset<2.65+(d.gentle?1.25:0)){
    b.air=1;b.rings++;cue(g,'ring',p,{tone:j})
    }else {cue(g,'wrong');note(g,'Missed a ring',.8)}
  }
  g.lift=Math.sin(t*Math.PI)*(2.07+1.43*b.air)
  if(b.air<=0||offset>7.55){rescue(g,v);return false}
 }else if(mode==='='){
  b.last=clamp((b.age-1.38)*(d.gentle?.107:.158))
  if(t<b.last||offset>3.18+(d.gentle?.8:0)){rescue(g,v);return false}
  if(b.age>.45+b.marks*.59){b.marks++;cue(g,'crack')}
  g.lift=.18*Math.sin(Math.PI*t)
 }else if(mode==='~'){
  if(offset>2.34+(d.gentle?.9:0)){rescue(g,v);return false}
  g.lift=.267*Math.abs(Math.sin(t*Math.PI*6))
 }
 p.y=smooth(v.a.y,v.b.y,f)+g.lift
 return true
}
export function intent(g){
 const {at:a,quest:q,p,d}=g,k=a.kind
 if(g.dance)return 'Answer Sedge'
 if(q){
  if(q.type==='burrow')return 'Lead Sedge to the seeds · '+q.index+' / 5'
  if(q.type==='end')return 'Walk through the arch'
  if(q.type==='talk')return 'Meet the lantern keeper'
  if(q.type==='song')return 'Sing beside the gold flower'
  if(q.type==='fight')return g.mobs.some(b=>b.type==='s'&&b.dazed<=0)?'Song opens violet armour':'Cut the brass mites'
  if(q.type==='boss')return g.mobs[0]?.shut?'Sing at the bright flower':'Dash through red • Cut to strike'
  if(q.type==='cut')return 'Cut every thorn '+q.items.filter(b=>b.lit).length+' / '+q.items.length
  if(q.type==='light')return (q.link?'Turn linked mirrors':'Aim beams inward')+'  '+q.items.filter(b=>b.lit).length+' / '+q.items.length
  if(q.type==='pair')return q.index?'Touch the next light'+(q.limit?'  '+Math.ceil(q.timer)+'s':''):'Sing at the paw seal'
 }
 if(g.val)return valleyInfo(g)
 if(g.id===0&&g.k===0)return 'Find the sound in the flowers'
 if(!d.found[g.id]&&g.k===g.map.k&&dist(p,g.map.nodes[g.map.k])<9)return 'Sedge hears a page off the path'
 return ({'!':'Dash across the broken edge','=':'Ride the falling tiles','^':'Steer through the gold rings','~':'Follow the lily chain','%':'Ice • turn early','*':'Crosswind • lean into it'})[a.in.mode]|| (a.kind==='end'?'Reach the arch':'Follow the gold trail')
}
export function step(g,input,dt=1/60){
 if(g.mode!=='play')return
 let {p,at:a,d,map,buddy:b}=g
 g.time+=dt;d.clock+=dt;g.t+=dt
 if(g.dance){
  let w=g.dance
  w.t+=dt
  if(w.listen&&w.t>=w.heard*.54+.26){
   if(w.heard<w.notes.length)cue(g,'note',p,{tone:w.notes[w.heard++],friend:true})
   else{w.listen=false;w.t=0}
  }
  if(input.tone!=null)answer(g,input.tone)
  return
 }
 for(let k of ['shake','glint','fall','hop','noteT','delay'])g[k]=Math.max(0,g[k]-dt)
 for(let k of ['inv','cd','dash','swing','atk','song','fury','cuddle'])p[k]=Math.max(0,p[k]-dt)
 if(g.fall>0)return
 const v=a.in||{mode:'.',a:p,dx:0,dz:1,l:1,b:p},mode=v.mode
 if(g.quest?.type==='burrow')input={...input,ride:false,song:false,attack:false}
 if(input.ride&&d.done[3]&&!b.pin&&!g.bridge){
  p.form=1-p.form;p.cuddle=.8;cue(g,'ride')
 }
 if(input.song){use(g);if(g.dance||g.at!==a)return}
 let x=input.x||0,z=input.z||0,u=Math.hypot(x,z)
 if(u>1){x/=u;z/=u;u=1}
 if(u>.06&&p.dash<=0)p.a+=angle(p.a,Math.atan2(x,z))*Math.min(1,dt*17)
 if(input.dash&&p.cd<=0){
  let aim=u>.12?Math.atan2(x,z):bearing(p,target(g))
  if(mode==='!'&&dist(p,v.a)<=v.a.r+1.43&&angle(v.yaw,aim)**2<1.76)aim=v.yaw
  p.dash=.268;p.cd=bond(d)>=4&&d.gift==='dew'?.72:1.013;p.a=aim
  cue(g,'dash')
 }
 if(input.attack&&p.atk<=0&&p.dash<=0)slash(g)
 if(p.dash>0&&d.done[35])for(let m of g.mobs)if(m.hit<0&&dist(p,m)<1.84)hit(g,m,2,true)
 const [f,n]=along(v,p.x,p.z),t=norm(v,f)
 let speed=g.quest?.type==='burrow'?6.32:p.form?6.94:4.083
 if(p.dash>0){x=Math.sin(p.a);z=Math.cos(p.a);speed=14.6}
 const drift=mode==='%'&&t>0&&t<1
 let acc=p.dash>0?1:Math.min(1,dt*(drift?3.03:16.9))
 let vx=x*speed,vz=z*speed
 if(g.bridge&&mode==='!'){vx=12.2*v.dx/v.l;vz=12.2*v.dz/v.l;p.a=v.yaw;acc=1}
 if(g.bridge&&mode==='^'){
  let side=clamp((-v.dz*x+v.dx*z)/v.l,-1,1)
  const wind=(v.a.seed-.5)*.34*Math.sin(8*t+v.b.seed*6)
  side+=d.gentle?.07*(sway(v,f+.043)-n):wind
  vx=(v.dx*6.96-v.dz*side*8.8)/v.l;vz=(v.dz*6.96+v.dx*side*8.8)/v.l
  p.a=Math.atan2(vx,vz);acc=.19
 }
 if(mode==='*'&&t>0&&t<1){
  let force=(d.gentle?2:3.51)*Math.sin(t*4.54+g.t*1.6)
  vx-=v.dz*force/v.l;vz+=v.dx*force/v.l
 }
 if(g.quest?.frost&&g.quest.index>0)acc*=.32
 if(g.quest?.flood&&g.quest.index>0){vx+=Math.cos(g.t*1.6)*1.61;vz+=Math.sin(g.t*1.6)*1.61}
 p.vx=smooth(p.vx,vx,acc);p.vz=smooth(p.vz,vz,acc)
 let nx=p.x+p.vx*dt,nz=p.z+p.vz*dt
 const air=g.val?null:crossing(g,dt,nx,nz)
 let bound=(x,z)=>{
  if(g.val)return valleyBound(g,x,z)
  let s=sample(map,x,z)
  if(s.depth<.36)return false
  if(a.out&&s.edge===a.out&&along(a.out,x,z)[0]*a.out.l>a.r-.23&&dist({x,z},a)>a.r-.26)return false
  // The far edge of an unsolved room stays sealed. Side beaches remain open.
  if(s.cell.i>a.i&&s.cell.i!==-1)return false
  return true
 }
 if(air===true){p.x=nx;p.z=nz}
 else if(air===null){
  if(bound(nx,nz)){p.x=nx;p.z=nz}
  else if(bound(nx,p.z))p.x=nx
  else if(bound(p.x,nz))p.z=nz
  let y=sample(map,p.x,p.z).y
  p.y=smooth(p.y,y,dt*21)
 }
 if(g.val&&!g.quest)valleyTravel(g,wake)
 else if(!g.bridge&&!g.quest&&dist(p,a)<a.r-.63)wake(g)
 if(!g.val&&!d.found[g.id]&&dist(p,map.shore)<2.05){
  d.found[g.id]=true;p.hp=maxHp(d);p.cuddle=1.7;cue(g,'page',map.shore);cue(g,'save');g.mode='page'
 }
 if(g.at===a&&g.quest){
  monsters(g,dt)
  if(g.mode==='play')stepQuest(g,dt)
 }
 const pace=Math.min(1,Math.hypot(p.vx,p.vz)/4.17)
 p.pace=pace
 let old=p.phase
 p.phase+=dt*pace*(p.form?12:10.6)
 if((old/Math.PI|0)!==(p.phase/Math.PI|0)&&!g.lift)cue(g,p.form?'hoof':'step')
 g.idle=pace>.09?0:g.idle+dt
 if(!g.friend)return
 b.song=Math.max(0,(b.song||0)-dt)
 const aside=g.idle>2.48&&!g.quest&&!d.found[g.id]&&g.k===map.k
 const seek=aside?map.shore:target(g),aim=bearing(p,seek)
 let pos=b.pin||towards(p,p.cuddle>0?p.a+1.53:g.idle>1.38?aim:p.a+2.352,p.cuddle>0?1.04:g.idle>1.38?1.59:1.12)
 let len=dist(b,pos),vel=Math.min(len,dt*(len*4.46+1.02)),a1=bearing(b,pos)
 b.x+=Math.sin(a1)*vel;b.z+=Math.cos(a1)*vel
 if(!b.pin&&dist(p,b)<.93){
  const beside=bearing(p,b)
  b.x=p.x+.93*Math.sin(beside);b.z=p.z+.93*Math.cos(beside)
 }
 b.pace=Math.min(1,vel/dt*.19)
 b.phase+=dt*14*b.pace
 b.y=smooth(b.y,Math.max(.3,sample(map,b.x,b.z).y,p.y-.29),dt*13)
 b.a+=angle(b.a,b.pin||p.cuddle>0?bearing(b,p):b.pace>.28?a1:aim)*dt*10
}
