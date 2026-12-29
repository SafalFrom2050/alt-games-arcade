// Isola di Sole. World coordinates are metres east and north.
import {trails} from './trails.js'
import {highways,links,regions,regionAt,launches,ways,secretWay} from './archipelago.js'
export const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t
export const smooth=t=>(t=clamp(t),t*t*(3-2*t)), wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export const start=[320,-210], coast=[
 [220,-345],[286,-318],[317,-277],[320,-210],[320,-147],[316,-107],[299,-72],[272,-31],[266,0],[280,41],[311,80],[323,116],[320,153],[300,213],[246,265],[155,287],[80,320],[-10,373],[-125,387],[-210,363],[-311,317],[-363,226],[-354,143],[-406,48],[-407,-65],[-365,-146],[-305,-193],[-265,-262],[-181,-337],[-70,-377],[27,-352],[123,-349],[220,-345],[286,-318]]
const routes=[
 [coast,5.85,0],
 [[[316,-107],[265,-114],[180,-161],[126,-167],[55,-125],[-32,-93],[-104,-109],[-186,-162],[-242,-185],[-305,-193]],5,0],
 [[[266,0],[228,19],[147,15],[80,46],[14,111],[-48,159],[-117,172],[-244,127],[-290,130],[-354,143]],4.65,0],
 [[[27,-352],[52,-293],[20,-236],[9,-187],[55,-125],[106,-57],[80,46],[112,112],[172,162],[155,287]],4.3,0],
 [[[-210,363],[-209,292],[-128,268],[-98,224],[-117,172],[-118,115],[-66,55],[-32,-93]],4.25,0],
 [[[-181,-337],[-173,-268],[-186,-162],[-232,-93],[-288,-32],[-288,50],[-244,127]],4.3,0],
 [[[300,213],[238,193],[172,162],[80,188],[-15,245],[-10,373]],4,1],
 [[[-66,55],[-155,64],[-211,14],[-288,-32],[-407,-65]],3.9,1],
 [[[220,-345],[200,-280],[126,-167]],3.6,1],
 [[[299,-72],[198,-41],[147,15]],4,1],
 [[[112,112],[48,102],[-33,23],[-104,-109]],3.6,1],
 // Old quarry track, extended around Copper Point to rejoin the south coast.
 [[[-265,-262],[-307,-320],[-350,-335],[-377,-335],[-392,-349],
   [-377,-370],[-348,-380],[-312,-377],[-266,-368],[-222,-365],[-198,-353],[-181,-337]],4,1]
]
export function spline(points){
 const out=[]
 for(let j=0;j<points.length-1;j++){
  let a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(points.length-1,j+2)]
  const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/3.3)
  for(let i=0;i<n;i++){let t=i/n
   out.push([0,1].map(k=>b[k]+.5*t*((c[k]-a[k])+t*((2*a[k]-5*b[k]+4*c[k]-d[k])+t*(-a[k]+3*b[k]-3*c[k]+d[k])))))
  }
 }
 out.push(points.at(-1));return out
}
export const paths=routes.map(([way,w,kind])=>({p:spline(way),w,kind})),segments=[]
export const firstTrail=paths.length
for(const [i,t] of trails.entries()){
 paths.push({p:spline(t.way),w:t.width,kind:1,trail:i})
 paths.push({p:spline(t.fork),w:3.1,kind:1,trail:i,fork:true})
}
export const firstOuter=paths.length
const bins=new Map(),block=new Map(),key=(x,z)=>Math.floor(x/25)*1000+Math.floor(z/25)
function insert(map,x,z,o,r){
 for(let a=Math.floor((x-r)/25);a<=Math.floor((x+r)/25);a++)
 for(let b=Math.floor((z-r)/25);b<=Math.floor((z+r)/25);b++){
   const k=a*1000+b;if(!map.has(k))map.set(k,[]);map.get(k).push(o)
 }
}
function register(route,{p,w,kind}){
 let s=0
 for(let i=0;i<p.length-1;i++){
  let [x,z]=p[i],dx=p[i+1][0]-x,dz=p[i+1][1]-z,l=Math.hypot(dx,dz)
  if(l<.02)continue
  const seg={x,z,dx:dx/l,dz:dz/l,l,w,s,route,kind};segments.push(seg)
  insert(bins,x,z,seg,27);s+=l
 }
 return s
}
for(const [route,path] of paths.entries())register(route,path)
export function nearest(x,z,all=false,subset=''){
 let best=1e9,win=null,u=0
 for(let a of (all?segments:bins.get(key(x,z))||[])){
  if(subset==='roads'&&a.route>=firstTrail)break
  if(subset==='trails'&&(a.route<firstTrail||a.route>=firstOuter))continue
  if(subset==='land'&&(paths[a.route].span||paths[a.route].raised))continue
  if(subset==='villages'&&(paths[a.route].region!==0||paths[a.route].span))continue
  let i=x-a.x,j=z-a.z,t=clamp(i*a.dx+j*a.dz,0,a.l),r=(i-a.dx*t)**2+(j-a.dz*t)**2
  if(r<best){best=r;win=a;u=t}
 }
 if(!win)return {d:100,w:0,kind:2}
 let X=win.x+win.dx*u,Z=win.z+win.dz*u
 const type=win.kind||(win.route===0&&Z>-57&&Z<34&&X>244?1:0)
 return {d:Math.sqrt(best),x:X,z:Z,w:win.w,a:Math.atan2(win.dx,win.dz),s:win.s+u,kind:type,route:win.route}
}
export const shoulderWidth=1.45
export const surface=(x,z)=>{let q=nearest(x,z);return q.d<q.w?q.kind:q.d<q.w+shoulderWidth?1:2}
export const DIST=576, N=288, grid=new Float32Array((N+1)*(N+1))
function mound(x,z,a,b,l,w){return Math.exp(-((x-a)**2/(l*l)+(z-b)**2/(w*w)))}
export function coastDist(x,z){
 const a=Math.atan2(z,x),r=Math.hypot(x,z)
 return 475+26*Math.cos(5*a)+13*Math.sin(10*a+1)+12*Math.cos(14*a)-r-109*mound(x,z,450,-41,165,207)+52*mound(x,z,325,-295,101,97)-54*mound(x,z,-38,-490,145,134)+54*mound(x,z,-389,-351,96,100)
}
function contour(x,z){
 const bay=coastDist(x,z)
 let altitude=13+6*Math.sin(.016*x+.011*z)+4*Math.cos(z*.026-x*.008)+2.3*Math.sin(.033*x-.017*z)
 altitude+=48*mound(x,z,-115,198,207,156)+30*mound(x,z,175,-320,147,126)+22*mound(x,z,-275,-140,189,122)+17*mound(x,z,180,45,127,141)
 altitude+=61*mound(x,z,-177,-29,84,81)+42*mound(x,z,-22,13,57,73)+62*mound(x,z,48,282,54,56)
 altitude+=15*mound(x,z,323,-231,93,76)+8*mound(x,z,324,155,69,70)
 altitude=mix(altitude,3.2+1.2*Math.sin(z*.05),smooth((x-330)/48)*smooth((151-Math.abs(z+48))/90))
 return mix(Math.max(-25,bay*.45),altitude,smooth((bay+4)/34))
}
// Compute the nearest road once per grid point. Only cells on shoulders and
// switchbacks participate in the grade solver. Retain the alternating sweep
// order so the suspension samples exactly the same surface on every device.
function buildTerrain(){
 const pitch=N+1, slope=new Float32Array(grid.length)
 const bank=[],shoulder=[],ridge=[],grades=new Float64Array(grid.length)
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
   const x=i*4-DIST,z=j*4-DIST,k=j*pitch+i,q=nearest(x,z,false,'roads')
   let h=contour(x,z),a=smooth((q.d-q.w-2)/14)
   h+=a*(.68*Math.sin(x*.21+z*.07)+.51*Math.cos(z*.26)+.26*Math.cos(x*.35-z*.39))
   if(q.d<23&&coastDist(x,z)<56)h=mix(Math.max(5+Math.cos(x*.02)*1.7,h),h,a)
   grid[k]=h
   slope[k]=.57+3*smooth((q.d-q.w-3)/14)
   if(q.d<q.w+12){
     const blend=q.route===0&&z<-110&&x>280?.93:.63
     bank.push(k,q.x,q.z,.015*q.d,smooth((q.w+12-q.d)/11)*blend)
   }
   if(k<N+2||k>=grid.length-N-2||slope[k]>3)continue
   shoulder.push(k)
   if(i<=196&&slope[k]<=2.8){
     grades[k]=.75+Math.max(0,slope[k]-.62)*1.09
     ridge.push(k)
   }
 }
 const neighbours=[1,pitch,-1,-pitch]
 function redistribute(cells,limits,passes,rate){
   for(let pass=0;pass<passes;pass++){
     const dir=pass%2===0?1:-1
     for(let i=dir===1?0:cells.length-1;i>=0&&i<cells.length;i+=dir){
       const a=cells[i],grade=limits[a]
       for(let side=0;side<4;side++){
         const b=a+neighbours[side],d=grid[a]-grid[b]
         if(Math.abs(d)<=grade)continue
         const shift=Math.sign(d)*(Math.abs(d)-grade)*rate
         grid[a]-=shift
         grid[b]+=shift
       }
     }
   }
 }
 const tmp=new Float32Array(grid.length)
 function smoothRoad(passes,limit,weight,edge){
   for(let pass=0;pass<passes;pass++){
     tmp.set(grid)
     for(const k of shoulder)if(slope[k]<limit){
       grid[k]=weight*tmp[k]+edge*(tmp[k-1]+tmp[k+1]+tmp[k-pitch]+tmp[k+pitch])
     }
   }
 }
 redistribute(shoulder,slope,94,.48)
 smoothRoad(3,1.8,.48,.13)
 // The entire crown is cut against the same pre-camber height field.
 tmp.set(grid)
 for(let i=0;i<bank.length;i+=5){
   const k=bank[i],h=height(bank[i+1],bank[i+2])
   tmp[k]=mix(grid[k],h-bank[i+3],bank[i+4])
 }
 grid.set(tmp)
 smoothRoad(2,2.4,.4,.15)
 redistribute(ridge,grades,80,.49)
}
// Regrade just the dirt corridors. Bake the lips and rollers into the
// shared heightfield so scenery, tyre samples, shadows and both renderers
// use exactly the same slopes. No extra vertices or per-frame terrain work.
function cutTrails(){
 const tracks=paths.slice(firstTrail).map(({p,trail,fork},i)=>{
  const s=[0],y=p.map(([x,z])=>height(x,z))
  for(let j=1;j<p.length;j++)s.push(s[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]))
  for(let n=0;n<6;n++){
   const temp=y.slice()
   for(let j=1;j<p.length-1;j++)y[j]=.5*temp[j]+.25*(temp[j-1]+temp[j+1])
  }
  const {jumps,rollers}=trails[trail]
  const humps=fork?[]:[...jumps,...rollers].map(([x,z,h])=>[nearest(x,z).s,h])
  return {s,y,humps}
 })
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const x=i*4-DIST,z=j*4-DIST
  if(z> -120||z< -328||x< -288||x>340)continue
  const q=nearest(x,z)
  if(!(q.route>=firstTrail)||q.d>q.w+10)continue
  const road=nearest(x,z,false,'roads')
  const blend=smooth((road.d-road.w-.8)/9)
  if(!blend)continue
  const {s,y,humps}=tracks[q.route-firstTrail]
  let a=0
  while(a<s.length-2&&s[a+1]<q.s)a++
  const k=j*(N+1)+i
  const centre=mix(y[a],y[a+1],(q.s-s[a])/(s[a+1]-s[a]))
  const crossfall=q.d*.017
  const bank=mix(grid[k],centre-crossfall,smooth((q.w+10-q.d)/9))
  let lift=0
  for(const [crest,h] of humps){
   const d=Math.abs(q.s-crest)
   lift+=h*(h>1?Math.max(0,1-d/12)**1.35:smooth(1-d/6.7))
  }
  grid[k]=mix(grid[k],bank+lift*smooth((q.w+5-q.d)/5),blend)
 }
}
let atlasReady=false
buildTerrain()
cutTrails()
function sample(grid,x,z,DIST,N){
 let u=clamp((x+DIST)*.25,0,N-.001),v=clamp((z+DIST)*.25,0,N-.001)
 let i=u|0,j=v|0,k=i+j*(N+1);u-=i;v-=j
 let a=grid[k],b=grid[k+1],c=grid[k+N+1],d=grid[k+N+2]
 return u+v<=1?a+(b-a)*u+(c-a)*v:d+(b-d)*(1-v)+(c-d)*(1-u)
}
export function landHeight(x,z){
 if(!atlasReady||Math.abs(x)<=DIST&&Math.abs(z)<=DIST)return sample(grid,x,z,DIST,N)
 const area=regions[regionAt(x,z)]
 if(!area.field||Math.abs(x-area.x)>480||Math.abs(z-area.z)>480)return -25
 return sample(area.field,x-area.x,z-area.z,480,240)
}
export function height(x,z,sky=false){
 if(atlasReady){
  if(sky===true&&x< -370&&z< -330){
   const q=skySurface(x,z)
   if(q&&q.d<skyway.w+1.3)return q.y
  }
  const bridge=crossing(x,z)
  if(bridge)return bridge.y
 }
 return landHeight(x,z)
}
export const solids=[]
export function clearObstacles(){
 solids.length=0
 block.clear()
}
export function obstacle(x,z,r,w=0,tag='stone'){
 let o={x,z,r,w,tag};solids.push(o);insert(block,x,z,o,Math.max(w,r)+10);return o
}
export const nearBlocks=(x,z)=>block.get(key(x,z))||[]
export function separation(x,z,o){
 let dx=x-o.x,dz=z-o.z
 if(o.w){
   let A=dx-clamp(dx,-o.r,o.r),B=dz-clamp(dz,-o.w,o.w)
   if(!A&&!B){
    if(o.r-Math.abs(dx)<o.w-Math.abs(dz))return [Math.sign(dx)||1,0,Math.abs(dx)-o.r]
    return [0,Math.sign(dz)||1,Math.abs(dz)-o.w]
   }
   let l=Math.hypot(A,B);return [A/l,B/l,l]
 }
 let l=Math.hypot(dx,dz)||.001;return [dx/l,dz/l,l-o.r]
}
export const landmarks=[
 [320,141,'Faro del Sole'],[268,-21,'Twin Mills'],[145,14,'Old Market'],[-119,173,'Sky Chapel'],[-369,142,'Westhaven'],[-285,-204,'Red Quarry'],[32,-355,'Surf Club'],[320,-210,'Sun Terrace']
]
export function place(x,z){
 let best=1e6,i=0
 for(let j=0;j<landmarks.length;j++){
  let v=landmarks[j],d=(x-v[0])**2+(z-v[1])**2;if(d<best){best=d;i=j}
 }
 return [i,Math.sqrt(best)]
}
export const gates=[[320,-131,-.06,'Palm Sprint'],[268,-19,-.24,'Mill Slide'],[321,141,-.1,'The Beacon']]

// The original island is graded before registering new roads. Keep old
// jumps and timed routes deterministic, including with an upgraded save.
for(const road of highways){
 road.p=spline(road.way)
 road.route=paths.length
 paths.push(road)
 road.length=register(road.route,road)
 road.crests=[]
}
// Smooth only the two added lanes. At the junctions their shoulders
// fade into the existing road, preserving the tyre heights of old runs.
{
 const marks=[],prev=grid.slice(),pitch=N+1
 for(let z=116;z<388;z+=4)for(let x=-384;x<336;x+=4){
  const q=nearest(x,z,false,'villages')
  if(q.d>20)continue
  const old=nearest(x,z,false,'roads')
  const weight=smooth((20-q.d)/14)*smooth((old.d-old.w-1)/8)
  if(weight>0)marks.push([((x+DIST)+(z+DIST)*pitch)/4,q,weight])
 }
 for(let n=0;n<25;n++){
  prev.set(grid)
  for(const [i,,weight] of marks){
   const y=.25*(prev[i-1]+prev[i+1]+prev[i-pitch]+prev[i+pitch])
   grid[i]=mix(prev[i],y,weight*.8)
  }
 }
 prev.set(grid)
 for(const [i,q,weight] of marks)grid[i]=mix(prev[i],sample(prev,q.x,q.z,DIST,N)-q.d*.015,weight)
}
for(const [id,x,z,lift] of launches){
 const road=ways[id],zone=regions[road.region],u=x+zone.x,v=z+zone.z
 const q=nearest(u,v)
 road.crests.push({s:q.s,lift,x:q.x,z:q.z})
}

function outerField(area,index){
 const grid=area.field=new Float32Array(241*241),paved=[],samples=[]
 for(let j=0;j<=240;j++)for(let i=0;i<=240;i++){
  const k=i+j*241,x=4*i-480,z=4*j-480,X=x+area.x,Z=z+area.z
  const q=nearest(X,Z,false,'land')
  const a=Math.atan2(z,x)
  const bay=439+15*Math.cos(5*a+index)+11*Math.sin(8*a)+8*Math.cos(14*a-index)-Math.hypot(x,z)
  const r=Math.hypot(x-20,z-80)
  const hill=(u,v,s,t=s)=>mound(x,z,u,v,s,t)
  const slope=Math.sin(.032*x+.017*z)*Math.cos(.019*z)*4+Math.cos(.025*x-.028*z)*3
  let y
  if(index===1)y=12+94*Math.exp(-((r/245)**2))+slope+33*hill(-199,188,115)+22*hill(220,92,132)
  if(index===2)y=6+3*hill(-96,22,275)+12*hill(255,249,110)+9*hill(-231,-210,150)+.14*slope
  if(index===3)y=16+42*hill(-129,81,239,170)+39*hill(94,-81,146)+27*hill(40,225,174)+slope*1.5
  if(index===4)y=6+Math.max(0,slope*.5+9+15*Math.cos(.018*x-.023*z))*smooth((Math.abs(z)-62)/149)+18*hill(223,203,84)
  const rough=smooth((q.d-q.w-2)/28)
  if(index===1)y+=rough*(28*hill(44,60,165)+slope*1.8)
  if(index===3)y+=rough*(29*hill(-125,61,98)+slope*1.3)
  if(index!==2)y+=rough*(.66*Math.sin(x*.16+z*.17)+1.14*Math.cos(x*.13-z*.072))
  y=mix(Math.max(-25,bay*.53),y,smooth((bay+4)/41))
  grid[k]=y
  if(q.d<q.w+13){
    paved.push(k)
    samples.push([k,q])
  }
 }
 // Flatten across each lane. Constrain changes along the road before
 // baking the jump ramps into the same surface sampled by the suspension.
 const prev=grid.slice()
 for(let pass=0;pass<15;pass++){
  prev.set(grid)
  for(const k of paved){
   const avg=(prev[k-1]+prev[k+1]+prev[k-241]+prev[k+241])*.25
   grid[k]=mix(prev[k],avg,.78)
  }
 }
 // Relax over-steep edges before adding jump lips. This preserves the
 // shape of the switchbacks without creating hard steps at intersections.
 for(let pass=0;pass<32;pass++)for(const k of paved){
  for(const other of [k+241,k-241,k+1,k-1]){
   const d=grid[other]-grid[k]
   if(Math.abs(d)>.77){
    const move=(d-Math.sign(d)*.77)*.46
    grid[k]+=move;grid[other]-=move
   }
  }
 }
 prev.set(grid)
 for(const [k,q] of samples){
  let y=sample(prev,q.x-area.x,q.z-area.z,480,240)
  for(const c of paths[q.route].crests){
   y+=c.lift*Math.max(0,1-Math.abs(q.s-c.s)/13)**1.35
  }
  grid[k]=mix(grid[k],y-.012*q.d,smooth((q.w+13-q.d)/11))
 }
}
for(let i=1;i<regions.length;i++)outerField(regions[i],i)

// Index only the seven over-water deck corridors. Nothing else pays for
// deck intersection tests in the four tyre-height queries at 120 Hz.
const crossings=new Map()
atlasReady=true
const flyover=ways.skyline
flyover.left=landHeight(...flyover.p[0]);flyover.right=landHeight(...flyover.p.at(-1))
export function deckHeight(b,s){
 const L=b.length,u=s/L
 if(b.raised)return mix(b.left,b.right,u)+26*Math.sin(Math.PI*u)**2
 if(b.span==='tunnel')return mix(mix(b.left,b.right,u),-16,smooth(s/240)*smooth((L-s)/240))
 return mix(b.left,b.right,u)+(b.length>900?27:14)*Math.sin(u*Math.PI)**2
}
for(const b of links){
 const [[x,z],[u,v]]=b.way
 Object.assign(b,{x,z,left:landHeight(x,z),right:landHeight(u,v),dx:(u-x)/b.length,dz:(v-z)/b.length})
 for(let s=0;s<=b.length+16;s+=16){
  const a=b.x+s*b.dx,d=b.z+s*b.dz
  for(let i=Math.floor((a-25)/25);i<=Math.floor((a+25)/25);i++)
  for(let j=Math.floor((d-25)/25);j<=Math.floor((d+25)/25);j++)crossings.set(i*1000+j,b)
 }
}
export function crossing(x,z,pad=0){
 if(x>1184&&x<1730&&z>253&&z<464){
  const q=nearest(x,z)
  if(q.route===flyover.route&&q.d<=flyover.w+1+pad){
   const dx=Math.sin(q.a),dz=Math.cos(q.a),side=(x-q.x)*dz-(z-q.z)*dx
   const t=smooth(Math.min(q.s,flyover.length-q.s)/23)
   return {b:{...flyover,dx,dz},s:q.s,side,y:mix(landHeight(x,z),deckHeight(flyover,q.s),t)}
  }
 }
 const b=crossings.get(key(x,z))
 if(!b)return null
 const s=(x-b.x)*b.dx+(z-b.z)*b.dz,side=(x-b.x)*b.dz-(z-b.z)*b.dx
 if(s<0||s>b.length||Math.abs(side)>b.w+1+pad)return null
 const end=Math.min(s,b.length-s)
 const y=end<12?mix(landHeight(x,z),deckHeight(b,s),smooth(end/12)):deckHeight(b,s)
 return {b,s,side,y}
}
// Bench cuts at the piers prevent the terrain poking through a deck or
// blocking the entrance to the submerged glass tunnel.
for(const b of links)for(const [x,z] of b.way){
 const region=regions[regionAt(x,z)],field=region.field||grid
 const radius=region.field?480:DIST,pitch=radius/2+1
 for(let i=-27;i<=27;i++)for(let j=-27;j<=27;j++){
  const u=Math.round(x/4)*4+4*i,v=Math.round(z/4)*4+4*j,q=crossing(u,v,10)
  if(!q||Math.abs(u-region.x)>=radius||Math.abs(v-region.z)>=radius)continue
  const k=((u-region.x+radius)+(v-region.z+radius)*pitch)/4
  const d=Math.min(q.s,b.length-q.s)
  const target=q.y-.12,weight=smooth((17-Math.abs(q.side))/7)*smooth(d/8)
  if(field[k]>target||d<18)field[k]=mix(field[k],target,weight)
 }
}

// The thirteenth road has no graph nodes. It must never appear in a route
// search, the ordinary map, a water collision or a saved free-drive spot.
const skyBins=new Map()
export const skyway={p:spline(secretWay),s:[0],length:0,w:7.2}
for(let i=0;i<skyway.p.length-1;i++){
 const [x,z]=skyway.p[i],[u,v]=skyway.p[i+1],l=Math.hypot(u-x,v-z)
 insert(skyBins,x,z,{x,z,l,s:skyway.length,dx:(u-x)/l,dz:(v-z)/l},29)
 skyway.length+=l
 skyway.s.push(skyway.length)
}
const threshold=landHeight(-392,-349)
export const skyCrests=[282,543,824]
export function skyHeight(s){
 let y=threshold+126*smooth((s-8)/773)+Math.sin(s/86)*5*smooth(s/154)
 for(const lip of skyCrests)y+=3.5*Math.max(0,1-Math.abs(s-lip)/16)**1.35
 return y
}
export function skySurface(x,z){
 let best=null
 for(const b of skyBins.get(key(x,z))||[]){
  const t=clamp((x-b.x)*b.dx+(z-b.z)*b.dz,0,b.l)
  const u=b.x+b.dx*t,v=b.z+b.dz*t,d=Math.hypot(x-u,z-v)
  if(!best||d<best.d){
   const s=b.s+t
   best={s,x:u,z:v,d,w:skyway.w,a:Math.atan2(b.dx,b.dz),kind:0,y:skyHeight(s)}
  }
 }
 return best
}
