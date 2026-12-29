import {random,sin,cos,TAU,swell,distance,isles,sizeOf,clamp,mix,daylight} from './sea.js'
import {blocked,ammunition} from './log.js'
const rand=random(231)
const seeds=Array.from({length:148},()=>[rand(),rand(),rand(),rand()])
let puffs
// Four prelit particles share a soft outline. Keep the slow gradient setup
// out of repeated shots, even under a full volley from several broadsides.
function plumes(){
  return [['#fff9e8','#f7e1c3','#bcacb6'],['#eee4e3','#baacb1','#887e90'],
          ['#ffffee','#fff9bc','#ff9429'],['#ffda77','#ff9234','#e14d15']].map(([top,rim,base])=>{
    const tile=document.createElement('canvas')
    tile.width=tile.height=72
    const c=tile.getContext('2d')
    const light=c.createRadialGradient(32,19,2,37,33,33)
    light.addColorStop(0,top);light.addColorStop(.68,rim);light.addColorStop(1,base)
    c.fillStyle=light;c.fillRect(0,0,72,72)
    c.globalCompositeOperation='destination-in'
    const mask=c.createRadialGradient(36,36,0,36,36,36)
    mask.addColorStop(0,'#fff');mask.addColorStop(.61,'#ffffffd9')
    mask.addColorStop(.81,'#ffffff70');mask.addColorStop(1,'#ffffff00')
    c.fillStyle=mask;c.fillRect(0,0,72,72)
    return tile
  })
}
export function effects(ctx,c,g,show,lite,cpu=false){
  const p=g.p,t=g.t,k=sizeOf(p.tier),ca=cos(p.a),sa=sin(p.a),w=c.w,h=c.h
  ctx.lineCap='round'
  const circle=(x,y,r,col)=>{
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
  }
  function streak(x,y,X,Y,col,width){
    ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
  }
  const wet=(x,z)=>swell(x,z,t,g.storm)
  const water=(x,z)=>c.project(x,wet(x,z),z)
  const screen=v=>v&&v.x>-120&&v.x<w+120&&v.y>-120&&v.y<h+120
  // Foreground glints and distant gulls share the same canvas. Feather
  // their opacity as a nearer hull or its canvas sweeps across them.
  const frame=c.project(p.x,9*k+p.heave,p.z)
  const beamWidth=5.2+Math.abs(sin(c.a-p.a))*3.4
  function exposed(v){
    if(!frame||v.d<frame.d+2*k)return 1
    const s=frame.k*k
    const x=Math.abs(v.x-frame.x)/s,y=Math.abs(v.y-frame.y)/s
    return clamp(Math.max(x-beamWidth,y-(p.tier===3?12:10))*.66)
  }
  function ring(x,z,r,color,weight=2,fill){
    ctx.beginPath()
    for(let i=0;i<=30;i++){
      const X=x+sin(i*TAU/30)*r,Z=z+cos(i*TAU/30)*r
      const v=water(X,Z)
      if(v)ctx.lineTo(v.x,v.y)
    }
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke()
  }
  for(const b of g.loot){
    if(distance(b,c)>156)continue
    const v=c.project(b.x,2,b.z)
    if(!screen(v)||blocked(c,b,-5))continue
    const visibility=exposed(v)
    if(!visibility)continue
    ctx.globalAlpha=visibility
    const r=v.k*3
    const glow=ctx.createRadialGradient(v.x,v.y,0,v.x,v.y,2*r)
    glow.addColorStop(0,'#ffe04899');glow.addColorStop(1,'#ff8a0900')
    circle(v.x,v.y,2*r,glow)
    for(let i=0;i<7;i++){
      const [a,u,z]=seeds[i],y=v.y-((t*.51+u)%1)*r*3,X=v.x+(z-.5)*r*1.57
      const l=(1+sin(t*7+a*49))*Math.min(4,r*.29)
      streak(X,y-l,X,y+l,'#fff8a5',1.67)
      streak(X-l,y,X+l,y,'#ffffcd',1.67)
    }
    ctx.globalAlpha=1
  }
  function beam(points,color,fill){
    ctx.beginPath()
    let count=0
    for(const [x,z] of points){
      const v=water(x,z)
      if(!v)continue
      ctx.lineTo(clamp(v.x,-w,w*2),clamp(v.y,-h,h*2));count++
    }
    if(count<2)return
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
    ctx.strokeStyle=color;ctx.lineWidth=1.73;ctx.stroke()
  }
  function halo(x,y,z,r,color){
    const v=c.project(x,y,z)
    if(!screen(v))return
    const radius=r*v.k
    const light=ctx.createRadialGradient(v.x,v.y,0,v.x,v.y,radius)
    light.addColorStop(0,color+'d9');light.addColorStop(.31,color+'68');light.addColorStop(1,color+'00')
    circle(v.x,v.y,radius,light)
  }
  const sky=daylight(p,t)
  if(sky.night+g.storm>.39){
    for(const id of [0,3,6,8]){
      const town=isles[id]
      if(distance(p,town)>395)continue
      const X=town.x-(id===8?0:town.r*.59),Z=town.z-(id===8?0:town.r*.47)
      // Hills hide most of the lens from the north.
      if(id!==8&&(c.x-X)*.59+(c.z-Z)*.47>12)continue
      const facing=Math.cos(Math.atan2(c.x-X,c.z-Z)-t*.71-id)
      const pulse=clamp((facing-.85)/.15)
      ctx.globalAlpha=clamp((sky.night+g.storm-.39)*1.64)
      halo(X,id===8?54:29,Z,8+pulse*13,'#ffdf76')
      ctx.globalAlpha=1
    }
  }
  const gate=g.gates[g.job?g.job.index:g.passed]
  if(cpu&&gate){
    const dx=17*cos(gate.a),dz=17*sin(gate.a)
    const a=water(gate.x-dx,gate.z+dz),b=water(gate.x+dx,gate.z-dz)
    if(a&&b)streak(a.x,a.y,b.x,b.y,'#6affdbbd',3)
  }
  if(g.goal?.type==='watch'){
    const o=g.goal
    if(cpu)ring(o.x,o.z,25,'#70ffdf',2.2)
    if(distance(o,p)<173)halo(o.x,10,o.z,9,'#73ffd9')
  }
  if(g.goal?.type==='prize'){
    const f=g.goal
    if(cpu&&f.surrender)ring(f.x,f.z,39,'#89ffe2',2.5)
    if(distance(p,f)<228)halo(f.x,21,f.z,7,f.surrender?'#72ffcb':'#ffb832')
  }
  if(g.goal?.type==='wreck'){
    const w=g.goal
    if(cpu)ring(w.x,w.z,23,'#ffdc76',2.2)
    if(distance(w,p)<178)halo(w.x,9,w.z,9,'#ffd450')
  }
  const j=g.job
  if(j){
    if(j.keg){
      halo(j.keg.x,8,j.keg.z,14,'#ffbc25')
      if(cpu)ring(j.keg.x,j.keg.z,21,'#ffe584',3)
    }
    if(!j.combat){
      const n=j.nodes[j.index]
      if(n&&distance(n,c)<222){
        const r=j.kind==='light'?23:j.kind==='tow'?22:19
        if(cpu)ring(n.x,n.z,r,'#ffe28a',2.6,'#ffcc5216')
        if(j.kind==='light'){
          halo(n.x,10,n.z,10,'#ffb542')
          if(cpu&&j.progress)ring(n.x,n.z,r*(1-j.progress),'#77ffde',3)
        }
      }
    }
    if(j.kind==='tow'){
      const q=j.boat,L=5.81*k
      const a=c.project(p.x-sa*L,2.41+p.heave,p.z-ca*L)
      const b=c.project(q.x+4*sin(q.a),2.5+wet(q.x,q.z),q.z+4*cos(q.a))
      if(a&&b){
        const bend=clamp(23-distance(p,q),0,9)*2
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)*.5,(a.y+b.y)*.5+bend,b.x,b.y)
        ctx.strokeStyle='#451e23';ctx.lineWidth=4;ctx.stroke()
        ctx.strokeStyle='#ffd683';ctx.lineWidth=2;ctx.stroke()
      }
      if(cpu)ring(q.x,q.z,8,'#85fbe2bd',1.5)
    }
    if(cpu&&(j.kind==='escort'||j.kind==='race'))ring(j.boat.x,j.boat.z,j.rendezvous?40:9,j.kind==='race'?'#ff775a':'#73ffda',1.6)
    for(const u of j.watch){
      if(distance(u,c)>270)continue
      const points=[[u.x,u.z]]
      for(let i=-9;i<=9;i++){
        const a=u.a+i*.035
        points.push([u.x+u.range*sin(a),u.z+u.range*cos(a)])
      }
      if(cpu)beam(points,u.seen?'#ff624a':'#ffe18a',u.seen?'#fa543952':'#ffd05956')
      halo(u.x,25,u.z,12.46,'#ffca49')
    }
    for(const {u,v} of j.chains||[]){
      if(!u.hp||distance(u,c)>284)continue
      const at=f=>c.project(mix(u.x,v.x,f),5.75-sin(f*3.14)*4.26,u.z)
      let last=at(0)
      for(let i=1;i<=38;i++){
        const q=at(i/38)
        if(q&&last){
          const width=clamp(q.k*1.03,1.77,9)
          streak(last.x,last.y,q.x,q.y,'#261427',width*1.35)
          streak(last.x,last.y,q.x,q.y,i%2?'#ff7532':'#ffcf67',width)
        }
        last=q
      }
    }
    if(cpu&&j.exit&&j.index===j.total)ring(j.exit.x,j.exit.z,22,'#7fffe4',2.7,'#76ffd638')
  }
  for(const e of g.foes){
    if(!e.hp)continue
    if(cpu&&e.grip){
      ring(e.grip.x,e.grip.z,e.grip.r,'#ff8d6e',2.6,'#ff4b3f33')
    }
    if(cpu&&e.charge){
      const {x,z,a,len,t}=e.charge
      const edge=(d,offset)=>[x+sin(a)*d+cos(a)*offset,z+cos(a)*d-sin(a)*offset]
      const pulse=t<0?.24+.13*sin(t*11):.1
      const pts=[]
      for(let i=0;i<=15;i++)pts.push(edge(i*len/15,16))
      for(let i=15;i>=0;i--)pts.push(edge(i*len/15,-16))
      beam(pts,'#ff6e52','rgba(242,57,31,'+pulse+')')
      for(let i=1;i<=5;i++){
        const d=(i+g.t%1)*len/6
        beam([edge(d-6,-8),edge(d,0),edge(d-6,8)],'#ffdc77b3')
      }
    }
    if(e.kind==='tower'&&e.reload<1.67)halo(e.x,25,e.z,14,'#ff8935')
    if(e.coals?.length&&distance(c,e)<210){
      halo(e.x,5,e.z,9,'#ff652d')
      smoke(e.x,5,e.z,(g.t*.89)%1.49,3.2,true)
    }
    if(e.hit>.13)halo(e.x,5,e.z,6,'#ff8c45')
  }
  if(cpu&&p.ward&&p.shield>1.44)ring(p.x,p.z,13*k,'#a4faff',2.8,'#5bdfea21')
  if(p.gust>0&&!lite){
    for(let i=0;i<20;i++){
      const [a,r,u]=seeds[i],f=(u+t*.79)%1
      const x=w*(i%2?.937-.132*r:.046+.116*r),y=h*(.24+f*.68)
      const dx=(x-w*.5)*.038
      streak(x,y,x+dx,y+.07*h*a,'#d1ffff57',.93)
    }
  }
  if(show||p.speed>1||g.wake.length){
    // A pair of tapering ribbons follow the ship's recent track. Spray
    // follows the bow itself, including during a hard change of course.
    for(const s of [-1,1]){
      let last
      const step=lite?2:1
      for(let i=0;i<(show?53:Math.min(g.wake.length,78));i+=step){
        const b=g.wake[g.wake.length-1-i]
        const age=b?g.t-b.t:i/17
        const f=clamp(Math.max(i/77,age/3.4))
        const x=b?b.x:p.x-sa*age*16,z=b?b.z:p.z-ca*age*16,a=b?b.a:p.a
        const span=k*(2.52+f*12+sin(i+t*6)*.23)*s
        const X=x+span*cos(a)-6*k*sin(a),Z=z-span*sin(a)-6*k*cos(a)
        const v=water(X,Z)
        if(v&&last){
          const power=(1-f)*clamp((b?.s||p.speed)/12)
          ctx.globalAlpha=.136*power
          streak(last.x,last.y,v.x,v.y,'#8dfff3',Math.min(5,v.k*.63*k))
          for(let j=0;j<3;j++){
            const [m,r,u]=seeds[(i*3+j)%148]
            ctx.globalAlpha=power*(.22+r*.45)
            const dx=(m-.5)*v.k*(2.6+f*6.8)*k
            const length=.16+.37*r
            streak(v.x+dx,v.y+u*v.k*.67,mix(v.x,last.x,length)+dx,mix(v.y,last.y,length)+(u+.07)*v.k*.67,'#e1fff7',v.k*(.041+r*.114)*k)
          }
        }
        last=v
      }
      ctx.globalAlpha=1
      const count=lite?27:76
      for(let i=0;i<count;i++){
        const [a,r,u,j]=seeds[i],life=(u+t*(1.4+j))%1
        if(s*Math.sin(c.a-p.a)>.12&&life<.7)continue
        const x=(2.31+life*(1.43+2.05*a))*k*s
        const z=(4.5-life*14-r*6)*k
        const X=p.x+x*ca+z*sa,Z=p.z-x*sa+z*ca
        const y=wet(X,Z)+sin(life*3.14)*r*r*clamp(p.speed/14)*k*2.27
        const v=c.project(X,y,Z)
        if(!v)continue
        ctx.globalAlpha=clamp(p.speed/11)*(.81-.45*life)
        const l=v.k*(.032+.128*a)*k
        streak(v.x,v.y,v.x-s*l*.74,v.y+l*1.48,i%3?'#ffffff':'#96fff3',Math.max(.71,l))
      }
    }
    ctx.globalAlpha=1
  }
  function smoke(x,y,z,age,scale,flame){
    if(age>2.06)return
    const drift=age*age*(1.6+g.storm*1.84)
    const v=c.project(x+drift*sin(g.wind),y+.56*age*age,z+drift*cos(g.wind))
    if(!screen(v))return
    puffs||=plumes()
    const rad=scale*v.k
    if(flame&&age<.52){
      const r=rad*(.4+age*4)
      const grad=ctx.createRadialGradient(v.x,v.y,0,v.x,v.y,r*3)
      grad.addColorStop(0,'#ffeba2');grad.addColorStop(.33,'#ff782599');grad.addColorStop(1,'#e04a1600')
      circle(v.x,v.y,r*3,grad)
    }
    ctx.globalAlpha=clamp(.91-age*.45)
    for(let i=0;i<(lite?9:18);i++){
      const [a,b,d,u]=seeds[i]
      const radius=rad*(.33+age*.51)*(.65+a)
      const X=v.x+rad*(b-.5)*(1.64+age*1.74),Y=v.y-rad*(d*age*1.8+u*.67)
      const puff=puffs[(flame&&age<.5?2:0)+(i%2)]
      ctx.drawImage(puff,X-radius,Y-radius,radius*2,radius*2)
    }
    ctx.globalAlpha=1
  }
  for(const id of [7,26,28]){
    const mountain=isles[id]
    if(distance(mountain,p)>438||distance(mountain,c)<mountain.r)continue
    const h=id===26?137:id===28?77:85
    for(let j=0;j<3;j++){
      const age=(t*.19+j*.64)%1.92
      smoke(mountain.x+age*7,h+age*11,mountain.z,age,14+age*5,false)
    }
  }
  const forge=isles[24]
  if(distance(forge,p)<287&&distance(forge,c)>forge.r){
    for(let j=-1;j<2;j++)smoke(forge.x+24.1*j,64,forge.z+4,(t*.31+j*.48+2)%1.9,6,false)
  }
  for(const s of g.shells){
    if(s.age<0)continue
    const f=s.age/s.time
    if(cpu&&s.hostile)ring(s.tx,s.tz,s.radius||10,'#ff8069',2.4,'rgba(224,49,19,'+(.13+f*.23)+')')
    if(s.smash){
      if(cpu)ring(s.tx,s.tz,(1-f)*s.radius,'#ffe2b9',1.6)
      if(s.smash==='lava'||s.smash==='mortar'){
        const y=83*(1-f*f),v=c.project(s.x,y,s.z)
        if(screen(v)){
          halo(s.x,y,s.z,6,'#ff7f2b')
          circle(v.x,v.y,clamp(v.k*1.74,2,26),'#5b2b27')
          circle(v.x,v.y,clamp(v.k*1.16,1,18),'#ffda50')
        }
      }
      continue
    }
    const count=s.load===2?2:1
    for(let j=-count;j<=count;j++){
      const pt=u=>{
        const seconds=s.time*u,y=2.51+s.launch*seconds-.5*s.gravity*seconds*seconds
        const spread=j*(2.21+u*(s.load===2?2.77:.54))
        const bend=(u*u-u)*s.windage
        return c.project(mix(s.x,s.tx,u)+sin(s.a)*spread+sin(s.wind)*bend,y,mix(s.z,s.tz,u)+cos(s.a)*spread+cos(s.wind)*bend)
      }
      const v=pt(f),b=pt(f-.046)
      if(v&&b){
        streak(v.x,v.y,b.x,b.y,s.load?ammunition[s.load][3]+'df':'#ffe298ab',clamp(v.k*.47,1,7))
        circle(v.x,v.y,clamp(v.k*.34,1.8,7),'#2f1c2b')
      }
    }
  }
  for(const f of g.fx){
    const {x,z,kind,age,value,side,a}=f,v=c.project(x,4,z)
    if(!screen(v))continue
    if(kind==='fire'||kind==='volley'){
      for(const j of [-1,0,1]){
        smoke(x+cos(a)*side*(age*3+1)+sin(a)*j*2,2.4+age,z-sin(a)*side*(age*3+1)+cos(a)*j*2,age*1.21,2.15*value,age<.19)
      }
    }else if(['splash','arm','spout','slam','claw','lava','mortar'].includes(kind)){
      if(age>1.29)continue
      const factor=kind==='splash'&&value?value:1
      ctx.globalAlpha=clamp(1-age*.83)
      ring(x,z,age*10*factor,'#deffffa3',2*factor)
      ctx.globalAlpha=1
      if(kind==='lava'||kind==='mortar')smoke(x,2,z,age*1.24,6,true)
      const power=kind==='splash'?factor:kind==='slam'?.74*value:2.91
      // Drops leave in a short fan and fall separately. A dolphin throws
      // a low veil of spray, a cannonball or a tentacle a much taller jet.
      const surface=wet(x,z)
      for(let j=0;j<(lite?18:38);j++){
        const [a,r,d,u]=seeds[j]
        const sec=age-u*.138
        const vertical=(6.4+7.22*r)*Math.sqrt(power)
        const spread=(2.77+5.21*d)*Math.sqrt(power)
        if(sec<0||sec>vertical/10.4)continue
        const X=sin(a*TAU)*spread,Z=cos(a*TAU)*spread
        const at=s=>c.project(x+X*s,surface+s*(vertical-10.4*s),z+Z*s)
        const pt=at(sec),tail=at(Math.max(0,sec-.019-.033*u))
        if(!pt||!tail)continue
        const width=clamp(pt.k*(.025+.12*d)*power,.66,6)
        streak(pt.x,pt.y,tail.x,tail.y,kind==='arm'&&j%2?'#862444':j%3?'#f7ffffd9':'#90f1ffcc',width)
      }
    }else if(['burst','strike','critical','hit','coin','repair'].includes(kind)){
      if(kind==='burst'||kind==='strike'||kind==='critical')smoke(x,4,z,age,kind==='burst'?7:3.1,true)
      if(age<1.1)for(let j=0;j<24;j++){
        const [a,r,d]=seeds[j]
        const u=(a-.5)*v.k*16*age
        circle(v.x+u,v.y-v.k*(r*12*age-8*age*age),(.06+d*.19)*v.k*(1-age*.7),j%2?'#ffd149':'#fffada')
      }
    }
  }
  if(g.fallen){
    const o=g.fallen,f=g.end
    ctx.globalAlpha=clamp(2.15-f*.72)
    if(f<2.98)ring(o.x,o.z,6+f*13,'#abf8ffb0',2.37)
    ctx.globalAlpha=1
    // Trails from the three seals climb out of the broken whirlpool.
    const tones=['#76fff5','#fff5c8','#ff9834']
    for(let j=0;j<3;j++){
      const phase=f-1.31-j*.125
      if(phase<=0)continue
      const r=17+phase*4
      for(let i=0;i<(lite?12:24);i++){
        const m=phase-i*(lite?.046:.023)
        if(m<0)break
        const a=j*TAU/3+m*1.89
        const x=o.x+r*sin(a),z=o.z+r*cos(a),y=1+m*m*13
        const v=c.project(x,y,z)
        if(!screen(v))continue
        ctx.globalAlpha=clamp((1-i/(lite?12:24))*clamp((3.1-phase)*1.9))
        const s=Math.min(12,v.k*(i===0?1.14:.65))
        circle(v.x,v.y,s,tones[j])
        if(i===0){
          halo(x,y,z,9,tones[j])
          streak(v.x-2.74*s,v.y,v.x+2.74*s,v.y,'#fffee8',2)
          streak(v.x,v.y-3.4*s,v.x,v.y+3.4*s,'#ffffff',2)
        }
      }
    }
    ctx.globalAlpha=1
  }
  if(g.storm<.6){
    for(let j=0;j<11;j++){
      const x=p.x+cos(t*.12+j*1.9)*(62+j*4),z=p.z+sin(t*.12+j*1.9)*(62+j*4)
      const v=c.project(x,16+cos(t*.32+j)*6,z)
      if(!screen(v)||blocked(c,{x,z},-9))continue
      ctx.globalAlpha=exposed(v)
      const y=v.y-v.k*(.46+sin(t*5+j)*.48)
      for(const s of [-1,1])streak(v.x,v.y,v.x+s*v.k*1.17,y,'#402e3ccb',1.35)
    }
    ctx.globalAlpha=1
  }
  const snow=sky.frost,ash=sky.ash
  const crosswind=sin(g.wind-c.a),storm=g.storm
  // Separate velocities and sizes give the weather depth. The map and
  // the particles share a wind direction, including when looking abeam.
  if(snow>.08||ash>.08){
    const total=Math.floor((lite?67:137)*Math.max(snow,ash)*(.52+.48*storm))
    const snowy=snow>ash
    for(let i=0;i<total;i++){
      const [a,b,u,r]=seeds[i]
      const f=(t*(.054+r*.127)*(1+storm*2)+a)%1
      const y=(snowy?f:1-f)*(h+20)-10
      const x=b*w+(.23+.85*storm)*crosswind*(f-.5)*h+sin(u*18+t*(1.08+u))*21*r
      const X=(x+w*7)%w
      const size=.6+r*1.54
      ctx.globalAlpha=(.54+.39*u)*clamp(6*Math.min(f,1-f))*(snowy?1:.68+.31*sin(t*3+u*23))
      if(snowy){
        streak(X,y,X+crosswind*size*storm*4,y+size*(.3+storm*2),'#e0fcff',size)
      }else{
        if(i%4===0)circle(X,y,size*2.24,'#ff6b313e')
        circle(X,y,size*.85,i%3?'#ffd385':'#ff7739')
      }
    }
    ctx.globalAlpha=1
  }
  if(storm>.19&&snow<.5&&ash<.5){
    const total=Math.floor((lite?83:148)*clamp((storm-.19)*1.73))
    for(let i=0;i<total;i++){
      const [a,r,d]=seeds[i]
      const f=(r+t*(1.35+d))%1,y=f*h,slant=crosswind*.53
      const x=((a*w+slant*(y-h*.5)+w*5)%w),len=9+d*12
      streak(x,y,x+slant*len,y+len,'#aff7ff66',1)
    }
    if(g.flash>.21){
      let x=w*(.21+seeds[Math.floor(t/2)%148][0]*.61),y=0
      for(let j=0;j<21;j++){
        const X=x+sin(j*61)*21,Y=y+c.horizon/24
        streak(x,y,X,Y,'#fffffd',2);x=X;y=Y
      }
    }
  }
  if(g.red>0){
    const vignette=ctx.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,Math.max(w,h)*.6)
    vignette.addColorStop(.51,'#ff331100');vignette.addColorStop(1,'rgba(240,46,14,'+g.red+')')
    ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h)
  }
}
