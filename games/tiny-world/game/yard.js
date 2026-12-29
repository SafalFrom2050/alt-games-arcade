export const {sin,cos,hypot,atan2,abs,max,min,PI,sqrt,exp}=Math
export const TAU=PI*2
export const clamp=(n,l=0,h=1)=>min(h,max(l,n))
export const mix=(a,b,k)=>a+(b-a)*k
export const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
export const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const point=(x,z,name='',under=false)=>({x,z,name,under})
export const bearing=(a,b)=>atan2(b.x-a.x,a.z-b.z)
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

export const places={
  home:point(-4,16,'Leaf Lodge'),pip:point(-1.06,18.35,'Pip'),bram:point(13,11,'Bramble'),
  mound:point(19,-16,'Ant gate'),dart:point(-20,-7,'Skipper'),moth:point(-22,-4,'Lumi'),
  snail:point(-28,23,'Mr. Purl'),tower:point(-3,-32,'Sunbell'),
  exit:point(0,18.7,'To the garden',true),queen:point(-.2,0,'Queen Ada',true),
  west:point(-19,-7,'Fern gate',true),fern:point(-35,-12,'Fern gate')
}
export const spindles=[point(-9,-28),point(-3,-37),point(3,-28)]
export const nests=[point(10.6,9.7),point(15,9.4),point(13.8,13.5)]
export const amber=[point(21,7),point(29,0),point(25,-9)]
export const bells=[point(-10,4,'Shell · 1',true),point(1,-10,'Star · 2',true),point(11,4,'Leaf · 3',true)]
export const stars=[point(-30,6),point(-36,-3),point(-27,-18)]
export const relics=[
  [-29,31,'The six-legged post','One copper button was once enough to send a letter all the way across the lawn.'],
  [36,22,'Bramble’s school report','Excellent grip. Excellent manners. Please stop eating the hurdles.'],
  [36,-24,'On a spool of silk','“I tied the bell shut so my girls could sleep.” Signed with eight little footprints.'],
  [-38,-30,'Lumi’s chart','Stars follow the scent of clover. That explains the holes in my best socks.'],
  [3,38,'Tiny brass plaque','To all the beetles who rolled this bell uphill. You know who you are.'],
  [14,-10,'Recipe for a queen','One drop of rain. Two crumbs of cake. Three sisters to share it with.']
].map(([x,z,name,text],i)=>({...point(x,z,name,i===5),text}))
export const gardens=[
 [0,20,'Clover Green'],[26,6,'Briar Ridge'],[20,-20,'Honeycomb Hill'],[-23,-7,'Mirror Mere'],[-25,26,'Berry Bank'],[-4,-33,'Sunbell Rise'],[0,0,'Lantern Colony']
].map(([x,z,name],i)=>point(x,z,name,i===6))
export function region(p){
  if(p.under)return 6
  let d=Infinity,n=0
  for(let i=0;i<6;i++){const r=dist(p,gardens[i]);if(r<d){d=r;n=i}}
  return n
}
export const track=[
 [0,26,10],[0,10,11],[6,-4,12],[17,-12,11],[25,-5,10],[26,10,11],[15,21,13],
 [1,26,12],[-15,17,10],[-22,2,11],[-16,-11,13],[-3,-12,15],[0,5,13]
].map(([x,z,y])=>({...point(x,z),y}))
export const paths=[
 [[1,41],[0,25],[.5,19],[-4,16],[-13,21],[-28,23],[-31,33]],
 [[-4,16],[4,16],[13,11],[21,7],[29,0],[25,-9],[19,-16],[9,-26],[-3,-32]],
 [[13,11],[23,17],[37,22]],[[19,-16],[36,-24]],
 [[-4,16],[-10,7],[-7,-3],[-14,-7],[-20,-7],[-34,-12],[-38,-30]],
 [[-20,-7],[-15,-21],[-3,-32]],[[.5,19],[4,7],[1,-7],[5,-18],[-3,-32]],
 [[19,-16],[1,-7],[-20,-7]],[[13,11],[4,7],[-11,7],[-28,23]]
]
const tunnels=[
 [[0,20],[0,0],[1,-10],[14,-10],[11,4],[0,0],[-10,4],[-10,-6],[-18,-7]],
 [[-10,-6],[1,-10]],[[0,12],[11,4]]
]
export function lineDist(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  const u=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))
  return hypot(x-a[0]-dx*u,z-a[1]-dz*u)
}
function nearest(x,z,list){
  let d=99
  for(const route of list)for(let j=1;j<route.length;j++)d=min(d,lineDist(x,z,route[j-1],route[j]))
  return d
}
export function path(x,z){
  return min(nearest(x,z,paths),hypot(x+3,z+32)-7,hypot(x-13,z-11)-2)
}
export function wall(x,z){
  return min(nearest(x,z,tunnels)-2.55,hypot(x,z)-7,...bells.map(p=>hypot(x-p.x,z-p.z)-4.6))
}
export const pond=(x,z)=>hypot((x+29)*.82,z-4)-8.6+.37*sin(.5*x+z)
export function soil(x,z,under=false){
  if(under)return .14*cos(x*.4)*sin(z*.48)
  const a=.54*sin(.18*x+.07*z)+.48*cos(.17*z)+.15*sin(.46*x+.31*z)*cos(.41*z)
  const hill=2.9*exp(-((x-26)**2+(z+7)**2)/175)+2*exp(-((x+3)**2+(z+32)**2)/145)
  return mix(-1.05,a+hill,clamp(pond(x,z)*.39+.2))
}
export const roots=[
 [[14,4],[20,4],[27,8],[33,8],[42,1]],
 [[19,-2],[23,-5],[32,-4],[42,-10]],
 [[26,17],[30,9],[37,5],[42,8]],
 [[-43,17],[-31,14],[-19,20],[-16,30],[-20,42]]
]
export function ridge(x,z){
  if((x<11||z>22||z< -13)&&(x> -13||z<11))return 0
  const d=nearest(x,z,roots)
  return d<1.12?sqrt(1.12**2-d*d)*1.12:0
}
export const floorAt=(x,z,u=false)=>soil(x,z,u)+(u?0:ridge(x,z))
export const props=[
 ['pot',-13,1,4.1],['pot',30,23,3.8],['spool',16,16,2.25],['spool',-31,-26,2.4],
 ['berry',-32,20,2.9],['berry',-24,27,2.1],['berry',-38,26,2.55],
 ['can',11,-33,5],['spade',-14,31,2.4],['spade',10,-8,2.2],['ball',22,32,4],
 ['ball',-30,-18,2.5],['cap',8,24,1.2],['cap',-16,-16,1.5],['cap',-8,34,1.3]
]
export function solid(x,z,under){
  if(under)return wall(x,z)>-.3
  if(abs(x)>42||abs(z)>42||pond(x,z)<-.5||ridge(x,z)>.74)return true
  for(const [,a,b,r] of props)if(hypot(x-a,z-b)<r+.28)return true
  return false
}
export const loot=[]
function drop(x,z,type,under=false){loot.push({...point(x,z,'',under),type})}
for(const [x,z,type] of [[-.52,22,'leaf'],[.5,20,'twig'],[-1.7,17.2,'leaf'],[-3,16.7,'twig'],[-5,18,'twig'],[-5.7,15,'dew'],[-2,14,'leaf'],[1,15.5,'twig'],[5,16,'dew'],[7,14,'leaf'],[8,13,'twig']])drop(x,z,type)
const rng=random(72)
for(let i=0;i<360;i++){
  let x=rng()*79-40,z=rng()*79-40
  if(path(x,z)>3.2||solid(x,z)||loot.some(p=>hypot(p.x-x,p.z-z)<3))continue
  drop(x,z,['twig','leaf','dew','leaf','twig'][i%5])
}
for(const [x,z,t] of [[0,14,'dew'],[0,9,'silk'],[3,6,'dew'],[-4,2,'silk'],[-10,-2,'dew'],[8,3,'silk'],[2,-6,'dew']])drop(x,z,t,true)
