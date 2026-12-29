// Static meshes share the island's tile culling and detail levels. Everything
// here, including the two discoveries, is built once when the island opens.
import {height,nearest,nearBlocks,separation,paths,firstTrail,TAU,rng} from './island.js'
import {tint,blend} from './mesh.js'
import {trailRoads,poseAt,ribbon,project} from './roads.js'
import {trails} from './trails.js'

const ivory='fff2c7',sun='ffbb25',coral='ec4724',ink='382c3b',teal='047972',aqua='59ffdc'
export function backcountry(tile,foundation,shadows){
 const rand=rng(48749)
 function clear(x,z,r,pad=0){
  const q=nearest(x,z)
  return q.d>q.w+r+pad&&!nearBlocks(x,z).some(o=>separation(x,z,o)[2]<r)
 }
 function edge(road,s,u){
  const [x,z,a]=poseAt(road,s)
  return [x+Math.cos(a)*u,z-Math.sin(a)*u,a]
 }
 // Flexible markers. Gold chevrons frame the lips from either side, while
 // the teal compass diamonds are reserved for uncharted branches.
 function sail(road,s,width,side,type){
  const [x,z,a]=edge(road,s,(width+.86)*side)
  const y=height(x,z),t=tile(x,z),m=t.mid
  const jump=type==='jump',fork=type==='fork'
  const h=jump?5.55:fork?3.65:5.95,w=fork?1.27:1.55
  const col=fork?teal:jump?coral:ink
  const P=(u,v,d=0)=>[x+Math.cos(a)*side*u*w+Math.sin(a)*d,y+v*h,z-Math.sin(a)*side*u*w+Math.cos(a)*d]
  m.post(x,y-.38,z,.077,h+.55,ink,5)
  m.post(x,y+.18,z,.132,.91,ivory,5)
  m.post(x,y+.48,z,.14,.29,col,5)
  m.quad(P(0,.29),P(.9,.39),P(1,1),P(0,1),col)
  m.tri(P(0,.29),P(.9,.39),P(.48,.23),fork?aqua:sun)
  for(const d of [-.018,.018]){
   const p=(u,v)=>P(u,v,d)
   m.quad(p(0,.947),p(.99,.947),p(1,1),p(0,1),fork?aqua:sun,5)
   if(fork){
    m.quad(p(.47,.46),p(.85,.66),p(.47,.86),p(.11,.66),ivory,5)
    m.quad(P(.47,.56,d*2),P(.66,.66,d*2),P(.47,.76,d*2),P(.29,.66,d*2),teal)
   }else for(const v of [.46,.66]){
    for(const k of [.07,.87])m.quad(p(k,v),p(.47,v+.116),p(.47,v+.21),p(k,v+.094),v<.5?sun:ivory,5)
   }
  }
  shadows.push([x,z,.51,.42,h,'tree'])
 }
 function bunting(road,s,d,h,colors){
  const a=edge(road,s,-d),b=edge(road,s,d)
  const y=height(a[0],a[1])+h,H=height(b[0],b[1])+h
  const pos=(i,dy)=>{const k=i/13;return [a[0]+(b[0]-a[0])*k,y+(H-y)*k-.97*Math.sin(k*Math.PI)+dy,a[1]+(b[1]-a[1])*k]}
  const m=tile(a[0],a[1]).mid
  for(let i=0;i<13;i++){
   m.quad(pos(i,.052),pos(i+1,.052),pos(i+1,0),pos(i,0),ink)
   m.tri(pos(i+.09,0),pos(i+.91,0),pos(i+.48,-.89),colors[i%colors.length],5)
  }
 }
 // Put chevrons outside the corner, facing the approach. The curve and
 // the speed warning in the HUD share the very same centre and direction.
 function bendBoards(road,w,{s,side}){
  for(const d of [-4,2.8,9.6]){
   const [x,z,a]=edge(road,s+d,-side*(w+1.95))
   if(!clear(x,z,1.19,.24))continue
   const m=tile(x,z).mid,y=height(x,z)
   const b=a-side*.75,dx=Math.cos(b),dz=-Math.sin(b)
   const P=(u,v,f=0)=>[x+u*dx+f*dz,y+v,z+u*dz-f*dx]
   const B=(r,h,c,f)=>m.quad(P(-r,1.63-h,f),P(r,1.63-h,f),P(r,1.63+h,f),P(-r,1.63+h,f),c)
   m.post(x,y-.26,z,.077,1.14,ink,4)
   B(1.03,.78,ivory,0);B(.96,.7,ink,.025)
   for(const u of [-.42,.42]){
    for(const v of [-.55,.55]){
     m.quad(P(u-.44*side,1.63+v,.053),P(u+.06*side,1.63,.053),
       P(u+.52*side,1.63,.053),P(u+.02*side,1.63+v,.053),sun,5)
    }
   }
   shadows.push([x,z,.66,.45,2,'tree'])
  }
 }
 function posts(road,w,fork){
  let last=0
  for(let i=0;i<road.length-5;i+=fork?9:7.3){
   for(const side of [-1,1]){
    const [x,z,a]=edge(road,i,(w+.53+rand()*.36)*side)
    if(!clear(x,z,.28))continue
    const y=height(x,z),m=tile(x,z).near
    if(!(last%2)){
     const p=(u,v)=>[x+u*Math.cos(a),y+v,z-u*Math.sin(a)]
     m.quad(p(-.12,-.18),p(.12,-.18),p(.12,.75),p(-.12,.75),'713b2e')
     m.quad(p(-.13,.75),p(.13,.75),p(.13,1.12),p(-.13,1.12),fork?aqua:sun,5)
     m.quad([x-.08,y-.16,z-.09],[x+.08,y-.16,z+.09],[x+.08,y+.75,z+.09],[x-.08,y+.75,z-.09],'995039')
    }
    const r=.22+rand()*.41
    m.tri([x-r,y-.13,z],[x+r,y-.13,z],[x,y+r*.57,z-r*.3],'b45c3d')
    m.tri([x-r,y-.13,z],[x,y+r*.57,z-r*.3],[x,y-.13,z-r],'edaf74')
   }
   last++
  }
 }
 for(const [i,road] of trailRoads.entries()){
  const spec=trails[i],w=spec.width,spur=ribbon(paths[firstTrail+i*2+1].p)
  for(const side of [-1,1]){
   sail(road,13,w,side,'start')
   sail(road,road.length-13,w,side,'start')
   for(const s of road.crests)sail(road,s,w+.4,side,'jump')
   for(const s of [8,spur.length-8])sail(spur,s,3.12,side,'fork')
  }
  for(const s of [13,road.length-13])bunting(road,s,w+.86,5.93,[coral,ivory,sun,teal])
  posts(road,w,false);posts(spur,3.1,true)
  for(const turn of road.bends)bendBoards(road,w,turn)
  for(const [x,z] of spec.rollers){
   const s=project(road,x,z).s
   for(const sign of [-1,1]){
    const [u,v]=edge(road,s,(w+1.25)*sign)
    if(!clear(u,v,.35))continue
    const y=height(u,v),m=tile(u,v).mid
    m.post(u,y-.32,v,.088,2.48,ink,4)
    m.tri([u,y+2.21,v],[u,y+1.44,v],[u+1.38,y+1.97,v+.6],sun,5)
   }
  }
 }
 // Broken sandstone shelves, capped with pale bands of softer limestone.
 function crag(x,z,r,h,shade=false){
  if(!clear(x,z,r,1.6))return
  const m=tile(x,z).geo,y=height(x,z),phase=rand()*TAU
  const A=shade?'513e55':'a44833',B=shade?'92738b':'d26b3e',C=shade?'d09380':'ed9957'
  const cut=.22+.47*(1+Math.cos(phase))*.5,cap=.49+.46*Math.abs(Math.sin(x))
  const slope=Math.cos(z*5)*.22,drift=Math.sin(phase)*.32
  const ring=(level,size)=>Array.from({length:7},(_,j)=>{
   const a=phase+TAU*j/7,u=r*size*(.86+.14*Math.sin(17*j+x))
   const edge=(Math.cos(j*7+z)*.083+Math.sin(a)*slope)*Math.max(level,0)
   return [x+u*Math.sin(a)+level*r*drift,y+(level+edge)*h,z+u*Math.cos(a)+level*r*slope]
  })
  let base=ring(-.62,1.22)
  for(const [level,size,color] of [[cut,.9,A],[cut+.04,.89,C],[cut+.14,cap+.05,B],[.95,cap,B]]){
   const top=ring(level,size)
   for(let j=0;j<7;j++){
    const k=(j+1)%7,light=.88+.25*Math.sin(phase+(j+.51)*TAU/7)
    m.quad(base[j],base[k],top[k],top[j],tint(color,light*.86),0,undefined,tint(color,light*1.12))
    if(level>.9)m.tri(top[j],top[k],[x+r*drift,y+h,z+r*slope],tint(C,.99+rand()*.1))
    if(level===cut&&j%2){
     const a=top[j],b=top[k]
     const crack=(t,d)=>[a[0]+(b[0]-a[0])*t+.025*Math.sin(phase+j*TAU/7),a[1]+(b[1]-a[1])*t-d*h,a[2]+(b[2]-a[2])*t+.025*Math.cos(phase+j*TAU/7)]
     tile(x,z).near.tri(crack(.31,0),crack(.47,0),crack(.51,.32),tint(A,light*.56))
    }
   }
   base=top
  }
  foundation(x,z,r*.87,0,h)
 }
 const canyon=trailRoads[1]
 for(let s=17;s<canyon.length-10;s+=9.2){
  for(const side of [-1,1]){
   const r=2.1+rand()*3.62
   const [x,z]=edge(canyon,s,(r+7.6+rand()*4.2)*side)
   if(Math.hypot(x+75,z+200)<26||rand()<.23)continue
   const high=s>120&&s<454?1:.56
   crag(x,z,r,high*(4.6+rand()*9.9))
  }
 }
 for(let j=0;j<22;j++){
  const [x,z]=edge(trailRoads[0],146+j*9,(j%4?1:-1)*(11+rand()*4))
  crag(x,z,1.8+rand()*3.4,2+rand()*5)
 }

 // Prism Hollow. A basalt tunnel with different coloured facets on its two
 // faces. Keep a clear span for the coupe, the suspension and the camera.
 const [cx,cz]=trails[1].hideaway,cy=height(cx,cz),cave=tile(cx,cz)
 function prism(x,z,h,r,lean,phase){
  const y=height(x,z),m=tile(x,z).mid
  const light=['98fff2','48f0f3','199edd','3964ba','688be9','6dffd8']
  const point=(i,t)=>[x+Math.sin(i*TAU/6+phase)*r+t*lean,y-.6+h*t,z+Math.cos(i*TAU/6+phase)*r]
  const tip=[x+lean*1.26,y+h,z-.18*r]
  for(let j=0;j<6;j++){
   const col=light[(j+Math.floor(phase*5))%6]
   m.quad(point(j,0),point(j+1,0),point(j+1,.74),point(j,.74),tint(col,.43),0,undefined,col)
   m.tri(point(j,.74),point(j+1,.74),tip,blend(col,ivory,j%2?.32:.08),5)
  }
  if(r>.6)foundation(x,z,r*.88,0,h)
 }
 for(const side of [-1,1]){
  for(let j=-2;j<=2;j++){
   const z=cz+j*7
   crag(cx+side*(11.5+Math.abs(j)*.98),z,5.45,j===0?14:10+rand()*3,true)
   const x=cx+side*(6.66+rand())
   if(!clear(x,z,1.1,.79))continue
   prism(x,z,3.8+rand()*4.3,.99,side*.68,rand())
   prism(x+.35,z-1.37,1.6+rand()*2.5,.64,-side*.63,rand())
   prism(x-.28,z+1.25,1.35+rand()*2.42,.53,-side*.5,rand())
  }
 }
 const slab=cave.geo
 for(let i=0;i<12;i++){
  const P=(j,r,d)=>[cx+Math.cos(j*Math.PI/12)*r,cy+3.6+Math.sin(j*Math.PI/12)*r,cz+d]
  const j=i+1,r=11.5
  for(const face of [-4,4]){
   slab.quad(P(i,7.65,face),P(j,7.65,face),P(j,r,face),P(i,r,face),i%2?'8d6677':'a16d6d')
   slab.quad(P(i,7.6,face*1.01),P(j,7.6,face*1.01),P(j,8.1,face*1.01),P(i,8.1,face*1.01),'623d58')
   if(i>1&&i<10){
    const tip=P(i+.5,6.61-rand(),face)
    slab.tri(P(i+.15,7.67,face),P(i+.88,7.67,face),tip,'2492ba')
    slab.tri(P(i+.67,7.67,face*1.04),P(i+.88,7.67,face*1.04),tip,aqua,5)
   }
  }
  slab.quad(P(i,7.65,-4),P(j,7.65,-4),P(j,7.65,4),P(i,7.65,4),'403455')
  slab.quad(P(i,11.5,-4),P(j,11.5,-4),P(j,11.5,4),P(i,11.5,4),'e6a174')
 }
 shadows.push([cx,cz,8,4.2,4.5,'rect'])
 // Tethered festival balloons. The lobes have alternating sunlit gores
 // and a diamond band. Rope and basket details disappear on distant tiles.
 function balloon(x,z,r,rise,palette){
  const t=tile(x,z),m=t.geo,n=t.mid
  const y=height(x,z)+rise,H=y+r*2.12
  const shape=[[0,.17],[.37,.42],[.93,.82],[1.3,.975],[1.54,1],[1.83,.93],[2.11,.74],[2.31,.46],[2.4,.18],[2.42,0]]
  const pos=(i,j)=>{
   const a=TAU*i/16,[h,w]=shape[j]
   return [x+Math.cos(a)*r*w,y+h*r,z+Math.sin(a)*r*w]
  }
  for(let i=0;i<16;i++){
   const a=TAU*(i+.5)/16
   for(let j=0;j<shape.length-1;j++){
    const light=.88+.22*Math.cos(a-.55)+j*.026
    const col=j===0||j===6?palette[2]:j===3||j===4?palette[1]:palette[i%2?0:1]
    const p=pos(i,j),q=pos(i+1,j),u=pos(i+1,j+1),v=pos(i,j+1)
    m.quad(p,q,u,v,tint(col,light*.86),0,undefined,tint(col,light))
    if(j===3||j===4){
      const b=pos(i,4),c=pos(i+1,4),tip=pos(i+.5,j===3?3:5)
      for(const p of [b,c,tip]){p[0]+=.055*Math.cos(a);p[2]+=.055*Math.sin(a)}
      m.tri(b,c,tip,tint(palette[2],light))
    }
   }
  }
  n.post(x,y-.39,z,.18*r,.53,ink)
  n.box(x,y-2.1,z,1.51,1.36,1.47,'aa552e')
  n.box(x,y-1.58,z,1.62,.24,1.57,'ffb34d')
  n.box(x,y-.54,z,.63,.52,.68,'ffcb27',5)
  for(const s of [-1,1])for(const d of [-1,1]){
    n.rod([x+s*.71,y-1.48,z+d*.69],[x+s*r*.13,y,z+d*r*.13],.038,ink)
    const X=x+s*2.6,Z=z+d*2.45,Y=height(X,Z)
    n.rod([X,Y,Z],[x,y-.08,z],.042,'835338')
  }
  shadows.push([x,z,r*.88,r*.71,H-height(x,z),'tree'])
 }
 balloon(258,-209,6.68,5.6,[coral,ivory,sun])
 balloon(232,-211,4.8,4.1,[teal,ivory,'f45b29'])
 balloon(275,-250,4.18,9.1,['803d82','ffc54d',ivory])
 const greens=rng(60733)
 function plant(x,z,i,h,w){
  if(!clear(x,z,.8,.58))return
  tile(x,z).flora.push({x,z,i,h,w,y:height(x,z)-.16,flip:greens()<.5,light:.79+.36*greens()})
  if(i!==5)shadows.push([x,z,w*.41,w*.17,h*.74,'tree'])
 }
 const grove=ribbon(paths[firstTrail+1].p)
 for(let n=0;n<238;n++){
   const [x,z]=edge(canyon,greens()*canyon.length,(greens()<.5?1:-1)*(5.78+greens()*10))
   const k=greens()*1.55
   plant(x,z,greens()<.73?6:5,k+.66,k+.74)
 }
 for(let n=0;n<155;n++){
   const line=n<88?grove:trailRoads[0]
   const [x,z]=edge(line,greens()*line.length,(greens()<.5?1:-1)*(5.6+greens()*12))
   const k=greens()*.91
   plant(x,z,greens()<.54?4:5,k+.84,1.53+k*1.74)
 }
 // Frame the picnic meadow with cypresses and olive trees, leaving a
 // clear sight line from the approach to the tethered balloon baskets.
 for(const [x,z,i,h] of [[220,-218,1,10],[224,-210,3,7],[239,-196,1,11],[247,-199,1,8],
    [267,-201,3,9],[274,-207,1,11],[270,-210,1,8],[290,-223,3,9],[252,-241,3,8],
    [231,-251,1,8],[236,-250,1,10],[293,-258,3,6],[243,-244,1,7],[281,-257,3,5]]){
  if(clear(x,z,.47,3.4)){
   plant(x,z,i,h,h*(i===1?.32:1))
   foundation(x,z,.36,0,h,'tree')
  }
 }
 for(const s of [47,96]){
   bunting(grove,s,5.56,5.45,[coral,sun,ivory,teal])
   for(const side of [-1,1]){
    const [x,z]=edge(grove,s,5.56*side)
    tile(x,z).mid.post(x,height(x,z)-.3,z,.109,5.85,ink,5)
   }
 }
}
