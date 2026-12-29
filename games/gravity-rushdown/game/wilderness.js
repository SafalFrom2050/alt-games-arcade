import {TAU,random,line,split,width,ground,section,height,forkAt} from './trails.js'
import {add,ring,blend,tint} from './mesh.js'
import {landscape} from './terrain.js'
import {clearance} from './places.js'
import {rock,tree,leafy} from './flora.js'

const cream='#ffecbd',ocean='#196878',ink='#192535',iron='#493847',rust='#ad4337',glow='#ff7232',bark='#82533a'
function palm(b,p,h,r,low){
  const [x,y,z]=p,curve=h*(r()-.5)*.55
  const q=t=>[x+curve*t*t,y+h*t,z+Math.sin(t*2.91)*.57]
  const trunk=low?3:8
  for(let j=-1;j<trunk;j++)b.tube(q(j/trunk),q((j+1)/trunk),h*(.03-.011*j/trunk),j%2?bark:'#946042',6,h*(.029-.011*(j+1)/trunk),false)
  const crown=q(1)
  const n=low?7:11,phase=r()*TAU
  for(let j=0;j<n;j++){
    const a=j*TAU/n+phase,size=h*(.28+r()*.17)
    const color=blend('#0c8350','#c8e732',r()**2)
    const slope=j%2?.24:-.46
    const point=(t,v=0,w=0)=>add(crown,[
      size*(Math.cos(a)*t-Math.sin(a)*v),size*(Math.sin(t*2.96)*.367+slope*t+w),size*(Math.sin(a)*t+Math.cos(a)*v)])
    const k=low?2:4
    for(let i=0;i<k;i++){
      const u=i/k,v=(i+1)/k
      for(const d of [-1,1]){
        const start=point(u),end=point(v)
        const tip=point(v,.16*d*Math.sin(v*3.11),-.048)
        b.face(start,end,tip,point(u,.178*d*Math.sin((u+.09)*2.79),-.069),tint(color,d>0?1:.83),5,false)
        if(!low&&j%2&&i>0&&i<3)b.face(tip,end,point(v+.28,.191*d,-.19),null,color,5,false)
      }
    }
  }
  if(!low)for(let j=0;j<3;j++)b.oval(add(crown,[Math.cos(j*2)*.281,-.182,Math.sin(j*2)*.23]),.177,.23,.18,'#ec9231',5,3)
}
function lily(b,p,r,flower){
  const h=.32+.89*r()
  const n=flower?9:6
  for(let i=0;i<n;i++){
    const a=i*2.4,d=Math.cos(a),s=Math.sin(a),l=h*(.44+r()*.53)
    const top=add(p,[d*l,h*(r()+.35),s*l])
    const col=blend('#17653e','#8fd84e',r())
    const node=add(p,[d*l*.51,h*.54,s*l*.51])
    for(const k of [-1,1])b.face(p,add(node,[-s*.17*k,.15,d*.18*k]),top,node,tint(col,k>0?1.122:.93),5,false)
  }
  if(flower){
    b.tube(p,add(p,[0,h*1.28,0]),.032,'#94b333',4)
    for(let j=0;j<5;j++)b.tube(add(p,[0,h*.891+j*.099,0]),add(p,[.24*(j%2?1:-1),h*1.17+j*.091,.11]),.088,j<3?'#ff372b':'#ffc22b',4,0)
  }
}
function palapa(b,p,h,r){
  const [x,y,z]=p
  const paint=blend('#24acac','#2993bb',r())
  for(let d of [-1,1])for(let s of [-1,1])b.tube([x+d*2.17,y-4,z+s*2.17],[x+d*2.17,y+h+2.57,z+s*2.17],.196,bark,6)
  b.box([x,y+h,z],6.1,.23,5.81,bark,2)
  b.box([x,y+h+1.22,z],4.07,2.44,4.16,paint,20)
  b.box([x,y+h+.865,z-2.18],1.19,1.82,.246,ink)
  for(let d of [-1,1]){
    b.box([x+2.06*d,y+h+1.43,z],.21,1.147,1.89,ink)
    b.box([x+2.07*d,y+h+1.43,z],.31,1.183,.128,cream)
    b.box([x+2.88*d,y+h+.81,z],.097,.13,5.83,cream)
    for(let j=-3;j<=3;j++)b.box([x+2.88*d,y+h+.38,z+j*.9],.074,.85,.11,bark)
  }
  for(let j=0;j<3;j++)b.tube([x,y+h+2.29+j*.679,z],[x,y+h+3.46+j*.679,z],4.64-j*1.33,j%2?'#dd8a29':'#f4b641',4,Math.max(.116,2.97-j*1.41))
}
function falls(b,x,y,z,w,h,r){
  rock(b,[x,y-9,z+4.71],w*1.6,h+10.3,r,'#25695a',8)
  const at=(u,t)=>[x+u*w,y+t*h,z-w*(1.07-.48*t+.053*Math.sin(u*8))]
  for(let j=0;j<8;j++){
    const u=(j-4)*.22
    const end=u+(j===2?.137:.22)
    b.face(at(u,-.23),at(end,-.23),at(end,1),at(u,1),'#6ff3ed',21,false)
    const k=at(u+.07,1)
    b.oval(add(k,[0,0,2]),2.01,.97,3.2,blend('#239262','#7cca39',r()),6,3)
    b.oval(at(u+.14,.037),1.41,.74,1.33,'#bcffff',6,3)
  }
  for(const d of [-1,1]){
    rock(b,[x+d*w*1.34,y-3,z],w*.71,h+3.45,r,'#206f58',7)
    for(let k=0;k<3;k++){
      const origin=d*(.929+k*.216),span=.29+r()*.64
      const start=add(at(origin,1),[0,.64,w*.61])
      let prev=start
      for(let j=0;j<10;j++){
        const u=.966-span*j*.106
        const p=add(at(origin+.089*Math.sin(j*.93+k),u),[0,0,w*.33])
        b.tube(prev,p,.091,'#2d5f27',4,.076,false)
        const size=(.33+r()*.748)*(k?1.15:1)
        const hue=blend('#127b42','#8bc82a',r())
        for(let side of [-1,1]){
          b.face(p,add(p,[side*size,.23,.077]),add(p,[side*size*.75,-.65,-.53]),add(p,[side*.136,-.493,-.19]),hue,5,false)
        }
        prev=p
      }
    }
  }
}

function tropics(b,m,z,x,s,d,r,zone,low){
  const y=height(m,z),w=width(m,z),f=forkAt(m,z)
  const ridge=zone==='ridge',rainforest=zone==='forest'
  const crossing=m.water.find(([a,v])=>z>=a-8&&z<=v+3)
  if(z===39&&d<0||z===52&&d>0||crossing&&z===crossing[0]+6&&d===(s>0?-1:s<0?1:crossing[0]%2?1:-1)){
    const start=z<70
    const u=x+d*(start?17:14)
    falls(b,u,y-(ridge?16:.82),z,start?6.3:5,start?22+(d>0?5:0):ridge?33:14+r()*7,r)
  }
  if(f&&d===f[2]&&z===f[5]){
    const v=x+s,a=v+d*8.7,h=ground(m,z,v)
    if(f[3]==='Toucan Cut'){
      for(let i=0;i<3;i++)palm(b,[a,h-2.1,z+i*4.7],9+6*r(),r,low)
      falls(b,a+d*6,h-2.8,z+7,6,18,r)
    }else if(f[3]==='Canopy Pier'){
      palapa(b,[a,h-8.8,z],8.51,r)
      palapa(b,[a+d,h-8.8,z+9],6.18,r)
      for(const k of [-1,1])b.tube([a+k*2,h-48,z],[a+k*2,h-8,z],.27,bark,6)
    }else{
      for(const side of [-1,1]){
        const p=[v+3.8*side,h-9,z]
        b.tube(p,add(p,[0,15.8,0]),.41,bark,6)
        b.box(add(p,[0,15.33,0]),1.21,.49,1.2,'#fdb82f')
        b.oval(add(p,[0,15.92,0]),.44,.5,.44,'#e12819',6,4)
      }
    }
  }
  if(zone==='town'&&z%11===0){
    const u=x+(11+r()*4)*d
    if(clearance(m,u,z,4.9,4.4))palapa(b,[u,landscape(m,u,z)-2.1,z],3.61+r()*2,r)
    const v=x+d*(Math.max(26,s*d+9)+8*r())
    if(!low)palapa(b,[v,landscape(m,v,z)-3.6,z],4.7+r()*4,r)
  }
  if(ridge){
    // The river is below the cables and follows the ravine downhill.
    const at=(q,k)=>[line(m,q)+d*k,(height(m,q-18)+height(m,q+18))*.5-21.4,q]
    b.face(at(z,0),at(z+1,0),at(z+1,86),at(z,86),ocean,7,false)
    if((z+d)%9===0){
      const u=x+(13+35*r())*d
      if(clearance(m,u,z,7,7)){
        const h=22+r()*14
        rock(b,[u,y-24,z],6.43,h,r,'#308474',8)
        palm(b,[u,y+h-27,z],7.74+r()*5.31,r,true)
        for(const k of [-1,1])b.oval([u+2.1*k,y+h-26.8,z],3.31,2.04,3.31,'#6cb841',6,4)
      }
    }
  }
  if(!ridge&&z%(rainforest?5:9)===(d>0?1:3)||z===12&&d>0||z===19&&d<0){
    const a=x+(w+2.83+r()*4.25)*d
    if(clearance(m,a,z,2.63,2)){
      const p=[a,landscape(m,a,z)-.44,z]
      if(rainforest&&r()<.26&&z>55)leafy(b,p,8.44+r()*6,r,false,low,true)
      else palm(b,p,6.66+r()*6.28,r,low)
    }
  }
  if(!ridge&&(z+d)%3===0){
    const a=x+d*(15+r()*26)
    if(clearance(m,a,z,3.6,3)){
      const p=[a,landscape(m,a,z)-1.72,z]
      if(rainforest&&r()<.68)leafy(b,p,12+r()*9.3,r,false,true,true)
      else palm(b,p,12+r()*8.4,r,true)
    }
  }
  if(!ridge&&(rainforest||crossing)&&z%6===0){
    const u=x+d*(w+2.51+r()*1.69)
    if(clearance(m,u,z,1.68,1.43))rock(b,[u,landscape(m,u,z)-.61,z],1.51,1.286+r()*1.95,r,'#438770')
  }
  if((!low||z%3===0)&&(!ridge||z%3===0)){
    const u=x+d*(w+.83+r()*(ridge?.49:1.87))
    if(clearance(m,u,z,.56,0))lily(b,[u,landscape(m,u,z)-.068,z],r,!low&&r()<.26)
  }
}

function basalt(b,p,w,h,r,hot=false){
  const q=add(p,[(r()-.5)*w*.53,h,(r()-.5)*w*.45])
  const row=(v,size)=>ring(v,[size,0,0],[0,0,-size],6,.23)
  const lip=row(add(q,[0,-.23*w,0]),w*.897),cap=row(q,w*.778)
  const stone=blend('#352040','#695979',r()*.77)
  b.join(row(p,w),lip,i=>tint(stone,1+.24*Math.sin(i*2.107)),4)
  b.join(lip,cap,hot?'#f44829':tint(stone,1.16),hot?17:4)
  for(let i=0;i<6;i++)b.face(q,cap[i],cap[(i+1)%6],null,tint(stone,1.43),4)
}
function rift(b,p,w,h,r){
  const [x,y,z]=p
  for(let i=-2;i<=2;i++)basalt(b,[x+1.42*i*w,y,z],w*1.19,h+r()*5,r,true)
  for(const a of [-1,0,1]){
    const u=x+a*1.42*w
    const path=(q,t)=>[u+w*(q*(a?.45:1.126)+Math.sin(6*t)*.19),y+t*h,z-w*(1.12+.64*(1-t)**3+.16*Math.sin(t*3))]
    for(let i=0;i<5;i++){
      const t=i/5
      b.face(path(0,t),path(1,t),path(1,t+.21),path(0,t+.21),glow,22,false)
    }
  }
}
function foundry(b,p,r,h=8){
  const [x,y,z]=p
  b.box(add(p,[0,h*.43-1,0]),7.81,h+3,8.72,iron,4)
  b.box(add(p,[0,h-.24,0]),8.17,.78,9.27,rust,20)
  const chimney=add(p,[1.52,h,1.38]),top=add(chimney,[0,9.71,0])
  b.tube(chimney,top,1.41,iron,9,.895)
  for(const k of [4,6,7.72])b.tube(add(chimney,[0,k,0]),add(chimney,[0,k+.75,0]),1.48-.052*k,rust,9)
  b.tube(top,add(top,[0,.37,0]),1.16,glow,9)
  for(const dir of [-1,1]){
    for(const dy of [h*.34,h*.74]){
      for(let j=-2;j<=2;j++){
        const a=r()>.2?'#ffab4f':ink
        b.box([x+j*1.28,y+dy,z+dir*4.31],.86,h*.18,.16,a,a===ink?0:18)
        b.box([x+dir*3.85,y+dy,z+j*1.42],.17,h*.18,.91,a,a===ink?0:18)
      }
      b.box([x,y+dy-.19*h,z],8.28,.26,9.21,ink)
    }
    b.tube([x+dir*4.09,y-2,z-3.64],[x+dir*4.09,y+h,z-3.64],.28,'#80707e',6)
  }
}
function winch(b,p,h,d){
  const [x,y,z]=p
  for(const dir of [-1,1]){
    b.tube([x+dir*2.2,y-7,z],[x+dir*.8,y+h,z],.24,rust,5)
    b.tube([x,y-7,z+dir*2.2],[x,y+h,z+dir*.8],.24,rust,5)
  }
  for(let j=0;j<5;j++){
    const v=y+h*j*.21
    b.box([x,v,z],3.91-j*.53,.229,3.91-j*.53,iron)
    b.tube([x-1.2,v,z],[x+1.2,v+h*.21,z],.089,cream,4)
  }
  const u=x+6*d
  b.box([x+1.24*d,y+h,z],11,.469,1.019,rust)
  b.box([x,y+h+.68,z],1.79,1.87,1.38,ink)
  b.box([x,y+h+1.07,z],1.87,.81,1.44,cream,18)
  b.tube([x,y+h+4,z],[u,y+h,z],.093,cream,4)
  b.tube([x,y+h+4,z],[x-3*d,y+h,z],.093,cream,4)
  b.tube([u,y+h,z],[u,y+h-5,z],.071,ink,5)
  b.box([u,y+h-5.48,z],1.67,1.15,1.55,rust)
}
function cone(b,m,z,x,s,d,r,zone,low){
  const y=height(m,z),w=width(m,z),f=forkAt(m,z),ridge=zone==='ridge'
  if(f&&d===f[2]&&z===f[5]){
    const a=x+s,h=ground(m,z,a)
    if(f[3]==='Coal Chute')winch(b,[a+d*6.4,h,z],15,d)
    else if(f[3]==='Night Freight'){
      foundry(b,[a+d*9.4,h-6.71,z],r,10.9)
      winch(b,[a+d*13,h-4,z+11],14.21,-d)
    }else rift(b,[a+d*17,h-25,z],2.32,36,r)
  }
  if(ridge){
    // The floor of the caldera stays below both fork decks. Smooth over
    // short kickers to prevent a vertical molten wall under a takeoff.
    const at=(q,k)=>[line(m,q)+d*k,(height(m,q-18)+height(m,q+18))*.5-15.3,q]
    b.face(at(z,0),at(z+1,0),at(z+1,145),at(z,145),glow,22,false)
    if(d<0&&[52,662,1322,1677,2026].includes(z)||d>0&&[161,563,1584,2131].includes(z)){
      const a=x+d*Math.max(23,22+d*s)
      rift(b,[a,y-28,z],3.41,z===52?49:42,r)
    }
    if((z+d)%7===0){
      const a=x+d*(12+r()*23)
      if(clearance(m,a,z,5.78,4)){
        const h=21+r()*25
        for(let i=-1;i<=1;i++){
          const dy=Math.abs(i)*r()*11
          basalt(b,[a+i*2.71,y-28,z+r()*2],1.962,Math.max(9,h-dy),r,r()<.18)
        }
      }
    }
    if((z+2*d)%19===0){
      const u=x+d*Math.max(47+r()*37,s*d+27)
      rock(b,[u,y-43,z],12,24+r()*46,r,'#3b2146',8)
    }
  }else if(zone==='town'){
    if((z+4*d)%14===0){
      const a=x+d*(12+r()*4.85)
      if(clearance(m,a,z,4.89,4.91))foundry(b,[a,landscape(m,a,z)-1.7,z],r,5.5+r()*6.61)
    }
    if(z%34===2&&d===1)winch(b,[x+d*Math.max(17,14+s*d),y,z],17,-d)
  }else{
    if((z+d)%8===0){
      const a=x+d*(9.3+r()*12)
      if(clearance(m,a,z,3.9,4))basalt(b,[a,landscape(m,a,z)-4.7,z],2.41+r(),5.3+r()*6,r,r()<.32)
    }
    if(zone==='forest'&&z%3===0){
      const a=x+d*(w+3.31+r()*16)
      if(clearance(m,a,z,2.71,1.81))tree(b,[a,landscape(m,a,z)-1,z],6.4+r()*9,r,low)
    }
  }
  if(z%3===0){
    const u=x+d*(w+1.48+r()*1.02)
    if(clearance(m,u,z,.921,1.17)){
      const h=ridge?4:1.64
      basalt(b,[u,ground(m,z,u)-h,z],.45+.49*r(),h+1.62*r(),r,r()<.14)
    }
  }
}
export function wilderness(b,m,z,low){
  const zone=section(m,z)[2],x=line(m,z),s=split(m,z)
  const fn=m.climate==='ember'?cone:tropics
  for(const d of [-1,1])fn(b,m,z,x,s,d,random(z*7257+91919*d),zone,low)
}
