import {TAU,clamp} from './trails.js'
import {ring,add,blend,tint,rgb} from './mesh.js'
const bark='#5a3b30'
export function tree(b,p,h,r,distant,gold=false,snow=false){
  const [x,y,z]=p
  const base=gold?blend('#eb5726','#ffbf2d',r()):
    snow?blend('#174669','#28867c',r()):blend('#0b625b','#59903c',r()**1.3)
  const width=h*(.127+r()*.082),twist=r()*TAU
  const ax=(r()-.5)*.092*h,az=(r()-.5)*.08*h
  if(distant){
    const peak=[x+ax,y+h,z+az]
    b.tube([x,y-1.6,z],[x+ax*.3,y+h*.33,z+az*.3],h*.018,bark,4,h*.013,false)
    for(let j=0;j<3;j++){
      const w=width*(1-.259*j)
      const lower=ring([x+j*ax*.335,y+h*(.142+.236*j),z+j*az*.335],[w,0,0],[0,0,-w],5,twist+j*.75)
      for(let i=0;i<5;i++)lower[i][1]+=h*.053*Math.sin(i*3.74+j*1.52+twist)
      for(let i=0;i<5;i++){
        const q=lower[i],v=lower[(i+1)%5]
        b.face(q,v,j===2?peak:[x+ax*.58,y+h*(.606+.191*j),z+az*.55],null,snow&&j?'#b8dbf6':tint(base,.76+j*.23),5)
      }
    }
    return
  }
  b.tube([x,y-1.4,z],[x+ax*.8,y+h*.84,z+az*.8],h*.021,bark,6,h*.006,false)
  const phase=r()
  const snowHue=blend('#8eafdd','#f4fbff',phase*.55+.42)
  const count=h>8?6:5
  for(let j=0;j<count;j++){
    const t=j/count,f=.159+t*.742,level=y+h*f
    const w=width*(1-t*.81)
    const n=j<count-2?8:6
    const root=[x+ax*f,level,z+az*f]
    const top=[x+ax*(f+.25),Math.min(y+h,level+h*(.256+.139*(1-t))),z+az*(f+.24)]
    const point=(a,d,l)=>[root[0]+Math.cos(a)*d,level+h*l,root[2]+Math.sin(a)*d]
    const green=tint(base,.729+.46*t)
    const corners=[]
    for(let i=0;i<n;i++){
      const a=twist-TAU*i/n+j*1.44
      corners.push(point(a,w*(.55+r()*.23),r()*.074))
    }
    for(let i=0;i<n;i++){
      const a=twist-TAU*(i+.5)/n+j*1.44
      const tip=point(a,w*(.91+r()*.29),-.058+r()*.107)
      const q=corners[i],v=corners[(i+1)%n]
      const shade=.88+r()*.19
      const mid=point(a,w*.46,.112+r()*.04)
      const face=snow&&r()>.118?snowHue:green
      b.face(q,tip,mid,null,tint(face,shade),5)
      b.face(tip,v,mid,null,tint(face,shade*1.091),5)
      b.face(q,mid,top,null,face,5)
      b.face(mid,v,top,null,tint(face,1.045),5)
      if(j<3){
        const underside=add(root,[0,h*.067,0])
        b.face(q,underside,tip,null,tint(green,.62),5,false)
        b.face(tip,underside,v,null,tint(green,.7),5,false)
      }
    }
  }
}
function crown(b,p,s,h,r,col){
  const n=6,phase=r()*TAU
  const a=ring(add(p,[0,-h*.27,0]),[s,0,0],[0,0,-s*.85],n,phase)
  const d=ring(add(p,[0,h*.34,0]),[s*.87,0,0],[0,0,-s*.79],n,.27+phase)
  const above=add(p,[0,h*.78,0]),below=add(p,[0,-h*.67,0])
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    const c=tint(col,.91+.19*r())
    b.face(a[i],a[j],d[j],d[i],c,5)
    b.face(d[i],d[j],above,null,tint(c,1.13),5)
    b.face(a[j],a[i],below,null,tint(c,.81),5)
  }
}
export function leafy(b,p,h,r,pink=false,distant=false,tropical=false){
  const barkHue=pink?'#352132':bark
  const node=add(p,[h*.033,h*.49,0])
  b.tube(add(p,[0,-1,0]),node,.031*h,barkHue,5,.014*h,false)
  const col=tropical?blend('#098251','#88c13e',r()):pink?blend('#de547f','#ffa5c7',r()):blend('#f07231','#ffbe32',r())
  const phase=TAU*r()
  for(let i=0;i<(distant?3:6);i++){
    const a=phase+i*2.4
    const k=i===0?0:.198+r()*.096
    const tip=add(p,[h*k*Math.sin(a),h*(i===0?.91:.556+.234*r()),h*k*Math.cos(a)])
    b.tube(node,tip,.092,barkHue,5,.028,false)
    crown(b,tip,h*(i===0?.32:.22),h*.247,r,tint(col,.95+r()*.26))
    if(!distant&&i%2)crown(b,add(tip,[h*.092,h*.076,0]),h*.16,h*.18,r,tint(col,1.13))
  }
}

export function grass(b,p,r,flowers,zone){
  const [x,y,z]=p
  const h=.085+r()**1.64*.29
  const shade=zone==='forest'?blend('#337948','#addb57',r()):blend('#609930','#d2e362',r())
  for(let j=-2;j<=2;j++){
    const bx=x+j*.055,k=h*(.67+r()*.94),a=z+r()*.147,w=.032+r()*.059
    const tip=[bx+.07+j*.057,y+k,a+.08]
    const col=tint(shade,.77+r()*.31)
    b.vert([bx-w,y-.133,a],col,5)
    b.vert([bx+w,y-.098,a],col,5)
    b.vert(tip,tint(shade,1.247),5)
  }
  if(flowers){
    for(const d of [-1,1]){
      const t=y+h*.813+r()*.148+.082,u=x+.111*d
      b.face([u-.03,t-.219,z],[u+.03,t-.219,z],[u,t,z],null,'#659538',0,false)
      for(let j=0;j<4;j++){
        const a=j*1.57,p=(f,l)=>[u+f*Math.cos(a)-l*Math.sin(a),t+f*Math.sin(a)+l*Math.cos(a),z+.04*f]
        b.face(p(0,0),p(.046,.028),p(.085,.008),p(.038,-.03),flowers,0,false)
      }
      b.face([u-.036,t,z-.007],[u+.03,t-.032,z-.007],[u+.022,t+.035,z-.007],null,'#ffcf26',0,false)
    }
  }
}
export function rock(b,p,w,h,r,shade='#867776',n=6){
  const big=w>2.6
  const a=ring(add(p,[0,-.56*h,0]),[w,0,0],[0,0,-w*.92],n)
  const t=ring(add(p,[w*(r()-.5)*.45,h*.74,0]),[w*.79,0,0],[0,0,-w*.7],n,.32)
  const middle=ring(add(p,[0,h*.21,0]),[w*.93,0,0],[0,0,-w*.76],n,.11)
  const peak=add(p,[w*(r()-.5),h,(r()-.5)*w])
  for(let i=0;i<n;i++){
    t[i][1]+=h*(r()-.5)*.35
    middle[i][1]+=h*(r()-.5)*.24
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    if(big)b.face(a[i],a[j],middle[j],middle[i],tint(shade,.8+r()*.24),4)
    const s=big?middle:a
    b.face(s[i],s[j],t[j],null,tint(shade,.81+.33*r()),4)
    b.face(s[i],t[j],t[i],null,tint(shade,.84+.31*r()),4)
    b.face(t[i],t[j],peak,null,tint(shade,1.05+.18*r()),4)
  }
}
