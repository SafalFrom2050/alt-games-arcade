import {TAU,random,line,lane,split,width,ground,surface,section,height,forkAt,clamp} from './trails.js'
import {ring,add,blend,tint} from './mesh.js'
import {landscape} from './terrain.js'
import {wilderness} from './wilderness.js'
import {tree,leafy,rock,grass} from './flora.js'
import {home,clearance,lamp,pagoda,torii,observatory,glacier,cactus,mesa,sandstoneArch} from './places.js'

const cream='#fff7d9',ink='#1d2d45',scarlet='#fe4b29',wood='#854b33'
function mast(b,x,y,z,h){
  for(const d of [-1,1]){
    b.tube([x+d*1.86,y-3,z],[x,y+h,z],.187,scarlet,5,.087)
    b.tube([x,y-3,z+d*1.86],[x,y+h,z],.187,ink,5,.087)
  }
  for(let i=0;i<5;i++){
    const k=y+h*.16*i,s=1.61*(1-i*.16)
    b.box([x,k,z],s*1.86,.17,s*1.86,cream)
    b.tube([x-s,k,z],[x+s*.74,k+h*.16,z],.08,scarlet,4)
  }
  b.tube([x,y+h,z],[x,y+h+1.8,z],.044,ink,5)
  b.box([x,y+h+1.74,z],.227,.26,.23,scarlet,17)
}
function snow(b,m,z,x,s,d,r,zone,low){
  const base=height(m,z),ridge=zone==='ridge',cave=z>1322&&z<1550
  if(z===47&&d<0||z===903&&d>0){
    const u=x+d*(z===47?14.76:Math.abs(s)+16)
    observatory(b,u,base+2,z,r)
  }
  const f=forkAt(m,z)
  if(f&&z===f[5]&&d===f[2]){
    const u=x+s+d*9,y=ground(m,z,x+s)
    if(f[3]==='Snowshoe Lodge')home(b,[u,y-2,z],6.2,7.5,r,false,true)
    else if(f[3]==='Icefall Span'){
      for(let k=0;k<5;k++)glacier(b,u+d*4,y-32,z+(k-2)*4,4.83,29+r()*12,r)
    }else{
      glacier(b,u,y-28,z,6,27,r)
      mast(b,u,y,z,15)
      b.tube([u,y+13,z-1],[u,y+14,z-1.88],.18,cream,13,2.42)
    }
  }
  if(ridge){
    const avoid=z<61&&z>29&&d<0
    if((z+(d<0?1:3))%(cave?5:11)===0&&!avoid){
      const a=x+d*(10+r()*4.6)
      if(clearance(m,a,z,4.34,4)){
        glacier(b,a,base-35,z,4.28+r()*.91,35+(cave?16:r()*11),r)
        if(cave&&Math.abs(s)<7){
          // Tall ice vaults stay above the longest launch on this section.
          const ceiling=base+19+2*r()
          b.box([x,ceiling,z],31,5.5,8,'#86cfe8',19)
          for(let j=0;j<6;j++){
            const u=x+d*(3.3+r()*6.1)
            b.tube([u,ceiling-2,z+j],[u,ceiling-3-r()*4.55,z+j],.42,'#acefff',5,0)
          }
        }
      }
    }
    if(z%18===8){
      const a=x+d*(24+r()*28)
      if(clearance(m,a,z,12,10))glacier(b,a,base-39,z,8+r()*4,38+r()*16,r)
    }
    if(z%4===0&&d*s<4){
      const a=x+d*(width(m,z)+.71)
      glacier(b,a,ground(m,z,a)-1,z,.79+r()*.61,1.26+r()*.86,r)
    }
    return
  }
  if(zone==='town'&&z%12===0){
    const u=x+d*(10.8+r()*2)
    if(clearance(m,u,z,4.04,4))home(b,[u,landscape(m,u,z)-.69,z],6.43,4.7+r()*3.7,r,false,true,low)
    if(z%48===0)mast(b,x+d*18,base,z,13)
  }
  if(z%5===1||zone==='forest'&&z%3===1){
    const a=x+d*(width(m,z)+2.75+r()*(zone==='meadow'?16:6))
    if(clearance(m,a,z,2.4,1.45)){
      const p=[a,landscape(m,a,z)-.37,z]
      if(zone==='meadow'&&r()<.56)glacier(b,a,p[1]-.85,z,1.87,1.4+r()*2.83,r)
      else tree(b,p,5.61+r()*7.15,r,low&&r()<.61,false,true)
    }
  }
  if(!low||!(z%2)){
    const a=x+d*(18+r()*35)
    if(clearance(m,a,z,3.15,2))tree(b,[a,landscape(m,a,z)-1.31,z],7+r()*11,r,true,false,true)
  }
  if(z%4===0&&d*s<4){
    const a=x+d*(width(m,z)+1.46)
    rock(b,[a,landscape(m,a,z)-.41,z],1.27,.92+r()*.77,r,'#add2ff')
  }
}

function scrub(b,p,r){
  for(let i=0;i<8;i++){
    const a=i*2.39,l=.28+r()*.54
    const u=[Math.cos(a)*l,.18+r()*.53,Math.sin(a)*l]
    b.face(add(p,[-.114,-.129,.03]),add(p,u),add(p,[.107,-.115,-.051]),null,blend('#54855e','#ffcf66',r()),5)
  }
}
function railroad(b,m,z){
  const x=line(m,z),y=height(m,z)+19
  for(let j=-9;j<=9;j++){
    const u=x+j*5
    const safe=clearance(m,u,z,2.7,2)
    b.box([u,y,z],5.01,.42,3.43,ink)
    for(const d of [-1,1]){
      b.tube([u-2.5,y+.23,z+d*1.24],[u+2.5,y+.23,z+d*1.24],.082,cream,4)
      const p=[u,y-.24,z+d*1.26]
      if(safe){
        b.tube(p,add(p,[0,-40,d*1.3]),.29,wood,5,.4)
        if(clearance(m,u+5,z,2.7,2))for(const k of [-1,1]){
          b.tube(add(p,[0,-7+k*5,0]),add(p,[5,-7-k*5,0]),.18,wood,4)
        }
      }
    }
  }
}
function redRock(b,m,z,x,s,d,r,zone,low){
  const y=height(m,z),f=forkAt(m,z)
  if([43,623,1052,1580,2133].includes(z)&&d===1)sandstoneArch(b,x,y,z,r,11.2)
  if(f&&z===f[5]&&d===f[2]){
    const u=x+s,y=ground(m,z,u)
    if(f[3]==='Condor Arch')sandstoneArch(b,u,y,z,r,9.3)
    else if(f[3]==='Split Needle'){
      for(const k of [-1,1])mesa(b,u+8*d+k*1.76,y-24,z+3*k,3.45,46+r()*13,r)
    }else mast(b,u+7*d,y,z,17.4)
  }
  if(z===724&&d===1)railroad(b,m,z)
  if(z%17===0){
    const a=x+(24+r()*31)*d
    if(clearance(m,a,z,12,11)){
      const start=zone==='ridge'?y-41:landscape(m,a,z)-7.81
      mesa(b,a,start,z,5+r()*6,y-start+6+r()*27,r)
    }
  }
  if(zone==='town'){
    if(z%29===0){
      const a=x+d*12.8
      if(clearance(m,a,z,5,5)){
        const base=[a,landscape(m,a,z)-2,z]
        b.box(add(base,[0,1.29,0]),7.98,8.36,7.7,'#9e5b3b',20)
        b.box(add(base,[0,5.97,0]),8.51,1.56,8.16,wood,20)
        b.box(add(base,[0,7.34,0]),8.16,1.8,.31,ink)
        for(const n of [-1,0,1]){
          b.box(add(base,[n*2.4,3.01,-3.88]),1.44,1.63,.15,ink)
          b.box(add(base,[n*2.4,3.01,-3.94]),.137,1.63,.15,cream)
        }
        b.box(add(base,[0,4.79,-4.79]),8.76,.22,2.46,scarlet)
        for(let n of [-1,1])b.box(add(base,[n*3.63,-.064,-5.56]),.25,9.82,.25,wood)
      }
    }
    if(z%47===0&&d<0)mast(b,x-18,y,z,14)
  }else if((z+d)%10===0){
    const a=x+d*(10+r()*9)
    if(clearance(m,a,z,4.74,4.74)){
      const ridge=zone==='ridge'
      const py=ridge?y-38:landscape(m,a,z)-1.41
      if(ridge||r()<.84)mesa(b,a,py,z,2.74+r()*2.16,ridge?38+r()*18:3+r()*9,r)
      else rock(b,[a,py,z],3.43,3+r()*3,r,'#cc653d')
    }
  }
  if((z+2*d)%(d===1?6:5)===1||z===14&&d>0||z===26&&d<0){
    const a=x+d*(width(m,z)+1.24+r()*.87),p=[a,landscape(m,a,z)-.159,z]
    if(clearance(m,a,z,.89,1.4)){
      if(zone==='ridge'){
        p[1]=ground(m,z,x)-1.8
        rock(b,p,.61+r()*.55,2.03+r()*1.16,r,'#ce5739')
      }else if(r()>.46||z===14||z===26)cactus(b,p,1.87+r()*2.84,r,!low)
      else rock(b,p,.61+r()*.67,.61+r()*1.05,r,'#b84f31')
    }
  }
  if(zone!=='ridge'&&(!low||z%2===0)){
    const a=x+d*(width(m,z)+.71+r()*2.82)
    if(clearance(m,a,z,.29,0))scrub(b,[a,landscape(m,a,z)-.035,z],r)
  }
}

function bamboo(b,p,r,low){
  const h=3.1+7.96*r(),tip=add(p,[r()-.5,h,r()-.5])
  b.tube(add(p,[0,-1,0]),tip,.116,'#469776',5,.064,false)
  for(let j=1;j<8;j++){
    const a=p.map((v,k)=>v+(tip[k]-v)*j/8)
    if(!low)b.tube(a,add(a,[0,.079,0]),.124,'#b2c567',5,.122,false)
    if(j<4)continue
    const d=j%2?1:-1
    for(const u of [0,.64,1.34]){
      const mid=add(a,[.72*d,.471,u*.61]),end=add(a,[d*(1.3+.36*r()),.22+r()*.36,u])
      b.face(a,add(mid,[0,.094,.12]),end,add(mid,[0,-.24,-.086]),blend('#317866','#99cd61',r()),5)
    }
  }
}
function coast(b,m,z,x,s,d,r,zone,low){
  const y=height(m,z),w=width(m,z),f=forkAt(m,z)
  if(d>0&&[32,139,329,575,765,1202,1321,1591,1722,2036,2227,2321].includes(z))torii(b,m,z)
  if(f&&d===f[2]&&z===f[5]){
    const u=x+s,v=ground(m,z,u)
    if(f[3]==='Crane Roofs')pagoda(b,[u+d*10.3,v-6,z],5,r)
    else if(f[3]==='Moon Gate')torii(b,m,z,true)
    else{
      for(let j=-3;j<=3;j++)for(let side of [-1,1]){
        const a=z+j*7,h=lane(m,a,true)
        lamp(b,h+side*2.87,ground(m,a,h),a,true)
      }
    }
  }
  if(z%12===3&&s*d<1.4)lamp(b,x+d*(w+.79),ground(m,z,x+d*w),z)
  if(zone==='town'){
    if(z%15===0){
      const a=x+d*(10.78+2.5*r())
      if(clearance(m,a,z,4.72,4.2)){
        const high=z===45&&d<0||z%90===0&&d===1
        pagoda(b,[a,landscape(m,a,z)-1,z],high?4:r()>.55?2:1,r,low)
      }
      const u=x+d*(Math.max(23,d*s+13)+r()*14)
      pagoda(b,[u,landscape(m,u,z)-1,z],2+Math.floor(3*r()),r,true)
      if(d*s>31&&!low)pagoda(b,[x+s-8*d,landscape(m,x+s-8*d,z)-2.8,z],2,r,true)
    }
    if(z%8===3){
      const a=x+d*(w+2.47+r()*.94)
      if(clearance(m,a,z,1.52,1.44))leafy(b,[a,landscape(m,a,z)-.7,z],4+r()*3.16,r,true,low)
    }
  }else if(zone==='ridge'){
    const water=z<1450?-246:-455
    b.face([x,water,z],[x,water,z+1],[x+d*330,water,z+1],[x+d*330,water,z],'#1b5174',7,false)
    if((z+d)%10===0){
      const a=x+d*(12+r()*23)
      if(clearance(m,a,z,7.81,6)){
        const h=r()*21
        rock(b,[a,y-54,z],4.9+r()*3.2,51+h,r,'#39405e')
        if(h<13&&!low){
          b.box([a,y-16,z-2.93],4.1,h+28,.262,'#5fa6d0',19)
          for(let j=0;j<7;j++)b.tube([a-1.77+j*.6,y+h-4,z-3.1],[a-1.76+j*.6,y-43,z-3.13],.06,'#d7f3ff',4)
        }
      }
    }
    if(z%35===0&&d*s<4){
      const a=x+d*7
      rock(b,[a,y-31,z],2.7,30,r,'#4c4567')
      tree(b,[a,y-4,z],9.9,r,false)
    }
  }else{
    if(z%4===0){
      const a=x+d*(w+3.2+4*r())
      if(clearance(m,a,z,2.81,2)){
        const p=[a,landscape(m,a,z)-.49,z]
        if(r()<.23)leafy(b,p,5.28+r()*3.67,r,true,low)
        else tree(b,p,7.93+r()*8,r,low)
      }
    }
    if(z>1185&&z<1456){
      const a=x+d*(w+2.5+r()*3)
      bamboo(b,[a,landscape(m,a,z),z],r,low)
    }
    if(!low||z%2===0){
      const a=x+d*(15+r()*25)
      tree(b,[a,landscape(m,a,z)-1.21,z],9+r()*15,r,true)
    }
  }
  if(zone!=='ridge'&&(!low||z%3===0)){
    const a=x+d*(w+.72+1.83*r())
    if(clearance(m,a,z,.44,0))grass(b,[a,landscape(m,a,z),z],r,r()<.3?'#ffc0cb':null,'forest')
  }
}
export function climate(b,m,z,low){
  if(m.climate==='tropic'||m.climate==='ember')return wilderness(b,m,z,low)
  const zone=section(m,z)[2],x=line(m,z),s=split(m,z)
  const fn=m.climate==='snow'?snow:m.climate==='desert'?redRock:coast
  for(const d of [-1,1])fn(b,m,z,x,s,d,random(z*591+d*85429),zone,low)
}


export function weather(b,g,t,low){
  const {m,z}=g
  const snow=m.climate==='snow',sand=m.climate==='desert',rain=m.climate==='rain'
  const woods=section(m,z)[2]==='forest',ember=m.climate==='ember',tropic=m.climate==='tropic'
  if(snow||rain||sand||woods||ember){
    const count=rain?42:snow?35:ember?16:woods?8:6
    for(let cell=Math.floor((z-3)/6);cell<=Math.floor((z+34)/6);cell++){
      const r=random(9534+cell*146632)
      for(let i=0;i<(low?count*.5:count);i++){
        const v=cell*6+6*r()
        const leaf=rain?(i%11===2):!snow&&!sand&&!ember
        const storm=rain&&!leaf,wind=t*(sand?3.6:1.25)
        const y0=ground(m,v,lane(m,v,g.alt))
        const x=lane(m,v,g.alt)+(r()-.5)*16+Math.sin(wind+i*2.37)*(storm?.18:1.73)
        const u=r()*142
        const falling=storm?17.6:ember?-2.43:leaf?1.31:2.9
        const dy=sand?r()*2.1:((u-falling*t)%14+14)%14
        const y=y0+dy
        const size=(.0115+r()*.034)*clamp((v-z+2.7)*.18,.18,1)
        if(v<z-.18)continue
        if(ember){
          const tint=i%3?'#ff7436':'#ffe59f'
          b.face([x-size,y,v],[x+size,y,v],[x+.047,y+size*3.71,v+.061],null,tint,17,false)
        }else if(storm){
          const dim=.52+.33*r()
          b.face([x,y,v],[x-.019,y,v],[x+.029,y+.42,v+.07],null,tint('#99cef7',dim),0,false)
        }else if(leaf){
          const a=Math.sin(u+t*5.61)*.079
          const col=rain?'#ffadcf':tropic?i%2?'#83df42':'#d5f15b':i%2?'#ffad31':'#ffc75c'
          b.face([x-a,y,v],[x+.031,y+size,v-.039],[x+a,y,v],[x,y-size,v+.062],col,0,false)
        }else b.face([x-size,y,v],[x+size,y-.012,v],[x,y+size*1.43,v],null,sand?'#ffdc87':'#fbffff',0,false)
      }
    }
  }
  if(sand&&z>567&&z<741){
    const x=line(m,724)+(t*5.1%58)-19,y=height(m,724)+19.69
    for(let i=0;i<4;i++){
      const p=[x-i*6.52,y+1.13,724]
      b.box(p,5.81,2.16,2.04,i%2?scarlet:ink)
      b.box(add(p,[0,.311,0]),5.89,1.13,2.24,'#ffda6f',18)
      for(let j=-2;j<=2;j++)b.box(add(p,[j*1.16,.334,0]),.155,1.26,2.29,ink)
      for(let d of [-1,1])b.tube(add(p,[d*1.68,-1.16,-1.19]),add(p,[d*1.68,-1.16,1.19]),.413,ink,9)
    }
  }
  if(tropic&&!low){
    for(let i=0;i<4;i++){
      const t1=t+i*3.52,d=30+Math.cos(t1*.441)*11
      const p=[g.x+Math.sin(t1*.57)*10,g.y+4.3+Math.sin(t1*.716)*3.5,z+d]
      const flap=Math.sin(t*11+i*2)*.61
      const red=i%2?'#ff4622':'#ffb428'
      b.oval(p,.128,.161,.473,red,5,3)
      b.oval(add(p,[0,.131,.247]),.156,.139,.157,cream,5,3)
      b.tube(add(p,[0,.12,.343]),add(p,[0,.102,.589]),.105,ink,5,0)
      for(const side of [-1,1]){
        const a=add(p,[.48*side,flap*.526,-.081]),c=add(a,[0,-.012,.391])
        b.face(p,a,c,add(p,[0,.027,.199]),red,0,false)
        b.face(a,c,add(p,[1.03*side,flap,-.28]),null,'#197bea',0,false)
        b.face(p,add(p,[.111*side,0,-1.01]),add(p,[.128*side,.03,0]),null,'#1396b9',0,false)
      }
    }
  }else if(!rain&&!low&&!woods&&!ember){
    for(let i=0;i<4;i++){
      const d=63+10*i,a=t*.37+i*1.516
      const x=g.x+Math.sin(a)*d*.74,y=g.y+1+Math.cos(a*2)*6
      const v=g.z+d+Math.cos(a)*11
      const flap=Math.sin(t*4.78+1.2*i)*.37
      for(const q of [-1,1])b.face([x,y,v],[x+1.06*q,y+flap+.21,v+.54],[x+2.01*q,y+flap*1.6,v-.27],[x+.53*q,y+.073,v-.079],ink,0,false)
    }
  }
}
