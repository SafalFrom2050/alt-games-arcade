import {view,m4,mul,point,PI,C,S,clamp,mix,ease} from './matrix.js'
import {Forge} from './gl.js'
import {rig,idle} from './rig.js'
import {scenery,lands} from './scene.js'
import {Particles} from './particles.js'
import {actors,camera,reach} from './motion.js'
import {stage} from './duel.js'
export class World{
 constructor(canvas,bank,p){
   this.canvas=canvas;this.bank=bank;this.p=p
   this.photo={az:.985,zoom:1.04,y:2.83}
   this.f=new Forge(canvas,bank);this.fx=new Particles(this.f);this.turn=0;this.last=0
   this.scale=1;this.mean=16;this.count=0;this.misses=0;this.total=0;this.restored=0
 }
 resize(dt,auto){
   const w=innerWidth,h=innerHeight
   this.width=w;this.height=h
   if(auto&&this.p.quality==='auto'&&dt>0&&dt<.2){
     // A one-off missed present is not a reason to reallocate the MSAA surface.
     // React to sustained pressure and restore full resolution with headroom.
     this.mean=this.mean*.946+Math.min(dt,.05)*54
     if(dt>.024)this.misses++
     if(++this.count>=66){
       const slow=this.mean>25&&this.misses>=16,fast=this.mean<18&&this.misses<8
       this.scale=clamp(this.scale*(slow?.862:fast?1.065:1),.61,1)
       this.count=0;this.misses=0
     }
   }
   const d=this.p.quality==='eco'?.66:this.p.quality==='fine'?1:this.scale
   const r=Math.min(devicePixelRatio,2.13,Math.sqrt(1640000/(w*h)))*d
   const cw=Math.round(w*r),ch=Math.round(h*r)
   if(this.canvas.width!==cw||this.canvas.height!==ch){this.canvas.width=cw;this.canvas.height=ch}
   this.low=d<.835
 }
 render(g,now,mode,pan,ev=[],hidden=false){
  const photo=mode==='photo',final=mode==='seeds'||mode==='bell'
  const t=mode==='duel'||photo?g.time:now
  if(this.last!==g||!photo&&this.prev!=='photo'&&this.prev!==mode){
    this.turn=0;this.fx.chips.length=this.fx.bursts.length=0;this.last=g;this.prev=mode
  }
  const reduced=this.p.reduce
  const zone=g.spec.zone
  const f=this.f,aspect=innerWidth/innerHeight
  const forge=mode==='forge'
  if(!photo)this.turn=mix(this.turn,g.orbit,reduced?0:.126)
  let cam=camera(g,t,aspect,mode,reduced,0,pan)
  if(photo){const {az,zoom,y}=this.photo;cam=view([9.08*S(az),y,9.08*C(az)],[.14,3.29,0],1.04*Math.max(1,.612/aspect)/zoom,aspect)}
  const a=actors(this.bank,g,t,mode!=='duel'&&!photo)
  const colors=lands[zone].slice(0,4)
  if(g.phase){
    const c=lands[(zone+g.phase+2)%9]
    for(let i=0;i<4;i++){
     let n=0
     for(const k of [16,8,0])n|=Math.round(mix((colors[i]>>k)&255,(c[i]>>k)&255,.35*ease(g.phaseTime/1.1)))<<k
     colors[i]=n
    }
  }
  f.frame=g.frame;f.graft=g.graft
  if(final){this.garden(t,mode,aspect);return}
  f.begin(cam,t,colors,[-.316,.411,-.856],forge?[0,.884,0,100,.2,100]:[...a.hero,...a.foe],this.low)
  if(!forge){
   const sight=mode==='duel'&&!hidden&&((g.status==='rest'&&g.open)||(g.status==='wind'&&g.intent==='strike'))
   // Commit to the blow with the striking hand visible at contact.
   this.focus=sight&&!(g.swing>0&&g.swing<.085&&g.aim===g.target)
   // Exercise the real sight pipeline on the title's Keeper while the aperture
   // is outside the view. No extra geometry or first-counter shader startup.
   const prime=!this.primed&&!this.focus
   if(prime){f.focus([-6,-6],0);this.primed=true}
   if(this.focus)f.focus(point(cam.vp,...a.lamp(g.target)),g.target)
   f.draw('Keeper',a.H.mat,false,g.hurt*.65,0,12)
   if(prime)f.focus(null)
   f.draw(a.name,a.B.mat,false,g.hit*.84,g.flash*1.55,13)
   if(this.focus)f.focus(null)
  }else f.draw('Keeper',rig(this.bank.Keeper,m4(0,0,0,0,.7-pan),idle(t,false)).mat,false,0,0,15)
  scenery(f,t,zone,this.turn,forge?1:g.smash)
  for(const e of ev){
    const {type,dir}=e
    if(type==='pier')this.fx.burst(t,[-.88,2.7,-4.22],type,reduced)
    else if(['dodge','slip'].includes(type))this.fx.burst(t,[a.hero[0],.16,a.hero[2]],'dodge',reduced)
    else if(['hit','break','clank','bloom','phase','won'].includes(type))this.fx.burst(t,a.socket(dir),type,reduced)
    else if(['parry','hurt'].includes(type))this.fx.burst(t,a.touch||[dir*.56,2.94,.95],type,reduced)
    else if(type==='swing')this.fx.burst(t,[a.hero[0]-.57*dir,.12,a.hero[2]],'step',reduced)
  }
  this.fx.render(g,t,forge?null:a,reduced,hidden||mode!=='duel')
  this.actor=a;this.cam=cam;this.total++
 }
 garden(t,mode,aspect){
  const f=this.f,wide=aspect>=1,bell=mode==='bell',az=.16*S(t*.148)
  const cam=view([S(az)*10,3.84,C(az)*10],[0,2.13,0],wide?1.016:1.28*Math.max(1,.521/aspect),aspect)
  for(let j=0;j<16;j+=4)cam.vp[j+(wide?0:1)]+=cam.vp[j+3]*(wide?.493:.49)
  f.begin(cam,t,lands[bell?0:1],[-.316,.411,-.856],[-1.6,.71,0,1.6,.77,-.25],this.low)
  const lift=.11*S(t*1.36)
  for(const [name,s] of [['Keeper',-1],['Rival',1]]){
    const pose=idle(t+s,false)
    pose['arm'+s]=[-.03+.05*S(t),0,s*.18]
    pose['elbow'+s]=[-.53,0,0]
    pose.chest[1]=-.049*s;pose.head=[.18+.079*S(t*1.3),-.21*s,0]
    const model=this.bank[name],a=rig(model,m4(s*1.615,-.075,0,0,-s*.696,0,1),pose)
    reach(a,model,-s,[s*.416,1.709+lift,1.124])
    f.draw(name,a.mat)
  }
  if(bell)f.draw('Wheel',[m4(0,2.616,-2.7,0,.12,t*.096,.678)],true)
  const pads=[m4(0,2.002+lift,1.28,.238,t*.15,0,1.08)]
  for(let j=0;j<15;j++){
    const a=j*2.4+t*.027,r=2.79+.64*(j%4)
    pads.push(m4(S(a)*r,.065+.075*S(t+j),C(a)*r,.09*S(a+t),a,.078*S(t+j),.31+(j%5)*.091))
  }
  f.draw('Cutting',pads,true)
  f.draw('Barge',[m4(2.87*S(t*.325),.065,2.29,0,.15,0,.289)],true)
  const flowers=[]
  for(let j=0;j<27;j++){
    const a=j*2.4+t*.63,r=(j%5)*.53+.42
    flowers.push(m4(r*S(a),((t*.69+j*.641)%5.5)+.239,r*C(a),a,j,t,.123))
  }
  f.draw('Chip1',flowers,true);scenery(f,t,8,0,1);f.horizon();this.total++
 }
 screen(p){
  const [x,y,z]=point(this.cam.vp,...p)
  return [(x+1)*this.width*.5,(1-y)*this.height*.5,z]
 }
}
