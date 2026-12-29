import {height,landHeight,nearest,deckHeight,obstacle} from './island.js'
import {ways} from './archipelago.js'
import {ribbon,poseAt} from './roads.js'
import {label} from './sights.js'
const mint='55ffda',gold='ffc146',pink='ff5295',pearl='fff0c4',teal='0a636b',ink='1e2436'
const canopies=[['descent',433,535],['spire',245,338],['metro',1117,1202]]
const regionTubes=new Map(canopies.map(([key,from,to])=>[ways[key].route,[from,to]]))
export function underCover(x,z){
 if(x>365&&x<1040&&Math.abs(z-116)<9)return true
 if(z<1350&&(x<1190||x>1430||z<-130||z>-70))return false
 const road=nearest(x,z),range=regionTubes.get(road.route)
 return !!range&&road.d<10&&road.s>range[0]&&road.s<range[1]
}
export const summitTrack=ribbon(ways.spire.p)
export function highRail(s){
 const [x,z,a]=poseAt(summitTrack,s)
 return [x+Math.cos(a)*12,landHeight(x,z)+11.7,z-Math.sin(a)*12,a]
}
function viaduct(tile){
 const deck=ways.skyline,r=ribbon(deck.p),w=deck.w
 const P=(s,u=0,h=0)=>{
  const [x,z,a]=poseAt(r,s),X=x+Math.cos(a)*u,Z=z-Math.sin(a)*u
  const y=s<26||r.length-s<26?height(X,Z):deckHeight(deck,s)
  return [X,y+.146+h,Z]
 }
 for(let i=0;i<r.length/3;i++){
  const s=i*3,t=Math.min(s+3,r.length),[x,y,z]=P(s),{geo:m,mid:n}=tile(x,z)
  const strip=(a,b,h,c,k)=>m.quad(P(s,a,h),P(s,b,h),P(t,b,h),P(t,a,h),c,k)
  strip(-w,w,0,'413f59',15)
  strip(-w*.86,w*.86,-1.21,ink)
  if(i%3!==0)strip(-.167,.167,.047,pearl,5)
  if(s<24||r.length-t<24)continue
  for(const b of [-1,1]){
   const d=w*b,col=b===1?pink:mint
   m.quad(P(s,d,-1.26),P(t,d,-1.26),P(t,d,.94),P(s,d,.94),'34445e')
   m.quad(P(s,d*.946,-.3),P(t,d*.946,-.3),P(t,d*.946,.95),P(s,d*.946,.95),'516083')
   strip(d,d*.946,.945,col,5)
   strip(d*.89,d*.846,.046,col,5)
   if(i%5===0){
    const p=P(s,d,.65),q=P(s,d,5.9)
    n.rod(p,q,.099,ink);n.rod(q,P(s,d*.55,6.41),.11,col,5)
   }
  }
  if(i%9===0){
   m.post(x,-9,z,1.73,y+6.67,'586585',7)
   m.post(x,y-4.45,z,1.75,3.28,'8992a7',7,5.5)
   m.post(x,y-5.1,z,1.8,.38,mint,8,1.81,5)
  }
 }
}

function tunnel(tile,name,from,to){
 const r=ribbon(ways[name].p),city=name==='metro',train=city||name==='spire'
 const width=city?8.25:7.72,roof=train?19:12
 const P=(s,u,h)=>{
  const [x,z,a]=poseAt(r,s)
  return [x+Math.cos(a)*u,landHeight(x,z)+h,z-Math.sin(a)*u]
 }
 const stone=city?'414772':'61434b',trim=city?pink:gold
 // A continuous collider along both walls keeps the car in the lit bore.
 const steps=Math.ceil((to-from)/1.14)
 for(let i=0;i<=steps;i++)for(const b of [-1,1]){
  const [x,,z]=P(from+(to-from)*i/steps,b*(width+.52),0)
  obstacle(x,z,.72,0,'rail')
 }
 const wall=(m,s,t,u,v,h,k,color,shader)=>m.quad(P(s,u,h),P(t,u,h),P(t,v,k),P(s,v,k),color,shader)
 for(let s=from,i=0;s<to;s+=4,i++){
  const t=Math.min(s+4,to),[x,,z]=P(s,0,0),{geo:m,mid:n}=tile(x,z)
  for(const b of [-1,1]){
   const u=b*width,rail=b===1&&train
   wall(m,s,t,u,u,-4,6.8,city?'242e56':'402c3e')
   wall(m,s,t,u,b*5.2,6.8,9.15,stone)
   wall(m,s,t,b*5.2,0,9.15,10.23,ink)
   wall(n,s,t,u*.986,u*.986,.66,.89,trim,5)
   wall(n,s,t,u*.986,u*.986,4.2,4.37,city?mint:pearl,5)
   if(i%2===0){
    n.rod(P(s,u*.92,0),P(s,u*.92,6.45),.155,stone)
    n.rod(P(s,u*.92,6.45),P(s,b*4.85,8.71),.155,stone)
    n.rod(P(s,b*2.51,9.2),P(t,b*2.51,9.2),.156,pearl,5)
   }
   const v=rail?16:width+2.2
   const rise=p=>roof+3+Math.sin(p*.21)+Math.sin(p*.57)*1.4
   m.quad(P(s,b*v,-6),P(t,b*v,-6),P(t,b*v,rise(t)),P(s,b*v,rise(s)),stone)
   m.quad(P(s,b*v,rise(s)),P(t,b*v,rise(t)),P(t,0,rise(t)+5),P(s,0,rise(s)+5),i%3?'725061':'945762')
   if(!city&&i%2===0){
    const u=b*(v+3.6+.8*Math.cos(s))
    const A=P(s,u,-6),B=P(s,u,rise(s)+3)
    m.tube(A,B,5.25,2.89,i%3?'6c4e59':'533450',6)
   }
  }
 }
 for(const [s,dir] of [[from,1],[to,-1]]){
  const [x,,z]=P(s,0,0),m=tile(x,z).geo
  const front=(u,y)=>P(s,u,y)
  for(const b of [-1,1]){
   const u=width*b
   const top=train&&b===1?7.98:width+2.2
   m.quad(front(u,-4),front(top*b,-4),front(top*b,roof+2),front(u,6.8),stone)
   m.quad(front(u,6.8),front(b*5.2,9.15),front(b*5.2,roof+2),front(top*b,roof+2),stone)
   m.quad(front(b*5.2,9.15),front(0,10.23),front(0,roof+6),front(b*5.2,roof+2),stone)
   m.quad(front(0,roof+1),front(top*b,roof),front(top*b,roof+5),front(0,roof+9),stone)
   m.rod(front(u,-2),front(u,6.85),.28,trim,5)
   m.rod(front(u,6.85),front(b*5.2,9.15),.28,trim,5)
   m.rod(front(b*5.2,9.15),front(0,10.23),.28,trim,5)
  }
  if(train){
   m.quad(front(8,6),front(16,6),front(16,8),front(8,8),stone)
   m.quad(front(8,17),front(16,17),front(16,roof+5),front(8,roof+5),stone)
   m.rod(front(8,17),front(16,17),.16,trim,5)
  }
  const spot=P(s-dir*.32,0,12.1)
  label(m,city?'PORTO':'NERO',...spot,poseAt(r,s)[2]+(dir<0?Math.PI:0),.234,ink,pearl)
 }
}
function mountainRail(tile){
 for(let i=0;i<summitTrack.length;i+=5){
  const a=highRail(i).slice(0,3),b=highRail(i+5).slice(0,3),m=tile(a[0],a[2]).geo
  const [x,y,z]=a
  a[1]-=1.88;b[1]-=1.88
  m.rod(a,b,2.04,'473748')
  a[1]+=1.41;b[1]+=1.41
  m.rod(a,b,.21,gold,5)
  const q=nearest(x,z)
  if(i%20===0&&q.d>q.w+2.45&&y>landHeight(x,z)+2){
   m.post(x,landHeight(x,z)-3,z,1.3,y-landHeight(x,z)+.2,'9a7166',7)
   obstacle(x,z,1.25)
  }
 }
}
function arrivals(tile){
 for(const name of ['groves','marina','skyline']){
  const lane=ways[name],r=ribbon(lane.p)
  for(const side of [-1,1]){
   const s=side<0?r.length-31:31
   const [x,z,a]=poseAt(r,s),m=tile(x,z).mid,y=height(x,z)
   const P=(u,h=6.8)=>[x+Math.cos(a)*u,y+h,z-Math.sin(a)*u]
   for(const u of [-lane.w-1,lane.w+1]){
    const [X,H,Z]=P(u)
    m.rod([X,y-2,Z],[X,H+.5,Z],.13,ink)
   }
   m.rod(P(-lane.w-1,5.84),P(lane.w+1,5.84),.16,ink)
   label(m,lane.title.toUpperCase(),x,y+6.8,z,a+(side<0?Math.PI:0),.221,teal,pearl)
  }
 }
}
export function passages(tile){
 viaduct(tile)
 for(const args of canopies)tunnel(tile,...args)
 mountainRail(tile)
 arrivals(tile)
}
