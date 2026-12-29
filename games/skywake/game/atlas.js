import {sin,cos,PI,hypot,abs,clamp,ease,mix,max,min,floor} from './mesh.js'

import {coast,arches} from './coasts.js'

export const zones=[
 {name:'Bellwater',x:0,z:0,tint:'#9cd97d',hint:'Glide below the ivy arches'},
 {name:'Cinder Crown',x:-848,z:-610,tint:'#ff8661',hint:'Circle the caldera'},
 {name:'Pearlspine',x:775,z:815,tint:'#c2f1ff',hint:'Look between the blue spires'},
 {name:'Saffron Sea',x:788,z:-704,tint:'#ffce7b',hint:'Search the sunken temples'},
 {name:'The Updrafts',x:-740,z:724,tint:'#f3baff',hint:'Follow the falling gardens'},
 {name:'Haven',tint:'#72eeff',hint:'Meet the migrating village'},
 {name:'Tideglass',x:1690,z:0,tint:'#6bf6d9',hint:'Skim the coral straits'},
 {name:'Lantern Reach',x:-1690,z:0,tint:'#efa4fa',hint:'Climb above the night shrines'}
]
export const visibleRegions=[0,1,2,3,4,6,7]
export function region(x,z){
 if(abs(x)>1280&&hypot(abs(x)-1690,z)<601)return x>0?6:7
 const v=x<0?(z<0?1:4):z<0?3:2,b=zones[v]
 return hypot(b.x-x,b.z-z)<637?v:0
}
export function river(z){
 return (sin((z-64)*.014)*31+sin((z-64)*.005)*43)*ease((abs(z)-64)/121)
}
export const width=z=>20+4*sin(z*.058)+2*cos(z*.107)+ease((abs(z)-450)/165)*52
export const bridges=[52,232,429,-214].map(z=>({x:river(z),z,w:width(z)*.86,h:z===52?11:15}))
export const tunnels=[...bridges,...arches]
export function vault(b,x){return b.h*sqrt1((x-b.x)/b.w)-(b.lagoon?1:0)}
export function deckAt(b,x){
 const u=abs(x-b.x)
 if(b.lagoon)return (b.h+10.3)*sqrt1(u/(b.w+10.3))-1
 return u>b.w*1.95?-1:b.h+4.08-1.92*clamp(u/(b.w*1.4))**1.57
}
function sqrt1(x){return Math.sqrt(max(0,1-x*x))}
export const islands=[
 [-398,114,370,64],[-572,165,494,85],[-740,230,661,113],[-926,280,768,86],
 [-850,345,945,67],[-563,250,878,70],[-730,383,1060,58],[-1072,168,555,92],[-430,322,731,48],
 [-220,195,930,75],[-804,185,392,44],[-980,396,1200,71],[-1130,245,958,65]
]
export const ruins=[[788,-704,77],[890,-588,38],[710,-885,62],[541,-557,48],[1045,-897,70]]
export function volcano(x,z){return hypot(x+848,z+610)}
export function height(x,z){
 if(abs(x)>1450)return coast(x,z)
 const r=hypot(x,z),surf=ease((r-1190+70*sin(z*.014)+70*cos(x*.014))/300)
 const dx=abs(x-river(z)),shore=dx-width(z)
 const val=ease((abs(z)-540)/230)
 const u=sin(.014*x+.012*z)*cos(.019*z),v=cos(.043*x+.026*z)*sin(.056*z-.011*x)
 let hills=28+u*22+v*6+18*cos(x*.009-z*.008)
 hills+=max(0,(sin(.017*x-.007*z)*.59+.43*sin(.023*z+.008*x)))*54
 if(x<0&&z<0){
    let f=volcano(x,z)+u*26+v*14
    const rim=clamp((425-f)/295)
    hills=mix(hills,16+rim*rim*241+rim*(sin(.03*x)*22+u*27+v*23),ease((680-f)/295))
    hills=mix(hills,201,ease((128-f)/46))
 }else if(z>400&&x>-290){
    const h=clamp((z-400)/490)*ease((x+290)/700)
    const peaks=max(0,1-hypot(x-770,z-934)/475,1-hypot(x-372,z-882)/300,1-hypot(x-1090,z-720)/328)
    hills+=h*(32+56*u+peaks*(300+v*49)+abs(sin(.018*x+.008*z))*57)
 }else if(x>110&&z<0){
    const desert=ease((610-hypot(788-x,-704-z))/174)
    hills=mix(hills,39+13*sin(x*.026+sin(z*.025))+v*5+u*8,desert)
    for(const [a,b,s] of ruins)hills=mix(hills,41,ease((s*1.6-hypot(x-a,z-b))/(s*.78)))
 }
 const bank=clamp(shore*.66,-7,5)+ease((shore-6-v*3)/6)*(4.3+u*2)
    +ease((shore-19-u*8)/5)*(6+v*4)+ease((shore-32+u*8)/25)*(15+u*12)
 // A low saddle along the northern leg of Haven's migration leaves
 // clearance for the flukes even when the whale comes down to drink.
 const saddle=44+max(0,abs(x)-240)*.42+max(0,abs(z-225)-111)*1.32
 hills=min(hills,saddle)
 const gorge=mix(bank,hills,ease((shore-49)/75))
 const mainland=mix(mix(gorge,hills,val),-11,max(surf,ease((abs(x)-1230)/215)))
 return abs(x)>1280?max(mainland,coast(x,z)):mainland
}
export function whale(t){
 const a=t*.027
 return {x:48+535*sin(a),z:-154+432*cos(a),y:68+91*(1-cos(a))+34*(1+cos(a))*ease((1-cos(a))*12)+sin(t*.39)*2.2,
  yaw:PI*.5+Math.atan2(432*sin(a),535*cos(a))}
}
export function haven(t){
 const b=whale(t)
 return [b.x,b.y+28,b.z]
}
export const eggs=[
 [river(129),4,129,'Honey','Over the first bend'],
 [-1010,217,-627,'Obsidian','Above the sunset rim'],
 [762,0,934,'Aurora','On the central peak'],
 [788,64,-702,'Amber','Inside the solar court'],
 [-850,356,945,'Orchid','Among the highest blossoms'],
 [-64,0,-371,'Lily','By the southern inlet'],
 [1100,0,737,'Glacier','Past the eastern summit'],
 [-1128,258,958,'Pearl','In the far western garden'],
 [1667,31,-181,'Conch','Over the striped sail'],
 [1898,0,218,'Seafoam','Beyond the last sea arch'],
 [-1740,132,41,'Moonstone','Above the great shrine'],
 [-1854,0,406,'Dusk','On the far northern hill']
]
export const pups=[
 [river(313),12,313,'Pip'],[-843,247,-610,'Coal'],[545,0,744,'Sleet'],
 [710,70,-885,'Lark'],[-570,178,494,'Plum'],[river(-182),9,-182,'Fin'],
 [1782,15,-83,'Bay'],[1680,63,163,'Reef'],[-1602,77,-48,'Wisp'],[-1911,47,89,'Vesper']
]
for(const p of eggs.concat(pups))p[1]=max(height(p[0],p[2])+8,p[1])
// A second set of secrets is found by sight alone.
export const relics=[[0,4,52],[-980,408,1200],[1045,68,-897],[-848,212,-610],[372,0,882],[1578,5,188],[-1887,157,-262]]
for(const p of relics)p[1]=max(height(p[0],p[2])+7,p[1])
export function target(nav,t){
 if(!nav)return null
 const [kind,i]=nav
 if(kind==='home')return haven(t)
 if(kind==='egg')return eggs[i]
 if(kind==='pup')return pups[i]
 const z=zones[i]
 return [z.x,i===4?259:max(26,height(z.x,z.z)+34),z.z]
}
export const count=n=>{let t=0;for(;n;n>>>=1)t+=n&1;return t}
export function rank(b){return min(9,floor((count(b.eggs)+count(b.pups)*2+count(b.wins)*2+count(b.relics))/6))}
export const breeds=[
 {name:'Sunwing',effect:'Intense flame',speed:33,range:103,power:1.32,turn:1.32,dash:1.08,unlocked:()=>true},
 {name:'Kingfisher',effect:'Quicker turns and longer dashes',speed:35,range:97,power:1,turn:1.61,dash:1.45,unlocked:b=>b.eggs&&b.pups,need:'1 egg + 1 rescue'},
 {name:'Moonveil',effect:'Long-range frost and extra armour',speed:33,range:154,power:1.1,turn:1.4,dash:1.1,unlocked:b=>count(b.eggs)>=4||b.wins&140,need:'4 eggs or a guardian victory'},
 {name:'Eclipse',effect:'Blazing speed and violet lightning',speed:41,range:131,power:1.43,turn:1.4,dash:1.32,unlocked:b=>rank(b)>=4,need:'Sanctuary level 4'},
 {name:'Sundiver',effect:'Fast diving, strong thermal lift and quick recharge',speed:38,range:112,power:1.23,turn:1.52,dash:1.39,unlocked:b=>!!((b.eggs&768)&&(b.eggs&3072))||!!(b.wins&48),need:'An egg from both outer seas or win an island event'}
]
