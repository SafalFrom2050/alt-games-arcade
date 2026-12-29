import {cos,sin,atan2,hypot,min,max,clamp,lerp,sub,add} from './mesh.js'
import {river} from './atlas.js'
import {beacons} from './coasts.js'
import {migration} from './flock.js'

const gauntlet=[52,106,156,192,232,286,331,383,429,495,551,618].map((z,i)=>[river(z)+(i===1?3:0),[5,7,10,9,7,9,12,10,7,16,32,62][i],z])
const spires=[
 [-393,115,284],[-396,139,389],[-463,161,472],[-571,194,519],[-675,225,545],
 [-777,251,563],[-890,272,603],[-965,279,669],[-1012,308,757],[-1006,324,867],
 [-921,354,937],[-828,363,966],[-729,333,969],[-629,299,932],[-563,268,872],
 [-532,248,785],[-550,235,669],[-604,213,565],[-640,193,428]
]

const breaker=[
 [1608,8,-235],[1633,11,-173],[1702,14,-138],[1761,18,-95],[1787,10,-34],
 [1769,8,34],[1709,8,72],[1635,15,78],[1583,12,118],[1578,8,188],
 [1631,15,245],[1712,25,279],[1785,14,240],[1825,11,181],[1825,8,119],
 [1847,16,57],[1912,33,29],[1974,25,66],[1995,8,171]
]
const sunVault=[
 [788,98,-897],[792,144,-817],[784,198,-738],[776,232,-655],
 [773,179,-564],[737,99,-502],[661,84,-476],[578,109,-493],
 [546,150,-572],[580,187,-665],[642,143,-737],[714,91,-757],[786,88,-703]
]
const runes=['Fire','Climb','','','Dive','Speed','','Fire','Climb','','Dive','Speed','Fire']
export const activities=[
 {name:'River Rush',type:'Points race',tint:'#ffcb5c',track:gauntlet,start:[0,3,0],limit:20.5,radius:i=>[9.6,10.2,12,12,13,12,13,12,12,12,12,12][i],rival:'Kite',silver:17.7,gold:14.5,
  desc:'Beat Kite through 12 gold rings. Fly through the middle for a perfect gate. Dash on the straights.'},
 {name:'Petal Circuit',type:'High race',tint:'#ed90ed',track:spires,start:[-395,107,190],limit:62,radius:23,rival:'Iris',silver:55,gold:48,
  desc:'Outfly Iris over the gardens. Climb early, bank through the northern turn, then dive for the finish.'},
 {name:'Furnace King',type:'Fire guardian',tint:'#ff7553',start:[-848,318,-822],limit:76,hp:180,silver:43,gold:24,
  desc:'Hold Fire when the heart turns gold. Dash through molten volleys. The King fires a fan of five shots at half health.'},
 {name:'Winter Coil',type:'Ice guardian',tint:'#85deff',start:[677,455,639],limit:89,hp:180,silver:57,gold:38,
  desc:'Get close and hold Fire. Ice armour deflects attacks while blue. Bank away from tracking shards or dash through them.'},
 {name:'Breaker Run',type:'Reef race',tint:'#6bf6d9',track:breaker,start:[1608,6,-322],limit:53,radius:i=>[0,9,14,18].includes(i)?10.5:16,
  rival:'Tern',silver:44,gold:36,desc:'Follow Tern through the limestone arches. Slip into her wake to recharge. Brake around the lighthouse, then dive into the final strait.'},
 {name:'Lantern Festival',type:'Light the sky',tint:'#f198fa',lights:beacons,start:[-1720,36,-376],limit:76,silver:52,gold:37,
  desc:'Light nine floating lanterns before dawn. Aim at the bright paper lantern and hold Fire until it rises. Each light cools your flame.'},
 {name:'Sun Vault',type:'Flight trial',tint:'#fea247',start:[788,94,-977],limit:59,radius:17,track:sunVault,runes,required:6,silver:44,gold:34,
  desc:'Awaken six of nine runes. Cross each coloured ring while performing its move. Gold rings only need a clean pass. Every ring advances the course.'},
 {name:'Aurora Ray',type:'Storm guardian',tint:'#7dfbeb',start:[-1740,201,-229],limit:102,hp:225,ray:true,silver:72,gold:49,
  desc:'Burn both wing crystals to expose the heart. The crystals return at half health. Climb above the shockwave or dash through it before it hits.'},
 migration
]

export const ribbons=['','Bronze','Silver','Gold']
export function medal(i,time){
 const a=activities[i]
 return !time?0:time<=a.gold+1e-7?3:time<=a.silver+1e-7?2:1
}
export function runeReady(g,rune){
 if(rune==='Fire')return g.firing
 if(rune==='Speed')return g.speed>=44
 if(rune==='Climb')return g.pathPitch>.23
 if(rune==='Dive')return g.pathPitch<-.23
 return true
}
export const runeHue={Fire:0xff7555,Speed:0xff70b2,Climb:0x53e8b2,Dive:0x62cfff}
export const runeText={Fire:'Hold Fire',Speed:'Dash past 44 m/s',Climb:'Point up',Dive:'Point down'}

// Catmull-Rom interpolation lets a rival lean into the next turn before
// reaching the ring. Progress is still measured at the gate planes.
const tracks=activities.map(a=>a.rival?[a.start,...a.track]:null)
function route(points,v){
 const i=min(points.length-2,Math.floor(v)),u=v-i
 const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(i+2,points.length-1)]
 return b.map((x,k)=>x+.5*u*(c[k]-a[k]+u*(2*a[k]-5*x+4*c[k]-d[k]+u*(3*(x-c[k])+d[k]-a[k]))))
}
export function rivalAt(id,t){
 const a=activities[id],p=tracks[id],end=p.length-1
 // The short opening lead puts a draft in reach on the first straight.
 const f=clamp(t/a.limit),progress=f*end+.255*(1-f)
 const o=route(p,progress)
 const ahead=route(p,min(end,progress+.09)),behind=route(p,max(0,progress-.09)),v=sub(ahead,behind)
 const yaw=atan2(v[0],v[2])
 o[0]+=3.83*cos(t*.64)*cos(yaw);o[2]-=3.83*cos(t*.64)*sin(yaw)
 o[1]+=sin(t*2)*1.18
 return {o,yaw,pitch:atan2(v[1],hypot(v[0],v[2])),progress}
}
export function slipstream(g){
 const r=rivalAt(g.id,g.elapsed)
 const dx=r.o[0]-g.x,dy=r.o[1]-g.y,dz=r.o[2]-g.z
 const along=dx*sin(r.yaw)+dz*cos(r.yaw)
 const cross=hypot(dx*cos(r.yaw)-dz*sin(r.yaw),dy-along*sin(r.pitch))
 return clamp(1-cross/9)*clamp(along/6)*clamp((39-along)/11)*clamp(cos(r.yaw-g.track)*2-1)
}
export function bossPosition(id,t){
 if(id===2)return [-848+107*sin(t*.215),317+27*sin(t*.43),-610-76*cos(t*.215)]
 if(id===7)return [-1740+93*sin(t*.266),214+24*sin(t*.413),37-72*cos(t*.26)]
 return [708+136*sin(t*.257),449+37*sin(t*.54),856-83*cos(t*.514)]
}
export function rayWing(b,i,t){
 const d=(i?1:-1),u=d*38,v=10+sin(t*2.6+.55)*8.6
 return add(b.pos,[u*cos(b.yaw)-4*sin(b.yaw),v,-u*sin(b.yaw)-4*cos(b.yaw)])
}
export function rayAim(b,t){
 const side=b.crystal.findIndex(v=>v>0)
 return side>=0?rayWing(b,side,t):b.pos
}
