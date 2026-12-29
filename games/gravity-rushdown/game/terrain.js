import {line,ground,height,cliffs,section,width,split,forkAt,uplift,surface,smooth,clamp,mix,padHalfWidth,padCenter} from './trails.js'
import {tint,rgb,blend} from './mesh.js'

const road={
  dirt:['#daa270',1],wood:['#c38351',2],scree:['#b2a194',9],stone:['#e7bf99',3],tile:['#d95731',6],
  snow:['#c7e4ff',10],ice:['#719ec9',11],sand:['#e69857',12],wet:['#636e85',13],loam:['#6e594d',14],
  ash:['#837179',9],ford:['#6cdbce',7]
}
function roadside(m,x,z,n,zone){
  if(m.climate==='tropic')return [zone==='ridge'?blend('#0a514b','#246858',n):zone==='meadow'?blend('#98c746','#ffdf82',n):blend('#167d51','#8fca43',n),15]
  if(m.climate==='ember')return [blend('#2f273e','#6e5364',n),4]
  if(m.climate==='snow')return [blend('#81a7d5','#eef8ff',n),10]
  if(m.climate==='desert')return [blend('#a84b31','#f7ae56',n),16]
  if(m.climate==='rain')return [zone==='town'?blend('#382f42','#42505b',n):blend('#153945','#46846a',n),15]
  if(zone==='forest')return [blend('#275d45','#9fc44c',n),15]
  if(zone==='ridge')return [blend('#4c546b','#918583',n),4]
  if(zone==='town')return [blend('#a99568','#dec988',n),4]
  return [blend('#469854','#d1d953',n),15]
}

// Scenery uses the same off-track height field as the rendered cross
// section. Within the playable margin this is identical to the wheel solver.
export function landscape(m,x,z,center=line(m,z),s=split(m,z)){
  const a=Math.abs(x-center),b=Math.abs(x-center-s)
  const dist=Math.min(a,b+1.31)
  let y=ground(m,z,x)
  if(dist<5.51)return y
  const u=x-center
  const ridge=cliffs(m,z),climate=m.climate
  const weight=clamp(smooth(5.51,13,dist))
  const extra=m.name==='Larch Lake'?60:climate==='rain'?37:climate==='snow'?19:climate==='desert'?15:9
  const basin=smooth(5.51,9,dist)*ridge*extra
  // Carry a gentle hillside down to the trail without propagating the
  // vertical backs of the launch ramps out through the whole valley.
  const bounce=(height(m,z-12)+height(m,z+12))*.5-height(m,z)
  const far=smooth(8,37,dist)*(1-ridge)
  const waves=Math.cos(.096*z+.076*u)*3.9+Math.sin(z*.066-u*.16)*2.8+.069*a
  const sides=Math.sin(.012*z+u*.008+.91)
  return y-basin+weight*bounce+far*(waves+Math.min(a,89)*sides*.112)
}

const margins=[12.4,17,24,33,46,68,95,150]
export function crossSection(m,z){
  const x=line(m,z),s=split(m,z),w=width(m,z)
  const points=[-w-5,-w-2,-w-.32,-w,-w+.52,-1.78,0,1.78,w-.52,w,w+.32,w+2,w+5]
  // A secondary row exists even at the two ends of a split. Padding one
  // edge shifts the road indices by an entire lane and cuts across berms.
  for(const p of [-6,-4,-2.78,-2.45,-1.94,0,1.94,2.45,2.78,4,6])points.push(s+p)
  for(const d of [-1,1])for(const n of margins)points.push(n*d)
  points.sort((a,b)=>a-b)
  return points.map(u=>[x+u,landscape(m,x+u,z,x,s),z,u,u-s])
}
export function floor(b,m,z,a,c){
  const t=z+.5,zone=section(m,t)[2],w=width(m,t)
  const wet=m.water?.find(([a,b])=>t>a-2&&t<b+2)
  for(let i=1;i<a.length;i++){
    const p=a[i-1],q=c[i-1],v=c[i],u=a[i]
    if(p[0]===u[0]&&q[0]===v[0])continue
    const x=(p[0]+q[0]+v[0]+u[0])*.25
    const s=surface(m,t,x)
    const shore=wet&&!s.alt&&Math.abs(s.dx)<6.85+.71*Math.sin(t*1.37+s.dx*.34)
    const edgeWet=shore&&t>=wet[0]-Math.sin(x*1.1+t*.12)*1.2-.32&&t<wet[1]+Math.sin(x*.9+t*.21)*1.33+.4
    if(s.edge<=.004||edgeWet){
      const [base,mat]=road[edgeWet?'ford':s.mat]
      const edge=s.alt?2.45:w
      const color=m.climate==='rain'&&s.mat==='tile'?'#355175':m.climate==='desert'&&s.mat==='scree'?'#bc7959':base
      for(const j of [p,q,v,v,u,p]){
        const dx=j[s.alt?4:3]
        const shoulder=mat===7?0:smooth(edge-.56,edge,Math.abs(dx))
        const occlusion=.06*smooth(.16,.45,Math.abs(dx))*smooth(.95,.48,Math.abs(dx))
        const value=1-.23*shoulder-occlusion
        b.vert(j,tint(color,value),mat,dx)
      }
    }else{
      const n=.49+Math.sin(.62*x+.29*t)*.14+Math.sin(.32*t-.21*x)*.19+.17*Math.cos(t*.091+x*.23)
      const [color,mat]=roadside(m,x,t,n,zone)
      const trim=s.edge<.347
      let shade=trim?blend(color,'#694744',.38):color
      if(m.climate==='snow'&&trim)shade=blend(color,'#4069ad',.46)
      b.face(p,q,v,u,shade,mat)
    }
  }
}

// Subdivide painted lines to follow the berm. An unlit pigment preserves
// contrast in the forest and at night.
function stripe(b,m,z,h,x1,x2,col){
  const point=(dx,t)=>{
    const x=line(m,t)+dx
    return [x,ground(m,t,x)+.058,t]
  }
  const n=Math.max(1,Math.ceil((x2-x1)/1.4))
  for(let i=0;i<n;i++){
    const a=mix(x1,x2,i/n),c=mix(x1,x2,(i+1)/n)
    b.face(point(a,z),point(c,z),point(c,z+h),point(a,z+h),col,-1,false)
  }
}
export function targets(b,m,start,end){
  const rim='#fff5d8',hit='#ffd321',ok='#29ffc3',ink='#103645'
  for(const pad of m.pads){
    const z=pad.z
    if(z<start||z>=end)continue
    for(let i=-6;i<=6;i++)for(const d of [-1,1]){
      const a=i-.5+z
      stripe(b,m,a,1,d*padHalfWidth-.16,d*padHalfWidth+.16,ok)
      if(Math.abs(i)<=3)stripe(b,m,a,1,d*padCenter-.125,d*padCenter+.125,hit)
    }
    for(const d of [-1,1]){
      stripe(b,m,z+d*6.36-.16,.32,-padHalfWidth,padHalfWidth,ok)
      stripe(b,m,z+d*3.08-.16,.32,-padCenter,padCenter,hit)
      for(let j=0;j<3;j++){
        const v=z+d*(j+.61)
        stripe(b,m,v-.145,.29,-padCenter,padCenter,hit)
      }
      for(let h of [-6.5,0,6.5]){
        const a=line(m,z+h)+d*3.01,y=ground(m,z+h,a)
        b.tube([a,y-.14,z+h],[a,y+1.35,z+h],.064,ink,5)
        b.tube([a,y+.59,z+h],[a,y+1.44,z+h],.097,h?ok:hit,6)
        b.face([a,y+1.44,z+h],[a+d*.64,y+1.2,z+h],[a,y+.91,z+h],null,h?ok:hit,0,false)
      }
    }
    stripe(b,m,z-.24,.48,-padCenter,padCenter,rim)
  }
}
export function slalom(b,m,z,dx){
  const a=line(m,z)+dx,navy='#112e4a',blue='#35edff',white='#fffadf'
  for(const d of [-1,1]){
    const x=a+d*1.91,y=ground(m,z,x),p=(u,h)=>[x+d*u,y+h,z-.014*u]
    b.tube(p(0,-.46),p(0,4.85),.079,navy,6)
    for(let i=0;i<4;i++)b.tube(p(0,i*.61+.03),p(0,i*.61+.533),.129,i%2?blue:white,6)
    b.face(p(0,2.54),p(0,4.91),p(1,4.66),p(.83,2.83),blue,0,false)
    for(let j=0;j<2;j++){
      const t=2.86+j*.79
      const q=(u,h)=>[x+d*u,y+h,z-.044]
      b.face(q(.68,t),q(.68,t+.24),q(.16,t+.55),q(.16,t+.31),navy,0,false)
      b.face(q(.68,t+.65),q(.68,t+.91),q(.16,t+.55),q(.16,t+.31),navy,0,false)
    }
    b.tube(p(0,2.36),p(0,4.91),.109,blue,6)
  }
  stripe(b,m,z-.18,.36,dx-1.86,dx+1.86,blue)
  stripe(b,m,z-.046,.09,dx-1.86,dx+1.86,white)
}
