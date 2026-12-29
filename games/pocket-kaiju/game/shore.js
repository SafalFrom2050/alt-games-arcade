import {cities,clamp,random,tau,mix} from './world.js'
import {onWater,waterRect} from './districts.js'
import {BOX,BLOCK,BALL,EGG,GEM,CAN,CONE,TUSK,SHARD,ROOF,HOOP,RING,STAR,TILE,PEAK} from './mesh.js'
const {sin,cos,PI,abs,hypot}=Math
const cream=0xfff2d6,warm=0xffd668,steel=0x384965,navy=0x262743,red=0xf03c46,teal=0x149690
const glass=0x227898,ice=0xc9f4ff,rasp=0xf35c8e
// The road deck is also the collision rectangle. No decorative pier
// ever blocks the driving lanes.
function bridge(b,q,city,lod,now){
  const {x,z,w,d,ns}=q,{draw:D,beam,push,pop}=b
  const span=ns?d:w,half=span*.5
  const color=[red,0x416583,0xca753b,0x6b4e88,0x188bb0,0x2e5473,0xf4c54f,0xffe091,0x377894][city]
  const cable=city===3||city===5||city===4||span>45
  push(x,0,z,ns?PI/2:0)
  if(q.broken){
    // Each half hinges at its own abutment and sags at the centre joint.
    // A short rebound precedes the slap into the water, then bent trusses
    // and concrete stubs mark the banks after the dust has cleared.
    for(const s of [-1,1]){
      const a=clamp((now-q.breakTime-(s>0?.069:0))/.789)
      const theta=s*(1.163*a*a-.113*sin(a*PI*2))
      const end=s*(half-.571),reach=half-1.471*a
      push(end,0,0,0,1,a*a*s*.157,theta)
      if(a<1){
        D(BOX,steel,-s*reach*.5,-.387,0,reach,.756,11.72)
        D(TILE,cities[city].road,-s*reach*.5,.039,0,reach,1,11.712,0,0,0,6)
        for(const j of [-1,1]){
          D(BOX,color,-s*reach*.5,.29,j*5.79,reach,.634,.412)
          D(TILE,cream,-s*reach*.5,.049,j*4.671,reach,1,.187)
          if(cable)for(let i=0;i<4;i++){
            const h=(city===5?.272:.142)*span
            const y0=.76+sin(i*PI/8)*h*(1-a),y1=.76+sin((i+1)*PI/8)*h*(1-a)
            const u=-s*reach*i/4
            beam(color,u,y0,j*5.94,u-s*reach/4,y1,j*5.94,.632)
            beam(color,u,y0,j*5.94,u,.5,j*5.94,.21)
          }
        }
      }
      pop()
      D(BLOCK,steel,end,-.41,0,2.855,.831,12.013)
      for(const j of [-1,1]){
        D(BLOCK,color,end,.32,j*5.693,1.485,1.816,1.322,.21*s,0,.24*j)
        D(SHARD,cream,end-s*.58,.84,j*5.773,1.02,1.695,1.054,1.3,0,.47*s)
        if(lod)for(let l=0;l<3;l++){
          const v=j*(.79+l*1.49),r=.47+.27*cos(x+z+l)
          D(BLOCK,steel,end-s*.52,-.091,v,2.217,1.1*r,1.474,.16*s,.31*j,.24*s)
          beam(0x82473b,end,.124,v,end-s*(2.51+r),-.27-r*.37,v+.34*j,.143)
        }
      }
    }
    pop()
    return
  }
  D(BOX,steel,0,-.399,0,span,.797,12)
  D(TILE,cities[city].road,0,.041,0,span,1,11.9,0,0,0,6)
  if(q.stress){
    for(let i=-5;i<=5;i++){
      const a=sin(i*2.91+1.94)*1.15,b=sin((i+1)*2.91+1.94)*1.15
      beam(navy,a,.078,i,b,.078,i+1,.276)
      if(i%2===0)beam(navy,a,.084,i,a+cos(i*1.71)*3,.084,i-1.351,.144)
    }
    for(const s of [-1,1])D(BOX,0xff8239,0,.574,s*5.86,4.17,.521,.462,0,0,0,2)
  }
  for(const s of [-1,1]){
    D(BOX,color,0,.138,5.85*s,span,.46,.42)
    D(BOX,cream,0,.532,5.85*s,span,.203,.327)
    D(TILE,cream,0,.05,s*4.53,span,1,.166)
    if(lod)for(let j=-2;j<=2;j++){
      D(BOX,color,j*span*.181,.52,s*5.86,.383,1.27,.371)
      D(BALL,warm,j*span*.181,1.28,s*5.86,.44,.431,.44,0,0,0,2)
    }
    if(cable){
      const h=city===5?span*.272:span*.142
      const n=lod?12:6
      for(let j=0;j<n;j++){
        const x0=span*(j/n-.5),x1=x0+span/n
        const y0=.7+sin(j/n*PI)*h,y1=.7+sin((j+1)/n*PI)*h
        beam(color,x0,y0,5.961*s,x1,y1,5.961*s,.717)
        if(lod){
          beam(color,x0,y0+1.35,5.961*s,x1,y1+1.35,5.961*s,.351)
          beam(color,x0,y0,5.961*s,x1,y1+1.35,5.961*s,.192)
        }
        if(j%2===1||lod)beam(color,x0,.42,5.961*s,x0,y0,5.961*s,.165)
      }
    }
    for(const side of [-1,1]){
      const tall=city===4||city===3
      const u=side*(half-.713)
      const h=tall?10.2:city===5?4.2:1.8
      D(BLOCK,tall?0xeac08d:color,u,h*.48,5.92*s,1.59,h,1.75)
      D(BLOCK,cream,u,h,5.92*s,1.97,.479,2)
      if(tall){
        D(ROOF,color,u,h+1.4,5.92*s,2.44,2.726,2.44)
        D(BALL,warm,u,h+2.761,5.92*s,.498)
        if(lod)for(let j=0;j<3;j++)D(BOX,steel,u,3.28+2.25*j,5.92*s,.926,1.376,1.786)
      }
    }
  }
  if(city===4)for(const side of [-1,1]){
    const u=side*(half-.713)
    D(BOX,color,u,8.4,0,1.127,1.594,11.61)
    D(BOX,cream,u,9.37,0,1.411,.458,11.72)
  }
  pop()
}
function parks(b,g,a,detail,t){
  const {draw:D,push,pop,beam}=b
  const city=g.city,{x,z,w,d,district:k,courtyard}=a
  const green=[0x83c773,0x5bb898,0x96c557,0x316777,0x68b58b,0x79d79a,0x97c94f,0x97b46c,0xbbd3ed][city]
  const grass=k==='lava'?0x4c4762:k==='beach'?0xffdb89:k==='port'?0x7c8ea5:green
  if(courtyard){
    const dx=x-g.mark.x,dz=z-g.mark.z
    if(Math.hypot(dx,dz)<38)D(TILE,city===8?0x9cc8f5:city===3?0x595683:0xfde7bc,x,.023,z,w-2,1,d-2,0,0,0,7)
    return
  }
  D(TILE,grass,x,.029,z,w-3,1,d-3,0,0,0,k==='beach'?51:k==='lava'?52:k==='port'?7:50)
  if(!detail)return
  if(k==='lava'){
    for(let j=0;j<4;j++){
      const dx=sin(j*9.87)*w*.318,dz=cos(j*4.73)*d*.289
      D(GEM,0x4e4762,x+dx,.73,z+dz,3.721,4.22,3.51,j)
      D(SHARD,0xff6a35,x+dx+.79,.83,z+dz,2.674,3.454,2.813,j,0,0,2)
    }
  }else if(k==='beach'){
    for(let i=0;i<3;i++){
      const u=x+(i-1)*w*.24,v=z+d*.244
      D(CAN,cream,u,1,v,.113,2,.113)
      D(CONE,i%2?rasp:teal,u,2.39,v,3.26,.999,3.26)
      D(BALL,cream,u,2.797,v,.77,.293,.77)
      D(TILE,i%2?cream:rasp,u+.82,.069,v-1.16,1.1,1,2.5,.52)
    }
  }else if(k==='port'){
    for(let i=-1;i<=1;i++){
      D(BOX,0xffd260,x+i*w*.262,.047,z,w*.144,.046,.282)
      D(BOX,cream,x+i*w*.262,.047,z-3,.137,.044,5.98)
    }
  }else{
    D(TILE,city===8?0xe1efff:0xf7d792,x,.039,z,2.8,1,d-3)
    D(TILE,city===8?0xe1efff:0xf7d792,x,.036,z,w-3,1,2.8)
    for(const s of [-1,1]){
      D(TILE,green,x+s*w*.232,.044,z-s*d*.252,5.27,1,3.36,0,0,0,50)
      for(let j=0;j<5;j++){
        const u=x+s*w*.233+j*.728-1.45,v=z-s*d*.252+sin(j*5.1)
        D(GEM,[0xff8699,0xffdc55,cream][j%3],u,.127,v,.674,.466,.75,t*.16+j)
      }
    }
  }
}
function backdrop(b,g,t,cam,detail){
  const {draw:D,push,pop,beam}=b,c=g.city,cfg=cities[c]
  const rnd=random(721+c)
  const mountain=[0x699cc1,0x6e6b9d,0xecaa56,0x42398d,0x708b89,0x508eab,0x476572,0xd98759,0x354d79][c]
  const skyline=[0x78b2c6,0x575889,0xe8b266,0x273572,0x687692,0x77aab8,0x655591,0xa27593,0x245577][c]
  const X=g.X,Z=g.Z
  for(let j=0;j<48;j++){
    const a=tau*j/48,r=110+81*rnd()
    const pad=1/Math.max(abs(sin(a)),abs(cos(a)))
    const x=(X+r)*sin(a)*pad,z=(Z+r)*cos(a)*pad,h=24+rnd()*64
    if(z>cam.ez+100&&cam.ca>.76||cam.fade<57)continue
    if((c!==5||x<0)&&(cos(a*7)<.51||c===8)){
      D(GEM,mountain,x,-10,z,146,h*2,144,a,0,0,55)
      if(c===8||c===0&&j%4===0)D(GEM,0xeaf1ff,x,h*.768-6,z,42,h*.5,41,a,0,0,55)
    }
  }
  for(let j=0;j<108;j++){
    const a=tau*j/108,dx=sin(a),dz=cos(a)
    const r=94+83*rnd(),pad=1/Math.max(abs(dx),abs(dz))
    const x=(X+r)*dx*pad,z=(Z+r)*dz*pad
    const h=(17+rnd()*cfg.skyline*1.43)*(1.11+.32*sin(a*11))
    if(cam.fade<41||z>cam.ez+50&&cam.ca>.78||c===6&&z>0||c===8&&x<0||c===5&&x>0)continue
    if(cos(a*7.1)>.23||sin(a*5+.7)>.63)continue
    D(GEM,mountain,x,-21,z,106,53,116,a,0,0,55)
    D(BLOCK,skyline,x,h*.5-6,z,15+rnd()*18,h,24,a,0,0,56)
    if(j%4===0)D(BOX,skyline,x,h-3,z,9.2,24,10,0,0,0,56)
  }
  if(c===0||c===8){
    const x=X*(c===8?-.66:-.78),z=-Z-142
    D(PEAK,c===8?0x38294f:0x4a7ab0,x,c===8?58:47,z,391,c===8?150:129,333,.26,0,0,c===8?58:57)
    if(c===8){
      D(CAN,0xff5935,x,126,z,37,5,32,0,0,0,2)
      for(let i=0;i<12;i++){
        const a=(t*.16+i/12)%1
        D(GEM,i%2?0x746788:0x4c447f,x-a*117,124+98*a,z,16+31*a,21+21*a,20+a*19,a*7)
      }
    }
  }
  if(c===6){
    for(let j=0;j<4;j++){
      const x=X+74+71*j,z=-196+136*j
      D(GEM,0x606479,x,13,z,159,196,189,.31)
      D(GEM,0x568462,x,76,z,111,72,136,.31)
    }
    if(!g.mark.dead){
      const {x,z}=g.mark
      const dx=X+74-x,dz=-196-z
      for(const s of [-1,1]){
        const h=z+3.3*s
        for(let i=0;i<12;i++){
          const a=i/12,k=(i+1)/12
          beam(steel,x+a*dx,48+60*a-10*sin(PI*a),h+a*dz,x+k*dx,48+60*k-10*sin(PI*k),h+k*dz,.426)
        }
        for(let j=0;j<2;j++){
          let k=(t*.049+j*.5)%1
          if(s<0)k=1-k
          const y=48+60*k-10*sin(PI*k)
          push(x+k*dx,y,h+k*dz)
          D(CAN,steel,0,-1.2,0,.51,2.5,.51)
          D(BLOCK,red,0,-4.14,0,6.28,4.39,4.292)
          D(BLOCK,glass,0,-3.86,0,6.457,2.15,4.474)
          D(BLOCK,warm,0,-1.986,0,6.57,.563,4.61)
          pop()
        }
      }
    }
  }
  if(c===2){
    for(let j=0;j<3;j++){
      const u=-X-69-j*69,v=-Z-58+j*92
      for(let i=0;i<10;i++)D(ROOF,i%2?0xffb466:0xfbb761,u,i*6,v,93-i*8.8,9,93-i*8.8)
    }
  }
}

// Weather moves in world coordinates. Wrapping the volume around the
// camera keeps the same particle budget at street and skyline scales.
export function weather(b,g,t,cam,detail){
  const {draw:D,beam}=b,p=g.p,c=g.city,cfg=cities[c]
  const rnd=random(779+c),size=p.size,k=Math.max(1,Math.min(size**.81,14))
  const w=Math.max(14,cam.range*1.55*cam.aspect),d=Math.max(18,cam.range*1.41)
  const snow=c===8,rain=c===3||c===4
  const speed=rain?12:c===8?1.2:.686
  const h=d*.62
  const n=detail?rain?126:snow?144:91:30
  function wrap(x,v,r){return x-r*Math.floor((x-v)/r+.5)}
  for(let i=0;i<n;i++){
    const x=wrap((rnd()-.5)*w+sin(t*.877+i)*k*.47+t*speed*.454,p.x,w)
    const z=wrap((rnd()-.5)*d+sin(t+i),p.z-d*.14,d)
    let y=wrap(rnd()*h-t*speed*k,0,h)+h*.5
    const r=(.039+.062*rnd())*k
    if(rain){
      D(BOX,c===3?0xb7d0fa:0xc9ecfc,x,y,z,r*.136,r*5.6,r*.11,0,.052,.256)
    }else if(snow){
      D(GEM,0xcefcff,x,y,z,r,r,r,t+i,i,0,2)
    }else if(c===1){
      y=h-y
      if(i%3)D(GEM,warm,x,y,z,r*.47,r*.54,r*.52,t,i,0,2)
      else{
        D(BLOCK,i%2?0xff7c8b:warm,x,y,z,r*1.62,r*2.42,r*1.62,i+t*.41,0,0,2)
        D(BOX,0x6d4345,x,y-r*1.215,z,r*1.43,r*.33,r*1.43,i+t*.41)
      }
    }else if(c===5){
      if(i%6===0){
        const a=sin(t*4+i)*r*3
        for(let s of [-1,1])beam(cream,x,y,z,x+r*5*s,y+a,z+r,r*.82)
      }
    }else{
      const tint=c===0?cfg.trees[i%3]:c===6?[warm,rasp,teal,cream][i%4]:0xffca6d
      D(GEM,tint,x,y,z,r,(c===0?.29:.416)*r,r*.63,t+i,t*2+i,0,c===6?2:0)
    }
  }
  if(p.boost>0||p.dash>0){
    for(let j=0;j<12;j++){
      const a=j/12*tau,k=(t*2.8+j*.12)%1
      const u=p.x+sin(a)*.47*size,v=p.z+cos(a)*.461*size
      const h=p.y+size*(.14+j%4*.11)
      beam(j%3?0x9afcff:warm,u,h,v,u-k*p.vx*.16,h,v-k*p.vz*.16,.017*size,BOX,2)
    }
  }
}
export function ground(b,g,cam,t,detail){
  const {draw:D,beam}=b,c=g.city,cfg=cities[c],range=cam.range,far=range>72
  const visible=(x,z,r)=>{
    const u=cam.project(x,0,z),d=u.depth
    if(d<=0)return d>-r*1.6
    return d<cam.fade*1.51+r&&abs(u.x-.5)<.61+r*1.6/(d*cam.aspect)&&abs(u.y-.5)<.67+r*1.48/d
  }
  const near=(x,z)=>hypot(x-cam.x,z-cam.z)<clamp(range*1.39,34,detail===2?157:92)
  D(TILE,cfg.water,0,-.75,0,2450,1,2450,0,0,0,8)
  for(const {x,z,w,d} of g.land){
    D(BOX,0x937582,x,-1.038,z,w,2.041,d)
    D(TILE,cfg.road,x,0,z,w,1,d,0,0,0,6)
  }
  for(const q of g.quays){
    const {x,z,ns,len,s}=q
    if(!visible(x,z,len*.59))continue
    D(BOX,c===8?ice:0xffdcb0,x,-.412,z,ns?.610:len,1.148,ns?len:.617)
    D(TILE,0xaef7f9,x+(ns?s*.82:0),-.661,z+(!ns?s*.82:0),ns?1.153:len,1,ns?len:1.163,0,0,0,53)
    if(detail&&!far&&near(x,z))for(let j=3;j<len;j+=8){
      const u=ns?x:x-len/2+j,v=ns?z-len/2+j:z
      if(g.bridges.some(q=>abs(q.x-u)<q.w*.5+.7&&abs(q.z-v)<q.d*.5+.7))continue
      D(CAN,steel,u,.178,v,.39,.773,.39)
      D(CAN,warm,u,.61,v,.52,.141,.52)
    }
  }
  for(const q of g.bridges)if(visible(q.x,q.z,Math.max(q.w,q.d)))bridge(b,q,c,detail&&near(q.x,q.z),g.time+g.endTime)
  for(const a of g.lots){
    const {x,z,w,d,park}=a
    if(!visible(x,z,27))continue
    const close=near(x,z)
    D(TILE,cfg.pave,x,.013,z,w,1,d,0,0,0,7)
    if(park)parks(b,g,a,detail&&close,t)
    if(!detail||!close)continue
    for(const s of [-1,1]){
      D(TILE,cream,x+s*(w*.5-.14),.023,z,.223,1,d)
      D(TILE,cream,x,.023,z+s*(d*.5-.14),w,1,.22)
      D(TILE,warm,x+s*(w*.5+.38),.009,z,.115,1,d)
      D(TILE,warm,x,.009,z+s*(d*.5+.38),w,1,.115)
    }
  }
  for(const x of g.axes)for(const z of g.rows){
    if(!visible(x,z,9)||!near(x,z)||waterRect(g,x,z,5))continue
    if((x||z!==cfg.zs[0])&&(detail||!far))for(let i=-3;i<=3;i++){
      D(TILE,cream,x+i,.018,z-5.73,.534,1,2.54)
      if(detail)D(TILE,cream,x-5.73,.018,z+i,2.54,1,.534)
    }
  }
  // Lane paint follows the actual axes of every city.
  if(detail||!far)for(const k of g.streets){
    const ns=!k.yaw,v=ns?k.x:k.z,axis=ns?g.rows:g.axes
    if(abs(v-(ns?cam.x:cam.z))>clamp(range*1.8,18,132))continue
    for(let i=1;i<axis.length;i++){
      const a=axis[i-1],d=axis[i]-a,u=ns?v:a+d/2,w=ns?a+d/2:v
      if(!visible(u,w,23)||!near(u,w))continue
      for(let j=0;j<5;j++){
        const p=a+7+(d-14)*j/4,x=ns?v:p,z=ns?p:v
        if(ns&&abs(x)<1.41&&z>6&&z<32)continue
        if(!onWater(g,x,z))D(TILE,cream,x,.049,z,ns?.164:2.1,1,ns?2.1:.164)
      }
    }
  }
  if(range<50&&hypot(cam.x,cam.z-18)<60){
    for(const s of [-1,1])for(let i=0;i<34;i++)D(TILE,0xffedba,s*1.09,.017,30.4-i*1.43,.074,1,.804)
    for(let i=0;i<4;i++)for(const s of [-1,1])D(TILE,0xffeccc,s*.27,.016,28.74+i*.29,.619,1,.146,s*.53)
    if(c===0||c===1||c===3||c===6||c===8){
      for(let j=0;j<2;j++){
        const z=18-j*18
        for(let i=-5;i<=5;i++){
          const y=3.53+.033*i*i
          beam(0x3c3444,i,y,z,i+1,3.53+.033*(i+1)**2,z,.024)
          const tone=c===0?i%2?red:cream:c===1?warm:c===3?i%2?rasp:ice:c===6?i%2?warm:teal:i%2?ice:0x7effd3
          if(c===6)D(CONE,tone,i,y-.257,z,.461,.531,.116,0,PI)
          else{
            D(c===8?STAR:BALL,tone,i,y-.234,z,.348,.451,.348,0,c===8?PI/2:0,0,2)
            D(CAN,navy,i,y-.238,z,.194,.548,.194)
          }
        }
      }
    }
  }
  backdrop(b,g,t,cam,detail)
}
