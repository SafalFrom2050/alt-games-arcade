import {cos,sin,TAU,wrap,distance,bearing,clamp,sizeOf,view,isles,regions,zoneAt,eddies,shoals,wrecks,lanes} from './sea.js'
import {monster} from './battle.js'
import {arc,reach} from './log.js'
const gold='#ffce67',mint='#7affe1',red='#ff664a',ink='#072237',white='#fff9dc'
function dot(c,x,y,r,color,stroke){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()
  if(stroke){c.lineWidth=1.5;c.strokeStyle=stroke;c.stroke()}
}
function pointer(c,x,y,a,r,color){
  c.save();c.translate(x,y);c.rotate(a)
  c.fillStyle=color;c.strokeStyle=ink;c.lineWidth=1.7
  c.beginPath();c.moveTo(0,-r*1.2);c.lineTo(r*.73,r);c.lineTo(0,r*.6);c.lineTo(-r*.73,r);c.closePath();c.stroke();c.fill()
  c.restore()
}
function text(c,str,x,y,col=white,px=13){
  c.font='800 '+px+'px system-ui';c.textAlign='center';c.textBaseline='middle'
  c.lineWidth=3;c.strokeStyle='#051a27e0';c.lineJoin='round';c.strokeText(str,x,y)
  c.fillStyle=col;c.fillText(str,x,y)
}
export function atlas(canvas,g,mini=false,zoom=zoneAt(g.p)){
  const b=g.b,p=g.p
  const w=mini?112:458,h=mini?112:365
  if(canvas.width!==w*2){canvas.width=w*2;canvas.height=h*2}
  const c=canvas.getContext('2d')
  c.setTransform(2,0,0,2,0,0)
  c.clearRect(0,0,w,h)
  const chart=regions[zoom]
  const k=mini?.324:w/chart.span
  const pos=obj=>{
    const x=obj.x-p.x,z=obj.z-p.z
    return mini?[56+k*(x*cos(p.a)-z*sin(p.a)),56-k*(x*sin(p.a)+z*cos(p.a))]:[w*.5+(obj.x-chart.x)*k,h*.5-(obj.z-chart.z)*k]
  }
  if(!mini){
    const ocean=c.createRadialGradient(w*.48,h*.51,4,w*.48,h*.51,270)
    ocean.addColorStop(0,['#10566a','#174766','#12635d','#553846','#104f60'][zoom]);ocean.addColorStop(1,'#072033')
    c.fillStyle=ocean;c.fillRect(0,0,w,h)
    c.strokeStyle='#8cfddd1c';c.lineWidth=1
    for(let i=0;i<w;i+=32){
      c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.moveTo(0,i);c.lineTo(w,i);c.stroke()
    }
    pointer(c,28,37,0,13,gold);text(c,'N',28,13,gold)
    for(const o of g.fronts||[]){
      const [x,y]=pos(o),r=o.r*k
      if(x+r<0||x-r>w||y+r<0||y-r>h)continue
      const [X,Y]=pos({x:o.nextX,z:o.nextZ})
      const color=['#b1cfee','#ccf4ff','#9bffde','#ffb18a'][o.index]
      const cloud=c.createRadialGradient(x,y,1,x,y,r)
      cloud.addColorStop(0,color+'62');cloud.addColorStop(1,color+'19')
      dot(c,x,y,r,cloud,color+'71')
      c.setLineDash([3,3]);c.lineWidth=1.6
      c.strokeStyle=color+'cd';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
      c.setLineDash([])
      pointer(c,X,Y,Math.atan2(X-x,y-Y),zoom===4?3.2:5.75,color)
      if(zoom!==4&&!isles.some(i=>distance(i,o)<i.r+119))text(c,o.name,x,y,color,11)
    }
  }else{
    dot(c,56,56,37,'#051c2724','#e6fff61d')
    c.save();c.translate(56,56)
    if(g.lock||g.mode==='powder'){
      const width=arc(b),range=reach(b)*k
      for(const s of [-1,1]){
        const a=s>0?0:Math.PI
        c.fillStyle='#ffcf6255';c.beginPath();c.moveTo(0,0);c.arc(0,0,Math.min(55,range),a-width,a+width);c.fill()
      }
    }
    for(let i=0;i<36;i++){
      c.rotate(TAU/36)
      c.fillStyle=i%9?'#fff8c257':gold;c.fillRect(0,-55,1,i%9?3:6)
    }
    c.restore()
  }
  const seen=(o,extra=8)=>!mini||Math.abs(o.x-p.x)+Math.abs(o.z-p.z)<265+extra
  for(const o of eddies){
    if(!seen(o,o.r))continue
    const [x,y]=pos(o),r=k*o.r
    c.beginPath()
    for(let i=0;i<=48;i++){
      const a=.31*i*o.dir+(mini?g.t*.78:0),f=r*(1-i/55)
      c.lineTo(x+sin(a)*f,y+cos(a)*f)
    }
    c.lineWidth=mini?2:1.55;c.strokeStyle='#93edff91';c.stroke()
  }
  for(const rock of shoals)if(seen(rock)){
    const [x,y]=pos(rock)
    dot(c,x,y,Math.max(k*rock.r,2),rock.ice?'#bcf0ff':'#c78063')
  }
  if(!mini&&zoom===4){
    for(const [i,r] of regions.slice(0,4).entries()){
      const [x,y]=pos({x:r.x,z:r.z+(i===0?610:530)})
      text(c,r.name.toUpperCase(),clamp(x,58,w-58),clamp(y,16,h-16),r.hue,14)
    }
  }
  if(g.mode==='story')for(const wreck of wrecks)if(seen(wreck)&&(b.visits&1<<wreck.market||distance(p,wreck)<176)){
    const [x,y]=pos(wreck)
    dot(c,x,y,mini?4.4:6.3,b.dives[wreck.index]===3?mint:gold,ink)
    if(!mini)text(c,'⚓',x,y-1,white,13)
  }
  if(g.job){
    const j=g.job
    if(j.keg)dot(c,...pos(j.keg),4.1,gold,ink)
    if(j.boat){
      if(j.kind==='tow'){
        c.strokeStyle=white;c.lineWidth=1.5;c.beginPath()
        c.moveTo(...pos(p));c.lineTo(...pos(j.boat));c.stroke()
      }
      pointer(c,...pos(j.boat),j.boat.a-p.a,6,j.kind==='race'?red:mint)
    }
    for(const w of j.watch){
      const [x,y]=pos(w),a=w.a-p.a-Math.PI*.5
      c.beginPath();c.moveTo(x,y);c.arc(x,y,w.range*k,a-.315,a+.315);c.closePath()
      c.fillStyle=w.seen?'#ff70459b':'#ffd2567a';c.fill()
      dot(c,x,y,3.4,gold)
    }
    for(const row of j.chains||[])if(row.u.hp){
      c.beginPath();c.moveTo(...pos(row.u));c.lineTo(...pos(row.v))
      c.lineWidth=2;c.strokeStyle=red;c.stroke()
    }
    if(!j.combat)for(const n of j.nodes)if(!n.done&&seen(n))dot(c,...pos(n),3.4,n.id===j.index?gold:mint)
  }
  for(const e of g.foes)if(seen(e,195)&&e.hp){
    if(e.charge){
      const a=e.charge
      c.beginPath();c.moveTo(...pos(e));c.lineTo(...pos({x:a.x+sin(a.a)*a.len,z:a.z+cos(a.a)*a.len}))
      c.strokeStyle='#ff6739ae';c.lineWidth=9;c.stroke()
    }
    if(e.grip)dot(c,...pos(e.grip),e.grip.r*k,'#ff6b5766',red)
  }
  if(mini)for(const s of g.shells)if(s.hostile&&s.age>=0){
    dot(c,...pos({x:s.tx,z:s.tz}),(s.radius||10)*k,'#ff6745ac',red)
  }
  const labels=[]
  for(const i of isles){
    const [x,y]=pos(i),r=i.r*k
    if(x< -r||y< -r||x>w+r||y>h+r)continue
    dot(c,x,y,r+3,'#4be7c941')
    c.beginPath()
    for(let j=0;j<20;j++){
      const a=j*TAU/20,f=r*(1+.13*sin(117*j+i.x))
      c.lineTo(x+sin(a)*f,y+cos(a)*f)
    }
    c.closePath();c.fillStyle=i.type==='fire'?'#be6855':b.seen&1<<i.id?['#83b459','#aed9f9','#70d6ad','#d17858'][i.region]:'#c19562';c.fill()
    c.strokeStyle='#ffe399';c.lineWidth=1.6;c.stroke()
    if(i.type==='port')dot(c,x,y,mini?4:5,white,ink)
    if(!mini&&(zoom!==4||i.type==='port'||i===g.goal)&&y>=4&&x>=4&&x<=w-4&&y<=h-4){
      const margin=i.name.length*3.9+5,px=clamp(x,margin,w-margin)
      const shadows=[p,g.goal].filter(Boolean).map(pos)
      const free=at=>at>8&&at<h-10&&shadows.every(([u,v])=>Math.abs(px-u)>margin+7||Math.abs(at-v)>18)&&labels.every(([,u,v])=>Math.abs(px-u)>margin+34||Math.abs(at-v)>14)
      const py=[y+r+11,y-r-11,y+r+26,y-r-26].find(free)??clamp(y+r+12,10,h-10)
      labels.push([i.name,px,py,i.type==='port'?gold:white,zoom===4?12:13])
    }
  }
  c.beginPath();c.moveTo(...pos(p))
  for(const point of g.path)c.lineTo(...pos(point))
  c.strokeStyle=gold;c.setLineDash([5,4]);c.lineWidth=2;c.stroke();c.setLineDash([])
  for(const m of g.loot){
    if(!mini&&m.id===undefined||!seen(m))continue
    if(m.id!==undefined&&distance(m,p)>190)continue
    dot(c,...pos(m),m.big?3.5:2.4,gold)
  }
  for(const label of labels)text(c,...label)
  for(const e of g.foes)if(e.hp>0&&seen(e))dot(c,...pos(e),monster(e)?6:3.9,red,ink)
  for(const f of g.fleets||[])if(!f.taken&&seen(f)){
    const [x,y]=pos(f)
    if(!mini&&zoom!==4&&f===g.goal){
      const [px,py]=pos(lanes[f.region])
      c.setLineDash([3,4]);c.beginPath();c.ellipse(px,py,f.rx*k,f.rz*k,0,0,TAU)
      c.strokeStyle='#ffbf6bba';c.lineWidth=1.51;c.stroke();c.setLineDash([])
    }
    pointer(c,x,y,f.a-(mini?p.a:0),mini?5.3:7.8,f.surrender?mint:gold)
  }
  if(!g.job)for(const gate of g.gates)if(!gate.done)dot(c,...pos(gate),3,mint)
  if(g.goal){
    const q=pos(g.goal)
    if(mini){
      const a=bearing(p,g.path[0]||g.goal)-p.a
      dot(c,56+48*sin(a),56-48*cos(a),5.6,gold,ink)
    }else{
      dot(c,...q,10,'#db3e2377',gold);text(c,'×',...q,white,19)
    }
  }
  if(mini){
    text(c,'N',56-42*sin(p.a),56-42*cos(p.a),white,12)
    const a=g.wind-p.a
    pointer(c,56-22*sin(a),56+22*cos(a),a,5.7,mint)
  }
  const [px,py]=pos(p)
  if(px<0||px>w||py<0||py>h){
    const ax=clamp(px,13,w-13),ay=clamp(py,13,h-13)
    pointer(c,ax,ay,Math.atan2(px-ax,ay-py),8,white)
  }else pointer(c,px,py,mini?0:p.a,mini?9:10,white)
  return pos
}

export function instruments(ctx,c,g,safe){
  const {w,h}=c,p=g.p,b=g.b
  const portrait=w<h*.94
  if(g.outcome){
    const win=g.outcome==='victory'
    const result=({sunk:'Ship lost',victory:'The deep falls silent',timeout:'Time’s up',won:g.job?'Chapter complete':'Contract won',escaped:'Hulks escaped',seen:'Spotted',wreck:'Merchant lost',overtaken:'Outsailed'})[g.outcome]
    if(win){
      const y=Math.max(safe.top+39,h*.172)
      ctx.globalAlpha=clamp((g.end-.91)*1.62)
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+clamp(w*.081,23,52)+'px Georgia, serif'
      ctx.fillStyle=white;ctx.shadowColor='#051225';ctx.shadowBlur=8;ctx.shadowOffsetY=3
      ctx.fillText(result,w/2,y)
      ctx.shadowBlur=ctx.shadowOffsetY=0
      text(ctx,'THREE KEYS   ·   THE KRAKEN FALLS',w*.5,y+clamp(w*.055,28,45),gold,clamp(w*.024,11,15))
      ctx.globalAlpha=1
    }else text(ctx,result,w/2,h*.4,white,clamp(w*.074,20,42))
    return
  }
  const top=safe.top+57
  const t=g.lock
  const goal=g.path[0]
  const arrow=(obj,color,name)=>{
    // Anchor guidance to the visible object (the chase camera is well
    // behind the helm). Outside that view, show a clear turn direction.
    const delta=wrap(bearing(p,obj)-p.a)
    const a=wrap(delta-(c.a-p.a))
    const v=c.project(obj.x,obj.r?18:12,obj.z)
    const projected=v&&Math.abs(a)<1.95?v.x:a>0?w+10:-10
    const x=clamp(projected,35,w-35)
    const edge=x<=35||x>=w-35
    const y=edge?clamp(c.horizon+h*.15,top+47,h*.58):
      clamp(v.y-14,top+24,h*.446)
    const dir=a<0?-1:1
    pointer(ctx,x,y,edge?dir*Math.PI*.5:Math.PI,10,color)
    if(name)text(ctx,name,x,y+20,color,12)
  }
  if(goal&&!t&&g.clock>=0)arrow(goal,g.path.length>1||goal.surrender?mint:gold,g.path.length>1?'TURN':'')
  const labels=[]
  const mast=c.project(p.x,(p.tier===3?23.6:17.6+p.tier)*sizeOf(p.tier),p.z)
  // Place the gun lock first, then stack nearby hull names if necessary.
  const contacts=[]
  for(const e of g.foes)if(e.hp>0&&distance(p,e)<191)contacts.push(e)
  contacts.sort((a,b)=>Number(t?.e===b)-Number(t?.e===a))
  for(const e of contacts){
    const boss=monster(e),lock=t?.e===e,emplacement=e.kind==='tower'
    const v=c.project(e.x,emplacement?31:boss?24:16,e.z)
    const col=e.hit?white:lock&&t.ready?gold:'#ff9774'
    const d=boss||emplacement?92:62,r=d*.5+7
    const margin=portrait?116:top+7
    if(!v||v.x<22||v.x>w-22||v.y>h-60){
      if(lock)arrow(e,col,t.ready?'FIRE':t.side>0?'RIGHT':'LEFT')
      continue
    }
    const x=clamp(v.x,r,w-r)
    const cap=portrait&&(x<108||x>w-123)?margin:top
    let y=clamp(v.y-9,cap+16,h-96)
    if(mast&&Math.abs(x-mast.x)<r+h*.069&&y+21>mast.y&&mast.y>cap+49)y=mast.y-28
    for(const o of labels)if(Math.abs(x-o.x)<o.r+r&&Math.abs(y-o.y)<41){
      y=o.y>cap+63?o.y-45:o.y+45
    }
    if(y>h-82||!lock&&labels.some(o=>Math.abs(x-o.x)<o.r+r&&Math.abs(y-o.y)<29))continue
    labels.push({x,y,r})
    text(ctx,e.name,x,y-8,col,boss?15:12)
    ctx.fillStyle=ink;ctx.fillRect(x-d*.5-2,y+1,d+4,8)
    ctx.fillStyle=col;ctx.fillRect(x-d*.5,y+3,d*e.hp/e.max,4)
    if(lock){
      const condition=e.grip?'ESCAPE':e.ice?e.charge?'GUST NOW':'ICE SHELL':e.closed?'ARMOURED':e.charge?.t<0?'CHARGE':e.snared>0?'SNARED':e.coals?.length?'BURNING':t.ready?t.perfect?'PERFECT':'IN RANGE':''
      if(condition)text(ctx,condition,x,y+19,gold,11)
    }
  }
  for(const f of g.fx){
    if(!['coin','strike','critical','hit'].includes(f.kind)||f.age>1.1)continue
    const v=c.project(f.x,f.kind==='coin'?9:13,f.z)
    if(!v)continue
    ctx.globalAlpha=clamp((1.15-f.age)*3)
    const ax=clamp(v.x,28,w-28),ay=v.y-f.age*39
    const side=ax>w*.5?-1:1
    const open=x=>x>22&&x<w-22&&labels.every(l=>Math.abs(l.x-x)>l.r+23||v.y<l.y-33||v.y>l.y+77)
    const x=labels.length?[ax,ax+64*side,ax-64*side,ax+95*side,ax-95*side,ax+132*side,ax-132*side].find(open)??ax:ax
    text(ctx,(f.kind==='coin'?'+':f.value>0?'−':'')+f.value,x,ay,f.kind==='hit'?'#ff947f':gold,w<=355?18:21)
    ctx.globalAlpha=1
  }
  if(g.clock<0){
    text(ctx,String(Math.ceil(-g.clock)),w/2,h*.43,gold,64)

  }
  const x=safe.left+(w<=360||h<=370?53.5:clamp(Math.min(w,h)*.30,119,194)*.5)
  const y=h-safe.bottom-(w<=360||h<=370?54:clamp(Math.min(w,h)*.14,57,87))-17
  const boost=cos(g.wind-p.a)
  text(ctx,Math.round(p.speed)+' m/s',x-17,y,white,14)
  pointer(ctx,x+24,y,g.wind-p.a,7,boost>0?mint:gold)
}
// Field guide. A field plate is reproducible from the station and its
// exposure time. Even twelve completed pictures take only a few save bytes.
export function excursion(site,ms=0){
  const q={site,t:ms/1000,pan:0,tilt:0,gain:0,tracking:false,waiting:!ms,done:ms?'photo':'',claimed:false}
  const v=sighting(q)
  q.pan=v.pan+(ms?0:site.index%2?-.294:.294)
  q.tilt=v.tilt+(ms?0:.147)
  return q
}
export function sighting(q){
  const {site,t}=q,n=site.index,k=n%3
  const air=k!==2,phase=n*2.07,period=.795+.095*k
  const angle=t*period+phase
  const f=site.species
  const high=f==='whale'||f==='ray'
  const range=high?25:air?15.3:17.8
  const depth=range+2.84*sin(angle*.89+2.4)
  const width=range*(.367+.042*k)
  const lateral=width*sin(angle)
  const dx=width*cos(angle)*period,dz=2.53*cos(angle*.89+2.4)*period
  const dip=f==='hawk'?2.16:f==='bat'?1.37:.91
  const wave=t*(1.14+.094*k)+phase
  const fly=sin(wave)*dip+.72*cos(angle*.86)
  // A marine animal drives forward just under the waterline, then
  // breaks the surface. The airborne portion follows a parabola.
  const seconds=((t+.755+site.index*.014)%3.47)-1.735
  const lift=high?1.46:1.93
  const breach=Math.max(0,lift-4.905*seconds*seconds)
  const h=air?9.82+fly:.13+.22*sin(wave)+breach
  const a=site.a
  const x=site.x+cos(a)*lateral+sin(a)*depth
  const z=site.z-sin(a)*lateral+cos(a)*depth
  const bank=air?-.34*sin(angle):.121*sin(wave)
  const climb=air?.19*cos(wave):.089*cos(wave)-clamp(seconds*1.24,-.52,.52)*clamp(breach*2.9)
  const pitch=Math.atan2(6.38-h,Math.hypot(lateral,depth))
  return {x,z,y:h,a:a+Math.atan2(dx,dz),roll:bank,pitch:climb,kind:f,
    scale:f==='whale'?1.14:f==='ray'?1.12:f==='marlin'?1.21:1.39,
    pan:a+Math.atan2(lateral,depth),tilt:pitch,air}
}
export function aimGlass(q,dx,dy){
  if(q.done)return
  q.waiting=false
  q.pan=q.site.a+clamp(q.pan-q.site.a+dx,-.83,.83)
  q.tilt=clamp(q.tilt+dy,-.68,.69)
}
export const sightZoom=(w,h)=>Math.min(w,h)*1.29
export function watchCamera(q,w,h,photo=false){
  return view(q.site.x,6.38,q.site.z,q.pan,q.tilt,(photo?1.42*h:sightZoom(w,h)),w,h)
}
export function watchWorld(g,q){
  const site=q.site
  return {...g,p:{...g.p,x:site.x,z:site.z,a:site.a,speed:0},mode:'watch',animal:sighting(q),
    age:1,t:[29,28,57,112][site.region]+q.t,wind:.283,pan:0,
    storm:.03,flash:0,job:null,pod:[],foes:[],fx:[],shells:[],gates:[],loot:[],wake:[],goal:null}
}
export function followAnimal(q,dt=1/60){
  if(q.done||q.waiting)return
  q.t+=dt
  const at=sighting(q),dx=(at.pan-q.pan)*cos(at.tilt),dy=at.tilt-q.tilt
  q.tracking=Math.hypot(dx,dy)<.107
  const effort=3.42+.48*(q.site.index%3)
  // Let a short interruption cost a fraction of the exposure. On a small
  // screen it's fine to lift a thumb and reposition it during a sweep.
  q.gain=clamp(q.gain+dt*(q.tracking?1/effort:-.243))
  if(q.gain>=1)q.done='photo'
  else if(q.t>=q.site.limit)q.done='gone'
}
export function filePlate(b,q){
  if(q.claimed||q.done!=='photo'||q.t<1||q.t>q.site.limit+.02)return false
  q.claimed=true
  const site=q.site,i=site.index,r=site.region
  const ms=Math.min(site.limit*1000,Math.round(q.t*1000))
  q.record=!b.plates[i]||ms<b.plates[i]
  q.reward=b.plates[i]?0:site.reward
  if(q.record)b.plates[i]=ms
  b.gold+=q.reward
  q.unlock=q.reward&&b.plates.slice(r*3,r*3+3).every(Boolean)?r+1:0
  if(q.unlock)b.livery=q.unlock
  return true
}
export function spyglass(ctx,c,q){
  const {w,h}=c,x=w*.5,y=h*.5,m=Math.min(w,h)
  const o=sighting(q),pos=c.project(o.x,o.y,o.z)
  if(!o.air){
    const u=c.project(o.x,0,o.z)
    if(u){
      for(let i=0;i<3;i++){
        const f=(.74*q.t+i/3)%1
        ctx.beginPath()
        ctx.ellipse(u.x,u.y,(1.33+4.18*f)*u.k,(.39+.92*f)*u.k,0,0,TAU)
        ctx.globalAlpha=.61*(1-f);ctx.lineWidth=2
        ctx.strokeStyle='#c2fffa';ctx.stroke()
      }
      ctx.globalAlpha=1
    }
  }
  const lens=ctx.createRadialGradient(x,y,m*.104,x,y,m*.684)
  lens.addColorStop(0,'#03122600');lens.addColorStop(.52,'#02162a28');lens.addColorStop(.63,'#010d1bb1');lens.addColorStop(1,'#061523fa')
  ctx.fillStyle=lens;ctx.fillRect(0,0,w,h)
  const radius=m*.14
  const col=q.tracking?mint:gold
  ctx.save();ctx.translate(x,y)
  function arc(r,start,end,width,color){
    ctx.beginPath();ctx.arc(0,0,r,start,end);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  arc(m*.439,0,TAU,1.58,'#ffe4a594')
  arc(m*.451,0,TAU,2.91,'#d5964666')
  for(let i=0;i<48;i++){
    ctx.rotate(TAU/48)
    ctx.fillStyle=i%6?'#ffe9bd8d':gold
    ctx.fillRect(-.7,m*.419,1.4,m*(i%6?.011:.018))
  }
  arc(radius,0,TAU,4.5,'#03142896')
  arc(radius,0,TAU,1.5,col)
  if(q.gain)arc(radius+3.6,-TAU/4,TAU*(q.gain-.25),5.43,mint)
  for(let j=0;j<4;j++){
    ctx.rotate(TAU/4)
    ctx.fillStyle=col;ctx.fillRect(-1.21,radius+6,2.42,radius*.22)
  }
  if(pos&&!q.tracking){
    const a=Math.atan2(pos.y-y,pos.x-x)
    pointer(ctx,cos(a)*radius*1.45,sin(a)*radius*1.45,a+TAU*.25,9,gold)
    const px=pos.x-x,py=pos.y-y
    if(Math.hypot(px,py)<m*.382)pointer(ctx,px,py-m*.086,Math.PI,6,mint)
  }
  ctx.restore()
}
