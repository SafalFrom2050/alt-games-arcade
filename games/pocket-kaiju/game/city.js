import {cities,clamp,random,tau} from './world.js'
import {BOX,BALL,SOFT,CAN,ROOF,GEM,CONE,RING,TILE,STAR,HOOP} from './mesh.js'
import {fixture,snack,kiosk} from './festival.js'
import {skyline,keepsake} from './landmarks.js'
import {BLOCK,BAND,SHARD,TUSK,EGG} from './mesh.js'
const {sin,cos,PI,abs,hypot}=Math
const cream=0xfff3d9,red=0xf24348,ink=0x292442,teal=0x149499,gold=0xffb223,rose=0xff7798
const paint=[0xf94a45,0x2fc9c5,0xffad15,0x547aca,0xf7749c,0xffe5b4]
export function prop(b,o,t,city,lod=2){
  const {push,pop,draw:D,blob,beam}=b
  const {x,z,type:k,variant:i}=o,c=o.flash?cream:paint[i],h=o.h,r=o.r
  if(!o.ammo&&lod>0)blob(x,.041,z,r*3.34,r*3.24,.4)
  push(x,o.y+.029,z,o.yaw,1,0,o.flash?.057*sin(t*41):0)
  if(['sushi','melon','cake'].includes(k)){
    push(0,.255+.065*sin(t*3.1+x+z),0,t*.67)
    snack(b,k,city)
    pop()
    D(RING,0xffea76,0,.016,0,.531,1,.531,0,0,0,2)
  }else if(k==='cone'){
    D(BOX,ink,0,.049,0,.442,.083,.442)
    D(CONE,0xff642c,0,.327,0,.382,.551,.382)
    D(CAN,cream,0,.311,0,.226,.104,.226)
  }else if(k==='bin'&&city===4){
    D(CAN,ink,0,.062,0,.616,.15,.616)
    D(CAN,red,0,.476,0,.563,.79,.563)
    D(SOFT,red,0,.862,0,.665,.158,.667)
    D(CAN,red,0,.927,0,.528,.103,.528)
    if(lod){
      D(BOX,ink,0,.684,.277,.304,.073,.039)
      D(BOX,cream,0,.495,.277,.184,.202,.044)
      D(BOX,ink,0,.484,.303,.117,.026,.023)
    }
  }else if(k==='drum'||k==='bin'){
    const boom=k==='drum'
    const binColor=[teal,0x235660,0xb96838,0x255548,teal,0x2288bf,0x208854,0x833a33,0x2e6c8a][city]
    D(CAN,boom?red:binColor,0,h*.5,0,r*1.7,h,r*1.7)
    for(let j=-1;j<=1;j++)D(CAN,j===0?boom?gold:cream:ink,0,(.52+j*.39)*h,0,r*1.83,j===0?h*.247:.06,r*1.83)
    if(boom)D(STAR,ink,0,h*.51,r*.87,r*.69,.072,r*.69,0,PI/2)
    else if(lod){
      D(CAN,city===8?0xe1fbff:binColor,0,h+.021,0,.661,.097,.661)
      if(city===8)D(BALL,0xfaffff,0,h+.063,0,.661,.168,.654)
      else if(city===2||city===7){
        D(CONE,gold,0,h+.151,0,.663,.241,.663)
        D(BALL,gold,0,h+.288,0,.102)
      }else if(city===5||city===6){
        D(BALL,city===5?red:gold,0,h+.033,0,.658,.273,.667)
        D(BAND,cream,0,h*.497,.281,.291,.436,.281,0,PI/2)
      }else D(BOX,ink,0,h+.069,0,.299,.092,.129)
    }
  }else if(k==='scooter'){
    for(const s of [-1,1]){
      D(CAN,ink,0,.253,s*.581,.523,.16,.523,0,0,PI/2)
      D(CAN,cream,0,.253,s*.581,.302,.174,.302,0,0,PI/2)
      D(CAN,0x878ba3,0,.253,s*.581,.163,.202,.163,0,0,PI/2)
      if(lod>0){
        beam(ink,.16*s,1.081,.433,.334*s,1.29,.461,.023,CAN)
        D(BALL,ink,s*.339,1.32,.459,.137,.123,.042)
        D(BALL,0xb8eafd,s*.339,1.32,.433,.12,.103,.035)
      }
    }
    D(SOFT,c,0,.363,-.062,.489,.113,1.049)
    D(SOFT,c,0,.536,-.453,.541,.397,.788,0,0,0,1)
    D(SOFT,ink,0,.764,-.423,.504,.143,.674)
    D(SOFT,c,0,.677,.377,.481,.698,.215,0,-.29)
    D(BOX,ink,0,1.047,.275,.806,.072,.083)
    D(BALL,c,0,1.074,.364,.369,.318,.314)
    D(CAN,cream,0,1.086,.493,.236,.079,.236,0,PI/2,0,2)
    D(BOX,red,0,.581,-.844,.293,.106,.059)
  }else if(k==='taxi'||k==='van'){
    const van=k==='van',w=van?2:1.78,d=van?4.55:3.98
    D(lod?SOFT:BOX,c,0,.748,0,w,.842,d)
    D(lod?SOFT:BOX,0x254766,0,van?1.661:1.301,-.145,w*.9,van?1.18:.769,van?d*.91:d*.659,0,0,0,3)
    D(BOX,van?c:cream,0,van?2.246:1.645,-.164,w*.91,.141,van?d*.92:d*.57)
    if(lod){
      D(BOX,c,0,1.38,0,w*.941,van?1.54:.61,.139)
      if(van)D(BOX,c,0,1.61,-1,w*.938,1.18,2.13)
      else D(BOX,gold,0,1.788,-.162,.55,.18,.25)
      for(const s of [-1,1]){
        for(const j of [-1,1]){
          D(CAN,ink,s*w*.47,.378,d*j*.313,.769,.239,.769,0,0,PI/2)
          D(CAN,cream,s*w*.51,.378,d*j*.313,.421,.137,.421,0,0,PI/2)
        }
        D(BOX,cream,s*.531,.843,d*.499,.36,.193,.11,0,0,0,2)
        D(BOX,red,s*.542,.78,-d*.499,.356,.169,.069)
      }
      D(BOX,ink,0,.562,d*.498,.662,.251,.125)
    }
  }else if(k==='stall'){
    kiosk(b,city,i,t,lod)
  }else if(k==='lamp'){
    if(lod&&cities[city].night>.24)b.pool(0xffdd75,0,.045,0,7.6,7.6,.56)
    D(CAN,ink,0,2.15,0,.139,4.3,.139)
    D(BOX,ink,0,4.269,0,.839,.162,.611)
    D(SOFT,0xffde75,0,3.912,0,.548,.611,.513,0,0,0,2)
  }else if(k==='tree'){
    const leaf=cities[city].trees[i%3]
    D(CAN,0x724257,0,1.94,0,.382,3.9,.382)
    if([2,5,6,7].includes(city)){
      for(let j=0;j<7;j++){
        const a=j*.898
        D(GEM,cities[city].trees[j%3],sin(a)*.85,3.928+cos(j*4)*.42,cos(a)*.85,.854,.46,3.599,a,.273)
      }
    }else if(city===8){
      for(let i=0;i<3;i++){
        D(CONE,leaf,0,2.43+i*1.16,0,3.6-i*.699,3.217,3.6-i*.699)
        D(CONE,0xebf6ff,0,2.91+i*1.16,0,2.597-i*.519,2.437,2.597-i*.519)
      }
    }else{
      D(GEM,leaf,0,4.312,0,3.34,city===1?4.295:2.773,3.21)
      if(lod>0)for(let j=0;j<6;j++){
        const a=j*1.05
        D(GEM,cities[city].trees[j%3],sin(a)*1.28,3.81+cos(j*4)*.42,cos(a)*1.28,2.242,1.88,2.1,a)
        if(j%2)beam(0x83495b,0,2,0,sin(a),3.55,cos(a),.18)
      }
    }
  }else if(k==='charm'){
    D(RING,gold,0,.012,0,2.533,1,2.533,0,0,0,2)
    push(0,1.23+sin(t*2)*.244,0,sin(t*1.51)*.85)
    if(city>=3)keepsake(b,city*3+i)
    else souvenir(b,city*3+i)
    D(STAR,gold,0,1.41,0,.942,.181,.94,0,PI/2,t*.4,2)
    pop()
  }else fixture(b,o,t,city,lod)
  pop()
}
function souvenir(b,id){
  const {draw:D,beam}=b
  if(id===0){
    D(BALL,cream,0,-.29,0,1.327,1.316,1.08)
    D(BALL,cream,0,.39,0,1.463,1.189,1.225)
    D(CAN,red,0,-.069,0,1.218,.178,1.052)
    D(BALL,gold,0,-.185,.569,.336)
    D(BALL,cream,.789,.107,0,.443,.922,.44)
    for(const s of [-1,1]){
      D(CONE,cream,s*.48,.817,0,.534,.619,.619,0,0,-s*.34)
      D(CONE,rose,s*.514,.868,.133,.328,.365,.33,0,0,-s*.34)
      D(BALL,ink,s*.306,.436,.565,.097,.178,.094)
      D(BALL,rose,s*.438,.274,.48,.175,.107,.109)
    }
    D(BALL,rose,0,.308,.612,.137)
  }else if(id===1){
    D(CAN,red,0,-.571,0,1.851,.221,1.851)
    for(let i=-1;i<=1;i++)D(BALL,[cream,rose,0xaada73][i+1],i*.44,i===0?.355:-.12,0,.864)
  }else if(id===2){
    D(BALL,gold,0,.14,0,1.358,1.416,1.358)
    D(CAN,gold,0,-.435,0,1.599,.285,1.599)
    D(BALL,ink,0,-.602,0,.541)
    D(HOOP,red,0,.927,0,.688,1,.688,0,PI/2)
  }else if(id===3){
    for(let s of [-1,1])D(BALL,rose,0,s*.242,0,1.815,.74,1.815)
    D(CAN,cream,0,0,0,1.82,.246,1.82)
  }else if(id===4){
    D(HOOP,gold,0,.604,0,1.035,1,1.03,0,PI/2)
    D(BOX,gold,0,-.384,0,.244,1.354,.254)
    for(const y of [-.916,-.51])D(BOX,gold,.19,y,0,.612,.172,.246)
  }else if(id===5){
    for(let j=-3;j<=3;j++)D(SOFT,j%2?gold:0xee8427,sin(j*.53)*.858,.5-cos(j*.53)*.9,0,.502,.85-.13*Math.abs(j),.97-.173*Math.abs(j),0,0,j*.61)
  }else if(id===6){
    D(BALL,teal,0,-.28,0,1.435,.797,1.124)
    beam(teal,.416,-.172,0,.319,.68,0,.319,CAN)
    D(BALL,teal,.334,.737,0,.531)
    beam(gold,.42,.692,0,1.225,.414,0,.249,CONE)
    D(BALL,ink,.418,.779,.231,.095)
  }else if(id===7){
    D(CAN,gold,0,0,0,1.65,.31,1.65,0,PI/2)
    D(STAR,cream,0,0,.189,1.303,.099,1.303,0,PI/2,0,2)
  }else{
    for(let i=0;i<9;i++){
      const a=i*tau/9
      D(BALL,i%2?teal:0x678cf7,sin(a)*.521,0,cos(a)*.521,.61,1.379,.524,a,.867)
    }
    D(BALL,gold,0,.261,0,.744)
  }
}
function landmark(b,g,o,lod){
  const {draw:D,beam,push,pop}=b
  if(g.city>=3)return skyline(b,g,lod)
  const tokyo=g.city===0,paris=g.city===1
  const h=o.h,w=tokyo?8.1:11.5,c=tokyo?0xff3827:0x7b4956
  if(!tokyo&&!paris){
    for(let j=0;j<17;j++){
      const s=35-j*2
      D(BOX,j>14?gold:[0xffc264,0xffd37c,0xffcb6e][j%3],0,j*2+1,0,s,2,s)
      if(lod&&j<9)for(let k=-1;k<=1;k++)D(BOX,0xdd9c48,k*5+(j%2)*2,j*2+1,s/2,.1,2,.06)
    }
    D(BOX,ink,0,3.2,17.56,3.4,6.4,.21)
    for(const s of [-1,1]){
      D(BOX,teal,2.1*s,3.2,17.63,.695,7,.37)
      D(BOX,gold,2.1*s,4.48,17.69,.76,1.28,.46)
      // The gateway and flanking obelisks crumble with the pyramid.
      D(BOX,0xf7b045,s*10,6,19,2.3,12,2.3)
      D(ROOF,gold,s*10,13.2,19,2.3,2.4,2.3)
      for(let i=0;i<5;i++)D(BOX,teal,s*10,2+i*1.953,20.17,.74,1.072,.17,0,0,i*.57)
    }
    return
  }
  const bands=[[0,w],[.22,w*.5],[.33,w*.382],[.51,w*.22],[.664,w*.137],[.823,.55],[.92,.36]]
  for(let i=0;i<bands.length-1;i++){
    const [u,r]=bands[i],[v,s]=bands[i+1]
    for(let j=0;j<4;j++){
      push(0,0,0,j*PI/2)
      const color=tokyo&&i%2?cream:c
      beam(color,-r,u*h,r,-s,v*h,s,1.48-i*.16)
      const n=i===0?3:2
      if(lod||i<3)for(let m=0;m<n;m++){
        const w0=r+(s-r)*m/n,w1=r+(s-r)*(m+1)/n
        const y0=h*(u+(v-u)*m/n),y1=h*(u+(v-u)*(m+1)/n)
        for(const side of [-1,1])if(i||m>0){
          beam(color,side*w0,y0,w0,-side*w1,y1,w1,.44-i*.043)
          if(side===1)beam(color,w0,y0,w0,-w0,y0,w0,.46)
        }else beam(color,side*w0*.94,y0+1.1,w0,0,y1+2.22,w1,.876)
      }
      pop()
    }
    if(i===0||i===2||i===4){
      D(BOX,paris?gold:cream,0,h*v,0,s*2.77,1.95,s*2.77)
      D(BOX,paris?c:ink,0,h*v+.36,0,s*2.82,.578,s*2.82)
      D(BOX,c,0,h*v-1,0,s*2.86,.491,s*2.86)
    }
  }
  D(CAN,c,0,h*.942,0,.56,h*.116,.56)
  D(BALL,0xff5642,0,h,0,1.344,1.344,1.344,0,0,0,2)
  if(tokyo){
    for(let s of [-1,1]){
      D(CAN,c,s*5,4.3,12,.893,8.6,.893)
      D(CAN,ink,s*5,.837,12,1,1.67,1)
      push(s*8,1.84,12,0,2)
      souvenir(b,0);pop()
    }
    D(BOX,c,0,6.1,12,12.98,.621,.712)
    D(BOX,c,0,8.3,12,14.415,1.048,.919)
    D(BOX,ink,0,9.031,12,15.624,.518,1.389)
    D(BOX,gold,0,7.1,12,1.154,2.147,.427)
  }else{
    for(let s of [-1,1])for(let i=0;i<6;i++){
      D(CAN,cream,s*16,1.65,-10+i*4,1.231,3.3,1.231)
      D(BALL,0xffdf77,s*16,4,-10+i*4,1.554,1.533,1.553,0,0,0,2)
    }
  }
}
// The high camera makes whole rooftops legible. Use the longer edge as
// the length of a court or pool. Keep the field markings at low detail,
// with the moving pieces only when players are close enough to see them.
function roofUse(city,o){
  const j=o.style??0,h=o.type==='tower'
  if(city===6&&(j===1||j===4&&h&&o.variant===0))return 62
  if((city===5&&j<2)||(city===7&&!h)||(city===6&&j===3))return 63
  if(h&&(city===0||city===3||city===5)&&j===2)return 61
  if(city===2&&j%3!==0||(city===0||city===5)&&j===4)return 64
  return 0
}
function deck(b,g,o,H,lod,use){
  const {draw:D,push,pop,beam}=b
  const w=Math.max(o.w,o.d),d=Math.min(o.w,o.d),k=Math.min(1,d*.104)
  const t=g.time+o.x*.275
  push(0,H,0,o.w<o.d?PI/2:0)
  if(use===61){
    const a=d*.89
    D(BLOCK,0x374368,0,.235,0,a+.12,.47,a+.12)
    D(TILE,0x364164,0,.51,0,a*.958,1,a*.958,0,0,0,use)
    if(lod){
      for(const x of [-1,1])for(const z of [-1,1])
        D(BOX,z>0?0x5effd1:0xff4959,a*.365*x,.58,a*.365*z,a*.087,.24,a*.045,0,0,0,2)
      // Wind sock
      const x=-w*.402,z=-d*.36
      beam(cream,x,0,z,x,3.2*k,z,.111)
      push(x,3.12*k,z,.29*sin(t*2),k,0,-.18+sin(t*5)*.08)
      for(let i=0;i<3;i++)D(BOX,i%2?cream:red,.32+i*.608,0,0,.63,.73-i*.112,.558-i*.081)
      pop()
    }
  }else if(use===62){
    const x=w*.943,z=d*.873
    D(BOX,0xf5ba43,0,.14,0,x+.251,.31,z+.251)
    D(TILE,0x43be6e,0,.32,0,x,1,z,0,0,0,use)
    if(lod){
      for(const s of [-1,1]){
        const u=s*x*.461
        for(const j of [-1,1])D(BOX,cream,u,.91,z*.166*j,.126,1.22,.141)
        D(BOX,cream,u,1.51,0,.159,.149,z*.345)
        D(BOX,teal,0,.59,s*d*.476,w*.997,.77,.18)
      }
      D(GEM,cream,w*.232,.616,-z*.176,.618)
    }
  }else if(use===63){
    D(BOX,0xe6b079,0,.131,0,w*.961,.28,d*.943)
    const x=-w*.118,a=w*.615,z=d*.665
    D(BOX,cream,x,.371,0,a+.512,.334,z+.512)
    D(TILE,0x3fecfa,x,.564,0,a,1,z,0,0,0,use)
    if(lod){
      const u=x+sin(t*.51)*a*.258,v=cos(t*.41)*z*.235
      D(BAND,0xff5a77,u,.683+sin(2*t)*.048,v,1.723,.86,1.723,0,.097*sin(t))
      for(const s of [-1,1]){
        D(BOX,cream,w*.298,.477,d*.255*s,1.34,.444,2.16)
        D(BOX,s<0?teal:rose,w*.298,.734,d*.255*s,.877,.11,1.878)
      }
      D(BOX,ink,w*.331,1.336,0,.123,2.18,.123)
      D(CONE,cream,w*.331,2.57,0,2.91,.832,2.91)
      D(CONE,rose,w*.331,2.726,0,2.276,.66,2.276)
    }
  }else{
    D(BOX,0xb1ab9c,0,.131,0,w*.961,.28,d*.943)
    for(const s of [-1,1]){
      const x=w*.219*s
      push(x,.518+d*.061,0,0,1,.198)
      D(BOX,ink,0,-.104,0,w*.372,.24,d*.566)
      D(TILE,0x446fa4,0,.052,0,w*.372,1,d*.566,0,0,0,use)
      pop()
      if(lod)D(BOX,0x897886,x,.514,-d*.137,.42,.341+d*.103,.42)
    }
  }
  pop()
}
export function tower(b,g,o,lod,cut=1){
  const {draw:D,beam,push,pop,blob}=b
  const {x,z,w,d,h,variant:i}=o
  const hp=o.hp/o.max,topple=clamp((o.angle||0)/1.58),lean=o.flash?sin(o.flash*35)*.044:0
  const city=g.city,c=cities[city].walls[i],style=o.style||0
  if(lod)blob(x,.027,z,(w||23)*1.65,(d||23)*1.78)
  const turn=o.tilt||0
  push(x,-(o.crush||0)*Math.max(w||0,d||0,o.r*2)*.61,z,turn,1,(o.angle||0)+lean)
  push(0,0,0,-turn)
  if(o.type==='mark'){
    landmark(b,g,o,lod)
    pop();pop();return
  }
  const n=o.max
  const levels=o.dead?o.before||n:Math.ceil(hp*n)
  const height=h/n,high=o.type==='tower',tint=o.flash?cream:c
  const count=Math.max(1,Math.min(levels,Math.ceil(cut*n)))
  const modern=high&&(city===7||o.district==='high'||(city===0||city===3||city===5)&&style!==3)
  const skin=modern?5:4
  const shape=modern&&(city===7||style===2)?BLOCK:BOX
  if(!lod&&!o.dead)D(shape,tint,0,height*count*.5,0,w,height*count,d,0,0,0,skin)
  else for(let j=0;j<count;j++){
    const skew=topple**2*j*j*.133
    push(skew,j*height+skew*.17,skew,skew*.46)
    D(shape,tint,0,height*.5,0,w,height,d,0,0,0,skin)
    const rim=city===3?style%2?0xef62cc:0x4cffff:city===7?0xcfffff:city===1?cream:i%2?paint[(i+3)%6]:cream
    D(shape,rim,0,height-.117,0,w+.275,.258,d+.275,0,0,0,city===3||city===7?2:0)
    if(lod&&modern&&city===5)D(BLOCK,cream,0,height*.58,0,w+.81,.272,d+1.16)
    if(lod&&city===3&&!modern&&j){
      D(BOX,ink,w*.18,height*.33,d*.5+.53,w*.341,.149,1.041)
      beam(ink,w*.32,height*.33,d*.5+.84,0,-height*.67,d*.5+.84,.206)
    }
    pop()
  }
  const H=height*count
  const use=roofUse(city,o)
  if(count<n||o.dead){
    // The cutaway roof follows the highest remaining slab. Leave a
    // chamfered rim and exposed girders instead of a bright blank cap.
    D(shape,0x625975,0,H+.028,0,w-.41,.131,d-.41)
    if(cut<1){
      D(shape,city===3?0x353364:0x90828c,0,H+.119,0,w*.84,.124,d*.84)
      D(BOX,tint,w*.143,H+.243,-d*.16,w*.368,.456,d*.373)
    }else for(let i=-1;i<=1;i++){
      D(BOX,0x554564,i*w*.298,H,.12*i*d,w*.24,.97,d*.49,i*.69,.175,i*.213)
      if(lod)beam(0x865451,i*w*.281,H,0,i*w*.219,H+1.46,d*.23,.18)
    }
  }else if((city===1||city===4||city===8)&&!modern){
    const tile=city===8?[red,teal,0x496899][style%3]:city===4?0x385069:0x494765
    D(ROOF,tile,0,H+1.236,0,w+.35,2.5,d+.35)
    if(city===8)D(ROOF,0xe7f6ff,0,H+1.536,0,w+.39,2.264,d+.39)
    if(lod)for(const s of [-1,1]){
      D(BOX,0xc26550,w*.227*s,H+2,0,.978,3.14,1.37)
      D(BOX,cream,w*.227*s,H+3.38,0,1.14,.35,1.48)
      D(BOX,cream,w*.296*s,H+.64,d*.431,1.96,1.67,1.32)
      D(BOX,0x295b75,w*.296*s,H+.64,d*.431+.686,1.43,1.415,.075)
      D(ROOF,tile,w*.296*s,H+1.817,d*.431,2.37,.688,1.72)
    }
  }else if(city===0&&o.district==='old'){
    for(let j=0;j<2;j++){
      D(ROOF,0x217578,0,H+j*1.57+.623,0,w*(1.17-.41*j),1.371,d*(1.17-.41*j))
      D(BOX,red,0,H+j*1.57+1.37,0,w*(.684-.35*j),.511,d*(.684-.35*j))
    }
    D(CONE,gold,0,H+4.11,0,.715,2.673,.728)
  }else if(modern&&city===7){
    for(let j=0;j<3;j++){
      D(BLOCK,0xb9efff,0,H+.75+j*1.51,0,w*(.91-j*.211),1.51,d*(.91-j*.211),0,0,0,5)
    }
    if(lod){
      D(CONE,0xb5ffff,0,H+9.51,0,2,10,2)
      for(const s of [-1,1])D(BOX,gold,s*w*.394,H*.5,d*.5,.237,H,.335,0,0,0,2)
    }
  }else if(city===3&&style%3===1){
    D(BLOCK,c,0,H+1.29,0,w*.82,2.57,d*.82,0,0,0,5)
    D(BLOCK,0x59eafa,0,H+2.68,0,w*.85,.33,d*.85,0,0,0,2)
    D(BLOCK,ink,0,H+4.21,0,w*.569,2.9,d*.553)
    D(CONE,red,0,H+8.176,0,.681,6.52,.673,0,0,0,2)
  }else if(city===2&&i%2){
    D(BALL,teal,0,H,0,w*.75,w*.64,d*.8)
    D(CONE,gold,0,H+w*.336,0,1,4,1)
  }else if(use){
    deck(b,g,o,H,lod,use)
  }else if(lod&&city===3){
    for(const s of [-1,1])beam(ink,s*1.6,H,0,s*1.13,H+3,0,.33)
    D(CAN,0xbd6548,0,H+3.77,0,3.45,3.67,3.45)
    D(CAN,ink,0,H+3.9,0,3.59,.27,3.59)
    D(CONE,ink,0,H+6.16,0,3.944,1.44,3.944)
  }else if(lod&&(style===0&&high||style===5&&(city===5||city===6))){
    D(BOX,cream,0,H+.196,0,w+.19,.449,d+.19)
    D(BOX,0x6ebc68,0,H+.41,0,w-.69,.171,d-.69)
    for(const s of [-1,1]){
      D(CAN,0x86515c,s*w*.281,H+1.36,d*.183,.38,2.37,.38)
      D(GEM,cities[city].trees[style%3],s*w*.281,H+3.14,d*.183,3.5,2.98,3.34)
    }
    D(BOX,0x42739a,0,H+.821,-d*.18,w*.7,.217,d*.369,0,-.16,0,3)
  }else if(lod){
    D(BOX,0x93959f,0,H+.056,0,w-.403,.174,d-.403)
    D(BOX,c,w*-.143,H+.932,d*.123,w*.55,1.77,d*.46)
    D(BOX,cream,w*-.143,H+1.834,d*.123,w*.57,.138,d*.49)
    for(let s of [-1,1]){
      const x=w*(-.143+s*.108),r=Math.min(w*.133,d*.348)
      D(CAN,ink,x,H+1.957,d*.122,r,.143,r)
      for(let j=0;j<2;j++)D(BOX,0x8796ad,x,H+2.041,d*.122,r*.834,.065,r*.163,g.time*2.36+s+j*PI/2)
    }
    if(i%3===0)beam(red,0,H,0,0,H+4.56,0,.119)
  }
  if(lod&&!o.dead&&H>=4.16){
    const sign=10+city*4+i%4
    if(cities[city].night>.24)b.pool(i%2?0xff7398:0x71eaf7,0,.061,d*.5+.4,w,9,.39)
    D(BOX,ink,0,1.39,d*.5,w*.405,2.821,.13)
    D(BOX,c,0,3.347,d*.5+.214,w*.636,1.58,.37,0,0,0,sign)
    for(const s of [-1,1])D(BOX,cream,s*w*.236,1.37,d*.5,.395,2.8,.355)
    if((city===0||city===3||city===6)&&H>(high?h*.547:4.254)+1.16)for(const s of [-1,1]){
      D(BOX,c,s*(w/2+.19),high?h*.547:4.254,0,d*.692,2.228,.416,s*PI/2,0,0,sign)
      if(high)D(BOX,paint[i],s*(w/2),H*.5,d*.279,.56,H,.548,0,0,0,city===3?2:0)
    }
    if(city===1||city===4||city===6||!high){
      for(let j=-3;j<=3;j++){
        const a=city===4?0x244a48:city===1?red:paint[style]
        D(BOX,j%2?cream:a,j*w*.085,2.66,d*.5+.77,w*.086,.163,1.58,0,.234)
        D(BOX,j%2?cream:a,j*w*.085,2.314,d*.5+1.49,w*.086,.375,.149)
      }
    }
  }
  pop();pop()
}
