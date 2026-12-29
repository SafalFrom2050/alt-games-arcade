// Separate 16-bit vertex pools use one four-quadrant surface texture.
// One draw per visible island. The coarse and detailed tiles share edges.
import {TAU,rng,clamp,mix,landHeight,height,obstacle,nearest,nearBlocks,separation,crossing,skyway,skyHeight,skyCrests,skySurface} from './island.js'
import {Mesh,tint,blend} from './mesh.js'
import {regions,links,highways,ways,geo} from './archipelago.js'
import {ribbon,poseAt} from './roads.js'
import {sights} from './sights.js'
import {observatory} from './observatory.js'
import {passages} from './passages.js'
import {canvas} from './paint.js'
const ink='1b2338',cream='ffefc7',aqua='42fce4',gold='ffb839',rose='ff5b75',steel='4a5964'
const tints=[
 ['5e525a','796061','9e6a58','745669','9d776a'],
 ['789a94','759c86','659188','547987','7c938b'],
 ['417854','397451','719756','5f9663','31664a'],
 ['ffcf77','eca453','e98f56','fbc072','ffcf97']
]
export function atlasTexture(world,compact){
 const side=compact?1024:1536,img=canvas(2*side),c=img.getContext('2d'),R=rng(411)
 for(const area of world.zones){
  const {index:i,region:{x:X,z:Z},u,v}=area
  c.save()
  c.translate(u*side,v*side);c.scale(side/960,side/960)
  c.beginPath();c.rect(0,0,960,960);c.clip()
  c.translate(480-X,480-Z)
  const hues=tints[i-1]
  c.fillStyle='#'+hues[1];c.fillRect(X-480,Z-480,960,960)
  function dab(x,z,a,b,color,rot=0){
   c.fillStyle='#'+color;c.beginPath();c.ellipse(x,z,a,b,rot,0,TAU);c.fill()
  }
  for(let j=0;j<5100;j++){
   const x=X+R()*960-480,z=Z+R()*960-480,y=landHeight(x,z),a=9+R()*35
   const color=y<4?'ecbb86':i===4&&Math.abs(z-Z)<96?'fff2d9':hues[R()*5|0]
   dab(x,z,a,a*.43,color+'a7',R()*3)
  }
  for(let j=0;j<(compact?6200:12800);j++){
   const x=X+R()*946-473,z=Z+R()*946-473
   dab(x,z,1+R()*5,.24+R()*.8,j%2?'51283d2a':'fff6c640',i===4?.2:R()*TAU)
  }
  const network=highways.filter(p=>p.region===i&&!p.raised)
  function stroke(p,offset,width,colour,pattern=[]){
   c.lineWidth=width;c.strokeStyle='#'+colour;c.setLineDash(pattern);c.beginPath()
   for(let j=0;j<p.length;j++){
    const [x,z]=p[j],a=p[Math.max(0,j-1)],b=p[Math.min(p.length-1,j+1)]
    const d=offset/(Math.hypot(b[0]-a[0],b[1]-a[1])||1)
    c.lineTo(x+(b[1]-a[1])*d,z-(b[0]-a[0])*d)
   }
   c.stroke()
  }
  c.lineJoin=c.lineCap='round'
  for(const {p,w} of network){
   stroke(p,0,w*2+(i===2?9:4),i===2?'667283':'94583968')
   stroke(p,0,w*2+(i===2?7:2),['b99484','aeacbe','9c936b','dfa574'][i-1])
  }
  c.lineCap='butt'
  for(const dirt of [1,0])for(const {p,w,kind} of network){
   if(kind!==dirt)continue
   if(kind){
    stroke(p,0,w*2,['874947',null,'9b6542','ca7544'][i-1])
    stroke(p,0,w*1.75,['aa6950',null,'b6814d','e6934e'][i-1])
    for(const b of [-1,1]){
     stroke(p,w*.47*b,1.48,'542b343c')
     stroke(p,w*.8*b,.44,'ffe29777',[8,4,3])
     stroke(p,w*.21*b,.4,'6c413666')
    }
   }else{
    stroke(p,0,w*2,'343546')
    stroke(p,0,w*2-.49,i===2?'44425a':i===4?'67616c':'575463')
    for(const b of [-1,1]){
     stroke(p,(w-.38)*b,.3,'fff3d2')
     stroke(p,w*.48*b,1.45,'28284244')
     if(i===1||i===2)stroke(p,(w+.27)*b,.7,i===1?'ff8b4e':'f64b95',[3,3])
    }
    stroke(p,0,.32,'ffd481',[5,5])
   }
  }
  for(const {p,w,kind,crests} of network){
   if(!kind)for(const [x,z] of [p[0],p.at(-1)])dab(x,z,w+.26,w+.26,i===2?'44425a':'575463')
   if(crests.length){
    const r=ribbon(p)
    for(const crest of crests)for(let k=0;k<3;k++){
     const [x,z,a]=poseAt(r,crest.s-11+3*k)
     const start=[x-Math.sin(a)*1.3,z-Math.cos(a)*1.3]
     stroke([[start[0]-Math.cos(a)*3,start[1]+Math.sin(a)*3],[x,z],[start[0]+Math.cos(a)*3,start[1]-Math.sin(a)*3]],0,1.25,k===1?'ffd238':'ffe6bc')
    }
   }
  }
  for(const [x,z,w,d,h] of area.shadows){
   if(d){
    c.fillStyle='#1f213861';c.beginPath()
    for(const [u,v] of [[w,d],[-w,d],[-w-h*.52,d-h*.37],[-w-h*.52,-d-h*.37],[w-h*.52,-d-h*.37],[w,-d]])c.lineTo(x+u,z+v)
    c.fill()
   }else dab(x-h*.31,z-h*.21,h*.57,w,'17142d55',.61)
  }
  c.restore()
 }
 return img
}

// Paint narrow lines in world space. The coarse atlas still carries tyre
// wear and gravel at distance. Keep the lines out of intersections.
function markings(road,tile){
 const r=ribbon(road.p),w=road.w
 const kind=road.region===2,edge=kind?'e4f1ff':'fff1c9'
 function strip(m,a,b,u,width,col,k){
  const p=(s,offset)=>{
   const [x,z,t]=poseAt(r,s)
   const X=x+Math.cos(t)*(u+offset),Z=z-Math.sin(t)*(u+offset)
   return [X,landHeight(X,Z)+.081,Z]
  }
  m.quad(p(a,-width),p(a,width),p(b,width),p(b,-width),col,k)
 }
 for(let s=0;s<r.length-1;s+=2.5){
  const [x,z,a]=poseAt(r,s+1.25)
  const m=tile(x,z).mid
  const end=Math.min(r.length,s+2.5)
  let cross=false
  for(const side of [-1,1]){
   const offset=side*(w+1.8)
   const q=nearest(x+Math.cos(a)*offset,z-Math.sin(a)*offset)
   if(q.d<q.w+.35){cross=true;continue}
   strip(m,s,end,side*(w-.36),.088,edge,0)
   if(kind&&s%5===0)strip(m,s,end,side*(w+.19),.18,side>0?'fd5180':'36dcd3',14)
  }
  if(!cross&&s%10<5)strip(m,s,end,0,.122,'ffdf93',0)
 }
}

function zone(i,distantLand){
 const region=regions[i],{x:X,z:Z}=region,u=(i-1)%2,v=(i-1)>>1
 const data=new Float32Array(241*241*9),tiles=[],shadows=[]
 for(let j=0;j<=240;j++)for(let k=0;k<=240;k++){
  const x=X+k*4-480,z=Z+j*4-480,y=region.field[j*241+k]
  const dx=(landHeight(x+2,z)-landHeight(x-2,z))*.25,dz=(landHeight(x,z+2)-landHeight(x,z-2))*.25
  const l=clamp(.97-.47*dx-.35*dz-.06*(dx*dx+dz*dz),.48,1.26)
  data.set([x,y,z,l*1.038,l,l*.976,(k/240+u)/2,(j/240+v)/2,13],9*(j*241+k))
 }
 const ground={data,indices:new Uint16Array(400*864),used:0}
 for(let b=0;b<20;b++)for(let a=0;a<20;a++){
  const pts=[],indices=[]
  for(let j=0;j<=12;j++)for(let k=0;k<=12;k++)pts.push(a*12+k+(b*12+j)*241)
  for(let j=0;j<12;j++)for(let k=0;k<12;k++){
   const l=k+j*13
   indices.push(pts[l],pts[l+1],pts[l+13],pts[l+1],pts[l+13],pts[l+14])
  }
  tiles.push({x:X+a*48-456,z:Z+b*48-456,land:Uint16Array.from(indices),distant:distantLand(pts)})
 }
 return {index:i,region,u,v,ground,tiles,shadows}
}

export function outerWorld(distantLand,compact){
 const zones=regions.slice(1).map((_,i)=>zone(i+1,distantLand))
 const tiles=new Map(),R=rng(87413)
 function tile(x,z){
  const a=Math.floor(x/72),b=Math.floor(z/72),key=a+100*b
  if(!tiles.has(key))tiles.set(key,{x:a*72+36,z:b*72+36,geo:new Mesh(),mid:new Mesh(),near:new Mesh(),flora:[]})
  return tiles.get(key)
 }
 function room(x,z,r,pad=1){
  if(landHeight(x,z)<1||crossing(x,z,r+pad))return false
  const q=nearest(x,z)
  return q.d>q.w+r+pad&&!nearBlocks(x,z).some(o=>separation(x,z,o)[2]<r)
 }
 function palm(x,z,i,h,solid=true){
  const w=h*[1.08,.37,.97,1.12,1.4,1.4,.84,.79][i]
  tile(x,z).flora.push({x,y:landHeight(x,z)-.15,z,i,h,w,flip:R()<.5,light:.82+R()*.32})
  if(solid)obstacle(x,z,.42,0,'tree')
  return [x,z,w*.38,0,h]
 }
 for(const {index:i,region,shadows} of zones){
  const {x:X,z:Z}=region
  const point=(a=840)=>[X+(R()-.5)*a,Z+(R()-.5)*a]
  const solid=(x,z,w,d,h)=>{obstacle(x,z,w,d,'wall');shadows.push([x,z,w,d,h])}
  function building(x,z,w,d,h){
   if(!room(x,z,Math.hypot(w,d),2))return
   const y=landHeight(x,z),t=tile(x,z),m=t.geo,n=t.mid
   const wall=i===2?['313454','545376','514162','39516b','6f6f91'][R()*5|0]:i===3?'a26846':i===1?'803f38':'ffd597'
   const neon=[rose,aqua,'8281ff',gold][R()*4|0]
   m.box(x,y+h/2-3,z,w*2,h+6,d*2,wall)
   m.box(x,y+h,z,w*2+.71,.78,d*2+.78,i===2?neon:ink,i===2?5:0)
   if(i===2){
    const high=h>48
    if(high)m.box(x,y+h+2.8,z,1.4,5.2,1.4,steel)
    for(const side of [-1,1]){
     for(let k=3;k<h-1;k+=4.4){
      const color=R()>.61?neon:'c0b486',kind=R()>.52?14:0
      const a=y+k,u=z+(d+.02)*side,v=x+(w+.02)*side
      n.quad([x-w+.8,a,u],[x+w-.8,a,u],[x+w-.8,a+1.68,u],[x-w+.8,a+1.68,u],color,kind)
      n.quad([v,a,z-d+.8],[v,a,z+d-.8],[v,a+1.68,z+d-.8],[v,a+1.68,z-d+.8],color,kind)
     }
     m.box(x+(w-.53)*side,y+h/2,z+(d+.01)*side,.43,h,.34,neon,5)
     for(let k=-w+3.5;k<w-1;k+=4.1)n.box(x+k,y+h/2,z+(d+.08)*side,.71,h,.14,wall)
     for(let k=-d+3.5;k<d-1;k+=4.1)n.box(x+(w+.08)*side,y+h/2,z+k,.14,h,.71,wall)
     const front=z+(d+.42)*side
     n.box(x,y+2.4,front,w*1.79,4.6,.92,ink)
     n.box(x,y+4.88,front,w*1.86,.54,1.9,neon,14)
     for(let k=-w*.78;k<w*.7;k+=3.1)n.box(x+k,y+2.34,front+side*.5,2.64,3.73,.18,'7395ac',2)
    }
   }else{
    const roof=i===3?'28574d':'bd4d30'
    for(const sign of [-1,1]){
     const a=[x-w-1,y+h,z+(d+1)*sign],b=[x+w+1,y+h,z+(d+1)*sign]
     m.quad(a,b,[x+w+1,y+h+3,z],[x-w-1,y+h+3,z],roof)
     for(let k=-w+2;k<w;k+=3)n.box(x+k,y+h-2,z+d*sign,1.45,1.86,.11,'ffd386',14)
    }
    n.box(x,y+1.3,z+d,2.23,4.4,.16,ink)
   }
   solid(x,z,w,d,h)
  }
  sights(i,tile,solid,room)
  if(i===2){
   for(let j=0;j<520;j++){
    const [x,z]=point(728)
    const h=11+R()**1.8*62+24*clamp(1-Math.hypot(x-X,z-Z)/236)
    building(x,z,6+R()*9,6+R()*8,h)
   }
  }else{
   for(const [u,v] of [[-300,-181],[160,245],[80,-306]])for(let k=0;k<28;k++){
    building(X+u+(R()-.5)*130,Z+v+(R()-.5)*109,4+R()*4,4+R()*4,4+R()*6)
   }
  }
  // Place landmarks before their surrounding groves and outcrops.
  decorate(i,tile,room,solid,R)
  for(let j=0;j<[0,680,0,295,404][i];j++){
   const [x,z]=point(900),w=2+R()*7
   if(!room(x,z,w,3))continue
   const m=tile(x,z).geo,y=landHeight(x,z)
   if(i===4&&Math.abs(z-Z)<126)continue
   const h=w*(i===1?.7+R()*1.4:.42+R()*.61)
   m.post(x,y-w*.72,z,w,h+w*.72,i===1?'493e4a':i===3?'506753':'c56941',6,w*.69)
   if(i===4)m.post(x,y+h-.41,z,w*.74,.64,'ffba73',6,w*.64)
   obstacle(x,z,w*.85)
   shadows.push([x,z,w,0,h])
  }
  for(let j=0;j<[0,970,520,3900,410][i];j++){
   const [x,z]=point(890)
   if(!room(x,z,1,3)||i===4&&Math.abs(z-Z)<125)continue
   const tree=i===2?2:i===1?1:i===3?[0,2,3,0][R()*4|0]:2
   shadows.push(palm(x,z,tree,(i===3?9:6)+R()*(i===3?14:7)))
  }
  for(const road of highways.filter(p=>p.region===i&&!p.raised)){
   const {p,w,kind}=road
   if(!kind)markings(road,tile)
   for(let j=3;j<p.length-3;j+=3){
    const [x,z]=p[j],[u,v]=p[j+1],a=Math.atan2(u-x,v-z)
    for(const side of [-1,1]){
     const r=(w+1.42)*side,X=x+Math.cos(a)*r,Z=z-Math.sin(a)*r
     if(!room(X,Z,.23,.07))continue
     const y=height(X,Z),t=tile(X,Z)
     if(i===2&&j%9===3){
      const m=t.mid
      m.box(X,y+3.8,Z,.16,8.7,.16,ink)
      m.box(X,y+8.1,Z,1,.54,1,side===1?rose:aqua,5)
     }else if(!kind||j%2){
      t.near.box(X,y+.36,Z,.24,1.4,.24,kind?'6b3928':cream)
      t.near.box(X,y+.87,Z,.26,.25,.26,i===2?rose:i===1?'ff4e27':gold,5)
     }
     if(i===3&&room(X,Z,.3,.5))palm(X,Z,j%2?5:4,1.7+R()*1.3,false)
    }
   }
   if(road.crests.length){
    const line=ribbon(p)
    for(const {s} of road.crests){
     const [x,z,a]=poseAt(line,s)
     for(const side of [-1,1]){
      const X=x+Math.cos(a)*side*(w+.8),Z=z-Math.sin(a)*side*(w+.8),y=height(X,Z)
      const m=tile(X,Z).mid
      m.box(X,y+2,Z,.12,6,.12,cream)
      m.box(X,y+4,Z,1.1,2.5,1.1,'ff4217',5)
     }
    }
   }
  }
 }
 bridges(tile,compact)
 passages(tile)
 const fantasy=floating()
 for(const t of tiles.values())for(const key of ['geo','mid','near'])t[key].seal()
 return {zones,tiles:[...tiles.values()],fantasy}
}

function decorate(i,tile,room,solid,R){
 const spot=(u,v)=>{
  const [x,z]=geo(i,u,v),y=landHeight(x,z)
  return [x,z,y,tile(x,z).geo]
 }
 if(i===1){
  // Basalt cone with a glowing inner lip. Sides slope below the summit road.
  const [x,z,y,m]=spot(72,-26)
  for(let j=0;j<32;j++){
   const pt=(k,r,h)=>[x+Math.sin(k*TAU/32)*r,y+h+(r===31?4*Math.sin(k*7.1):0),z+Math.cos(k*TAU/32)*r]
   const col=j%5===1?'ac4031':j%2?'514153':'5c4c5a'
   m.quad(pt(j,63,-28),pt(j+1,63,-28),pt(j+1,31,81),pt(j,31,81),col)
   m.quad(pt(j,31,81),pt(j+1,31,81),pt(j+1,24,76),pt(j,24,76),'ff5b17',5)
   m.tri(pt(j,24,76),pt(j+1,24,76),[x,y+74,z],'ff8e00',5)
   m.rod(pt(j,31,81),pt(j+1,31,81),1.05,'ff8930',5)
   if(j%3===1){
    const foot=pt(j+.49,54,14)
    m.tri(foot,pt(j+1,31,81),pt(j,31,81),'fb4215',5)
    m.rod(foot,pt(j+.485,32,80),.58,'ff9e28',5)
   }
  }
  obstacle(x,z,54)
  const [u,v,h,dish]=spot(-231,174)
  dish.post(u,h-8,v,13,21,'f5e6d9',16,11)
  dish.post(u,h+12,v,11,1.2,rose,16,11,5)
  for(let j=0;j<12;j++)dish.post(u,h+13+j*.9,v,Math.sqrt(121-j*j*.81),1,'dcd6d5',16,Math.sqrt(Math.max(0,121-(j+1)**2*.81)))
  dish.box(u,h+18,v-6,4.1,12,11,ink)
  dish.box(u,h+23,v-8,3,3,8,aqua,5)
  obstacle(u,v,13)
  for(let b of [-1,1]){
   const [u,v,h,m]=spot(351+b*15,-118-b*5)
   m.post(u,h-11,v,5,34,'8a5a48',6,3)
   obstacle(u,v,4.6)
   m.rod([u,h+19,v],[351,landHeight(351,1322)+27,1322],3.7,'995d42')
  }
 }else if(i===2){
  const [x,z,y,m]=spot(290,317)
  for(let b of [-1,1])for(const d of [-1,1]){
   m.rod([x+18*b,y-6,z+d*7],[x,y+40,z+d*2],1.24,cream)
   obstacle(x+15*b,z+d*6.2,1.46)
  }
  for(let j=0;j<32;j++){
   const P=(a,d)=>[x+Math.cos(a*TAU/32)*34,y+40+Math.sin(a*TAU/32)*34,z+d]
   for(const d of [-2,2])m.rod(P(j,d),P(j+1,d),.63,d>0?rose:aqua,5)
   if(j%2===0){
    m.rod(P(j,-2),[x,y+40,z],.2,cream)
    const [u,v]=P(j,0)
    m.box(u,v-1.2,z,3.8,3.25,3.6,[gold,rose,aqua,'818cff'][j/2%4],5)
    m.box(u,v-.8,z,3.9,1.39,3.7,ink)
   }
  }
  m.post(x,y+39,z,4,3,gold,12,4,5)
  // Rooftop spires and colour bands are visible from the causeway.
  for(let [u,v,s,c] of [[-86,64,135,rose],[55,-41,162,aqua],[183,65,124,'9878ff']]){
   const [x,z,y,m]=spot(u,v)
   m.box(x,y+s*.5,z,27,s,24,'272d50')
   for(const d of [-1,1])m.box(x+d*12,y+s*.5,z,1.25,s,24.5,c,5)
   m.post(x,y+s,z,14,19,ink,8,5)
   m.post(x,y+s+19,z,3,29,c,8,0,5)
   for(let k=0;k<6;k++)m.box(x,y+s-k*3,z,28,.8,25,c,5)
   solid(x,z,13.5,12,s)
  }
  const rail=ribbon(ways.metro.p)
  for(let s=0;s<rail.length-8;s+=8){
   const p=t=>{const [x,z,a]=poseAt(rail,t);return [x+Math.cos(a)*11,17.8,z-Math.sin(a)*11]}
   const a=p(s),b=p(s+8),m=tile(a[0],a[2]).geo
   m.rod(a,b,2.4,'425078')
   m.rod([a[0],19.8,a[2]],[b[0],19.8,b[2]],.39,'ffb433',5)
   if(s%40===0&&room(a[0],a[2],1)){
    m.post(a[0],-1,a[2],1.34,18.8,'9ea0b9',6)
    obstacle(a[0],a[2],1.34)
   }
  }
  for(const [u,v] of [[119,-254],[0,-265],[-89,-270]]){
   const [x,z,y,m]=spot(u,v)
   for(let k=0;k<9;k++){
    const a=x+k%3*4,b=y+1.73+3.44*(k/3|0)
    if(room(a,z,7)){
     m.box(a,b,z,3.97,3.42,12,[rose,steel,gold][(k*7+Math.floor(k/3))%3])
     if(k<3)obstacle(a,z,2,6)
    }
   }
  }
 }else if(i===3){
  // A curtain of water below a stepped ruined aqueduct.
  const [x,z,y,m]=spot(-140,49)
  m.post(x,y-23,z,16,52,'465650',9,13)
  m.post(x,y+28,z,13,2,'53894a',9,14)
  for(let j=-7;j<=7;j++){
   const v=z+j*1.47
   m.quad([x-20,y-6,v],[x-20,y-6,v+1.5],[x-13,y+31,v+1.5],[x-13,y+31,v],j%2?'98f7ec':'6bd5e3',16)
  }
  obstacle(x,z,18)
  for(let d=0;d<2;d++)for(let j=-2;j<=2;j++){
   const [u,v,h,n]=spot(136+j*12,242+36*(d?1:-1))
   if(!room(u,v,3.2))continue
   const top=landHeight(136-1440,242)+19-3*d
   n.post(u,h-6,v,2.4,top-h+6,'d7b99a',8,1.81)
   n.box(u,top,v,5.37,1.8,5.37,'ddc6a8')
   if(j<2&&!(d&&j===1)){
    n.box(u+6,top+1.4,v,12.2,2.6,4.7,'b49879')
    n.box(u+6,top+3,v,12.2,.88,5.1,'679646')
   }
   obstacle(u,v,2.5)
  }
 }else{
  for(const [a,b] of [[-261,46],[284,207],[224,304],[-275,-272]]){
   const [x,z,y,m]=spot(a,b)
   if(!room(x,z,8))continue
   const h=25+R()*39
   m.post(x,y-9,z,12,h+9,'b95432',7,7)
   m.post(x,y+h-4,z,8.7,3,'ffcc8c',7,9)
   m.post(x,y+h-1,z,10,5,'d9733e',7,11)
   obstacle(x,z,11)
  }
  for(let x=-360;x<378;x+=16)for(let b of [-1,1]){
   const z=-1440+28+b*11
   if(!room(x,z,.37))continue
   const y=height(x,z),m=tile(x,z).mid
   m.box(x,y+.5,z,.17,1.33,.17,steel)
   m.box(x,y+1.26,z,.54,.31,.54,b<0?rose:aqua,5)
  }
  for(let k=0;k<18;k++){
   const [x,z,y,m]=spot(-280+28*k,-164+Math.cos(k)*8)
   if(!room(x,z,6))continue
   m.post(x,y-2,z,.56,24,cream,6,.32)
   for(let b=0;b<3;b++){
    const a=b*TAU/3+k*.46
    m.tri([x,y+22,z],[x+12*Math.sin(a),y+22+12*Math.cos(a),z-1],[x+5*Math.sin(a+.36),y+22+5*Math.cos(a+.36),z],cream)
   }
   obstacle(x,z,.6)
  }
 }
}

function bridges(tile,compact){
 for(const b of links){
  const {dx,dz,w,length:L}=b,step=L/Math.ceil(L/5),tunnel=b.span==='tunnel'
  const P=(s,d=0,h=0)=>{
   const x=b.x+s*dx+d*dz,z=b.z+s*dz-d*dx
   return [x,height(x,z)+h+.087,z]
  }
  for(let j=0;j<Math.round(L/step);j++){
   const s=j*step,e=s+step,q=P(s),t=tile(q[0],q[2]),m=t.geo,n=t.mid
   const strip=(x,d,h,c,k)=>m.quad(P(s,x,h),P(e,x,h),P(e,x+d,h),P(s,x+d,h),c,k)
   strip(-w,2*w,0,tunnel?'303049':'515567',15)
   if(j%2===0)strip(-.18,.36,.038,'fff09e',5)
   if(s<12||e>L-12)continue
   for(const side of [-1,1]){
    const d=w*side
    strip(d*.89-.16,.32,.045,tunnel?aqua:cream,5)
    m.quad(P(s,d,-2),P(e,d,-2),P(e,d,.73),P(s,d,.73),tunnel?ink:'c3c7ce')
    if(!tunnel){
     m.quad(P(s,d,.68),P(e,d,.68),P(e,d,1),P(s,d,1),j%2?cream:'fe713f',14)
     if(j%10===5){
      const [x,y,z]=P(s,d)
      m.post(x,-2,z,1.4,y+2,steel,6)
      n.box(x,y+2.7,z,.16,5.4,.16,steel)
      n.box(x,y+5.45,z,1.1,.45,1.1,cream,5)
     }
     const count=L>900?4:2,span=(L-80)/count
     const wire=(v)=>P(v,d,3.4+24*(2*((v-40)/span%1)-1)**2)
     if(s>=40&&e<L-40){
      m.rod(wire(s),wire(e),.22,'e6634b')
      if(j%3===0)n.rod(P(s,d,.68),wire(s),.082,cream)
      if(Math.floor((s-40)/span)!==Math.floor((e-40)/span)||s<40+step){
       const [x,y,z]=P(s,d)
       m.box(x,y+14,z,2,31,2,'d65b42')
       m.box(x,y+29.6,z,2.05,.8,2.05,gold,5)
       if(side<0)m.rod(P(s,-w,25),P(s,w,25),1.14,'d65b42')
      }
     }
    }else if(s>56&&e<L-49){
     m.quad(P(s,d,.7),P(e,d,.7),P(e,d,10),P(s,d,10),'044566',16,undefined,'32a6b6')
     m.quad(P(s,d,10),P(e,d,10),P(e,0,12),P(s,0,12),'076186',16,undefined,'58c7cd')
     if(j%3===0){
      m.rod(P(s,d,.7),P(s,d,10),.24,ink)
      m.rod(P(s,d,10),P(s,0,12),.24,cream,5)
      m.rod(P(s,d,.8),P(s,d,3),.15,aqua,5)
     }
     if(j%2===0){
      const x=d*.986,h=4+1.5*Math.sin(j*.7+side)
      n.tri(P(s,x,h-.5),P(s,x,h+.5),P(s+2,x,h),ink)
      n.tri(P(s-1,x,h-.51),P(s-1,x,h+.65),P(s+.45,x,h),ink)
     }
    }
   }
  }
 }
}

function floating(){
 const list=[]
 let m
 const P=(s,d=0,h=0)=>{
  const [x,z,a]=poseAt(skyway,s)
  return [x+d*Math.cos(a),skyHeight(s)+h,z-d*Math.sin(a)]
 }
 for(let k=0;k<skyway.length;k+=2){
  if(k%60===0){m=new Mesh();list.push({s:k,m})}
  const e=Math.min(skyway.length,k+2),w=skyway.w
  m.quad(P(k,-w),P(e,-w),P(e,w),P(k,w),k%60===0?'b56ce3':'543475',15)
  for(const b of [-1,1]){
   const x=b*w
   m.quad(P(k,x,.65),P(e,x,.65),P(e,x,-1.2),P(k,x,-1.2),'771cc8')
   m.quad(P(k,x,.06),P(e,x,.06),P(e,x-.49*b,.06),P(k,x-.49*b,.06),'db8bff',5)
   if(k%8===0)m.rod(P(k,x,.7),P(k+6,x,.7),.12,gold,5)
   if(skyCrests.some(s=>s-k>=0&&s-k<10)&&k%4===0)m.rod(P(k,x,.13),P(k+2,0,.13),.36,gold,5)
  }
 }
 for(const item of list)item.m.seal()
 // Keep every part of the last loop clear of the podium, including
 // the troughs between the final rings and the service lane.
 const island=new Mesh(),y=Math.min(...skyway.s.filter(s=>s>766).map(skyHeight))-5
 for(const [x,z,r,h] of [[-899,-718,144,y],[-1029,-489,69,107],[-691,-853,47,91],[-717,-552,45,134]]){
  island.post(x,h-84,z,3,73,'4e3170',11,r)
  island.post(x,h-11,z,r,11,'ac6197',11,r*.98)
  island.post(x,h,z,r,.62,'5da787',11,r*.98)
  for(let i=0;i<22;i++){
   const a=i*2.4,u=x+r*.67*Math.sin(a),v=z+r*.69*Math.cos(a)
   if(x===-899&&(i>8||(skySurface(u,v)?.d??Infinity)<12))continue
   island.post(u,h,v,2.1,6+i*.83,'7b53bf',6,.04,5)
  }
 }
 const clock=observatory(island,y)
 return {list,island:island.seal(),clock}
}
