import {engine,rgb,matrix as m} from './light.js'
import {land,sample,along,dist,roll,clamp,smooth} from './land.js'
import {hart,nim} from './actors.js'
import {bearing,target,towards,atEdge,angle} from './play.js'
import {fraction,bridgePoint,sway,norm,gates} from './travel.js'
import {bosses} from './atlas.js'
import {ready} from './valleys.js'
const {sin,cos,PI:pi}=Math,tau=pi*2
const chalk=[1,1,.9],gold=[1,.74,.21],aqua=[.38,1,.88],dusk=[.05,.064,.115],rose=[1,.22,.25],lilac=[.78,.44,1]
const paint=['ebfcff','ffc8a3','bb9bff','89ffdb','ffe095','ff95cf','abcfff','ffca87'].map(rgb)
export function world(canvas){
 const e=engine(canvas),{mesh,put,project,joint}=e
 function disc(name,r=0,f=1,n=42,plain=false){
  const v=[],i=[]
  for(let j=0;j<=n;j++)for(let k=0;k<2;k++){
   let a=j*tau*f/n,l=k===1?1:r
   v.push(l*sin(a),0,l*cos(a),0,1,0,1,1,1,7,1)
   let x=j*2
   if(j<n&&!k)i.push(x,x+1,x+2,x+1,x+3,x+2)
  }
  mesh(name,v,i,undefined,!plain,true)
 }
 disc('ring',.936);disc('shade',0,1,26);disc('slash',.809,.631,31);disc('core',0,1,14,true)
 mesh('line',[-1,0,-1,1,1,1,1,0].flatMap((x,i,a)=>i%2?[]:[x,0,a[i+1],0,1,0,1,1,1,7,1]),[0,1,2,2,3,0],undefined,true,true)
 let terrain,map,fx=[],cx,cy,cz,last=0,pointer,focus,heroOrigin
 const rand=roll(242)
 const pollen=Array.from({length:167},()=>[rand(),rand(),rand()])
 function burst(ev){
  let count={step:2,hoof:4,hit:9,burst:18,page:35,pulse:16,cut:4,dash:12,hurt:13,bloom:27,ride:26,parry:24,heart:18,ring:17,fly:24,land:14,glass:9}[ev.kind]||0
  for(let j=0;j<count;j++){
   const a=rand()*tau,v=rand()*(count>5?5:1.9),life=.28+rand()*(count>12?.91:.26)
   fx.push({x:ev.x,z:ev.z,y:ev.y+(count<5?.126:.64),vx:sin(a)*v,vz:cos(a)*v,vy:rand()*5,life,max:life,scale:(.044+rand()*.111)*(count<5?.5:1),color:ev.kind==='hurt'?rose:ev.kind==='pulse'||ev.kind==='glass'?aqua:j%2===0?gold:chalk})
  }
 }
 function ground(a){return sample(map,a.x,a.z).y}
 function shadow(x,y,z,r=1){
  put('shade',m(x,y+.034,z,0,r,0,0,1,r*.71),dusk,-.71)
  put('shade',m(x,y+.042,z,0,r*.69,0,0,1,r*.51),dusk,-.79)
 }
 function line(x,y,z,dir,length,width,clr,fade=-.21,slope=0){
  put('line',m(x,y,z,dir,width,slope,0,1,length),clr,fade)
 }
 function ring(o,r,color,alpha=.82,dy=.09){put('ring',m(o.x,o.y+dy,o.z,0,r),color,alpha-1)}
 function paw(o,t){
  const pos=m(o.x,o.y+.435+.11*sin(t*3),o.z,0,1)
  put('core',m(0,0,0,0,.242,0,0,1,.194,pos),dusk)
  for(let i=-1;i<=1;i++)put('core',m(i*.18,0,-.278+Math.abs(i)*.074,0,.088,0,0,1,.113,pos),dusk)
 }
 function roads(g,t,quality){
  const {p,k,at:a}=g
  for(const v of map.edges){
   if(Math.min(dist(v.a,p),dist(v.b,p))>55)continue
   const angle=v.yaw??Math.atan2(v.dx,v.dz)
   if(v.gap){
    const n=v.mode==='='?16:v.mode==='~'?9:0
    for(let j=0;j<n;j++){
     const u=(j+.5)/n,o=bridgePoint(v,u)
     if(dist(o,p)>33)continue
     if(v.mode==='='){
      const h=(g.bridge?.v===v?Math.max(0,Math.max(g.bridge.last,g.bridge.t-.16)-u+.033):0)
      const theta=bearing(bridgePoint(v,u-.025),bridgePoint(v,u+.025))
      if(h>.106)continue
      const high=o.y-h*38+(j%2?.033:0)
      put('slab',m(o.x,high,o.z,theta+pi/4,2.21,h*9,h*5,.74,2.21),j%3?chalk:[.65,.81,1])
      if(h===0&&j%2===1)put('ring',m(o.x,high+.034,o.z,theta,.678,0,0,1,.67),gold,-.21)
      if(h===0&&j%4===0)put('bridgefoot',m(o.x,high-1.005,o.z,theta,1.25))
      for(let i=-1;i<=1;i+=2){
       const edge=towards(o,theta+pi/2*i,2.15)
       line(edge.x,high+.056,edge.z,theta,1.71,.052,aqua,-.35)
      }
      for(const dir of [-1,1]){
       let a=towards(o,theta+pi*.5*dir,2.37)
       put('gem',m(a.x,o.y+.17-h*38,a.z,t,.34),j%3?gold:aqua)
       if(h===0&&j%4===0)put('column',m(a.x,high-3.2,a.z,theta,.96))
      }
     }else{
      put('lily',m(o.x,o.y-.12,o.z,j*2.4,3.84,0,0,.81,3.81))
      put('reed',m(o.x+1.7,o.y-.35,o.z,j,1.28))
     }
    }
    for(const u of [0,1]){
     const o=bridgePoint(v,u)
     put('rose',m(o.x,ground(o)+.07,o.z,angle,.964))
     if(v.mode==='^')for(let j=0;j<5;j++)ring(o,1.62-.114*j,gold,.67-.097*j,.37+j*.67+.52*sin(t*2))
    }
    if(v.mode==='^'){
     for(let j=0;j<7;j++){
      const h=j/6,side=j%2?1:-1,edge=atEdge(v,h,side*(14+3*sin(j+v.a.seed*5)))
      if(dist(edge,p)>33)continue
      put('peak',m(edge.x,-3.2,edge.z,j,1.14+.28*sin(j*2)))
      if(j%3===0)put('pavilion',m(edge.x,3.76,edge.z,j,.68))
     }
     for(let u of gates){
      let o=bridgePoint(v,u)
      if(dist(o,p)>38)continue
      const passed=g.bridge?.v===v&&g.bridge.t>u+.036
      if(passed)continue
      for(let j=0;j<5;j++){
       const y=(t*1.46+j*.704)%3.52
       const a=t*2.31+j*1.26
       put('slash',m(o.x,o.y+y-3.41,o.z,a,1.63+.26*y,.062,0,.94,1.56+.32*y),j%2?gold:chalk,-.74)
      }
      for(let j=0;j<3;j++)put('ring',m(o.x,o.y+1.39,o.z,angle,2.48+j*.11,pi/2),j?gold:chalk,-.06-j*.28)
      for(let j=0;j<9;j++){
       let a=t+j*tau/9,c=towards(o,angle+pi/2,2.66*cos(a))
       put('gem',m(c.x,o.y+1.39+2.66*sin(a),c.z,t,.31))
      }
     }
    }
   }
   if(v.spur){
    const o=atEdge(v,.483)
    put('lamp',m(o.x,ground(o),o.z,0,.84),aqua)
    continue
   }
   if(v.b.i!==k+1)continue
   for(let j=0;j<15;j++){
    const u=(j+t*.57%1)/15,f=.12+.819*u,o=atEdge(v,f,sway(v,f))
    if(dist(o,p)>17||dist(o,p)<1.73||g.quest)continue
    let y=ground(o)+.28
    if(v.gap&&norm(v,f)>0&&norm(v,f)<1)y=bridgePoint(v,norm(v,f)).y+.44
    if(v.mode==='*'){
     const d=Math.sin(norm(v,f)*4.54+t*1.6)
     let h=atEdge(v,f,2*sin(t*4+j))
     line(h.x,y+.21,h.z,angle+(d>0?pi/2:-pi/2),1.12,.035,chalk,-.34)
    }
    put('gem',m(o.x,y+.08*sin(3*t+j),o.z,t,.161+u*.064),gold)
   }
  }
  for(const o of map.nodes)if(dist(p,o)<32&&o.i>=0){
   if(!o.i){
    put('arch',m(o.x,ground(o)-.31,o.z+6.8,0,.91))
    for(let i of [-1,1])put('lamp',m(o.x+i*2.28,ground(o),o.z+1.31,0,.85))
   }
   if(o.kind==='end')put('arch',m(o.x,ground(o),o.z,0,1.23),o.i===a.i?chalk:[.56,.6,.71])
   else if(o.i<=k&&o.i>0){
    put('rose',m(o.x,ground(o),o.z,t*.14,.83),aqua)
    put('weft',m(o.x,ground(o)+.24,o.z,t*.35,.85))
   }
   else if(o.i===a.i&&!g.quest&&!['sail','soar','rush','race'].includes(o.kind)){
    let h=ground(o)
    put('weft',m(o.x,h+.34+.12*sin(3*t),o.z,t*.6,1.39))
    put('rose',m(o.x,h,o.z,0,1.16))
    ring({...o,y:h},1.65+.12*sin(t*2),gold)
   }
  }
  if(!g.d.found[g.id]&&dist(p,map.shore)<26){
   const s=map.shore,h=ground(s)
   put('drum',m(s.x,h,s.z,0,1.32))
   put('weft',m(s.x,h+.84+.2*sin(2*t),s.z,t,1.6))
   put(['keeper','skiff','column','lamp','wheel'][g.id%5],m(s.x+2,h,s.z-1,1.4,1.08))
  }
 }
 function garden(g,t){
  const {val,p,at:a,quest:q}=g
  const here=map.nodes[val.room]
  for(const o of map.nodes){
   if(dist(o,p)>27)continue
   const done=val.done.includes(o.letter),can=ready(val.done,o)
   const height=ground(o)
   if(!q||o!==a){
    if(!can)put('shard',m(o.x,height,o.z,0,2))
    else if(o.i===11)put('arch',m(o.x,height,o.z,0,1.33))
    else if(done)put('rose',m(o.x,height,o.z,t*.22,1.08),aqua)
    else{
     put('drum',m(o.x,height,o.z,0,1.29))
     put('weft',m(o.x,height+1+.15*sin(3*t),o.z,t,1.34),o.kind==='secret'?lilac:gold)
    }
   }
   const prop=map.chart.home,shift=towards(o,pi+.601,5.02)
   if(o.z<p.z-2.4||Math.abs(o.x-p.x)>5.65)put(prop,m(shift.x,ground(shift),shift.z,.47,1.09),done?aqua:chalk)
   if(q||!o.links.some(l=>l.to===here)||o===here)continue
   const yaw=bearing(here,o),l=dist(here,o)
   const ob=towards(here,yaw,l-o.r-1.22)
   if(!can){
    for(let i=-1;i<=1;i++){
     let v=towards(ob,yaw+pi/2,i*1.47)
     put('shard',m(v.x,ground(v),v.z,yaw,.94),rose)
    }
   }else{
    let at=towards(here,yaw,here.r)
    const sign=towards(at,yaw+pi/2,1.61)
    put('lamp',m(sign.x,ground(sign),sign.z,yaw,.82),o.kind==='secret'?lilac:o===a?gold:aqua)
   }
  }
  if(!q)for(let j=0;j<12;j++){
   const u=(j+.12+t*.54%1)/12
   const pos=towards(here,bearing(here,a),dist(here,a)*u)
   if(dist(pos,p)>1.58)put('gem',m(pos.x,ground(pos)+.36,pos.z,t,.194),gold)
  }
 }
 function encounter(g,t){
  const {quest:q,at:a,p}=g
  if(!q)return
  const goal=target(g)
  if(q.type==='burrow'){
   nim(e,m(q.anchor.x,q.anchor.y,q.anchor.z,0,1),t)
   for(let i=0;i<3;i++){
    const o=towards(a,q.timer*(g.d.gentle?.64:1.19)+i*tau/3,3.13)
    put('shard',m(o.x,ground(o),o.z,t,.84))
   }
  }
  if(q.type==='light'){
   put('weft',m(a.x,ground(a)+.1,a.z,t,1.21))
   ring({...a,y:ground(a)},1.03,gold)
   if(q.link)for(let o of q.items){
    const to=q.items[(o.i+1)%q.items.length]
    line(o.x,Math.max(o.y,to.y)+.15,o.z,bearing(o,to),dist(o,to),.056,lilac,-.26)
   }
  }
  for(let o of q.items){
   if(o.k==='arch'||q.type==='cut'&&o.lit)continue
   let scale=o.k==='keeper'?1.05:o.k==='prism'?.85:1
   let clr=o.lit?aqua:o===goal?chalk:q.type==='boss'?[.58,.41,.51]:gold
   let rot=o.k==='keeper'?bearing(o,p):o.k==='prism'?bearing(o,a)+tau*o.turn/q.mod:o.i
   put(o.k,m(o.x,o.y,o.z,rot,scale),clr)
   if(o.k==='prism'){
    line(o.x,o.y+1.738,o.z,rot,3.97,.09,o.lit?aqua:rose,-.16)
    ring(o,.782,o.lit?aqua:rose)
   }
   if(o.k==='drum'){
    if(!o.i)paw(o,t)
    if(o.focus){
     put('gem',m(o.x,o.y+1.48+.23*sin(t*3),o.z,t,.71))
     ring(o,1+.15*sin(3*t),chalk)
    }
   }
   if(o===goal){
    ring(o,1.34+.15*cos(t*3),gold)
    ring(o,1.72+.18*sin(t*3),gold,.44)
   }
  }
  for(let z of g.bolts)put('gem',m(z.x,z.y,z.z,t*5,.99,pi/2),rose)
  for(let o of g.marks){
   o.y=ground(o)
   ring(o,o.r,rose)
   put('shade',m(o.x,o.y+.094,o.z,0,o.r*(1-o.t)),rose,-.46)
  }
  for(let b of g.mobs){
   let size=b.boss?1:b.type==='r'?1.44:1.16,y=b.y+(b.type==='b'?.58:.083)+.136*sin(t*5+b.i)
   let tr=m(b.x,y,b.z,b.a,size,b.warn>0?-.24:b.rush>0?.34:0,b.dazed>0?.32:.049*sin(t*4),size*(1+.062*sin(t*4+b.i)),size)
   shadow(b.x,b.y,b.z,size*b.r*1.46)
   const tint=b.shut?[.53,.4,.82]:b.boss?paint[map.theme%8]:b.type==='b'?aqua:b.type==='r'?[1,.51,.33]:chalk
   put(b.boss?'cage':'husk',tr,tint,Math.max(b.hit*4,0))
   if(b.boss){
    for(let i of [-1,1])joint('claw'+i,tr,i*.37*sin(t*3),b.rush>0?-1.13:.44*sin(2.8*t+i),b.warn?i*.57:0,1,1,1,tint)
    if(['hart','winter','year','chair'].includes(b.type))joint('branches',tr,0,.12*sin(t*2),0,1,1,1,tint)
    if(['brass','keeper','year','kiln2'].includes(b.type))joint('wheel',tr,0,0,t*(b.shut?3:.76))
    if(['mother','kiln','winter','year'].includes(b.type))joint('fins',tr,0,.15*sin(t*4),0,1,1,1,tint)
   }else if(b.type==='s'&&b.dazed<=0)put('shield',tr)
   else if(b.type!=='m')put('mantle',tr,tint)
   if(b.warn>0){
    ring(b,b.r+1.47*b.warn,rose,.96,.14)
    if(b.action===0||b.action===3)line(b.x,b.y+.18,b.z,b.a,b.boss?7:5,.46,rose,-.45)
    else for(let i=0;i<6;i++)put('gem',m(b.x+sin(i*1.047+t)*b.r,b.y+b.r*1.55,b.z+cos(i*1.047+t)*b.r,t,.44),rose)
   }
   if(b.dazed>0)ring(b,b.r,gold,.84,2.07*b.r+.46)
   if(!b.boss&&b.hp<b.max){
    let h=y+1.91
    line(b.x-.59,h,b.z,pi*.5,1.18,.118,dusk,0)
    line(b.x-.59,h+.014,b.z,pi*.5,1.18*b.hp/b.max,.082,rose,0)
   }
  }
 }
 function duo(g,t){
  const {p,buddy:b,d}=g,flight=g.bridge?.v.mode==='^'
  const size=flight?1.25:1.096
  const foot=p.y
  if(!g.bridge)shadow(p.x,foot,p.z,p.form?1.18:.62)
  if(g.quest?.type==='burrow'){
   hart(e,m(p.x,foot,p.z,p.a,.675),t,p.pace||0,0,p.phase,p.cuddle)
   return
  }
  if(flight){
   for(let j=0;j<13;j++)for(const side of [-1,1]){
    let q=towards(p,p.a+pi,j*.38+.42)
    let a=towards(q,p.a+side*pi/2,3.3-j*.069+.26*sin(t*5+j*.37))
    put('gem',m(a.x,p.y+1.47+.59*sin(t*3.3-j*.32),a.z,p.a,.092-j*.005,0,0,.075,.42-j*.016),j%3===1?aqua:gold)
   }
  }
  if(p.form){
   hart(e,m(p.x,foot,p.z,p.a,size,flight?-.14:0,flight?.19*sin(t*3):0),t,p.pace||0,flight?2:1,p.phase,p.cuddle)
  }else if(g.friend){
   shadow(b.x,b.y,b.z,.547)
   hart(e,m(b.x,b.y+.25*Math.max(p.cuddle-.8,0),b.z,b.a,.523),t,b.pace,0,b.phase,(b.song||0)+p.cuddle*.61)
  }
  let x=p.x-(p.form?.29:0)*sin(p.a),z=p.z-(p.form?.29:0)*cos(p.a)
  let attack=p.atk<=0?0:sin(pi*(1-p.atk/(p.combo===2?.51:.315)))
  nim(e,m(x,foot+(p.form?size*.854:0),z,p.a,p.form?.832:.96,p.dash>0?.48:0),t,p.pace,p.form,p.phase,attack,p.inv>0?.39+.29*sin(31*t):0)
  if(!g.friend){
   let h=towards(p,p.a+pi,.39)
   hart(e,m(h.x,foot+.58,h.z,p.a+pi,.36),t,0,0,p.phase,.53)
  }
  if(p.atk>.034){
   const t1=p.combo===2?.51:.315
   put('slash',m(p.x,foot+1,p.z,p.a+(.5-p.atk/t1)*2.9-2,p.form?2.91:2.39,.152,-.21),p.fury?aqua:gold,-.14)
  }
  if(p.dash>0)ring(p,.58+p.dash*4,aqua)
  if(b.song>0)ring(p,5*(1-b.song/1.1),aqua,b.song*.83,.33)
 }
 function title(t,wide,g){
  const a=map.nodes[0]
  const w=canvas.width/canvas.height
  const ax=wide?-1.05:0,az=wide?0:.043
  const dist=Math.max(7.43,4.98/w+1.13)
  e.view(ax,wide?2.21:2.39,az,dist,-.036+.038*sin(.55*t),.191,wide?3.56:2.99)
  terrain.draw(0,0,t,2,true,1.22,true)
  const x=wide?.023:-.63
  const y=ground({x,z:.29})
  const tilt=.33+.109*sin(t*.88)
  hart(e,m(x,y,.29,tilt,.867),t,0,0,t,Math.max(0,sin(t*1.14))*.43)
  let h=ground({x:x+1.55,z:0})
  nim(e,m(x+1.55,h,0,-.686+.126*sin(t),1.022),t,0,false,t,0,0,'meet')
  shadow(x,y,.29,.75);shadow(x+1.55,h,0,.62)
  put('arch',m(0,.76,-4.47,0,1.2))
  for(let i of [-1,1]){
   for(let j=0;j<11;j++){
    const x=i*(1.69+sin(j)*.26+(j%3)*.49),z=1.53-j*.398
    put('fern',m(x,ground({x,z})-.15,z,j*2.3,1.13+.45*sin(j)))
    put('bloom',m(x*.94,ground({x,z}),z+.18,j,1.13))
    if(j%4===0)put('rose',m(x,ground({x,z}),z-.2,j,.72))
   }
   put('bough',m(i*3.29,.86,-2.44,.13,1.21))
   put('crown',m(i*3.29,5.247,-2.44,.13,1.67))
   put('lamp',m(i*1.8,.93,-2.94,0,1.18))
  }
  return [x,y,.29]
 }
 function render(g,t,dt,quality,view='game',space=1){
  const {p,d,at:a}=g,w=canvas.width/canvas.height
  const still=d.quiet
  if(map!==g.map){
   map=g.map;terrain=land(e,map);cx=p.x;cy=p.y;cz=p.z;fx=[];last=0
  }
  let show=view==='title',isHub=view==='hub',story=view==='story',wide=w>1.16
  let flare=[p.x,p.y+1,p.z],px=p.x,pz=p.z
  if(show){
   flare=title(t,wide,g);px=pz=0
  }else if(g.dance&&!isHub&&!story){
   const dance=g.dance,beat=Math.max(0,1-((dance.t-.26+.54*12)%.54)*3.21)
   e.view(px,p.y+(wide?.276:.68),pz,wide?7.4:7.7,-.07,.24,Math.min(2.61,3.29*w))
   terrain.draw(px,pz,t,quality,false,p.y,true)
   const sy=ground({x:px-.65,z:pz}),ny=ground({x:px+1.03,z:pz})
   shadow(px-.65,sy,pz,.83);shadow(px+1.03,ny,pz,.53)
   hart(e,m(px-.65,sy+.133*beat,pz,.61,.848),t,0,0,t,beat*.933,.16)
   nim(e,m(px+1.03,ny,pz,-.78,.91),t,0,false,t,dance.listen?0:beat*.32,0,'meet')
   for(let i=0;i<3;i++)put('gem',m(px-.91+.5*i,p.y+2.48+.121*sin(t*5+i),pz,t,.34),[aqua,gold,rose][i])
  }else if(isHub||story){
   const a=map.nodes[0]
   px=a.x;pz=a.z
   // Frame the company in the visible part of a portrait screen. Shift in
   // the camera's up plane to preserve the lens and the angle of the floor.
   const angle=story?.26:.12,pitch=story?(wide?.28:.48):.54,lens=Math.min(2.77,3.9*w)
   const range=(story?8.56:12.3)*(!wide&&space<.36?1.15:1)
   const shift=wide?0:Math.max(0,(1-space)*range/lens-(g.mode==='lost'?.33:.71)*cos(pitch))
   e.view(wide?(story?1.4:2.1)*w:shift*sin(pitch)*sin(angle),wide?2.03:1.36-shift*cos(pitch),shift*sin(pitch)*cos(angle),range,angle,pitch,lens)
   terrain.draw(px,pz,t,quality,false,1.24,true)
   let offset=story?-1.41:-1.82
   let y=ground({x:offset,z:0})
   const lost=g.mode==='lost',pocket=g.id===0&&!g.friend&&story
   if(!lost)put('keeper',m(offset,y,0,.86,1.07),paint[map.theme%8])
   if(lost){
    const sy=ground({x:-.362,z:.48}),ny=ground({x:.712,z:0})
    shadow(-.362,sy,.48,.85);shadow(.712,ny,0,.49)
    hart(e,m(-.362,sy,.48,.94,.79,.18,.065,.54,.81),t,0,0,t,-.49)
    nim(e,m(.712,ny,0,-1.04,.841,.31),t,0,true)
   }else if(pocket){
    nim(e,m(.345,1.14,0,-.728,1.12),t,0,false,t,0,0,'meet')
    hart(e,m(1.082,1.926,.217,-.555,.419),t,0,0,t,sin(t*2)*.33)
   }else{
    hart(e,m(.11,ground({x:.11,z:.42}),.42,-.56,.73),t,0,0,t,.27*sin(t*2))
    nim(e,m(1.28,ground({x:1.28,z:0}),0,-.889,.967),t,0,false,t,0,0,'meet')
   }
   const restored=Object.keys(d.done).length
   for(let j=0;j<7;j++){
    const x=(j-3)*2.4,z=-4.8+Math.abs(x)*.32
    const name=['lamp','home','column','arch','column','home','lamp'][j]
    put(name,m(x,ground({x,z}),z,-x*.13,restored>j?1:.57),restored>j?paint[j]:[.56,.68,.78])
    if(d.done[35+j])put('rose',m(x,1.6,z+2.1,t*.4,1.25))
    if(isHub&&d.ending==='open'&&j%2===1)put(j===1?'springtree':'fir',m(x+1.31,1,z-.97,0,.87))
    if(isHub&&d.ending==='hearth')put('lamp',m(x+1.09,1,z+.65,0,.75+.08*sin(2*t)))
   }
  }else{
   const flight=g.bridge?.v.mode==='^',talk=!!g.dance
   let s=still?0:g.shake*.45
   let range=talk?9.46:flight?(wide?14.7:18.18):p.form?14.7:12.32
   if(g.quest?.type==='boss')range=18.59
   const look=talk?0:p.form?2.13:1.4
   const ax=clamp(p.vx*.203,-1.53,1.53),az=clamp(p.vz*.182,-1.87,1.87)
   let smoothK=last?1-Math.exp(-dt*(still?22:8.74)):1
   cx=smooth(cx,p.x+ax,smoothK);cz=smooth(cz,p.z+az-look*.19,smoothK);cy=smooth(cy,p.y,smoothK)
   last=smooth(last||range,range,smoothK)
   const lens=Math.min(2.34,Math.max(1.22,w*2.51))
   e.view(cx+s*sin(122*t),cy+(flight?2.03:talk?.51:1.13)+s*cos(106*t),cz,last,flight?.01:.119,flight?.475:talk?.383:.777,lens)
   terrain.draw(p.x,p.z,t,quality,false,p.y)
   if(g.val)garden(g,t)
   else roads(g,t,quality)
   encounter(g,t);duo(g,t)
   let goal=flight&&g.bridge.marks<3?bridgePoint(a.in,gates[g.bridge.marks]):target(g)
   const pr=project(goal.x,(flight?goal.y??a.y:ground(goal))+1.4,goal.z)
   pointer=pr;focus=goal
  }
  if(!still&&!show&&!story&&quality)for(let i=0;i<4;i++){
   let s=t*.391+i*1.45
   const y=map.theme===3?.06:3.72+.33*sin(3*t+i)
   put('kite',m(px+sin(s)*7.9,y,pz-6.7+cos(s)*3.47,s+1.56,.421,.13*sin(t+i),.29*cos(3*t+i)))
  }
  if(!still)for(let i=0;i<(quality?119:49);i++){
   let [a,b,c]=pollen[i]
   let x=px+(a-.5)*17+Math.sin(t*.65+i)*.37,y=.6+(b*6+t*.38)%6,z=pz+(c-.5)*17
   put('gem',m(x,y,z,t+i,(.031+.047*(1+Math.sin(t*3+i)))*(show?.61:1)),i%5?gold:aqua)
  }
  for(let f of fx){
   f.life-=dt;f.x+=f.vx*dt;f.z+=f.vz*dt;f.vy-=dt*8;f.y+=f.vy*dt
   if(!still&&f.life>0&&f.y>.21)put('gem',m(f.x,f.y,f.z,t*9,f.scale*f.life/f.max*2.01,t*4),f.color)
  }
  fx=fx.filter(f=>f.life>0)
  const stats=e.draw(t,quality,terrain.mist,terrain.water,flare)
  return {pointer,focus,...stats}
 }
 return {render,burst,project,lib:e.lib}
}
