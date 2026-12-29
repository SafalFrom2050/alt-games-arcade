import {expedition} from './expedition.js'

// Metres, seconds. World +Z points down the range, +Y is altitude.
// Horizontal splines are independent of the grade, so there are real
// opportunities to cut bends. A fork can have a separate elevation.
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
export const mix=(a,b,t)=>a+(b-a)*t
export const ease=t=>t*t*(3-2*t)
export const smooth=(a,b,t)=>ease(clamp((t-a)/(b-a)))
export const TAU=Math.PI*2
export function random(seed){
  let n=seed|0
  return ()=>{n=Math.imul(n,1664525)+1013904223|0;return (n>>>0)/4294967296}
}

export const mountains=[
  {name:'Larch Lake',sub:'Timber trails',km:1540,grade:.174,hue:'#b8ef45',
   zones:[[0,'Sunrise Pass','meadow'],[200,'Needlewood','forest'],[494,'Lake Traverse','ridge'],
     [765,'Copper Grove','forest'],[1032,'Bell Farm','town'],[1360,'Sailboat Bay','meadow']],
   bends:[[0,0],[78,4],[154,28],[245,9],[324,-27],[408,-19],[466,8],[532,-7],
    [638,-57],[711,-40],[808,8],[876,3],[942,-32],[1004,-11],[1076,13],[1136,-2],
    [1192,-8],[1256,24],[1330,32],[1400,0],[1474,-8],[1540,0]],
   forks:[[214,404,1,'Deer Run',1,282],[510,734,1,'Osprey Nest',2,641],[1084,1324,-1,'Hayloft',3,1239]],
   lips:[[64,1],[168,1],[300,.85],[445,1],[572,1.3],[724,.8],[842,1.1],[974,1],[1170,1],[1316,.8],[1440,1.25]],
   gates:[[54,2],[153,-2.2],[247,2],[362,-2.3],[439,2.35],[507,0],[563,-2],[696,2],
     [795,-2],[839,2.3],[950,-2],[1068,2],[1162,0],[1296,-2],[1381,2],[1507,-2]],
   snags:[[273,-2],[395,-2.5],[522,-2.6],[675,2.3],[814,2.6],[934,-2.7],[1144,2.55],[1254,-2.6],[1410,2.6]]},
  {name:'Wolfspine',sub:'Big air',km:1700,grade:.215,hue:'#ff914b',
   zones:[[0,'Eagle Peak','ridge'],[280,'Sun Dial','meadow'],[544,'The Spine','ridge'],[970,'Gold Rush','forest'],[1270,'Cathedral Rocks','ridge'],[1540,'Echo Basin','meadow']],
   bends:[[0,0],[68,-8],[155,-47],[223,-34],[304,10],[370,32],[452,-4],[520,-23],[595,5],
     [675,18],[777,-34],[873,-42],[957,4],[1025,6],[1080,-27],[1138,-31],[1206,4],
     [1297,14],[1370,-26],[1445,-21],[1520,18],[1590,4],[1650,-13],[1700,0]],
   forks:[[77,246,1,'Ibex Arch',2,140],[631,969,1,'Wire Walk',2,822],[1020,1206,1,'Red Hollow',1,1145]],
   lips:[[50,1.35],[158,1.55],[283,1.1],[364,1.35],[461,1.25],[571,1.65],[659,1.3],[753,1.65],[860,1.4],[974,1.3],[1076,1.05],[1198,1.4],[1320,1.6],[1430,1.55],[1542,1.35],[1642,1.4]],
   gates:[[39,0],[151,-2.3],[260,2.6],[347,-2.6],[448,2.4],[523,-2.3],[566,0],[631,2.3],
     [726,-2.4],[844,2.2],[948,1.8],[1063,-2.3],[1138,2.4],[1194,-2],[1288,2.3],[1400,-2.5],
     [1500,2.3],[1612,-2.5]],
   snags:[[94,-2.45],[214,2.45],[415,-2.2],[532,2.65],[705,-2.5],[822,2.6],[934,-2.5],[1048,-2.65],[1144,-2.45],[1270,2.6],[1385,-2.3],[1515,-2.6]]},
  {name:'Porto Alta',sub:'Roof district',km:1850,grade:.187,hue:'#72e9ff',
   zones:[[0,'High Orchard','forest'],[275,'Slate Steps','ridge'],[540,'San Leo','town'],[915,'East Wood','forest'],[1140,'The Viaduct','ridge'],[1335,'Upper Town','town'],[1640,'Tile Quarter','town']],
   bends:[[0,0],[64,14],[142,-17],[211,12],[283,23],[337,-6],[402,-35],[482,4],[555,14],[615,-20],[670,-29],[752,12],[819,6],[884,-32],[950,0],[1008,18],[1077,-22],[1140,-12],[1216,30],[1298,-8],[1360,-17],[1418,15],[1495,29],[1570,-18],[1645,-20],[1714,15],[1778,9],[1850,-17]],
   forks:[[555,783,1,'The Belfry',3,669],[1345,1610,-1,'Kiln Line',3,1484],[1640,1824,-1,'Lantern Row',3,1732]],
   lips:[[80,.95],[185,1],[254,1],[355,1.3],[478,1.4],[596,1],[725,1],[828,.9],[939,1.2],[1055,1],[1160,1.45],[1265,1.25],[1415,1.1],[1540,1],[1660,1.12],[1772,1]],
   gates:[[60,-2.3],[142,2.4],[247,-2.4],[316,2.45],[417,-1.2],[461,2.3],[548,-1],[592,2],
     [658,-2.45],[712,2.5],[787,-2.5],[890,2],[936,-2.3],[1042,2.4],[1120,-2.4],[1220,2],
     [1263,-2],[1385,2.5],[1477,-2.3],[1538,2.5],[1632,-2.2],[1726,2.45],[1770,-2.3]],
   snags:[[44,2.7],[123,-2.5],[236,2.6],[330,-2.45],[422,2.25],[536,-2.7],[625,2.6],[702,-2.45],[808,2.25],[897,-2.6],[1001,2.2],[1106,2.7],[1212,-2.5],[1310,2.5],[1400,-2.4],[1518,2.4],[1618,2.7],[1704,-2.6],[1812,2.7]]}
  ,...expedition
]
// Five measured landings form each Touchdown sprint. Signed distances
// indicate pump (+) or coast (-). Ground position always uses the magnitude.
const sprints=[
  [0,38,42,38,36,43],
  [3,42,48,-39,46,52],
  [5,31,-25,31,40,-23],
  [8,29,-22,42,-28,36],
  [11,50,43,-29,29,-29],
  [16,41,-36,50,-26,38],
  [3,26,-28,49,32,-24],
  [5,51,52,-28,37,-31]
]
for(const [i,m] of mountains.entries()){
  const [from,...lengths]=sprints[i]
  m.pads=lengths.map((v,k)=>{
    const lip=m.lips[from+k][0]
    return {lip,z:lip+Math.abs(v),pump:v>0}
  })
  m.start=m.pads[0].lip-54
  m.end=m.pads.at(-1).lip+76
}
export const padHalfWidth=2.83,padCenter=1.85
export const ringCount=mountains.reduce((n,m)=>n+m.forks.length,0)
export const eventCount=mountains.length*3+1
// Keep the original nine discovery IDs stable across the expansion.
export const ringId=(id,n)=>mountains.slice(0,id).reduce((total,m)=>total+m.forks.length,n)
export function section(m,z){
  for(let i=m.zones.length-1;i>0;i--)if(z>=m.zones[i][0])return m.zones[i]
  return m.zones[0]
}
function curve(nodes,z){
  let i=1
  while(i<nodes.length-1&&nodes[i][0]<z)i++
  const [a,b]=nodes[i-1], [c,d]=nodes[i], [p,q]=nodes[i-2]||nodes[0], [r,s]=nodes[i+1]||nodes[i]
  if(z<a)return b+(z-a)*(d-b)/(c-a)
  if(z>c)return d+(z-c)*(d-b)/(c-a)
  const t=(z-a)/(c-a)
  return mix(b,d,ease(t))+(c-a)*t*(1-t)*((1-t)*(d-q)/(c-p)-t*(s-b)/(r-a))
}
export function line(m,z){return curve(m.bends,z)}
export function forkAt(m,z){
  for(const f of m.forks)if(z>f[0]&&z<f[1])return f
  return null
}
// Each bypass straightens a switchback, then blends into the shared landing.
export function split(m,z,f=forkAt(m,z)){
  if(!f)return 0
  const [a,b,dir]=f,t=(z-a)/(b-a)
  const chord=mix(line(m,a),line(m,b),t)
  const delta=(chord-line(m,z))*dir*.91-7
  const distance=Math.min(z-a,b-z)
  const taper=z-a>b-z&&f[6]?f[6]:55
  return dir*(12*smooth(0,taper-4,distance)+.5*(delta+Math.sqrt(delta*delta+36))*smooth(0,taper,distance))
}
export function lane(m,z,alt){
  return line(m,z)+(alt?split(m,z):0)
}
export function lipAt(m,z,range=13){
  for(const l of m.lips)if(z<=l[0]&&z>=l[0]-range)return l
  return null
}
export function roller(m,z){
  if(m.rollers)for(const set of m.rollers){
    const [a,period,n]=set
    if(z>=a&&z<a+n*period){
      const p=(z-a)/period
      return {start:a+Math.floor(p)*period,phase:p%1,period}
    }
  }
  return null
}
export function height(m,z){
  // Shallow rollers between the big shapes
  let y=-m.grade*z+2.45*Math.sin(z*.029)+.61*Math.sin(z*.076+1.2)+.125*Math.cos(z*.242)
  if(m.profile)y+=curve(m.profile,z)
  if(m.rollers)for(const [a,p,n,h] of m.rollers){
    if(z>a&&z<a+n*p)y+=h*.5*(1-Math.cos(TAU*(z-a)/p))
  }
  for(const [p,k] of m.lips){
    if(z<=p-12)break
    const r=z-p
    if(r>0)y+=k*(2.1-3.75*clamp(r))
    else y+=k*2.1*((r+12)/12)**2
  }
  return y
}
// The short discontinuity under each lip is a drop, never a wall.
export function uplift(f,z){
  if(!f)return 0
  const d=Math.min(z-f[0],f[1]-z)
  return smooth(24,60,d)*[0,1.6,3.7,5.3][f[4]]
}
export function width(m,z){
  const broad=m===mountains[0]?4.05:m.climate==='snow'?4.2:m.climate==='rain'?3.83:3.65
  return broad+.22*Math.sin(z*.034)+.16*Math.cos(z*.055)
}
export function bank(m,z){
  return clamp((2*line(m,z)-line(m,z-12)-line(m,z+12))*.059,-.117,.117)
}
export function ground(m,z,x){
  const y=height(m,z),p=line(m,z),u=x-p,w=width(m,z),f=forkAt(m,z),v=u-split(m,z,f)
  const a=Math.abs(u),b=Math.abs(v),d=f?Math.min(a-w,b-2.45):a-w
  const berm=bank(m,z)*clamp(u,-w,w)*smooth(8,3,a)
  const rise=f?uplift(f,z)*smooth(5,2.55,b)*smooth(w,w+1.6,a):0
  const district=section(m,z)
  const wash=district[2]==='ridge'?.016:district[2]==='forest'?.012:.006
  const ripple=wash*(Math.cos(z*1.24+x*.7)+.56*Math.sin(z*2.31-x*.42))
  return y+berm+rise+ripple+smooth(0,2.5,d)*(.26+.19*Math.sin(.85*z+.6*x)+.22*Math.cos(.43*x))-
    smooth(.7,6,d)*cliffs(m,z)*16
}
export function surface(m,z,x){
  const u=x-line(m,z),f=forkAt(m,z),v=u-split(m,z,f)
  const primary=Math.abs(u)-width(m,z),secondary=Math.abs(v)-2.45
  const alt=!!f&&secondary<primary
  const dx=alt?v:u,edge=alt?secondary:primary
  const [,,zone,base]=section(m,z)
  const mat=edge>.28?(zone==='ridge'?'cliff':zone==='town'?'wall':m.climate==='snow'?'powder':m.climate==='desert'||m.climate==='ember'?'dune':'grass'):
    alt&&uplift(f,z)>.4?(f[4]===3?'tile':'wood'):
    m.water?.some(([a,b])=>z>=a&&z<b)?'ford':
    lipAt(m,z,10)?'wood':base||(zone==='ridge'?'scree':zone==='town'?'stone':'dirt')
  return {dx,alt,edge,zone,mat,f}
}
export const rings=m=>m.forks.map(f=>{
  const z=f[5]
  return {x:lane(m,z,true),z,name:f[3]}
})


export function cliffs(m,z){
  for(let i=0;i<m.zones.length;i++){
    const [pos,,kind]=m.zones[i]
    if(kind==='ridge'&&z>pos-12&&z<(m.zones[i+1]?.[0]??1e4)+12)
      return smooth(0,16,Math.min(z-pos+12,(m.zones[i+1]?.[0]??1e4)-z+12))
  }
  return 0
}
