import {Mesh,TAU,PI,sin,cos,abs,max,min,random,shade,blend,normal,light,hypot,clamp,add,unit,frame,lerp} from './mesh.js'
import {height,region,width,river,bridges,islands,ruins,volcano} from './atlas.js'

import {archipelagos,palm} from './coasts.js'

export const falls=[[1,26,6.2],[-1,83,4],[1,162,8],[-1,279,9],[1,-95,5],[-1,467,7]]
function tree(m,x,y,z,s,r,kind=0,close=false){
 const T=(a,b,c)=>[x+a*s,y+b*s,z+c*s]
 const trunk=0x78513c
 if(kind===2){
   for(let i=0;i<4;i++){
     m.tube(T(0,i*2,0),T(0,5+i*2,0),s*(3-i*.52),0,i%2?0xd5ecff:0x25516b,6)
   }
 }else if(kind===1){
   m.tube(T(0,-1,0),T(0,3,0),s*.46,s*.26,trunk,5)
   const h=r(4,8),k=r()<.5?0x32613a:0x3f7031
   m.oval(T(0,h,0),1.29*s,h*.83*s,1.46*s,(i,j)=>shade(k,r(.82,1.27)*(i>4?1.32:1)),6,5)
   m.tube(T(0,h*1.57,0),T(.3,h*2.25,0),.92*s,0,0x6f9526,5)
   if(close)for(let i=0;i<10;i++){
     let a=r(0,TAU)
     m.tube(T(cos(a)*1.12,h*r(.58,1.18),sin(a)*1.12),T(cos(a)*.9,h*1.72,sin(a)*.9),.45*s,0,r()<.51?0x83aa22:0x54792c,4)
   }
 }else{
   m.tube(T(0,-1,0),T(.8,3,0),.77*s,.53*s,trunk,6)
   const color=kind===4?0xec79bf:r()<.5?0xb6d32e:0x8fc630
   for(let i=0;i<(close?8:4);i++){
     let a=TAU*i/(close?8:4),v=r(1.42,3.64),X=cos(a)*v,Z=sin(a)*v,h=8-v*.85+r(0,1.79)
     m.tube(T(.8,2.8,0),T(X,h,Z),s*.41,s*.18,trunk,5)
     m.oval(T(X,h,Z),s*3.37,s*1.39,s*3.36,(i,j)=>shade(color,r(.83,1.12)*(.49+i*.155)),7,4)
     if(close)for(let j=0;j<67;j++){
        const x=X+r(-4.3,4.3),z=Z+r(-3.6,3.6),y=h+r(-1.3,1.25)
        m.tri(T(x-.64,y,z),T(x+.46,y+.31,z),T(x,y-.19,z-.61),shade(color,r(.68,1.27)))
     }
   }
 }
}
function rock(m,x,y,z,d,h,k,r,n=6){
 const a=r(0,TAU),b=r(-.28,.28),T=(i,v,j)=>[x+d*(v*cos(i*TAU/n+a)+j*b),y+h*j,z+d*v*sin(i*TAU/n+a)]
 let last
 for(let l=0;l<3;l++){
   const row=[]
   for(let i=0;i<n;i++)row.push(T(i,r(.79,1.17)*[1,.86,.56][l],[-.43,r(.28,.84),r(.84,1.14)][l]))
   if(last)for(let i=0;i<n;i++){
     const j=(i+1)%n,c=light(shade(k,r(.82,1.09)),normal(last[j],last[i],row[i]))
     m.tri(last[j],last[i],row[i],c)
     m.tri(last[j],row[i],row[j],shade(c,r(.89,1.28)))
     if(l===2){
       const cap=h<9&&y+h>1.3&&z>-610&&k!==0x778191?blend(0xaec63c,k,.29+.22*cos(x*7+z*.8)):k
       m.tri(row[i],row[j],[x+d*b,y+h,z],shade(cap,r(1.07,1.22)),0,cap,shade(cap,1.23))
     }
   }
   last=row
 }
}
function riverOak(m,r){
 const T=(x,y,z)=>[-24+x,2.5+y,z+16.7]
 const branch=(a,b,ra,rb)=>{
   m.tube(T(...a),T(...b),ra,rb,0x6f4427,8)
   m.tube(T(a[0]+ra*.21,a[1],a[2]-ra*.81),T(b[0]+rb*.34,b[1],b[2]-rb*.82),ra*.19,rb*.16,0x936034,5)
 }
 const A=[-.94,-1.7,.7],B=[.75,4.62,.6],C=[4.53,7.5,.51],D=[5.2,9.63,0]
 branch(A,B,1.35,.89)
 branch(B,C,.93,.7);branch(C,D,.74,.46)
 for(let i=0;i<11;i++){
   const theta=i*TAU/11,s=r(4.1,8.6)
   const x=4.4+s*cos(theta),y=r(9.69,11.94),z=sin(theta)*s*.72
   const u=[x*.87,y-1.5,z*.84]
   branch(i%3?C:D,u,.48,.23);branch(u,[x,y+.12,z],.26,.13)
   const col=blend(0x639119,0xc2d432,r())
   m.oval(T(x,y,z),3.89,1.78,3.19,(k,j)=>shade(col,(.46+k*.172)*r(.82,1.19)),8,4)
   for(let j=0;j<104;j++){
     const b=r(0,TAU),l=r(1,1.35),d=r(-1.17,1.35),w=r(.32,.77)
     const v=cos(d)
     const p=[x+v*3.42*cos(b)*l,y+1.47*sin(d),z+v*2.94*sin(b)*l]
     const hue=shade(col,r(.68,1.37)*(.87+.47*sin(d)))
     leaf(m,T(...p),b,w,cos(b)*.46,hue)
   }
 }
}
function leaf(m,o,angle,w,dip,hue){
 const x=cos(angle)*w,z=sin(angle)*w
 const a=add(o,[x,dip,z])
 const b=add(o,[x*.46+z*.45,dip*.47+.17,z*.5-x*.46])
 const c=add(o,[x*.46-z*.45,dip*.41+.074,z*.5+x*.42])
 m.tri(o,b,a,shade(hue,.73),0,hue,hue);m.tri(o,c,a,hue,0,shade(hue,.87),shade(hue,1.23))
}
function grass(m,x,y,z,r,bloom){
 const hue=r()<.5?0x96b61e:0xd0d94a
 for(let i=0;i<10;i++){
   const a=x+r(-1.41,1.41),c=z+r(-1.1,1.1),b=height(a,c)-.13,h=r(.25,1.12)
   const h1=b+h,u=a+sin(c*4)*.26
   m.v([a-.16,b-.16,c],0x496c17,15)
   m.v([a+.13,b-.16,c],hue,15)
   m.v([u,h1,c+.1],0xe6e83c,15,0,1)
   if(i<3&&bloom){
     const petals=bloom===0xffffde?4:6
     const l=petals===6?.125:0
     for(let j=0;j<petals;j++){
       const phi=j*2.4,w=.21-j*l*.13,tip=[u+w*cos(phi),h1+.09+j*l,c+w*sin(phi)]
       const d=[w*sin(phi)*.46,-.064,-w*cos(phi)*.46]
       m.v([u,h1+j*l-.103,c],shade(bloom,.83),15,0,1)
       m.v(add(tip,d),bloom,15,0,1)
       m.v(add(tip,d,-1),blend(bloom,0xffeed0,.63),15,0,1)
     }
     if(!l)m.tri([u+.084,h1+.021,c],[u-.094,h1+.014,c],[u,h1+.15,c+.066],0xffb917,8)
   }
 }
}
function pigment(x,y,z,n){
 const biome=region(x,z),f=sin(.051*x+cos(z*.03)+.08*z)
 let k=[0x92b839,0x71424e,0x82abbc,0xeaa554,0x469c76,0,0x62ba63,0x4876a0][biome]
 const cliff=[0xaf9981,0x503445,0x5b7eac,0xbb6939,0x756c96,0,0x8f9e91,0x383966][biome]
 if(biome===2)k=blend(k,0xeffbff,clamp((y-97)/40+f*.21))
 if(y<3.7)k=blend(k,[0xe7c681,0x5c475a,0xb5cdd7,0xf3bf7f,0xe9bd95,0,0xffebb2,0x7876ad][biome],clamp((3.7-y)*.53))
 k=blend(k,cliff,clamp((.85-n[1])*4.5))
 return light(shade(k,.954+.088*f+.043*cos(x*.127-z*.098)),n)
}

export function terrain(tx,tz,detail){
 const m=new Mesh(),riverbank=abs(tx+.5)<1&&abs(tz+.5)<5
 const step=detail?(riverbank?3.2:detail===2?4:8):16
 const R=128/step
 // A one-vertex skirt of samples gives adjacent tiles the same gradients.
 // Vertex colours flow through the facets with a little hard edge light.
 const ridge=j=>{
   const z=tz*128+j*step,row=[]
   for(let i=-1;i<=R+1;i++){
     const x=tx*128+i*step
     row.push([x,height(x,z),z])
   }
   return row
 }
 let prev=ridge(-1),row=ridge(0),above
 const facet=(a,b,c)=>{
   const n=normal(a,b,c),sun=.92+.078*n[1]+.072*n[0]+.042*n[2]
   const lava=tx<0&&tz<0&&volcano((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3)<110
   for(const p of [a,b,c])m.v(p,shade(p[3],sun),lava?13:9,p[4],p[5])
 }
 for(let j=0;j<=R;j++){
   above=ridge(j+1)
   for(let i=1;i<=R+1;i++){
     const p=row[i],n=unit([row[i-1][1]-row[i+1][1],2*step,prev[i][1]-above[i][1]])
     p[3]=pigment(p[0],p[1],p[2],n);p[4]=n[0];p[5]=n[2]
     if(j&&i>1){
       const a=prev[i-1],b=prev[i],c=row[i-1]
       if(max(p[1],a[1],b[1],c[1])<-1)continue
       if(abs(a[1]-p[1])<abs(b[1]-c[1])){
         facet(a,c,p);facet(a,p,b)
       }else{
         facet(a,c,b);facet(c,p,b)
       }
     }
   }
   prev=row;row=above
 }
 // Hide differences in tessellation where a near tile meets a distant tile.
 for(let a of [0,1])for(let b of [0,128]){
   let last
   for(let i=0;i<=R;i++){
     const x=tx*128+(a?b:i*step),z=tz*128+(a?i*step:b),p=[x,height(x,z),z]
     if(last&&max(last[1],p[1])>0)m.quad(last,p,add(p,[0,-27,0]),add(last,[0,-27,0]),region(x,z)===2?0x6892bb:0x78675e,9)
     last=p
   }
 }
 return m
}
export function foliage(tx,tz){
 const m=new Mesh(),r=random(tx*36211+tz*619+279542)
 const riverbank=abs(tx+.5)<1&&abs(tz+.5)<5
 for(let i=0;i<(riverbank?310:22);i++){
    if(i===21&&riverbank)m.far=m.n
    const x=(tx+r())*128,z=(tz+r())*128,y=height(x,z),k=region(x,z)
    const d=abs(x-river(z))-width(z)
    if(y<-.1||abs(x)<39&&z<62&&z>0&&d<6||bridges.some(b=>abs(b.z-z)<5&&abs(x-b.x)<b.w+5))continue
    if(k===6||k===7)continue
    if(k===3||k===1){
      if(i%7===0&&k===1)rock(m,x,y,z,r(3,10),r(5,24),0x45384e,r)
      continue
    }
    if(i<(riverbank?21:11)&&y<156&&d>9){
      tree(m,x,y-1,z,r(.57,1.57),r,k===2?2:r()<.71?1:k)
    }else if(riverbank){
      if(i%4===0)rock(m,x,y-1.46,z,r(1.6,4.9),r(1.4,5.3),0x9c8a7d,r)
      else if(y<31)grass(m,x,y,z,r,[0xffd129,0xfffcec,0xc585ff][i%3])
    }
 }
 if(riverbank)for(let i=0;i<58;i++){
   const z=(tz+r())*128,x=river(z)+(tx===0?1:-1)*(width(z)+r(-2,6))
   if(floorTile(x)!==tx)continue
   rock(m,x,height(x,z)-.18,z,r(.6,3.8),r(1,4.36),r()<.5?0x97867b:0x857e79,r)
 }
 return m
}
const floorTile=x=>Math.floor(x/128)
function bridge(m,b,r){
 const {x,z,w,h}=b
 const deck=u=>h+2.62-1.92*clamp(abs(u)/(w*1.4))**1.57
 const P=(a,v,s)=>[x+(w+v)*cos(a),.02+(h+v)*sin(a),z+2.45*s]
 for(let i=0;i<31;i++){
   const a=i*PI/31,e=(i+1)*PI/31
   const lower=shade(0x424354,r(.71,1.07))
   m.quad(P(a,0,-1),P(a,0,1),P(e,0,1),P(e,0,-1),lower,0,shade(lower,.73),lower,shade(lower,1.24))
   for(let s of [-1,1]){
     const top=p=>[p[0],deck(p[0]-x),p[2]]
     let p=P(a,1.98,s),q=P(e,1.98,s)
     m.quad(p,q,top(q),top(p),shade(0x826a59,r(.92,1.16)))
     const l=P(a+.002,0,s*1.094),u=P(e-.002,0,s*1.094)
     m.quad(P(a,0,s*1.078),P(e,0,s*1.078),P(e,2.09,s*1.078),P(a,2.09,s*1.078),0x544b4b)
     const rise=i===15?2.31:2.06
     p=P(a+.002,rise,s*1.101);q=P(e-.002,rise,s*1.101)
     const stone=shade(0xb3a38d,r(.93,1.14))
     m.quad(l,u,q,p,shade(stone,.76),0,shade(stone,.9),stone,shade(stone,1.09))
     m.quad(p,q,P(e,rise+.06,s*1.051),P(a,rise+.06,s*1.051),0xdbbd85)
     m.quad(l,u,P(e,0,s),P(a,0,s),shade(stone,.66))
   }
 }
 // Solid abutments keep the distant silhouette and its reflection
 // without submitting the stonework, flowers and ivy at every scale.
 for(let sign of [-1,1]){
   const u=sign*(w+2.01),v=sign*(w+15)
   for(let edge of [-2.4,2.4]){
     const B=(a,y)=>[x+a,y,z+edge]
     m.quad(B(u,0),B(v,0),B(v,deck(v)),B(u,deck(u)),0x988579)
   }
 }
 for(let i=-9;i<9;i++){
   const u=w*.177*i,v=w*.177*(i+1)
   const B=(a,j)=>[x+a,deck(a)+.26,z+j*2.4]
   m.quad(B(u,1),B(u,-1),B(v,-1),B(v,1),0xc6ad89)
 }
 m.far=m.n
 for(let s of [-1,1]){
   const face=z+s*2.27
   for(let i=-12;i<=12;i++)for(let j=0;j<9;j++){
     const u=(i+j%2*.49)*3.1,v=deck(u)-.82-j*1.64
     if(((abs(u)-1.47)/(w+2))**2+((v-.78)/(h+2))**2>1&&abs(u)<w+14)
       m.box(x+u,v-.83,z+s*2.473,3.038,1.594,r(.1,.24),shade(0xb09a7e,r(.88,1.16)))
   }
   for(let i=-12;i<=12;i++){
     const u=i*w*.158,a=x+u,y=deck(u)
     m.box(a,y-.37,face,w*.156,1.03,.84,shade(0xbcae96,r(.8,1.12)))
     m.box(a,y+.61,face,w*.158,.25,1.04,0xe7d5a2)
     if(i%4===0){
        m.box(a,y-.31,face,1.21,1.73,1.16,0xc2ab91)
        m.box(a,y+1.38,face,1.51,.33,1.46,0xe7d7b7)
     }
     if(abs(i)<10){
       const n=r()<.73?3:1
       for(let j=0;j<n;j++){
         const stem=a+r(-1.51,1.51),c=r()<.5?0x539127:0x88ad21
         const length=r(.62,1)*(j===0?.84:(.93+3.52*abs(i)/10))
         const kink=r(-1,1)
         const at=v=>[stem+sin(v*6+j)*.27+v*kink,y+.88-v*length,face+s*(.63+.087*sin(v*3.2))]
         const steps=Math.round(5+length*2.16)
         const last=at(1)
         m.tri(add(at(0),[.42,0,0]),add(at(0),[-.42,0,0]),last,0x4f7524)
         for(let n=0;n<steps;n++){
            const v=n/steps,o=at(v),d=n%2?1:-1,w=r(.31,.71)*(1-.55*v)
            const k=shade(c,r(.86,1.14)*(1.34-.63*v))
            const p=add(o,[d*w,-w*.82,s*.12]),q=add(o,[d*w*.24,.071,s*.051])
            m.tri(o,p,add(p,[-d*w*.83,w*.23,-s*.046]),k,0,shade(k,1.23),shade(k,.89))
            m.tri(q,p,add(o,[d*w,.13,s*.067]),k,0,k,shade(k,1.29))
            if(v<.21&&j===2)m.tri(o,add(o,[.237,-.12,s*.12]),add(o,[.27,.21,s*.16]),0xffdf2e,8)
         }
       }
     }
   }
   for(let i=0;i<7;i++){
     const a=x+s*(w+3.13+i*3)
     m.box(a,-1,z,3.1,deck(a-x)+1,4.92,shade(0x988573,r(.81,1.12)))
   }
 }
 for(let i=-12;i<=12;i++){
   const u=i*w*.158
   m.box(x+u,deck(u)-.72,z,w*.17,.79,4.91,0xbfad83)
 }
}
function ruin(m,x,z,s,r){
 const sand=0xeec584,lapis=0x256285,ochre=0xb05e35
 const pillars=Array.from({length:18},()=>r()<.31?r(6,21):34)
 // The paired sentinels replace these four columns at the south entrance.
 if(s===77)for(let i of [11,12,15,16])pillars[i]=0
 for(let i=0;i<18;i++){
   if(!pillars[i])continue
   const a=TAU*i/18,X=x+s*cos(a),Z=z+s*sin(a),h=pillars[i]
   m.box(X,37,Z,9,6,9,0x8a452d)
   m.box(X,42,Z,9.1,1.41,9.1,sand)
   m.tube([X,43,Z],[X,43+h,Z],3.58,2.82,sand,10)
   for(let j=0;j<3;j++){
     const y=43+(h-3)*j*.5
     m.tube([X,y,Z],[X,y+.87,Z],3.87-j*.31,3.84-j*.31,j===1?0xd78641:lapis,10)
   }
   m.box(X,42+h,Z,8,3,8,sand)
   m.box(X,44.42+h,Z,8.5,.66,8.51,ochre)
   if(h===34&&pillars[(i+1)%18]===34){
     const u=a+TAU/18,b=[x+s*cos(u),79,z+s*sin(u)]
     m.tube([X,79,Z],b,2.78,2.78,0xebb975,6)
     m.tube([X,78,Z],b,1.88,1.84,lapis,5)
     if(i%3===0){
       const Q=frame([X,76,Z],PI*.5-a)
       const t=Q(0,-17,5)
       m.quad(Q(-1.81,0,3.27),Q(1.81,0,3.27),Q(2.02,-14,4.27),Q(-1.74,-13,4.41),0x187589)
       m.tri(Q(2.02,-14,4.27),Q(-1.74,-13,4.41),t,0xd48936)
     }
   }
 }
 for(let i=0;i<6;i++){
   const size=s*(1.08-.148*i)
   m.box(x,40+3*i,z,size,3.2,size,i%2?0xcb773d:sand)
   m.box(x,42.35+3*i,z,size+.39,.3,size+.39,lapis)
 }
 for(let d of [-1,1]){
   const X=x+s*.4*d,Z=z+s*.42
   m.tube([X,41,Z],[X,103,Z],5,1.91,0x9d4c2f,4)
   m.tube([X,103,Z],[X,112,Z],2.11,0,0xffc242,4,8)
   for(let j=0;j<4;j++){
     const y=72+j*7
     m.tube([X,y,Z],[X,y+1.72,Z],3.96-j*.34,3.97-j*.34,j%2?0x8f412d:0xffb643,4)
   }
 }
 // Broken stepped shrine with an open centre and gold sun crown.
 if(s>52){
   const Y=84,Q=(i,v)=>[x+v*cos(TAU*i/28),Y+v*sin(TAU*i/28),z+s*.41]
   for(let i=0;i<28;i++){
     const d=Q(i,18),u=Q(i+1,18)
     m.tube(d,u,2.31,2.31,i%2?0xbd6d33:lapis,6)
     m.tube(Q(i,15.49),Q(i+1,15.49),.41,.42,0xffd968,5,8)
     m.tube(Q(i,18),Q(i,21+(i%2?5:2)),1.31,0,0xffcd64,5,8)
   }
 }
}
function garden(m,x,y,z,s,r){
 const P=(a,d,h)=>[x+s*d*cos(a),y+s*h,z+s*d*sin(a)]
 const pieces=35,lip=[]
 const rnd=Array.from({length:pieces},()=>r(-1,1))
 let prev
 for(let j=0;j<7;j++){
   const ring=[]
   for(let i=0;i<pieces;i++){
     const a=i*TAU/pieces
     const w=[.025,.42,.74,.934,1,.968,.88][j]*(1+rnd[i]*.042+r(-.017,.017))
     const h=[r(-.93,-.8),r(-.67,-.46),r(-.423,-.284),r(-.271,-.163),-.086,-.029,0][j]
     ring.push(P(a,w,h))
   }
   if(j===4||j===5)lip.push(ring)
   if(j)for(let i=0;i<pieces;i++){
     const k=(i+1)%pieces,c=shade([0,0x52407b,0x5e5086,0x736491,0x886e93,0x42746b,0x6bab55][j],r(.82,1.17))
     const v=shade(c,1.28)
     m.quad(prev[i],prev[k],ring[k],ring[i],c,0,shade(c,1.12),v,shade(c,1.27))
     if(j===6){
       const a=i*TAU/pieces,N=P(a,.44,0),B=P((i+1)*TAU/pieces,.44,0)
       const g=shade(0x7cbe55,r(.94,1.04))
       m.quad(ring[i],ring[k],B,N,g,0,0x6cac56,0x91ca69,0x86c861)
       m.tri(N,B,[x,y,z],0x86c861,0,0x91ca69,0xbad951)
     }
   }
   prev=ring
 }
 // Mineral spires and roots follow the sloping underside.
 for(let i=0;i<32;i++){
   const a=i*TAU/32
   m.tube(P(a,.84,-.18),P(a+.044,r(.56,.84),r(-.51,-.29)),s*r(.072,.164),0,
    i%6===0?0x84cbd8:0x785689,5)
 }
 for(let i=0;i<19;i++){
   if(i===4)m.far=m.n
   const a=r(0,TAU),d=s*r(.38,.84)
   tree(m,x+cos(a)*d,y-1,z+sin(a)*d,r(.81,2.63),r,i%2?4:1)
 }
 // Hanging vines grow from the actual cliff seam. Two layered fronds on
 // each bend form a single trailing cluster with blossoms at its tip.
 const ivy=random(612+x*31+z*7)
 for(let i=0;i<pieces;i++){
   if(i===26||ivy()<.21)continue
   const k=(i+1)%pieces,a=(i+.46)*TAU/pieces
   const out=[cos(a),0,sin(a)],side=[sin(a),0,-cos(a)]
   const tint=ivy()<.44?0xd976b3:0x638e4f
   const length=s*ivy(.108,.323)
   for(let j=0;j<(i%2?2:1);j++){
     const along=ivy(.09,.91)
     const start=lerp(lip[1][i],lip[1][k],along)
     const elbow=lerp(lip[0][i],lip[0][k],along)
     const root=add(elbow,out,.37),L=length*(1-j*.37)
     const bent=ivy(-.17,.17)
     let prev=start
     const n=Math.floor(ivy(5,8))
     for(let v=0;v<=n;v++){
       const u=v/n,w=s*ivy(.009,.024)*(1-.53*u)
       const h=u*L
       const p=add(add(root,out,.49*sin(u*2.21)),side,bent*h+.38*sin(6*u))
       p[1]-=h
       const left=add(p,side,-w*.22),right=add(p,side,w*.22)
       m.quad(add(prev,side,-w*.31),add(prev,side,w*.31),right,left,0x406043)
       for(const edge of [-1,1]){
         const c=shade(u<.23?0x88b653:tint,ivy(.84,1.21)*(1.17-.45*u))
         const q=add(add(p,out,w*.47),side,w*1.17*edge)
         q[1]-=w*.61
         const b=add(p,side,w*.45*edge);b[1]-=w*1.78
         m.tri(p,q,b,c,0,shade(c,1.33),shade(c,.78))
         if(v===n||u>.58&&edge===1){
           const o=add(q,out,.24)
           m.tri(o,add(o,side,w*.67),add(o,[0,-w,0]),0xf8a4cf,0,0xffdbcf,0xbf558d)
         }
       }
       prev=p
     }
   }
 }
 // Floating petal beds and windblown blossom drifts.
 for(let i=0;i<37;i++){
   const a=r(0,TAU),d=r(.29,.84),base=P(a,d,.001)
   const bloom=i%7?0xf582ba:0xffda72
   for(let j=0;j<6;j++){
     const u=j*2.43,dist=r(.1,3.96),x=base[0]+dist*cos(u),z=base[2]+dist*sin(u)
     const w=r(.34,.91),o=[x,y+w*r(.67,1.52),z]
     m.tri([x-.4,y,z],[x+.4,y,z],o,0x597836,0,0x70a239,0xb4da58)
     for(let l=0;l<3;l++){
       const b=l*TAU/3+u
       m.v(o,0xffefa2,15)
       m.v(add(o,[w*cos(b),w*.56,w*sin(b)]),bloom,15,0,1)
       m.v(add(o,[w*cos(b+1.5),w*.39,w*sin(b+1.5)]),0xffd4d7,15,0,1)
     }
   }
 }
 const low=max(1,height(x,z-s-12))
 // The stream bends around the lip before falling. The sheets split
 // and taper into mist, keeping a soft silhouette from the side.
 for(let j=0;j<11;j++){
   const u=r(-.071,.068),width=r(.009,.043),bias=r(-.023,.023)
   const end=r(.72,1.08)
   const p=(v,d)=>{
     const a=v*end,k=1-(1-a)**4
     return [x+s*(u+d*width*max(.14,1-.84*a)+bias*v),y+.23-(y-low)*a*a,
              z-s*(.83+.27*k+r(-.006,.006))-4.83*a]
   }
   let last
   for(let i=0;i<=11;i++){
     const a=p(i/11,-1),b=p(i/11,1)
     if(last)m.quad(last[0],last[1],b,a,0xb2eeff,2)
     last=[a,b]
   }
 }
}

// The basalt organ curls around the vent. Its hexagonal columns glow in
// the cracks, cut away on the south side for a clear diving approach.
function caldera(create){
 const r=random(787621),m=create(-848,248,-610,177)
 const basalt=(x,z,y,h,w,k)=>{
   const point=(i,u,s=1)=>[x+s*w*cos(i*PI/3)+u*w*.11,y+h*u,z+s*w*sin(i*PI/3)]
   for(let i=0;i<6;i++){
     const c=shade(k,.91+cos(i*PI/3-.43)*.34)
     const a=point(i,0),b=point(i+1,0),d=point(i,1,.82),e=point(i+1,1,.82)
     m.quad(a,b,e,d,0x8e2814,0,0x7e1c1c,c,c)
     m.tri(d,e,point(0,.971,.0),shade(k,1.36),0,shade(k,1.7),k)
     if(i===1||i===4){
       const c=point(i,.58,1.06),f=point(i+.47,.43,.94)
       m.tri(c,f,point(i,.78,.92),0xff6b0a,8,0xffcd4c,0xff291e)
     }
   }
 }
 for(let j=0;j<12;j++){
   const a=TAU*j/12,d=r(101,127),x=-848+d*cos(a),z=-610+d*sin(a),h=(j===9?14:r(22,58))
   for(let i=0;i<6;i++){
     const u=x+10*i*cos(a+1.7),v=z+10*i*sin(a+1.7)
     const y=height(u,v)
     basalt(u,v,y-24,24+h*clamp(1-i*.159)*r(.67,1.21),r(6,10),i%2?0x472235:0x31203b)
   }
 }
 m.far=m.n
 for(let j=0;j<42;j++){
   const a=r(0,TAU),d=r(18,88)
   basalt(-848+d*cos(a),-610+d*sin(a),198,r(3.3,6.44),r(2,9),0x5a2537)
 }
}

// Sculptures carved in pairs on either side of the main solar court.
function sentinel(m,x,z,dir){
 const P=frame([x,41,z],PI+.24*dir)
 const lapis=0x105c7d,gold=0xffba43,sand=0xd57739,shadow=0x633333
 const poly=(x,y,z,w,h,d,k)=>m.oval(null,w,h,d,k,10,5,0,(a,b,c)=>P(a+x,b+y,c+z))
 for(let i=0;i<5;i++){
   m.box(x,37+2.7*i,z,24-1.1*i,2.81,29-1.1*i,i%2?0xfbc45f:0xab5238)
 }
 // Forefeet, paws and raised chest.
 poly(0,21,-2,10,16,12,0xd9954a)
 for(let s of [-1,1]){
   const Q=(a,b,c)=>P(s*a,b,c)
   m.tube(Q(5,28,1),Q(5,10,6),4,3.47,sand,8)
   m.tube(Q(5,15,4.75),Q(5,17,4),4.32,4.37,lapis,8)
   poly(5*s,11,10,3.82,2.66,5.66,0xeaa755)
   for(let i=0;i<3;i++)m.tube(Q(3+i*2,11,14),Q(3+i*2,9.52,16),.81,0,gold,5)
   // Stepped wings in gilt and blue enamel.
   for(let j=0;j<6;j++){
     const p=Q(6,21-j*.73,-4),q=Q(11+2*j,46-j*5,-13)
     const edge=Q(16+2*j,38-j*5,-12),ridge=Q(11+1.56*j,27-j*3,-1.76)
     m.tri(p,q,ridge,lapis,0,0x34afbf,0x1d8bb6)
     m.tri(q,ridge,edge,0x124865,0,lapis,0x6fb8b2)
     m.tri(p,q,edge,lapis)
     m.tube(q,ridge,.63,.81,gold,5)
     m.tube(q,edge,1,1.3,0xe5ab39,5)
   }
 }
 for(let j=0;j<6;j++)m.tube(P(0,29+1.79*j,0),P(0,30.84+1.79*j,0),10-j*.97,9.81-j*.97,j%2?lapis:gold,10)
 // Mask, jackal ears and sun disc.
 poly(0,43,2,7.71,7.77,8.43,lapis)
 poly(0,40,8,4.72,3.48,6.68,0xc3883e)
 m.tube(P(0,40,13.6),P(0,41.72,15.37),2.8,2.17,shadow,6)
 m.tube(P(0,55,1),P(0,55,3.65),5.5,5.5,gold,18)
 poly(0,55,3.53,4.41,4.41,.71,0xff811e)
 for(const s of [-1,1]){
   const Q=(x,y,z)=>P(s*x,y,z)
   m.tube(Q(5,47,1),Q(11,63,-1),4.1,.56,lapis,5)
   m.tube(Q(8.3,55.84,-.03),Q(11,63,-1),2.31,0,gold,5)
   m.tube(Q(3,45,9.19),Q(8,46,4),.84,1.23,gold,6)
   for(let i=0;i<4;i++)m.tube(Q(6,44-i*2,3),Q(11,42-i*3,-1),2.66,.24,i%2?0xb47238:lapis,5)
   m.tri(Q(2.86,43,10.47),Q(6.14,43.37,8),Q(6.21,44.82,8.6),0xffe169,8,0xffb736,0xffd272)
 }
}
function wastes(create){
 const r=random(4615)
 const court=create(788,77,-777,151)
 for(const side of [-1,1])sentinel(court,788+side*54,-755,side)
 court.far=court.n
 for(const side of [-1,1])for(let i=0;i<9;i++){
   const x=788+side*r(25,39),z=-772+16*i
   palm(court,r,x,height(x,z),z,r(1.34,2.1))
 }
 // Broken mesas, narrow at the base, with red and chalk bands.
 for(const [x,z,w,h] of [[546,-840,49,76],[886,-1023,44,112],[423,-642,55,141],[901,-406,71,104],
   [623,-388,48,84],[1044,-718,36,93],[1181,-792,59,96],[692,-1194,63,71],[439,-960,37,91]]){
   const y=height(x,z),m=create(x,y+h*.5,z,w*1.37+h*.61)
   for(let j=0;j<3;j++){
      const p=x+j*w*.49,q=z+j*w*.31,u=y-36,a=r(0,1.3)
      const size=w*(j===0?1:.57),high=36+h*(1-j*.26)
      let last
      for(let [v,scale,c] of [[0,1.47,0xc95129],[.39,.88,0xc15a39],[.61,.62,0xe58a49],[.65,.63,0xffcb8c],
        [.68,.59,0x9b432a],[.83,.62,0xda7832],[.89,.77,0x973822],[.942,.82,0xffb763],[1,.671,0xe49451]]){
        const row=[]
        for(let i=0;i<8;i++){
          const b=i*TAU/8+a,d=size*scale*r(.86,1.18)
          row.push([p+d*cos(b),u+high*v+cos(b*2)*1.86,q+d*sin(b)*.67])
        }
        if(last)m.band(row,last,c)
        last=row
      }
      for(let i=0;i<8;i++)m.tri(last[i],last[(i+1)%8],[p,u+high,q],0xfec06f)
      if(!j)m.far=m.n
   }
 }
}


// The two winding cables sag between the astronomical stations. The
// cabins follow the same curve, including the small offset between lanes.
const towers=[[435,409,870],[590,354,851],[796,461,876]]
function cable(i,u,side){
 const p=lerp(towers[i],towers[i+1],u)
 p[1]-=17*sin(PI*u);p[2]+=side*4.89
 return p
}
export function lifts(m,fx,cam,g){
 if(hypot(g.x-620,g.z-862)>672||g.y<147)return
 for(let i=0;i<2;i++)for(let sign of [-1,1]){
    const v=g.time*(i?.081:.107)+i*1.72
    const u=.5+sign*.428*sin(v)
    const p=cable(i,u,sign),P=frame(p,0,0,.039*sin(v*22))
    for(let s of [-1,1])m.tube(P(0,0,0),P(2*s,-4.18,0),.21,.29,0x4c3742,5)
    const body=sign>0?0xf04d36:0xd57822
    const bar=(y,h,w,d,c,t=0)=>{
       const [x,Y,z]=P(0,y,0)
       m.box(x,Y,z,w,h,d,c,t)
    }
    bar(-5.31,1.24,10.7,7.63,0x993d3b)
    bar(-4.39,.62,11.34,7.7,0xfffcf2)
    bar(-9.41,4.18,8.83,5.79,0xffc96a,8)
    bar(-12.6,3.28,9.78,6.66,body)
    bar(-11.01,.57,9.98,6.87,0xffeca5)
    bar(-13,.56,9.31,6.42,0x61303b)
    for(let x of [-4.5,-1.51,1.51,4.5])for(let s of [-1,1]){
       m.tube(P(x,-9.4,2.9*s),P(x,-5,2.9*s),.26,.3,0x6e3633,4)
    }
    fx.billboard(cam,P(0,-6.3,-3.1),6.56,4.4,0xffb646,16)
 }
}
function observatories(create){
 for(let i=0;i<2;i++)for(let s of [-1,1]){
   const [x,y,z]=cable(i,.5,s)
   const m=create(x,y,z,133)
   let p=cable(i,0,s)
   for(let j=1;j<=28;j++){
     const q=cable(i,j/28,s)
     m.tube(p,q,.37,.37,0x3c3344,4)
     p=q
   }
 }
 const r=random(62423)
 for(const [i,[x,y,z]] of towers.entries()){
    const m=create(x,y-3,z,85)
    const brass=0xe89834,blue=0x244868,pale=0xfff2c6,red=0xa73840,snow=0xebf9ff
    const level=(y0,h,w,v,c,n=10,mat=0)=>m.tube([x,y+y0,z],[x,y+y0+h,z],w,v,c,n,mat)
    level(-66,40,19.76,15.48,0x526586)
    level(-30,4.5,18.64,17.33,blue)
    level(-26,22,14.86,12.71,pale)
    level(-16,2.09,15.68,15.27,brass)
    level(-14.1,3.16,15.55,14.99,snow)
    level(-11,1.84,14.77,14.26,blue)
    level(-8,6.5,18.56,16,red)
    level(-2,1.41,16.69,15.91,snow)
    level(-1,13,9.42,8.3,blue)
    level(6,1.71,10.36,10.48,brass)
    level(12,2.88,13,12.64,red)
    level(14.61,1.01,13.68,12.1,snow)
    level(15,11,12,1.83,red)
    level(25,5,1.48,.36,brass)
    m.oval([x,y+30,z],1.76,1.87,1.77,0xffcd6e,6,4,8)
    for(let j=0;j<10;j++){
       const p=(radius,h)=>[x+cos(j*TAU/10)*radius,y+h,z+sin(j*TAU/10)*radius]
       m.tube(p(13.67,-25),p(12.91,-19.64),1.82,1.04,0x615f75,6)
       m.tube(p(13.78,-23),p(13.62,-19),1.06,.82,0xffcd4c,6,8)
       m.tube(p(9,1),p(8.88,5.91),1.04,1.04,0xffda72,6,8)
    }
    // Brass bands of the armillary and sighting stars.
    if(i===2){
      for(let k of [-1,1]){
        let last
        for(let q=0;q<=36;q++){
           const a=TAU*q/36,b=cos(a),v=sin(a)
           const p=[x+20*b,y+31+15*v+6*k*b,z+11*k*v]
           if(last)m.tube(last,p,.81,.78,k>0?brass:0xffdc87,5)
           if(q%6===2)m.oval(p,1.27,1.32,1.21,k>0?red:blue,5,3)
           last=p
        }
      }
    }else{
      m.tube([x,y+30,z],[x,y+44,z],.48,.18,blue,5)
      m.tri([x,y+44,z],[x,y+36,z],[x+17,y+39,z-2],0xee3f29,15,red,brass)
    }
    m.far=m.n
    for(let j=0;j<22;j++){
       const a=j*2.38,d=r(18,65),X=x+d*cos(a),Z=z+d*sin(a),Y=height(X,Z)
       if(Y<200||Y>y-12)continue
       const slope=hypot(height(X+1,Z)-height(X-1,Z),height(X,Z+1)-height(X,Z-1))
       if(slope<2.83)tree(m,X,Y-1.36,Z,r(.61,1.56),r,2)
    }
 }
}

export function landmarks(){
 const groups=[],r=random(37)
 function create(x,y,z,radius){
   const mesh=new Mesh()
   groups.push({x,y,z,radius,mesh})
   return mesh
 }
 for(const b of bridges)bridge(create(b.x,8,b.z,56),b,r)
 const m=create(0,14,30,126)
 for(let s of [-1,1]){
   for(let j=0;j<7;j++){
     let z=r(5,74),x=s*(width(z)+r(7,35))
     tree(m,x,height(x,z)-1,z,r(.79,1.46),r,1,true)
   }
   for(let i=0;i<124;i++){
     let z=r(6,54),x=s*(width(z)+r(1,14))
     grass(m,x,0,z,r,[0xffdc22,0xd789ff,0xffffde][i%3])
   }
 }
 m.far=0
 riverOak(m,random(971))
 for(let [s,z,w] of falls){
   const x=river(z)+s*width(z),q=create(x,9,z,49)
   for(let i=-3;i<=3;i++)rock(q,x+s*7,0,z+i*w*.61,4.06,11.4+sin(i*3),0x778191,r)
   for(let i=0;i<12;i++){
     let Z=z+r(-w,w),X=x+s*r(-4,0)
     rock(q,X,-.26,Z,r(.71,3.12),r(.7,2.19),0x8b8884,r)
   }
   for(let j=0;j<19;j++){
     const a=r(-w*.65,w*.65),h=r(9.68,12.1),v=r(-.8,1.1),fall=r(7.8,9.74),width=r(.24,.71)
     const p=(u,d)=>[x+s*(6.45-fall*(1-(1-u)**1.64)+v+.09*cos(u*8)),h*(1-u*u)-.7,
        z+a+d*width*(1-u*.41)+u*.23*v+.114*sin(u*9+v)]
     for(let i=0;i<8;i++)q.quad(p(i/8,-1),p(i/8,1),p((i+1)/8,1),p((i+1)/8,-1),0x96e0ff,2)
   }
   for(let i=0;i<44;i++){
     const z0=z+r(-w,w),x0=x+s*r(-6.1,-1.6),y0=r(.027,.093),l=r(.39,1.59)
     q.tri([x0+l,y0,z0],[x0-l,y0,z0+.14],[x0,y0,z0+.34],0xd1fdf9,8)
   }
 }
 for(const [x,y,z,s] of islands)garden(create(x,y,z,s*1.75),x,y,z,s,r)
 for(let [x,z,s] of ruins)ruin(create(x,64,z,145),x,z,s,r)
 // Sector batches share one buffer for the small neighbouring crags.
 const crags=new Map()
 const crag=(x,y,z)=>{
   const u=Math.round(x/172)*172,v=Math.round(z/172)*172,key=u+','+v
   if(!crags.has(key))crags.set(key,create(u,height(u,v)+42,v,236))
   return crags.get(key)
 }
 for(let i=0;i<94;i++){
   const a=r(0,TAU),d=r(119,375),x=-848+d*cos(a),z=-610+d*sin(a),y=height(x,z)
   rock(crag(x,y,z),x,y-16,z,r(11,29),r(21,85),0x4a3241,r,7)
 }
 // Jagged blue ice with a pale cap and a second, shorter crystal.
 const frost=random(31127)
 for(let i=0;i<60;i++){
   const x=r(347,1071),z=r(655,1063),y=height(x,z)
   const m=crag(x,y,z),lean=r(-19,19),size=r(18,78),w=r(9,27)
   for(let j=0;j<(i%3?1:2);j++){
     const a=frost(0,TAU),s=j?.61:1
     const v=(k,u,d)=>[x+j*w*s+u*lean*s+d*w*s*cos(k*TAU/5+a),
       y+s*((size+21)*u-21),z-j*w*.28+d*w*s*sin(k*TAU/5+a)]
     const cap=v(0,1,0)
     for(let k=0;k<5;k++){
       const c=shade(0x699fce,.87+.31*sin(a+k*.84))
       const top=v(k,.69,.39),end=v(k+1,.69,.39)
       m.quad(v(k,0,1),v(k+1,0,1),end,top,shade(c,.65),19,c,shade(c,1.37),0xa6e2ff)
       m.tri(top,end,cap,0xc6f9ff,19,shade(0x9fe2ff,frost(.81,1.25)),0xffffff)
       if(k%2)m.tri(v(k,.291,.784),v(k+.81,.437,.67),v(k,.374,.7),0xa9dcf5,19,c,0xc1eaff)
     }
   }
 }
 caldera(create)
 wastes(create)
 observatories(create)
 archipelagos(create,height)
 return groups
}
