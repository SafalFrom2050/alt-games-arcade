import {Mesh,blend,tint} from './mesh.js'
import {props,soil,wall,pond,path,roots,clamp,random,TAU,sin,cos,hypot,min,max,abs} from './yard.js'
const green=[0x31814b,0x509737,0x208458,0x779822,0x489635]
const lime=[0xcfe538,0x9cdd40,0x6fe47c,0xffdc46,0xa4eb57]
const flowers=[[0xff9334,0xfffdeb],[0xe14445,0xff8872],[0xd54672,0xffc4d4],[0xff8e16,0xffe442]]
export function daisy(m,h,r,t,detail=1){
  const [c,d]=flowers[t],n=t===0?14:t===1?7:9
  m.rod(0,-.35,0,0,h,0,r*.07,r*.044,0x326b3a,6,0xb6d33f)
  for(let j=0;j<3;j++)m.leaf(0,h*(.17+j*.16),0,j*2.4,r*1.48,r*.31,r*1.13,-r*.88,0x297440,0x9dcc31,4,.38)
  m.w=h*.052
  for(let i=0;i<n;i++){
    const a=i*TAU/n
    m.leaf(0,h,0,a,r*(1+.13*sin(i*17)),r*(t===1?.52:.252),r*(.27+.12*sin(i)),r*(t===1?.21:-.52),c,d,detail?5:3,.1)
  }
  m.orb(0,h+.05*r,0,r*.39,r*.23,r*.39,0xffad16,9,4)
  if(detail)for(let i=0;i<12;i++){
    const a=i*2.4,k=r*.096*Math.sqrt(i)
    m.orb(sin(a)*k,h+.27*r-k*.28,cos(a)*k,.059*r,.084*r,.06*r,0xffef57,4,2)
  }
}
export function fung(m,h,r,c,lit=false){
  m.rod(0,-.18,0,.09,h-.1,0,r*.29,r*.13,0xba907a,7,0xffe7ad)
  m.orb(.02,h-.21*r,0,r*.932,r*.18,r*.932,0xffcf9c,9,4)
  m.mat=lit?3:0
  m.orb(0,h,0,r,r*.61,r,c,10,5)
  for(let j=0;j<6;j++){
    const a=j*2.4,b=r*Math.sqrt(j)*.37
    m.orb(sin(a)*b,h+r*.55*Math.sqrt(1-b*b/(r*r)),cos(a)*b,r*.145,r*.114,r*.145,lit?0xd4ffee:0xfff1ce,5,2)
  }
  m.mat=0
}
export function gem(m,x,y,z,r,c=0x59dee9){
  m.mat=c===0x59dee9?2:3
  m.orb(x,y,z,r,.96*r,r,c,r>.25?13:8,r>.25?8:5,0,0,.21)
  m.mat=3
  m.orb(x-r*.45,y+r*.58,z+r*.64,.17*r,.23*r,.12*r,0xfffffa,6,3,0,-.55)
  m.orb(x-r*.16,y+r*.77,z+r*.56,.072*r,.072*r,.072*r,0xffffff,4,2)
  m.mat=0
}
function prop(m,id,rng){
  const clay=0xd86036,pale=0xffb461,metal=0x72a7a7
  function drum(y,h,r,R,c,d=c){m.rod(0,y,0,0,y+h,0,r,R,c,22,d,true)}
  if(id==='pot'){
    drum(-.32,2.14,.7,1,0x783647,clay)
    drum(1.51,.38,1.09,1.09,0xb34d32,0xf8874d)
    for(const y of [1.27,1.45,1.85])drum(y,.035,.966+y*.079-.055,.966+y*.079-.055,pale)
    drum(1.88,.03,.93,.93,0x56312c)
    for(let i=0;i<15;i++)m.leaf(0,1.88,0,i*2.4,.88+rng()*1.38,.36,1+rng()*2,-1.5,0x286351,0x9bda40)
  }else if(id==='can'){
    drum(-.2,2.4,.96,1,0x116688,0x49cfce)
    for(const h of [.2,1.8,2.18])drum(h,.075,1.03,1.03,metal)
    m.hoop(0,2.1,0,.83,.096,metal)
    m.hoop(.99,1.3,0,.63,.07,metal)
    m.rod(-.6,.33,0,-2.62,2.22,0,.36,.19,0x2a8783,14,0xa4dacc)
    m.rod(-2.62,2.22,0,-3,2.57,0,.16,.56,metal,18,0xffe099,true)
  }else if(id==='spool'){
    drum(-.2,.43,1,1,0xbf6b39,pale)
    drum(.23,1.67,.78,.78,0x8a3440,0xed4a46)
    for(let i=0;i<10;i++)drum(.3+i*.149,.065,.8,.8,0xff7360)
    drum(1.9,.25,1,1,0xb95631,pale)
    drum(2.15,.01,.3,.3,0x422337)
  }else if(id==='berry'){
    m.orb(0,.56,0,1,1.18,1,0xff3735,17,12,0,0,.36)
    for(let i=0;i<58;i++){
      const a=i*2.4,y=i/45-.33,k=Math.sqrt(1-y*y)
      m.orb(cos(a)*k,.56+1.18*y,sin(a)*k,.045,.092,.045,0xffda56,5,3)
    }
    for(let i=0;i<7;i++)m.leaf(0,1.72,0,i*2.41,1,.26,.32,-.85,0x438827,0xccef37)
    m.rod(0,1.69,0,.25,2.34,0,.12,.07,0x6ca738)
  }else if(id==='spade'){
    m.orb(0,.11,0,.98,2,.24,metal,12,8,0,-.22,.46)
    m.rod(.12,.85,0,1.26,5.3,0,.16,.2,0x79796f,10,pale)
    m.rod(.8,3.5,0,1.36,5.68,0,.31,.28,clay,10,0xffbc31,true)
    m.hoop(1.47,6.06,0,.55,.16,clay)
  }else if(id==='ball'){
    m.orb(0,.69,0,1,1,1,0xbdda36,20,12)
    for(let i=0;i<2;i++)for(let j=0;j<44;j++){
      const a=j*TAU/44,z=.45+.3*cos(2*a),l=Math.sqrt(1-z*z)
      m.orb(sin(a)*l,.69+cos(a)*l,z*(i?1:-1),.068,.068,.068,0xfcffde,5,3)
    }
  }else{
    drum(-.12,.6,1,1,0x0e6288,0x54cdda)
    for(let j=0;j<26;j++)m.rod(sin(j*TAU/26),0,cos(j*TAU/26),sin(j*TAU/26),.44,cos(j*TAU/26),.053,.053,0x5bceed,4)
    drum(.48,.02,.9,.9,0xffdc61)
    for(let i=0;i<6;i++)m.leaf(0,.51,0,i*1.047,.71,.16,0,0,0xed653a,0x2c9fae)
  }
}
function tree(m,x,z,rng){
  m.set(x,soil(x,z),z)
  m.rod(0,-1,0,0,17,0,3.5,2,0x482d35,14,0xa26041)
  for(let j=0;j<8;j++){
    m.rod(0,8,0,sin(j)*7,15+rng()*6,cos(j)*7,1.45,.42,0x995333)
    m.orb(sin(j)*7,20+rng()*3,cos(j)*7,9,6,9,green[j%5])
  }
}
// The workers lashed a nursery out of nutshells and hanging seed cases.
function colony(m){
  const gold=0xe79436,light=0xffce60,wood=0x86412d
  for(const [x,z,a] of [[0,8,0],[0,-5.4,0],[-5.8,1.9,1.19],[6.2,2.3,-1.21],[-13,-6.6,1.45],[12,-3,.19]]){
    m.set(x,0,z,a)
    for(const s of [-1,1]){
      m.rod(s*2.39,-.13,0,s*1.94,3.37,0,.187,.144,wood,8,gold)
      m.rod(s*2.29,1.13,0,s*2.25,1.38,0,.213,.221,light)
      m.rod(s*1.98,3.37,0,0,4.21,0,.16,.19,gold)
      m.rod(s*2.11,2.41,0,s*.81,3.84,0,.08,.093,wood)
      m.rod(s*1.5,3.61,0,s*1.5,2.8,0,.024,.029,wood)
      m.mat=3
      m.orb(s*1.5,2.72,0,.185,.31,.19,light,8,5)
      m.mat=0
      for(let i=0;i<3;i++)m.hoop(s*1.5,2.59+i*.14,0,.184,.019,wood,12,true)
    }
    m.mat=3
    m.hoop(0,3.64,0,.32,.043,light,6)
    m.orb(0,3.64,0,.14,.14,.14,0x96ffe8,7,4)
  }
  for(let i=0;i<11;i++){
    const a=i*TAU/11,x=5.47*sin(a),z=-5.47*cos(a)
    m.set(x,soil(x,z,true),z,a)
    m.orb(0,.07,0,.82,.25,.82,wood,9,3)
    for(let j=0;j<3;j++){
      m.orb(.29*sin(j*2.09),.52,.29*cos(j*2.09),.232,.37,.232,0xffda92,7,5,0,j*.35-.33)
      m.hoop(0,.13+.091*j,0,.765,.069,gold,13,true)
    }
    m.mat=3
    m.hoop(0,.11,0,.96,.037,0xffb234,16,true)
  }
  for(let i=0;i<7;i++){
    const a=i*2.4,h=4.6+.32*sin(a)
    m.set(2.9*cos(a),0,2.9*sin(a))
    m.rod(0,6.9,0,0,h,0,.029,.028,wood)
    m.mat=3
    m.orb(0,h,0,.32,.54,.32,i%2?0x89ffe6:light,8,6)
  }
}
function horizon(m,rng){
  for(let side=0;side<4;side++){
    for(let j=-7;j<=7;j++){
      const a=side*TAU*.25,h=23+rng()*4
      m.set(j*7*cos(a)+50*sin(a),-3,j*7*sin(a)-50*cos(a),a)
      const c=blend(0xa05c45,0xffb174,rng())
      for(let k=-3;k<=3;k++){
        m.rod(k,0,0,k,h-abs(k)*.64,0,.72,.72,tint(c,1+rng()*.22),4,c,true)
      }
      m.rod(-3.5,13,.61,3.5,13,.61,1,1,0xcc8859,5)
      m.orb(0,13,1.51,.27,.27,.14,0x493343)
    }
  }
  tree(m,45,-4,rng);tree(m,-26,44,rng);tree(m,-48,-22,rng)
  for(let i=0;i<42;i++){
    const a=i*2.4,r=54+rng()*8
    m.set(sin(a)*r,17+rng()*13,cos(a)*r)
    m.orb(0,0,0,12,10,12,blend(0x166d58,0x9fcb41,rng()),9,5)
  }
}
function root(m,route){
  m.set()
  for(let j=1;j<route.length;j++){
    const [x,z]=route[j-1],[X,Z]=route[j],n=Math.ceil(hypot(X-x,Z-z)),a=Math.atan2(X-x,Z-z)
    for(let i=0;i<=n;i++){
      const u=x+(X-x)*i/n,v=z+(Z-z)*i/n,y=soil(u,v)
      for(let l=0;l<=14;l++){
        const t=l*.27-.32,k=cos(t)*1.12
        const s=m.pt(u+k*cos(a),y+sin(t)*1.252,v-k*sin(a),l<3||l>11?0x693332:l%3===1?0xdf9355:0xa7552c,.85+.12*sin(i*7+l))
        if(l&&i)m.quad(s-16,s-15,s,s-1)
      }
    }
    m.orb(X,soil(X,Z),Z,1.12,1.22,1.12,0xb6632f,10,7)
  }
}
function terrain(m,x,z,u,rng){
  m.set()
  const n=u?26:16,step=12/n
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    const a=x+i*step,b=z+j*step,h=soil(a,b,u)
    let c,y=h,mat=1
    if(u){
      const w=wall(a,b)
      y+=clamp(w+.21)*7.5
      c=w>-.45?blend(0x492334,0x945340,rng()):blend(0xad6a43,0x60334a,clamp(w*.32+1))
    }else{
      const t=path(a,b),d=pond(a,b)
      c=blend(0xc98c52,0x976238,clamp(t*.58))
      c=blend(c,blend(0xa4c635,0x387947,clamp(.55+.25*sin(a*.7)+.35*cos(b*.67))),clamp((t-1.05)*.76))
      if(d<1.8)c=blend(0x725048,0xf3c482,clamp(d*.8))
      if(d<.05){y=-.68;c=0x26b7c8;mat=4}
      const slope=soil(a-.52,b+.56)-h
      c=tint(c,clamp(.95-.62*slope,.56,1.14))
    }
    const k=m.pt(a,y,b,c,.94+rng()*.12,0,mat)
    if(i&&j)m.quad(k-n-2,k-1,k,k-n-1)
  }
  if(u){
    const a=m.pt(x,6.8,z,0x3d1e32)
    m.pt(x+12,6.8,z,0x341725);m.pt(x+12,6.8,z+12,0x422536);m.pt(x,6.8,z+12,0x3d2138)
    m.quad(a,a+1,a+2,a+3)
  }
}
function grass(m,rng,h,width,a,color,tip,bend,n){
  const v=sin(a),u=cos(a)
  for(let i=0;i<=n;i++){
    const t=i/n,l=t*t*bend,r=width*(1-t*t),y=t*h-.06
    const c=blend(color,tip,t),w=h*t*t*.088
    const s=m.pt(v*l-u*r,y,-u*l-v*r,c,.92,w)
    m.pt(v*(l-.32*r),y,-u*(l-.32*r),c,1.13,w)
    m.pt(v*l+u*r,y,-u*l+v*r,c,.73,w)
    if(i){m.quad(s-3,s-2,s+1,s);m.quad(s-2,s-1,s+2,s+1)}
  }
}
function clump(m,rng){
  const n=rng()*5|0,h=3+rng()*8
  for(let j=0;j<5;j++)grass(m,rng,h*(.53+rng()*.66),.21+rng()*.34,rng()*TAU,green[n],lime[n],rng()*h*.59,5)
}
function scatter(m,a,b,rng,u){
  for(let i=0;i<(u?100:220);i++){
    const x=a+rng()*12,z=b+rng()*12,h=soil(x,z,u),d=u?wall(x,z):path(x,z),t=rng()
    if(abs(x)>46||abs(z)>46)continue
    m.set(x,h,z,rng()*TAU)
    if(u){
      if(d>-.12)continue
      if(d>-1.28){
        if(t<.19)fung(m,.3+rng()*1.25,.2+rng()*.57,rng()>.5?0x36efe3:0xff9136,true)
        else if(t<.51)m.rod(0,-.2,0,.42,1+rng(),0,.35,.04,0x56232b,5,0xe98326)
        else m.rod(0,7,0,.14,5-rng()*2,0,.6,.03,0x41192d,5,0xac6447)
      }else if(t<.19)m.orb(0,0,0,.18,.08,.2,0xa95835,4,3)
      continue
    }
    if(pond(x,z)<.4){
      if(t<.054){
        m.set(x,-.64,z)
        m.orb(0,0,0,.91,.065,.94,0x79be45,10,2)
        for(let j=0;j<8;j++)m.leaf(0,.08,0,j*.785,.58,.22,.87,-.46,0xf03a76,0xffeee7,4)
      }
      continue
    }
    if(i<18&&d>2.4){
      if(t<.46)clump(m,rng)
      else if(t<.56)daisy(m,4+rng()*6,1+rng()*1.22,rng()*4|0,0)
      else if(t<.67){
        let k=1+rng()*2.4
        m.rod(0,-.2,0,0,k,0,.069,.05,0x3d9436)
        m.w=.11
        for(let l=0;l<3;l++)m.leaf(0,k,0,l*2.094,1,.53,.43,-.33,0x267a40,0xb9ed45,5,.17)
      }else if(t<.71)fung(m,1+rng(),.42+rng()*.87,0xf44636)
      else if(t<.87)m.orb(0,-.36,0,1,.5+rng()*.5,.78,0x957461,6,4)
    }else if(d>1.27+rng()*.53){
      const k=rng()*5|0,r=.19+rng()*.54
      for(let j=0;j<4;j++){
        const x=.16*sin(j*1.57),z=.16*cos(j*1.57)
        const s=m.pt(x-.08,-.05,z,green[k],.82)
        m.pt(x+.08,-.04,z+.06,green[k]);m.pt(x*2,r*rng()+.12,z*2,lime[k],1,.06)
        m.tri(s,s+1,s+2)
      }
      if(t<.035)gem(m,0,.24,0,.09+rng()*.12)
      else if(t<.058)daisy(m,r+.15,.22,rng()*4|0,0)
    }else if(t<.32){
      const r=.04+rng()**2*.16
      m.orb(0,0,0,r,r*.54,r*.83,blend(0x573637,0xf7c683,rng()),5,3)
    }else if(t<.47)m.leaf(0,.022,0,rng()*6,.37,.1,.12,-.15,t<.42?0xeb9a21:0xb9bc35,0xffdf64,3)
  }
}
// Carefully planted opening vista.
function vista(m,rng){
  for(const [x,z,h,r,t] of [[-4.6,21,5,2,0],[4.5,18,6,2,1],[3.8,23,4,1.5,0],[-5,11,8,2.6,1],[5,9,9,2,0],[-6,24,5.7,2.1,2]]){
    m.set(x,soil(x,z),z);daisy(m,h,r,t)
  }
  for(const [x,z] of [[-3.3,24],[5,20],[-6.6,19],[3.6,14],[-4.4,13],[3.6,26],[-5,28]]){
    m.set(x,soil(x,z),z);clump(m,rng)
  }
  for(const [x,z,r] of [[-2.46,21.9,.83],[-3.3,22.65,.48],[2.7,18.85,.62],[3.4,19.3,.36],[-6.5,15,.69]]){
    m.set(x,soil(x,z),z);fung(m,r*1.49,r,0xf53d29)
  }
  for(const [x,z,r] of [[2,22,.36],[-2.38,23,.24],[1.74,21.4,.16],[2,16,.52],[-1.7,19,.25]]){
    m.set(x,soil(x,z),z);gem(m,0,r*.87,0,r)
  }
}
export function garden(under,add){
  const m=new Mesh(),rng=random(138)
  function ship(x,z,r,detail=false){
    if(m.i.length)add(m,x,z,r,detail)
    m.clear()
  }
  const limit=under?2:4
  for(let i=-limit;i<limit;i++)for(let j=-limit;j<limit;j++){
    const x=i*12,z=j*12
    terrain(m,x,z,under,rng);ship(x+6,z+6,9)
    scatter(m,x,z,rng,under);ship(x+6,z+6,14,true)
  }
  if(under){colony(m);ship(0,0,33);return}
  for(const route of roots)root(m,route)
  vista(m,rng);ship(0,0,88)
  for(const [id,x,z,r] of props){m.set(x,soil(x,z),z,id==='can'?.97:.35,r);prop(m,id,rng);ship(x,z,r*4)}
  horizon(m,rng);ship(0,0,120)
}
