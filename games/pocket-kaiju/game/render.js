import {cities,clamp,mix,tau,random} from './world.js'
import {building,hostile} from './game.js'
import {batches,BALL,BOX,CAN,CONE,GEM,HOOP,RING,TILE,SOFT,STAR} from './mesh.js'
import {sunlight} from './light.js'
import {software} from './software.js'
import {prop,tower} from './city.js'
import {mochi,machine} from './actors.js'
import {angleAt,waveSpeed,shielded,actionable,destination} from './missions.js'
import {ground,weather} from './shore.js'
import {BLOCK,BAND,SHARD,BLOB,GUST} from './mesh.js'
const {sin,cos,abs,PI,hypot}=Math
export function camera(g,t,aspect,home,options={}){
  const p=g.p,S=p.size
  const wide=clamp((aspect-.91)*2)
  const az=options.az??(home?.16*sin(t*.26)-.22:0)
  const fight=g.boss&&options.az==null?clamp(g.boss.clock*.9)*(g.boss.dead?clamp(1-g.endTime*2):1):0
  const overlap=fight?g.boss.framing||0:0
  const pitch=options.pitch??(home?.195+.024*sin(t*.43):.441+.158*clamp((S-1)/6)+.062*clamp((S-12)/31)+(.176+.128*overlap)*fight)
  const c=cos(pitch),s=sin(pitch),ca=cos(az),sa=sin(az)
  const f=home?2.27:1.84
  let range=home?S*(2.69+1.97*(1-wide)+.077*sin(t)):S*(5.19+.63*(1-wide)-1.63*clamp((S-4)/19))+.9
  range*=1+fight*(.31-wide*.23)
  if(!options.still)range*=1+.035*Math.sin(p.land*PI/.21)+.031*Math.sin(p.grow*PI)*p.grow
  range*=options.zoom??1
  if(options.intro>0)range=mix(range,3.36*S,options.intro)
  const shake=options.still?0:g.shake*range*.014
  const lead=home||fight||options.az!=null?0:Math.min(.097*range,S*.42)
  const x=p.x+clamp(p.trailX,-1,1)*lead*clamp(aspect*1.57,.62,1)+(home?-range*.166*Math.min(2.4,aspect)*wide:0)+shake*sin(t*74)+(options.dx||0)+fight*(g.boss?clamp(g.boss.x-p.x,-S*1.4,S*1.4):0)*.31
  const y=S*(home?.54:.52)+p.y*.29+shake*cos(t*64)
  const z=p.z+clamp(p.trailZ,-1,1)*lead-(home?0:range*.082)+(options.dz||0)+fight*(g.boss?clamp(g.boss.z-p.z,-S*1.4,S*1.4):0)*.35
  const ex=x+range*c*sa,ey=y+range*s,ez=z+range*c*ca
  function project(x,y,z){
    const dx=x-ex,dz=z-ez,dy=y-ey
    const zz=dx*sa+dz*ca,xx=dx*ca-dz*sa
    const depth=-zz*c-dy*s
    return {x:.5+xx*f/(2*depth*aspect),y:.5-(dy*c-zz*s)*f/(2*depth),depth}
  }
  return {x,y,z,c,s,ex,ey,ez,sa,ca,az,f,aspect,range,project,fade:Math.min(820,range*4.25+41)}
}
// Height of an unobstructed sight line, measured at the surface of a block
// facing the tracked subject. The same calculation works in orbit mode.
function clearance(cam,o,x,y,z,r){
  const dx=cam.ex-x,dz=cam.ez-z,range=hypot(dx,dz)
  if(range<.01)return Infinity
  const u=dx/range,v=dz/range
  const a=o.x-x,b=o.z-z,halfW=(o.w||o.r*2)*.5,halfD=(o.d||o.r*2)*.5
  const front=a*u+b*v,reach=halfW*abs(u)+halfD*abs(v)
  if(front<0||front>range+reach)return Infinity
  const side=abs(a*v-b*u),across=halfW*abs(v)+halfD*abs(u)
  if(side>across+r*clamp(1-front/range,.05,1))return Infinity
  return y+(front-reach)*(cam.ey-y)/range
}
// Un-tilt the camera ray into the falling building's local axes. A tower
// can sweep across the camera even when its base is far from the player.
// Retain the floors underneath the first intersection and let the actual
// mass continue its full swing for damage, debris, sound and ground marks.
export function fallCut(o,cam,p){
  const tilt=o.tilt||0,s=sin(tilt),c=cos(tilt)
  const angle=(o.angle||0)+(o.flash?sin(o.flash*35)*.044:0)
  const a=sin(angle),b=cos(angle),w=o.w||o.r*2,d=o.d||o.r*2
  const base=(o.crush||0)*Math.max(w,d,o.r*2)*.61
  const local=(x,y,z)=>{
    x-=o.x;z-=o.z;y+=base
    const u=x*c-z*s,v=x*s+z*c,t=v*b-y*a
    return [c*u+s*t,b*y+a*v,c*t-s*u]
  }
  const eye=local(cam.ex,cam.ey,cam.ez),aim=local(p.x,p.y+p.size*.58,p.z)
  const extra=clamp(p.size*.38,.54,11)+.38
  let near=0,far=1
  function slab(k,lo,hi){
    const u=eye[k],v=aim[k]-u
    if(abs(v)<1e-6)return u>=lo&&u<=hi
    const l=(lo-u)/v,h=(hi-u)/v
    near=Math.max(near,Math.min(l,h));far=Math.min(far,Math.max(l,h))
    return near<=far
  }
  const count=o.w?o.before||o.max:1
  const drift=(o.angle/1.58)**2*(count-1)**2*.133
  const x=w*.5+extra+drift*3,z=d*.5+extra+drift*3
  const level=o.w?o.h/o.max:o.h
  if(!slab(0,-x,x)||!slab(2,-z,z)||!slab(1,-extra,level*count+1.5+extra))return 1
  const y=eye[1]+(aim[1]-eye[1])*(aim[1]<eye[1]?far:near)
  const intact=Math.floor((y-extra-1.5)/level)
  if(intact<1||!o.w)return 0
  return (intact-.01)/o.max
}
// When a gate is between Mochi and the camera, slide the beam into the
// posts before telescoping them below the sight line. Approach from the
// far side or rotate the Photo camera and the full arch is visible again.
export function gateOpening(q,p,cam){
  const dx=cam.ex-p.x,dz=cam.ez-p.z,d=Math.max(.01,hypot(dx,dz)),u=dx/d,v=dz/d
  const x=q.x-p.x,z=q.z-p.z,r=q.r
  const front=x*u+z*v,side=abs(x*v-z*u)
  const a=cos(q.yaw),b=sin(q.yaw)
  const reach=r*(abs(a*u-b*v)+.19),width=r*(abs(a*v+b*u)+.19)
  const near=clamp((front+reach+p.size*.34)/(p.size*.35))
  const centered=clamp((width+p.size*1.23-side)/(p.size*.53))
  const obscures=near*centered
  const clearance=clamp((front-reach)/d)*cam.ey/(r*2.24)
  const slide=clamp((clearance-1)/.45)
  return {bar:mix(1,slide*slide*(3-2*slide),obscures),rise:mix(1,clamp(clearance,.092,1),obscures)}
}
function effects(b,g,t,cam,quality){
  const {draw:D,beam,push,pop}=b,p=g.p
  // Face the lens in both normal play and the free photo orbit. One more
  // billboard uses the same blend pass and buffer as the contact shadows.
  const upright=Math.acos(cam.s)
  let budget=quality===2?204:92
  function wisp(x,y,z,w,h,c,opacity,shine=false){
    if(!quality||budget<=0||opacity<.027)return
    const q=cam.project(x,y,z)
    if(q.depth<w*.54||q.x<-.4||q.x>1.4||q.y<-.21||q.y>1.21)return
    budget--
    D(BLOB,c,x,y,z,w,1,h,cam.az,upright,0,(shine?-2:-1)-Math.min(.99,opacity))
  }
  if(g.circuit){
    const a=g.circuit
    if(a.shield||a.counter>0){
      const r=p.size*(a.counter>0?.716:.619)
      for(let j=0;j<7;j++){
        const u=t*1.68+j*tau/7
        const x=p.x+sin(u)*r,z=p.z+cos(u)*r,y=p.y+p.size*(.314+.164*sin(t*4+u*1.9))
        D(a.shield?SHARD:STAR,a.shield?0x96e3ff:0x56ffca,x,y,z,p.size*.101,p.size*(a.shield?.194:.031),p.size*.104,u,a.shield?.13:PI/2,t*.73,2)
        wisp(x,y,z,p.size*.31,p.size*.292,0x68e7ff,.63,true)
      }
    }
  }
  if(g.race){
    const a=g.race
    for(let j=a.gate;j<Math.min(a.gates.length,a.gate+2);j++){
      const q=a.gates[j],r=q.r
      const color=j===a.gate?0x52ffcd:0xffdb52
      const {bar,rise}=gateOpening(q,p,cam)
      push(q.x,0,q.z,q.yaw)
      D(HOOP,color,0,.22,0,2*r,1,2*r,0,0,0,2)
      for(const s of [-1,1]){
        const h=r*rise
        for(let i=0;i<7;i++)D(BLOCK,i%2?0x281e48:0xfff0d4,s*r,h*(.142+i*.282),0,r*.149,h*.284,r*.149)
        D(BLOCK,color,s*r,2*h,0,r*.234,h*.237,r*.231,0,0,0,2)
        for(const k of [-1,1])D(BOX,color,s*(r-.269*h),h*(.804+k*.126),0,h*.446,.122*h,r*.161,0,0,s*k*.617,2)
        if(bar>.018)for(let i=0;i<6;i++){
          const len=r*bar/6
          D(BOX,i%2?0x281e48:color,s*(r-(i+.5)*len),1.86*h,0,len*1.005,.226*h,.162*r,0,0,0,2)
        }
      }
      for(let i=0;i<3;i++){
        const dz=r*((t*1.6+i)%3*.5-1.88)
        for(const s of [-1,1])D(TILE,color,s*r*.139,.176,dz,r*.32,1,.097*r,s*.62,0,0,2)
      }
      pop()
    }
    const q=a.gates[a.gate]
    if(q){
      const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)
      if(d>p.size){
        const dir=Math.atan2(dx,dz)
        push(p.x,0,p.z,dir)
        for(let j=0;j<5;j++){
          const u=p.size*(.814+(j+t*1.827)%5*.457)
          if(u+q.r>d)continue
          D(TILE,0x65ffec,0,.157,u,p.size*.096,1,p.size*.284,0,0,0,2)
        }
        pop()
      }
    }
  }
  if(g.mode==='hunt')for(let i=0;i<3;i++){
    const star=g.objects[i+1]
    if(star.dead)continue
    const r=9+p.size*.44
    D(HOOP,0xffc61b,star.x,.14,star.z,r,1,r,0,0,0,2)
    D(RING,0xfff5b1,star.x,.18,star.z,r+.4,1,r+.4,0,0,0,2)
    const y=p.size*.79+3+sin(t*4)*.71
    D(STAR,0xffd23a,star.x,y,star.z,4,.8,4,sin(t*3)*.71,PI/2,0,2)
    D(CAN,0xffc844,star.x,y*.5,star.z,.21,y,.21,0,0,0,2)
  }
  const goal=destination(g)
  if(shielded(g)){
    const mark=g.mark
    for(let i=0;i<3;i++){
      const y=mark.h*(.21+.31*i)+sin(t*2)*.93
      D(BAND,0xff639e,mark.x,y,mark.z,mark.r*2.74,6.45,mark.r*2.74,t+i,0,0,2)
    }
  }
  for(const o of g.nodes)if(actionable(g,o)){
    const d=2*o.r+3+p.size*.41,c=o===goal?0x67ffec:0xffcf46
    D(HOOP,c,o.x,.216,o.z,d,1,d,0,0,0,2)
    const a=o.h+p.size*.27+3+sin(t*3)*1.13
    D(SHARD,c,o.x,a,o.z,3.411,5.671,3.411,t,0,0,2)
    D(RING,c,o.x,.11,o.z,d*1.08,1,d*1.08,0,0,0,2)
  }
  for(const w of g.warnings){
    if(w.o.dead||w.t<0)continue
    const l=clamp(w.t/w.D),c=sin(t*24)>.8?0xffeb86:0xff2541,y=.12
    if(w.type==='beam'){
      const hot=w.t>=w.D
      for(let i=0;i<w.arms;i++){
        push(w.x,y,w.z,angleAt(w)+tau*i/w.arms)
        for(const s of [-1,1])D(TILE,hot?0xffb430:c,s*w.width,0,w.r*.5,.42,1,w.r,0,0,0,2)
        if(hot){
          D(BLOCK,0xf94f74,0,.69,w.r*.5,w.width*1.84,1.16,w.r,0,0,0,2)
          D(BOX,0xffffb6,0,1.36,w.r*.5,w.width*.74,.37,w.r,0,0,0,2)
        }else for(let j=0;j<14;j++)D(TILE,c,0,.021,w.r*(.036+j/14),w.width*1.57,1,1.775,0,0,0,2)
        pop()
      }
    }else if(w.type==='feather'){
      const a=Math.atan2(w.x-w.sx,w.z-w.sz),d=hypot(w.x-w.sx,w.z-w.sz),k=clamp((w.t-w.D)/w.sustain)
      push(w.sx,y,w.sz,a)
      for(const s of [-1,1])D(TILE,c,s*w.r,0,d*.5,.36,1,d,0,0,0,2)
      if(l>=1)D(SHARD,0xff9265,0,w.r*.77,d*k,w.r*1.39,w.r*.65,w.r*3.14,0,PI/9,t*13,2)
      else D(STAR,0xffcf52,0,1+3*l,d,w.r,1,w.r,0,PI/2,t,2)
      pop()
    }else if(w.type==='lane'){
      const d=hypot(w.sx-w.x,w.sz-w.z)
      push((w.x+w.sx)/2,y,(w.z+w.sz)/2,Math.atan2(w.x-w.sx,w.z-w.sz))
      for(const s of [-1,1])D(TILE,c,s*w.r,0,0,w.r*.09,1,d,0,0,0,2)
      for(let i=-3;i<=3;i++)D(TILE,c,0,.01,i*d/7,w.r*1.79,1,d*.049,0,0,0,2)
      pop()
    }else if(w.type==='wave'){
      const r=l<1?7+7*l:(w.t-w.D)*waveSpeed(w)
      D(RING,w.c||0xffb423,w.x,y,w.z,2*r,1,2*r,0,0,0,2)
      D(RING,0xffec99,w.x,y+.3,w.z,1.91*r,1,1.91*r,0,0,0,2)
    }else{
      D(HOOP,c,w.x,y,w.z,2*w.r,1,2*w.r,0,0,0,2)
      D(RING,c,w.x,y,w.z,2*w.r*l,1,2*w.r*l,0,0,0,2)
      if(w.type==='rock'){
        const h=w.sy*(1-l*l)
        D(SHARD,0x543449,w.x,h,w.z,w.r*.79,w.r*1.2,w.r*.79,t*3,l*6,0)
        D(SHARD,0xff7628,w.x,h+4,w.z,w.r*.67,w.r*2,w.r*.61,t*4,l*.176,0,2)
      }else D(BALL,c,mix(w.sx,w.x,l),mix(w.sy,.2,l)+sin(l*PI)*w.r*2,mix(w.sz,w.z,l),w.r*.27)
    }
  }
  for(const e of g.effects)if(e.type==='arc'){
    let x=e.x,z=e.z,y=e.y
    for(let i=1;i<=6;i++){
      const u=mix(e.x,e.b.x,i/6),v=mix(e.z,e.b.z,i/6),h=mix(e.y,e.b.h*.67,i/6)+cos(t*60+i*3)*p.size*.12
      beam(i%2?0xc47eff:0xffffd8,x,y,z,u,h,v,p.size*.067,CAN,2)
      x=u;z=v;y=h
    }
  }
  for(const s of g.shots){
    push(s.x,s.y,s.z,s.t*8,Math.max(1,p.size*.096),s.t*16)
    prop(b,{...s.ammo,ammo:true,x:0,y:0,z:0},t,g.city)
    pop()
  }
  for(const s of g.wrecks){
    push(s.x,s.y,s.z,s.t*1.8,1,s.t*s.spin,s.t*s.spin*.52)
    prop(b,{...s.ammo,ammo:true,x:0,y:-s.ammo.h*.5,z:0},t,g.city,0)
    pop()
  }
  for(const d of g.panes){
    const q=cam.project(d.x,d.y,d.z)
    if(q.depth<=0||q.x<-.17||q.x>1.17||q.y<-.15||q.y>1.16)continue
    const r=Math.min(d.size,q.depth*.105)*clamp(d.t*4)
    D(BOX,d.color,d.x,d.y,d.z,r,r*.78,r*.119,d.yaw+d.angle*.18,d.angle,d.angle*.236,5)
  }
  for(const d of g.bits){
    let r=d.size*clamp(d.t*4)
    // Foreshorten chips that pass between the player and the lens.
    const q=cam.project(d.x,d.y,d.z)
    if(q.depth<=0||q.x<-.17||q.x>1.17||q.y<-.15||q.y>1.16)continue
    if(q.depth<cam.range)r=Math.min(r,q.depth*.043)
    if(!d.style&&d.t>.27&&d.a%1<.48)wisp(d.x,d.y,d.z,r*3.6,r*4.1,d.color,.84,true)
    if(d.style===4)D(BLOCK,d.color,d.x,d.y,d.z,r,r*.53,r*.681,d.a,d.a*1.23,d.a*.36)
    else if(d.style===3)D(BALL,d.color,d.x,d.y,d.z,r,r*1.6,r,d.a,d.a*.24,0,3)
    else D(d.style?BOX:d.color===0xffdb58?STAR:GEM,d.color,d.x,d.y,d.z,r,r*.58,r*.79,d.a,d.a*1.4,d.a*.34,d.style?0:2)
  }
  for(const s of g.rings){
    const r=s.r*(1-(1-s.t/s.duration)**2)
    const water=s.color===0x8cf9ff||s.color===0xb3fcff
    D(RING,s.color,s.x,water?-.642:.093,s.z,2*r,1,2*r,0,0,0,2)
    if(water){
      for(let j=0;j<9;j++){
        const a=j*tau/9+s.x,h=s.r*.23*sin(s.t/s.duration*PI)
        const x=s.x+sin(a)*r,z=s.z+cos(a)*r
        wisp(x,-.61,z,h*1.8,h,0xc5ffff,.68)
        if(s.color===0x8cf9ff||s.duration>.7){
          const w=h*(.373+.116*sin(j*10))
          D(SHARD,0x50deff,x,h*.29-.71,z,w*1.74,h*1.31,w,a,.51)
          D(GEM,0xc1f7ff,x+sin(a)*w*.67,h*.86-.71,z+cos(a)*w*.67,w*.81,w*1.51,w*.81,a,.56,0,2)
        }
      }
      continue
    }
    if(s.t<s.duration*.6)D(RING,0xfff6da,s.x,.18,s.z,1.73*r,1,1.73*r,0,0,0,2)
    if(s.color===0xffe8b0||s.color===0xfff8b2){
      const age=s.t/s.duration
      const stomp=s.color===0xfff8b2
      const n=quality===2?16:9
      for(let j=0;j<n;j++){
        const a=j*tau/n+s.x,sway=.73+.131*sin(j*41.71)+.157*age
        const h=s.r*(.12+.039*cos(j*7.6))*sin(age*PI)
        const x=s.x+sin(a)*r*sway,z=s.z+cos(a)*r*sway
        const w=s.r*(.232+.117*cos(3.81*j)+.173*age)
        const c=j%3?0xffedc5:0xffd79f
        wisp(x,.42*h,z,w*1.38,w,stomp?0xffedc9:0xeac4a7,.76*sin(PI*age**.74))
        const u=h*(stomp?.24:.41)
        D(GEM,c,x,h*.596,z,u*1.49,u,u*1.21,a)
        if(j%2&&quality){
          const dx=sin(a)*r,dz=cos(a)*r
          beam(j%3?0xffe985:0xffb436,s.x+dx,h,s.z+dz,s.x+dx*1.13,1.43*h,s.z+dz*1.13,u*.187,SHARD,2)
          wisp(s.x+dx*1.13,h*1.43,s.z+dz*1.13,u*4.87,u*6.42,0xffc447,1-age*.66,true)
        }
      }
    }
    if(s.color===0xff8231||s.color===0xff983b||s.color===0xffbd48){
      const a=s.t/s.duration,k=sin(PI*a)
      wisp(s.x,s.r*.37,s.z,r*2,r*2.41,0xffac2f,k,true)
      for(let j=0;j<6;j++){
        const x=s.x+sin(j*3.7)*r*.54,z=s.z+cos(j*3.7)*r*.54
        wisp(x,r*.48*(1+sin(j*8.7)),z,r,r,0xff7d31,k*.94)
      }
    }
  }
  if(p.breath&&p.power===0){
    push(p.x,p.y+p.size*.61,p.z,p.yaw,p.size)
    for(let i=0;i<15;i++){
      const k=(i/15+t*2.17)%1,alpha=Math.sin(PI*k)
      const a=t*8+k*7+i%3*tau/3
      const radius=(.034+.311*k)*alpha
      const x=sin(a)*radius,y=cos(a)*radius*.68
      const r=(.099+.097*k)*(.44+.69*alpha)
      D(SHARD,[0xff541d,0xffa41f,0xffea58][i%3],x,y,.27+k*2.86,r,r*.867,.461+k*.19,0,0,a,2)
      D(GEM,i%2?0xff9442:0xffcf3a,x*2.4,y*2.4,.42+k*2.75,.031,.048,.112,t+i,0,0,2)
    }
    pop()
    for(let i=0;i<9;i++){
      const k=(i/9+t*2.17)%1,r=(.42+.55*k)*p.size
      const z=p.size*(.29+k*2.86)
      wisp(p.x+sin(p.yaw)*z,p.y+p.size*.61,p.z+cos(p.yaw)*z,r,r,i%2?0xffed73:0xff7127,.81*sin(PI*k),true)
    }
  }
  if(p.breath&&p.power===1){
    const strength=clamp(Math.min(p.breath,1.6-p.breath)*5)
    const S=p.size
    for(let i=0;i<5;i++){
      const a=t*6.98+i*2.37,r=S*(.627+.146*i)*(.79+.21*strength)
      const y=p.y*.55+S*(.19+i*.141)
      D(GUST,i%2?0x90fceb:0x5ed4ee,p.x,y,p.z,r*2,S*.269*strength,r*2,a,0,0,2)
      const v=a+2.624,x=p.x+sin(v)*r,z=p.z+cos(v)*r
      D(GEM,0xb4feff,x,y+S*.134*strength,z,S*.051,S*.067,S*.076,a,0,0,2)
      wisp(x,y+S*.147*strength,z,S*.318,S*.243,0x4dfff1,strength,true)
    }
  }
}
export function renderer(canvas,cpu=false){
  const b=batches()
  const draw=cpu?software(canvas,b.bins):sunlight(canvas,b.bins)
  if(!draw)return null
  return (g,t,cam,home,detail)=>{
    const p=g.p
    const subject=home?null:destination(g)
    const protect=subject&&subject!==g.boss&&hypot(subject.x-p.x,subject.z-p.z)<cam.range*.85
    b.clear()
    b.view(cam,detail)
    const visibleWater=cam.range*1.48+5
    cam.mirror=detail===2&&(cities[g.city].weather==='rain'||cam.range>83||g.channels.some(q=>
      abs(q.x-p.x)<q.w*.5+visibleWater&&abs(q.z-p.z)<q.d*.5+visibleWater))
    ground(b,g,cam,t,detail)
    if(!cpu)for(const mark of g.prints){
      const age=g.time-mark.t,{x,z,width:w}=mark
      const k=(mark.foot?.67:.88)*clamp(1-age/(mark.foot?12:25))
      if(k<.04||g.channels.some(q=>abs(q.x-x)<(q.w+w*.79)*.5&&abs(q.z-z)<(q.d+w*.79)*.5))continue
      const u=cam.project(x,.072,z)
      if(u.depth<0||u.x<-.25||u.x>1.25||u.y<-.21||u.y>1.3)continue
      b.draw(BLOB,0x362342,x,.072,z,w,1,w,mark.yaw,0,0,(mark.foot?-4:-3)-k)
    }
    for(const s of g.scars){
      const q=cam.project(s.x,.1,s.z)
      if(q.depth<0||q.x<-.23||q.x>1.23||q.y<-.15||q.y>1.3)continue
      b.draw(TILE,0xa5928b,s.x,.061,s.z,s.w,1,s.d,0,0,0,54)
      b.blob(s.x,.071,s.z,s.w*1.46,s.d*1.39,.5)
      for(let i=0;i<(detail?7:3);i++){
        const a=s.a+i*2.4,k=s.w*(.13+.09*sin(a))
        b.draw(BOX,[0x76687a,0xbb9c81,0xffd6a4][i%3],s.x+cos(a)*s.w*.32,.137,s.z+sin(a)*s.d*.3,k,k*.44,k*.54,a,.21,-.18)
      }
    }
    for(const o of g.objects){
      if(o.dead||o.submerged||o.type==='node'&&g.mode==='hunt')continue
      const high=building(o),foe=hostile(o),h=o.h+o.y
      const a=cam.project(o.x,0,o.z),d=a.depth
      const size=o.r/d
      if(!foe&&o.type!=='mark'&&(d<.08||d>cam.fade*1.46||abs(a.x-.5)>.66+size*2/cam.aspect||a.y<-.16-size||a.y>1.07+(h+o.r)*1.6/d||size<(detail?.006:.012)))continue
      const lod=size>(detail===2?.032:detail?.053:.084)?2:0
      const dx=o.x-p.x,dz=o.z-p.z
      const front=dx*cam.sa+dz*cam.ca,side=abs(dx*cam.ca-dz*cam.sa)
      if(!foe&&high){
        let limit=clearance(cam,o,p.x,.14*p.size,p.z,p.size*.474)
        if(g.boss&&!g.boss.dead)limit=Math.min(limit,clearance(cam,o,g.boss.x,g.boss.h*.21,g.boss.z,g.boss.r))
        if(protect&&o!==subject&&o.type!=='mark')limit=Math.min(limit,clearance(cam,o,subject.x,subject.h*.347,subject.z,subject.r))
        if(h>limit){
          const levels=Math.floor((limit-.68)*o.max/h)
          if(levels>0&&o.type!=='mark')tower(b,g,o,lod,(levels-.01)/o.max)
          else b.draw(TILE,0x94868c,o.x,.065,o.z,o.w||o.r*2,1,o.d||o.r*2,0,0,0,54)
          continue
        }
      }
      if(home&&front>.35&&side<.69&&o.h<1)continue
      if(!high&&!foe&&front>.1&&side<o.r*1.12+p.size*.48&&h>front*cam.s/cam.c+.29*p.size)continue
      if(!lod&&!foe&&!high&&size<(detail?.016:.031)){
        if(o.type==='tree'){
          b.draw(GEM,cities[g.city].trees[o.variant%3],o.x,3.691,o.z,4.125,3.656,4.28)
          b.draw(BOX,0x6c4340,o.x,1.378,o.z,.481,2.88,.437)
          continue
        }
        if(o.type==='van'||o.type==='taxi'||o.type==='express'){
          b.draw(BLOCK,[0xff684c,0x389cce,0xffc627,0x4a96c6,0xf9417a,0xffedd6][o.variant],o.x,h*.39,o.z,1.94,h*.673,o.r*2.33,o.yaw)
          b.draw(BOX,0x28406a,o.x,h*.805,o.z,1.77,h*.401,o.r*1.7,o.yaw)
          continue
        }
        if(o.r<.5)continue
      }
      if(high)tower(b,g,o,lod)
      else if(o.type==='wild')mochi(b,g,t,false,o)
      else if(foe)machine(b,o,t)
      else prop(b,o,t,g.city,lod)
    }
    for(const o of g.falls){
      const cut=fallCut(o,cam,p)
      if(cut>0)tower(b,g,o,1,cut)
      else b.draw(TILE,0x94868c,o.x,.065,o.z,o.w||o.r*2,1,o.d||o.r*2,0,0,0,54)
    }
    if(g.race)mochi(b,g,t,false,g.race.rival)
    effects(b,g,t,cam,cpu?0:detail)
    weather(b,g,t,cam,detail)
    b.view(null,detail)
    mochi(b,g,t,home)
    draw(cam,cities[g.city],t,detail)
  }
}
