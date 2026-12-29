import {TAU,line,lane,width,height,ground} from './trails.js'
import {landscape} from './terrain.js'
import {add,blend,ring,tween,unit,mul,cross} from './mesh.js'
import {rock,tree} from './flora.js'

const ink='#182138',tile='#b63e29',red='#e43022',bone='#fff3cd',wood='#6e3f31',gold='#ffbd4f'
const slate='#32405c',rust='#91422b'
export function clearance(m,x,z,dx,dz){
  for(let j=-dz;j<=dz;j+=Math.max(1,dz)){
    const w=z+j
    if(Math.abs(line(m,w)-x)<width(m,w)+dx+.39||Math.abs(lane(m,w,true)-x)<2.65+dx)return false
  }
  return true
}

// A downhill facade, painted timber shutters and iron balconies. Walls
// extend below the local grade to seat the downhill corner of every house.
export function home(b,p,w,h,r,tower=false,snow=false,far=false){
  const [x,y,z]=p,l=w*(.81+r()*.35),a=y+h
  const plaster=snow?blend('#71443e','#ce4d30',r()):blend('#fff3ce',['#ff9e63','#ebb399','#ff7957','#87c0b0'][Math.floor(4*r())],r()*.83)
  const roof=snow?'#e7f6ff':r()>.3?tile:slate
  const pitch=tower?w:snow?.63*w:.37*w
  const trim=snow?wood:blend('#4d2654','#4b6367',r())
  const px=w*.5,pz=l*.5
  b.box([x,a-h*.5-3,z],w,h+6,l,plaster,snow?20:4)
  for(const d of [-1,1]){
    const o=w*.569*d,f=l*.586
    b.face([x+o,a,z-f],[x+o,a,z+f],[x,a+pitch,z+f],[x,a+pitch,z-f],roof,snow?10:6)
    b.face([x-px,a,z+d*pz],[x+px,a,z+d*pz],[x,a+pitch,z+d*pz],null,plaster)
    b.box([x+o,a,z],.135,.184,l*1.17,trim)
    if(!far)b.box([x+d*(px-.114),a-h*.5,z-pz],.24,h+.71,.2,trim)
  }
  b.box([x,a+.029,z],w*1.14,.117,l*1.15,trim)
  b.box([x+.21*w,a+pitch*.65,z+l*.13],.57,pitch*1.18,.66,'#995343')
  b.box([x+.21*w,a+pitch*1.24,z+l*.13],.66,.177,.76,snow?'#ffffff':trim)
  if(tower)b.tube([x,a+pitch,z],[x,a+pitch+2,z],.066,gold)
  if(tower==='dial'){
    // The clock sits clear of the gabled facade on its own stone plinth.
    const c=[x,a-2.51,z-pz-.26]
    b.box([x,a-.22,z],w+.31,.43,l+.28,bone)
    b.box([x,a-4.87,z],w+.46,.42,l+.4,wood)
    b.box([x,a-4.54,z],w+.35,.28,l+.31,bone)
    b.tube(add(c,[0,0,.25]),c,1.661,ink,24)
    b.tube(c,add(c,[0,0,-.054]),1.523,gold,24)
    b.tube(add(c,[0,0,-.054]),add(c,[0,0,-.117]),1.409,bone,24)
    for(let i=0;i<12;i++){
      const pt=r=>add(c,[Math.sin(i*TAU/12)*r,Math.cos(i*TAU/12)*r,-.176])
      b.tube(pt(i%3?1.18:1.06),pt(1.326),i%3?.043:.072,ink,5)
    }
    b.tube(add(c,[0,0,-.22]),add(c,[.64,.81,-.22]),.084,ink,6,.055)
    b.tube(add(c,[0,0,-.22]),add(c,[-.84,.26,-.22]),.102,ink,6,.069)
    b.oval(add(c,[0,0,-.26]),.134,.134,.112,red,8,4)
    for(const d of [-1,1])for(const s of [-1,1]){
      b.box([x+d*(w*.5-.29),a-2.51,z+s*(pz-.18)],.42,4.61,.63,'#bf6e52')
      b.box([x+d*(w*.5-.14),a-7.74,z+s*pz*.5],.32,4.64,.99,ink,24)
      b.box([x+d*.96,a-7.74,z+s*(pz+.061)],.99,4.64,.24,ink,24)
    }
    return
  }
  const win=snow?'#ffc469':'#243e51'
  for(let j=0;j<(far?1:2);j++){
    const k=a-1.4-j*2.28
    b.box([x,k-.88,z],w+.15,.114,l+.115,trim)
    for(const sign of [-1,1]){
      const u=x+sign*w*.223
      b.box([u,k,z-pz-.048],1.04,1.43,.14,ink)
      b.box([u,k+.019,z-pz-.122],.824,1.14,.061,win,snow?18:24)
      if(!far){
        b.box([u,k,z-pz-.155],.066,1.16,.071,bone)
        b.box([u,k+.055,z-pz-.164],.94,.076,.054,bone)
        for(const d of [-1,1])b.box([u+d*.725,k,z-pz-.08],.38,1.42,.112,trim)
      }
      for(const d of [-1,1]){
        const wall=x+d*(px+.046),v=z+sign*l*.203
        b.box([wall,k,v],.134,1.44,1.24,ink)
        if(!far){
          b.box([wall+.09*d,k,v],.079,1.177,.992,win,snow?18:24)
          b.box([wall+.147*d,k,v],.069,1.187,.074,bone)
          b.box([wall+.124*d,k-.695,v],.31,.145,1.43,bone)
        }else{
          const point=(u,t)=>[wall+.092*d,k+t,v+u]
          const pane=(u,v,h,t,c,mat=0)=>b.face(point(u,h),point(v,h),point(v,t),point(u,t),c,mat,false)
          pane(-.492,.492,-.608,.608,win,snow?18:24)
          pane(-1.03,-.681,-.707,.707,trim)
          pane(.681,1.03,-.707,.707,trim)
          b.box([wall+.119*d,k-.039,v],.066,1.271,.076,bone)
          b.box([wall+.122*d,k+.085,v],.079,.075,1.13,bone)
        }
      }
    }
  }
  if(far)return
  // Balcony spilling flowers. Alternate storefronts have canvas awnings.
  if(snow||r()<.55){
    b.box([x,a-2.23,z-pz-.53],w*.94,.18,1.13,wood)
    b.box([x,a-1.54,z-pz-1.03],w*.93,.13,.112,trim)
    for(let j=-5;j<=5;j++)b.box([x+j*w*.088,a-1.92,z-pz-1.03],.099,.72,.107,trim)
    for(let j=-2;j<=2;j++)b.box([x+j*.55,a-1.68,z-pz-1.08],.45,.18+r()*.14,.242,[red,gold,bone][Math.floor(r()*3)])
  }else{
    const col=r()<.5?'#0e9d99':red
    for(let j=-4;j<=4;j++){
      const u=x+j*w*.106,v=z-pz,y=a-2.32,z1=v-1.22
      b.face([u-.31,y,v],[u+.31,y,v],[u+.31,y-.45,z1],[u-.31,y-.45,z1],j%2?col:bone)
      b.box([u,y-.542,z1],.61,.18,.073,j%2?col:bone)
    }
  }
}
export function village(b,m,x,z,d,s,r,low){
  if(z%9===0){
    const u=x+d*(9.53+r()*1.99)
    if(clearance(m,u,z,3.35,3.56)){
      const tower=z%63===0&&d>0
      home(b,[u,landscape(m,u,z)-.6,z],tower?4.7:5.32,4.65+r()*3.1+(tower?7:0),r,tower,false,low)
    }
    if(s*d>19){
      // Add a row on each side of the rooftop trail and in wide courtyards.
      for(const off of [s-8.1*d,s+8.2*d,...(Math.abs(s)>36&&!low?[s*.54]:[])]){
        const v=x+off
        if(Math.abs(v-u)>6.14&&clearance(m,v,z,3.39,3.19)&&!(z>=660&&z<=675&&m.name==='Porto Alta'&&off*d>s*d))
          home(b,[v,landscape(m,v,z)-1,z],5.52,5.4+r()*3.75,r,false,false,true)
      }
    }
    const far=x+d*(Math.max(23,s*d+18)+r()*9)
    home(b,[far,landscape(m,far,z)-1,z],7,7+r()*6,r,false,false,true)
  }
  const near=x+d*5.8
  if(z%11===1&&clearance(m,near,z,1,1))tree(b,[near,ground(m,z,near)-.45,z],3.64+r()*3.18,r,low)
  if(z%30===3&&d===1&&!m.lips.some(([p])=>z>=p-12&&z<=p+65)){
    for(const side of [-1,1])b.tube([x+side*5,height(m,z)-1,z],[x+side*5,height(m,z)+6.4,z],.052,ink,5)
    b.tube([x-5,height(m,z)+6.4,z],[x+5,height(m,z)+6.4,z],.025,ink,4)
    for(let j=-4;j<=4;j++)b.face([x+j-.46,height(m,z)+6.4,z],[x+j+.46,height(m,z)+6.4,z],[x+j,height(m,z)+5.54,z],null,[red,gold,'#07ada7',bone][(j+8)%4],0,false)
  }
}

export function lamp(b,x,y,z,short=false){
  const k=y+(short?1.71:3.31)
  b.tube([x,y-.52,z],[x,k+.61,z],.076,wood,5)
  b.box([x,k,z],.69,.91,.69,'#ff7132',17)
  b.box([x,k,z],.76,.56,.76,'#ffb848',17)
  for(const t of [-1,1]){
    b.box([x,k+t*.447,z],.884,.123,.897,ink)
    b.box([x+t*.342,k,z-.373],.064,.947,.067,rust)
  }
  b.tube([x,k+.49,z],[x,k+.89,z],.85,slate,4,.032)
}
function eaves(b,x,y,z,w,dip,col){
  const n=12
  function roofRing(radius,dy,tip){
    const p=[]
    for(let j=0;j<n;j++){
      const a=TAU*j/n+.7854
      const k=radius/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)))
      p.push([x+Math.cos(a)*k,y+dy+(j%3?0:tip),z-Math.sin(a)*k])
    }
    return p
  }
  const lower=roofRing(w,-.28,.158*w),lip=roofRing(w,.022,.158*w)
  const hip=roofRing(w*.59,dip*.26,.012*w),cap=roofRing(w*.23,dip,0)
  b.join(lower,lip,'#bf4831')
  b.join(lip,hip,col,6)
  b.join(hip,cap,col,6)
  b.box([x,y+dip,z],w*.49,.21,w*.49,ink)
}
export function pagoda(b,p,stories,r,far=false){
  const [x,y,z]=p
  const w=stories>2?3.38:2.84
  b.box([x,y-3.7,z],w*2.01,8,w*2.01,'#4c485b',4)
  for(let j=0;j<stories;j++){
    const v=w-j*.26,a=y+j*3.19
    const plaster=r()<.5?'#f49467':'#f5cc9b'
    b.box([x,a+1.4,z],v*1.78,3.36,v*1.78,plaster)
    for(const d of [-1,1]){
      const q=v*.891*d
      b.box([x+q,a+1.42,z],.12,1.56,v*1.38,'#ff9a52',18)
      b.box([x,a+1.42,z+q],v*1.38,1.56,.12,'#ffb054',18)
      b.box([x+q,a+1.52,z],.214,.12,v*1.39,wood)
      b.box([x,a+1.52,z+q],v*1.39,.12,.214,wood)
      for(let n=-2;n<=2;n++){
        const k=n*v*.401
        b.box([x+k,a+1.48,z+q],.159,2.91,.24,n%2?wood:red)
        b.box([x+q,a+1.48,z+k],.24,2.91,.159,n%2?wood:red)
      }
    }
    b.box([x,a+.25,z],2.04*v,.273,2.04*v,'#982330')
    eaves(b,x,a+2.65,z,v*1.36,1.34,'#23334c')
    if(!far&&j<2){
      for(const d of [-1,1])lamp(b,x+d*v*.772,a,z-v*1.09,true)
    }
  }
  if(stories>=3)b.tube([x,y+3.19*stories,z],[x,y+3.19*stories+3.87,z],.21,gold,7,.03)
}
export function torii(b,m,z,other=false){
  const x=lane(m,z,other),y=ground(m,z,x),w=other?3.29:4.83
  for(const d of [-1,1]){
    const a=x+d*w
    b.tube([a,y-3,z],[a-d*.42,y+6.95,z],.349,'#e03720',10,.286)
    b.tube([a,y-2,z],[a-d*.14,y+1.49,z],.392,ink,10)
    b.tube([a-d*.14,y+1.5,z],[a-d*.14,y+1.71,z],.37,gold,10)
    lamp(b,a+d*.93,y,z)
    b.box([a+d*.24,y+6.93,z],2.42,.53,.98,red,0)
    b.box([a+d*.24,y+7.3,z],2.47,.267,1.14,ink,0)
  }
  b.box([x,y+6.79,z],2*w,.47,1,red)
  b.box([x,y+7.19,z],2*w,.314,1.18,ink)
  b.box([x,y+5.87,z],2*w+.84,.38,.54,red)
  b.box([x,y+6.35,z-.52],1.04,1.26,.19,gold)
  b.box([x,y+6.35,z-.64],.894,1.11,.15,ink)
  for(const i of [-1,0,1])b.box([x,y+6.35+i*.246,z-.745],i===0?.31:.164,.16,.075,'#ffb133',17)
  const rope=u=>[x+u*w,y+5.021+.51*u*u,z]
  for(let j=-6;j<6;j++){
    const a=rope(j/6)
    b.tube(a,rope((j+1)/6),.042,bone,4)
    if(j%2)b.box(add(a,[0,-.191,0]),.125,.398,.08,bone)
  }
}

export function observatory(b,x,y,z,r){
  rock(b,[x,y-23,z],11,24,r,'#667ead',9)
  const base=[x,y-2.22,z]
  b.tube(add(base,[0,-8,0]),base,7.43,slate,14,6.19)
  b.tube(base,[x,y+3.32,z],5.04,bone,16)
  for(const h of [0,1.57,3.04])b.tube([x,y+h,z],[x,y+h+.55,z],5.1,h===1.57?'#3582a3':red,16)
  // Split a continuous brass observation deck into insulated windows.
  const belt=(r,h)=>ring([x,y+h,z],[r,0,0],[0,0,-r],24)
  b.join(belt(5.17,.61),belt(5.17,1.52),'#254c6e',24)
  for(const h of [.62,1.49])b.join(belt(5.29,h),belt(5.29,h+.087),gold)
  const rails=belt(5.16,.59)
  for(const p of rails)b.tube(p,add(p,[0,.94,0]),.093,bone,4,.093,false)
  const dome=[]
  for(let k=0;k<8;k++){
    const a=k*1.532/7,w=5.28*Math.cos(a)
    dome.push(ring([x,y+3.57+5.14*Math.sin(a),z],[w,0,0],[0,0,-w],20))
  }
  for(let i=1;i<dome.length;i++)b.join(dome[i-1],dome[i],j=>j>=2&&j<=4?ink:j%2?'#e0f6ff':'#c4ebf8')
  for(const j of [1,2,5,7,9,11,13,15,17,19])for(let i=1;i<dome.length;i++){
    const seal=j===2||j===5
    b.tube(dome[i-1][j],dome[i][j],seal?.116:.045,seal?red:'#68a2d2',4,seal?.116:.045,false)
  }
  const tube=[x+4.96,y+8.76,z-6.64]
  b.tube([x,y+3.9,z],tube,1.01,ink,12)
  b.tube(tween(tube,[x,y+3.9,z],.21),tube,1.24,'#e5fbff',12)
  const axis=unit([4.96,4.86,-6.64]),u=unit(cross(axis,[0,1,0])),v=cross(axis,u)
  const at=n=>add(tube,mul(axis,n))
  const rim=(h,r)=>ring(at(h),mul(u,r),mul(v,r),16)
  b.tube(at(-1.37),at(-1.09),1.29,red,16)
  b.tube(at(-.68),at(-.59),1.28,slate,16)
  b.tube(tube,at(.49),1.29,ink,16)
  b.join(rim(.43,1.33),rim(.59,1.33),gold)
  b.join(rim(.59,1.33),rim(.59,1.14),bone)
  b.join(rim(.59,1.14),rim(.55,.977),ink)
  const glass=rim(.55,.978)
  for(let j=0;j<16;j++)b.face(glass[j],glass[(j+1)%16],at(.672),null,
    blend('#162352','#55cfea',.56+.43*Math.sin(j*TAU/16)),24,false)
  const flash=(a,c)=>add(at(.684),add(mul(u,a),mul(v,c)))
  b.face(flash(-.64,.35),flash(-.55,.33),flash(-.24,.64),flash(-.3,.7),bone,17,false)
  b.face(flash(-.49,.24),flash(-.45,.21),flash(-.14,.52),flash(-.2,.56),bone,17,false)
  b.tube([x-4,y,z+3.59],[x-4,y+12,z+3.59],.106,ink,5)
  for(let j=0;j<4;j++)b.box([x-4,y+10.18+.51*j,z+3.59],.21,.28,.22,j%2?bone:red)
  b.face([x-4,y+12,z+3.59],[x-4,y+10.73,z+3.59],[x-7.93,y+11.22,z+3.59],null,red,0,false)
}
export function glacier(b,x,y,z,w,h,r){
  const dx=(r()-.5)*.495*w
  const a=ring([x,y-h*.27,z],[w,0,0],[0,0,-w*.75],6)
  const top=ring([x+dx,y+h,z],[w*.63,0,0],[0,0,-w*.58],6,.16)
  for(let i=0;i<6;i++)top[i][1]+=h*(r()-.5)*.21
  const pale=top.map(q=>add(q,[0,-.12*h,0]))
  b.join(a,pale,i=>i%2?'#5594d2':'#6cc9e7',19)
  b.join(pale,top,'#b8eaff',19)
  for(let i=0;i<6;i++)b.face(top[i],top[(i+1)%6],[x+dx,y+h*1.14,z],null,'#e6f9ff',10)
}
export function cactus(b,p,h,r,near=true){
  const col=blend('#23996a','#9ac252',r())
  const arm=(a,v,w)=>b.tube(add(p,a),add(p,v),w,col,near?7:4,w*.87)
  const w=h*.067
  arm([0,-.39,0],[0,h,0],w*1.27)
  for(const d of [-1,1]){
    const a=h*(.23+r()*.32),u=d*h*(.178+r()*.104),k=a+.245*h
    arm([0,a,0],[u,a+.09,0],w)
    arm([u,a-.021,0],[u,k,0],w*.94)
    if(near)b.tube(add(p,[u,k,0]),add(p,[u,k+.126,0]),w*.55,'#ff4954',6,w*.81)
  }
}
export function mesa(b,x,y,z,w,h,r,cap=true){
  const n=6+Math.floor(r()*3),phase=r(),l=w*(.61+.53*r())
  const skew=r()-.5
  let prev
  const bands=[[-.58,1.31], [.17,1.096,'#a74637'], [.295,.85,'#c65633'], [.516,.76,'#953735'],
    [.57,.82,'#ed8a45'],[.89,.681,'#cb5238'],[.934,.752,'#933431'],[1,.729,'#f89851']]
  for(const [t,v,col] of bands){
    if(!cap&&t>.57)break
    const row=ring([x+skew*t*w,y+h*t,z],[w*v,0,0],[0,0,-l*v],n,phase+t*.041)
    for(const a of row)a[1]+=(a[0]-x)*.109+.016*h*r()
    if(prev)b.join(prev,row,col,16)
    prev=row
  }
  for(let j=1;j<n-1;j++)b.face(prev[0],prev[j],prev[j+1],null,'#ed995b',16)
}
export function sandstoneArch(b,x,y,z,r,w=10){
  for(const d of [-1,1]){
    const u=x+d*w
    mesa(b,u,y-3,z,4.32,17,r)
    // Shoulder and lintel made from the same stratified stone.
    mesa(b,x+.73*d*w,y+9,z,3.29,6.3,r)
  }
  const point=(a,h,v)=>[x+w*a,y+12.41+h+1.13*Math.cos(a*2.29),z+v]
  for(let j=-4;j<4;j++){
    const a=j*.25,c=a+.25
    for(let k=0;k<3;k++){
      const v=k*.811,g=v+.811
      b.face(point(a,v,-2.55),point(a,g,-2.55),point(c,g,-2.55),point(c,v,-2.55),[rust,'#ed8654','#d55d32'][k],16)
    }
    b.face(point(a,0,-2.55),point(c,0,-2.55),point(c,0,2.55),point(a,0,2.55),'#7c3432',16)
    b.face(point(a,2.43,-2.55),point(a,2.43,2.55),point(c,2.43,2.55),point(c,2.43,-2.55),'#ffe1a1',16)
    b.face(point(a,0,2.55),point(c,0,2.55),point(c,2.43,2.55),point(a,2.43,2.55),rust,16)
  }
}
