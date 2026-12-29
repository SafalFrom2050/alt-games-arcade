// The conservatory and sluice share a water plane. Build the framework,
// island planks and banks once. Moving fixtures use a separate mesh.
import {grip} from './moss-pose.js'
import {Mesh,blend,tint} from './mesh.js'
import {TAU,PI,sin,cos,hypot,min,max,abs,random,clamp,dist,bearing,point} from './yard.js'
import {daisy,gem} from './garden.js'
import {pier,parts,seed,bee,flowers,lenses,pollen,lit,boards,channel,gap,weirs,whirls,streamPoint,bottle,beads} from './rain.js'
const dark=0x32203a,oak=0x863e29,coral=0xff5536,saffron=0xffac16,brass=0xe78d2d,ivory=0xfff3c3,gold=0xffdf46
const rib=0x125657,jade=0x238468,lime=0x9edf38,mint=0x76ffda,foam=0xd9fffc,ink=0x262037

function block(m,x,y,z,w,h,d,c){
  const i=m.vertices
  for(const H of [-h,0])for(const [X,Z] of [[0,0],[w,0],[w,d],[0,d]])m.pt(x+X,y+H,z+Z,c,H?.45:1)
  m.join(i,i+4,4);m.quad(i+4,i+5,i+6,i+7)
}
function planks(m,roll){
  const covered=new Set(),pegs=new Set()
  for(const [a,b,w,h] of boards)for(let x=a;x<a+w;x+=2)for(let z=b;z<b+h;z++){
    // Tile the union of all paths. Overlapping spans get no duplicate faces.
    for(let X=x;X<min(a+w,x+2);X++){
      const k=X+z*64
      if(covered.has(k))continue
      let width=1
      covered.add(k)
      if(X===x&&X+1<a+w&&!covered.has(k+1)){width++;covered.add(k+1)}
      const c=blend(0xb45937,0xf3b269,roll()*.88)
      block(m,X+.01,.58,z+.018,width-.02,.28,.965,c)
      if(roll()<.62)m.rod(X+.09,.583,z+.38,X+width*.83,.583,z+.35,.01,.019,tint(c,.7),3)
      for(const x0 of [X+.14,X+width-.14])m.orb(x0,.584,z+.18,.034,.016,.034,oak,4,2)
    }
    if(!((x===a||x+2>=a+w)&&(z===b||z===b+h-1)))continue
    const X=x===a?x+.08:a+w-.08,Z=z===b?z+.12:b+h-.12
    if(pegs.has(X+Z*64))continue
    pegs.add(X+Z*64)
    m.rod(X,-.4,Z,X,.87,Z,.163,.145,oak,8,0xad6742,true)
    m.rod(X,.68,Z,X,.78,Z,.16,.16,ivory,8)
  }
}
function lily(m,x,z,k,petals){
  m.set(x,.085,z,x,k)
  m.rod(0,-.084,0,0,0,0,.97,1,rib,13,0x6bc452,true)
  for(let j=0;j<8;j++)m.rod(0,.018,0,sin(j*.785)*.88,.012,cos(j*.785)*.88,.022,.005,lime,4)
  if(petals){
    for(let j=0;j<12;j++)m.leaf(0,.03,0,j*2.4,j%2?.32:.63,.21,.14,.31,0xec3568,0xffcdca,4)
    m.orb(0,.34,0,.21,.23,.21,gold,7,4)
  }
}
function reeds(m,x,z,roll,k){
  m.set(x,-.4,z,x,k)
  for(let i=0;i<5;i++){
    const len=2+roll()*4.2
    m.leaf(0,0,0,i*2.4,len*.55,.14+roll()*.22,len*1.5,-len*.76,jade,i%2?0xe9ee46:lime,5,.27)
  }
  const h=3.1+roll()*4.3
  m.rod(0,-.4,0,.5,h,.3,.103,.061,0x456d31,6,lime)
  m.rod(.48,h-.38,.3,.59,h+.82,.37,.23,.23,0x823629,8,0xc46b26,true)
  m.rod(.59,h+.82,.37,.62,h+1.18,.4,.047,.018,gold)
}
function frame(m,roll){
  // Verdigris ribs, botanical rose windows and sunlit crown glass.
  for(let z=-24;z>=-54;z-=5){
    for(const s of [-1,1]){
      m.rod(s*17,-1,z,s*17,9,z,.31,.2,rib,8)
      m.rod(s*17,9,z,s*10,14,z,.22,.2,rib)
      m.rod(s*10,14,z,0,16.5,z,.2,.147,rib)
      m.rod(s*17,6,z,s*13,11.9,z,.106,.106,brass)
      for(const h of [1,8.6,9.4])m.rod(s*17,h-.21,z,s*17,h+.21,z,.36,.36,brass,9)
      if(z===-24||z===-54){
        for(const k of [4.6,8.8,13.1])m.rod(s*k,-1,z,s*k,16.5-.26*k,z,.092,.097,rib)
        for(const h of [2,6,9,12]){
          const X=h===12?12:17,x=z===-24&&h<9?4.6:0
          m.rod(s*x,h,z,s*X,h,z,.088,.088,rib)
        }
      }
    }
    m.rod(-17,9,z,17,9,z,.1,.1,rib)
    for(let i=0;i<6;i++){
      const x=(roll()-.5)*32,h=3.4+roll()*4.5
      if(abs(x)<4)continue
      m.rod(x,9,z,x+.45,h,z,.086,.028,jade)
      for(let j=0;j<7;j++)m.leaf(x+.07*j,8.9-j*(9-h)/7,z,1.8+PI*j,.71,.34,.2,-.85,jade,0xa7cb38,4,.1)
    }
  }
  for(const s of [-1,1]){
    for(const h of [2.3,5,8.3,10,14])m.rod(s*(h===14?10:17),h,-54,s*(h===14?10:17),h,-24,.119,.12,rib)
    for(let j=0;j<23;j++){
      const x=s*(16+roll()*8),z=-20-j*1.6
      reeds(m,x,z,roll,.71+roll())
      if(j%3===0){m.set(x,0,z);daisy(m,4+roll()*10,2+roll(),j%4,0)}
    }
  }
  for(const [y,z,k] of [[11.9,-23.92,2.6],[7,-53.93,5]]){
    m.set(0,y,z,0,k)
    for(let j=0;j<16;j++){
      const a=j*PI/8,b=a+PI/8
      m.tri(m.pt(0,0,0,gold),m.pt(cos(a),sin(a),0,j%2?0x47f9ee:0xff8946),m.pt(cos(b),sin(b),0,j%2?mint:ivory))
      m.rod(0,0,.02,cos(a),sin(a),.02,.015,.024,rib)
      m.orb(.73*cos(a),.73*sin(a),.032,.185,.066,.026,j%2?0xe6684a:0x249fa3,6,3,0,a)
    }
    m.hoop(0,0,.044,.99,.065,rib,48);m.hoop(0,0,.05,.89,.019,gold,48)
    m.hoop(0,0,.054,.324,.037,brass);m.orb(0,0,.054,.28,.28,.049,ivory)
    m.set()
  }
  for(let x=-19;x<=19;x+=2)reeds(m,x,-54-roll()*3,roll,1.55)
}
export function canalScenery(_,add){
  const m=new Mesh(),roll=random(109)
  function send(z,r,fine=false){add(m,0,z,r,fine);m.clear()}
  m.mat=4
  for(let z=-66;z<55;z+=2)for(let x=-30;x<30;x+=2){
    const i=m.pt(x,0,z,rib)
    m.pt(x+2,0,z,rib);m.pt(x+2,0,z+2,rib);m.pt(x,0,z+2,rib)
    m.quad(i,i+1,i+2,i+3)
  }
  send(0,99)
  frame(m,roll);send(-38,28)
  planks(m,roll)
  for(const [x,z] of [[-13,-43],[-5,-35],[5,-41],[11,-35],[-4,-40],[4,-29],[-6,-48],[14,-44]]){
    lily(m,x,z,1.08,true);lily(m,x+1.44,z-.49,.59,false)
  }
  send(-38,23)
  for(let z=-23;z<52;z+=12){
    for(let j=0;j<12;j++)for(const s of [-1,1]){
      const Z=z+j,x=channel(Z)
      m.set(x+s*(10+.75*roll()),-.54,Z)
      m.orb(0,0,0,2.91,1.54+roll(),2.47,0x385948,8,4)
      m.orb(-s*.14,.94,0,2.7,1.12,2.44,0x649238,8,4)
      reeds(m,x+s*9.72,Z,roll,.72+roll()*.54)
      if(j%3===0){m.set(x+s*(11+roll()*4),0,Z);daisy(m,6+roll()*6,2+roll(),j%4,0)}
      if(j%4===1)lily(m,x+s*6.91,Z,.61+roll()*.5,j===5)
    }
    send(z+6,19)
    for(let j=0;j<19;j++){
      const Z=z+roll()*12,s=j%2?1:-1
      m.set(channel(Z)+s*(9+roll()*5),1,Z)
      for(let n=0;n<5;n++)m.leaf(0,0,0,n*2.41,3,.41,9+roll()*8,-5,rib,lime,5,.54)
      gem(m,-s*.79,2,0,.31)
    }
    send(z+6,18,true)
  }
}

// Fold has a curled leaf hull, stitched gold seams, a plank seat and a
// short reed paddle on either side. The six pearl sockets light up at once.
function skiff(m,t,power,lit,cam,g){
  for(let j=0;j<=14;j++){
    const z=j*.225-1.67,r=.79*sin(j*PI/14)**.68,h=.29*abs(z)**1.9-.29
    const i=m.vertices
    for(let u=-2;u<=2;u++)m.pt(u*r*.5,h+.164*abs(u),z,u===0?lime:abs(u)===1?0x60c83b:jade,1-u*.094)
    if(j)for(let k=0;k<4;k++)m.quad(i+k-5,i+k-4,i+k+1,i+k)
  }
  for(const s of [-1,1]){
    let x=0,y=.77,z=-1.67
    for(let j=1;j<=14;j++){
      const Z=j*.225-1.67,X=s*.79*sin(j*PI/14)**.68,Y=.29*abs(Z)**1.9+.04
      m.rod(x,y,z,X,Y,Z,.046,.046,lit?mint:gold)
      if(j%2===0)m.rod(0,Y-.29,Z+.17,X,Y,Z,.026,.026,ivory,4)
      if(lit&&[4,7,10].includes(j))gem(m,X,Y+.05,Z,.124,0x89fffd)
      x=X;y=Y;z=Z
    }
    const a=sin(t*6)*power*.82,b=cos(t*6)*power*.27
    const [x0,y0,z0]=cam?grip(cam,g,s):[s*.22,.69,-.31]
    m.rod(x0,y0,z0,s*1.29,-.33+b,.18+a,.046,.039,oak,7,brass)
    m.orb(s*1.29,-.33+b,.18+a,.152,.38,.061,saffron,7,4,-a,.87*s)
  }
  block(m,-.57,.029,-.19,1.14,.126,.43,0xc16c36)
  m.rod(0,.5,-1.51,0,1,-1.78,.086,.035,rib)
  gem(m,0,1,-1.78,.123,lit?mint:gold)
}
function part(m,j){
  if(!j)m.leaf(-.36,-.36,.14,1.06,1.23,.4,1.25,-.52,0x19a33a,lime)
  if(j===1){
    m.rod(0,-.38,0,0,.38,0,.22,.22,oak,9,brass,true)
    for(let k=0;k<5;k++)m.orb(0,-.21+k*.107,0,.31,.109,.31,ivory)
  }
  if(j===2){
    m.rod(-.29,-.58,0,.38,.52,0,.053,.045,brass)
    m.orb(.28,.42,0,.16,.35,.061,saffron,8,5,0,-.56)
  }
}
export function boatwright(m,g,t,at,eyes){
  const a=g.archive
  const tiller=point(pier.x+.99,pier.z+.22)
  if(at(tiller,.84,bearing(tiller,g),1,.13)){
    m.orb(0,.58,0,.28,.27,.76,rib,10,6)
    m.orb(0,.73,-.54,.41,.37,.34,jade)
    eyes(m,.79,-.81,.282,t)
    m.orb(0,1.01,-.54,.61,.085,.5,saffron)
    m.rod(0,1,-.54,0,1.24,-.54,.32,.25,brass,9,gold,true)
    m.orb(0,.59,-.44,.346,.092,.34,coral)
    for(const s of [-1,1])for(let j=-1;j<=1;j++){
      const y=.88+.081*sin(t*2+s+j)
      m.rod(0,.56,j*.37,.79*s,y,j*.76,.064,.041,ink)
      m.rod(.79*s,y,j*.76,1.28*s,.14,j*1.14,.045,.024,ink)
      m.orb(1.28*s,.12,j*1.14,.1,.08,.22,ink,6,3)
    }
  }
  if(at(pier,0,.66,1,-.18)){
    for(let i=0;i<6;i++)block(m,-.67,-.047*i,.74+i*.34,1.43,.124,.312,0xd28643)
    for(const s of [-1,1]){
      m.rod(.64*s,-1,2.64,.64*s,.26,2.64,.113,.123,oak,8,brass,true)
      m.rod(.64*s,.06,2.64,.64*s,.19,2.64,.137,.137,ivory)
    }
  }
  if(at(point(-21.94,.55),0,2.48,1,.65+.037*sin(t*2))){
    if(a.skiff)skiff(m,t,0,a.pearls===63)
    else{
      m.leaf(0,0,1.53,0,3.18,.79,.16,.28,jade,lime)
      if(a.parts&1)for(const s of [-1,1])m.leaf(0,0,1.42,s*.19,2.9,.36,.43,.28,lime,jade)
      if(a.parts&2)part(m,1)
      if(a.parts&4)part(m,2)
    }
  }
  if(a.met&&!a.skiff)parts.forEach((p,i)=>{
    if(a.parts&1<<i||!at(p,.58,t,1,.75+.12*sin(2*t)))return
    part(m,i)
    m.mat=3;m.hoop(0,0,0,.55,.031,gold,18,true)
    m.hoop(0,0,0,.51,.012,ivory,18,true);m.mat=0
  })
}
function feather(m,x,y,z,X,Y,Z,r){
  m.rod(x,y,z,X,Y,Z,.017,.008,ivory,4)
  for(let j=0;j<7;j++){
    const a=TAU*j/7
    m.rod(X,Y,Z,X+r*cos(a),Y+r*.49,Z+r*sin(a),.022,.008,foam,3)
  }
}
export function seedPost(m,t){
  // After the last delivery a daughter plant sprouts back at Leaf Lodge.
  m.rod(0,0,0,.2,2.14,0,.091,.065,jade,6,lime)
  for(let j=0;j<7;j++)m.leaf(0,.12,0,j*2.4,1.03,.25,.86,-.71,jade,lime)
  const x=.2+.12*sin(t*2)
  gem(m,x,2.16,0,.31,gold)
  for(let j=0;j<34;j++){
    const a=j*2.4,v=1-j/17,k=.79*Math.sqrt(1-v*v)
    feather(m,x,2.16,0,x+k*cos(a),2.16+v*.8,k*sin(a),.17)
  }
  for(let j=0;j<5;j++){
    const k=(t*.211+j*.2)%1,X=x+k*(3+.62*sin(j)),Y=2.16+1.6*k,Z=.74*cos(t+j)
    feather(m,X,Y,Z,X+.22,Y+.34,Z,.155)
  }
}
export function parasol(m,t,[x,y,z]){
  const sway=.124*sin(t*3)
  m.rod(x,y,z,.65,1.83,-.07,.026,.034,brass)
  m.rod(.65,1.83,-.07,sway,2.34,0,.034,.03,gold)
  m.y+=.1
  for(let j=0;j<17;j++){
    const a=j*TAU/17,x=sway+cos(a),z=sin(a)
    feather(m,sway,2.24,0,x,2+.081*cos(j*7+t),z,.34)
    m.leaf(sway,2.2,0,a+PI/2,1,.15,.04,-.27,0xffdb74,ivory,4)
  }
}
function orris(m,t,eyes){
  const h=.78+sin(t*4)*.145
  m.orb(0,h,0,.47,.41,.73,saffron,11,6)
  for(let j=0;j<2;j++)m.rod(0,h,j*.33,0,h,j*.33+.17,.48-j*.05,.47-j*.12,ink,12)
  m.orb(0,h+.2,-.49,.45,.43,.39,gold)
  eyes(m,h+.25,-.72,.351,t)
  for(const s of [-1,1]){
    m.orb(s*.54,h+.52,.17,.22,.65,.104,0xcbfbfa,9,5,.31,-s*(.7+.42*sin(29*t)))
    m.orb(s*.41,h+.31,.39,.14,.44,.098,0x61eaec,8,4,.54,-s*(.91+.46*sin(29*t)))
    for(let i=0;i<3;i++)m.rod(s*.22,h-.21,i*.3-.38,s*.41,h-.49,i*.32-.41,.065,.049,ink)
    m.orb(s*.39,h-.38,.19,.158,.178,.14,0xff7625)
  }
  m.orb(0,h-.02,-.37,.47,.109,.412,0xc22553)
  m.rod(-.38,h+.28,-1,.38,h+.28,-1,.016,.016,brass)
  for(const s of [-1,1])m.hoop(s*.231,h+.26,-1.004,.183,.022,brass,14)
}
function water(m,g,t,flush){
  for(const [i,z] of weirs.entries()){
    if(abs(g.z-z)>40)continue
    const x=gap(i,g.t)
    m.set(x,.29+.036*sin(t+z),z)
    for(const s of [-1,1]){
      const X=2.45*s,E=channel(z)+s*8-x
      m.rod(X,0,0,E,0,0,.28,.28,coral,9,oak)
      for(let n=0;n<abs(E-X);n++)m.rod(X+n*s,0,0,X+(n+.32)*s,0,0,.29,.29,ivory,9)
      m.orb(X,0,0,.51,.44,.51,coral)
      for(let j=0;j<4;j++)m.rod(X,.25+j*.26,0,X,.51+j*.26,0,.18,.18,j%2?ivory:coral,9)
      gem(m,X,1.37,0,.225,mint)
      m.mat=3
      m.tri(m.pt(X,1,0,mint),m.pt(X,1.4,0,ivory),m.pt(X-s*.61,1.22,0,mint))
      m.mat=0
    }
  }
  for(const [dx,z] of whirls){
    if(abs(z-g.z)>26)continue
    m.set(channel(z)+dx,.126,z,t*2.73)
    m.orb(0,0,0,1.14,.1,1.14,0x092351,18,4)
    m.mat=3
    for(let i=0;i<7;i++){
      const a=i*1.458
      m.hoop(0,.119-i*.012,0,.23+i*.193,.053,i%2?coral:0x87c8fc,18,true,a,a+4.6)
      const r=.76+.55*sin(t*4+i)
      m.orb(r*cos(a),.166+.191*abs(sin(3*t+i)),r*sin(a),.063,.063,.063,foam,4,3)
    }
  }
  for(let i=0;i<3;i++){
    if(g.archive.mail&1<<i)continue
    const p=bottle(i,g.t)
    if(dist(g,p)>35)continue
    m.set(p.x,.19+.096*sin(t*3),p.z,.23*sin(t*2))
    m.orb(0,.28,0,.42,.6,.42,0x24beb8,13,6,0,0,.62)
    m.rod(0,.54,0,0,1,0,.22,.17,0x12988f,10,0x35ffe2)
    m.rod(0,.88,0,0,1.02,0,.254,.254,gold,10)
    m.rod(0,1,0,0,1.22,0,.15,.196,oak,8,brass,true)
    block(m,-.26,.53,.4,.52,.32,.059,ivory)
    for(const s of [-1,1])m.rod(s*.26,.53,.47,0,.36,.47,.018,.018,brass)
    m.orb(0,.36,.483,.067,.067,.03,coral)
    m.mat=3;m.hoop(0,.012,0,.88+sin(4*t)*.105,.025,gold,23,true)
  }
  beads.forEach((p,i)=>{
    if(g.archive.pearls&1<<i||dist(g,p)>27)return
    m.set(p.x,.49+.16*sin(t*2+i),p.z,t)
    gem(m,0,0,0,.237,0xffa2d4)
    m.mat=3;m.hoop(0,0,0,.346,.029,ivory,14)
  })
  if(g.zone==='river'){
    m.set(g.x,.11,g.z,g.a)
    m.mat=3
    for(let i=0;i<(g.speed>.6?6:2);i++){
      const u=(t*.98+i/(g.speed>.6?6:2))%1
      m.hoop(0,.01,.65+u*g.speed*.19,.72+.85*u,.029*(1-u),foam,14,true,.32,2.8)
    }
  }
  flush()
}

function wheel(m,t,n){
  m.set(9,2.4,-35)
  const k=n===3?t*.83:0
  for(const s of [-1,1]){
    m.hoop(0,0,s*.43,2.02,.172,rib,28)
    m.hoop(0,0,s*.44,2.05,.062,brass,28)
    m.rod(s*1.37,-2.3,s*.65,0,0,s*.65,.22,.113,oak,7,brass)
  }
  for(let j=0;j<12;j++){
    const a=j*PI/6+k,x=1.92*cos(a),y=1.92*sin(a)
    m.rod(0,0,0,x,y,0,.112,.072,brass)
    m.orb(x,y,0,.39,.122,.66,0xe67622,6,4,0,a+.7)
    if(n===3&&sin(a)<-.5)gem(m,x,y-.36,.52,.107)
  }
  m.rod(0,0,-.72,0,0,.72,.32,.32,rib,12)
  gem(m,0,0,.76,.242,n===3?mint:saffron)
}
function optics(m,g,t){
  const a=g.archive,n=lit(a)
  // The stream of light advances only through correctly aimed lenses.
  wheel(m,t,n)
  for(const [i,p] of lenses.entries()){
    const r=a.lenses[i]*PI/2,c=i<n?mint:i===n?gold:0x73bfff
    m.set(p.x,.59,p.z,r)
    m.rod(0,0,0,0,.33,0,1.014,.78,rib,15,brass,true)
    m.hoop(0,.347,0,.684,.048,c,20,true)
    m.rod(0,.32,0,0,1.6,0,.19,.11,rib,9)
    m.hoop(0,1.52,0,.72,.119,brass)
    m.hoop(0,1.52,.08,.72,.049,ivory)
    gem(m,0,1.52,0,.58)
    m.mat=3
    m.rod(0,.37,-.69,0,.39,-1.42,.14,.13,c)
    m.tri(m.pt(.47,.39,-1.19,c),m.pt(-.47,.39,-1.19,c),m.pt(0,.41,-1.87,c))
    if(a.orris&&i<=n){
      const len=i===n?3.6:[13,18,9][i]
      m.rod(0,1.52,0,0,1.52,-len,.038,.038,c)
      for(let j=0;j<7;j++)m.orb(0,1.52,-len*((t*.41+j/7)%1),.061,.061,.13,ivory,5,3)
    }
  }
  if(a.orris){
    m.set();m.mat=3
    m.rod(-14,12,-27,-9,2.1,-31,.124,.069,ivory,5,gold)
  }
  for(const [j,f] of flowers.entries()){
    if(dist(g,f)>32)continue
    const y=1+.12*sin(t*2),active=n===3&&a.fed===j
    m.set(f.x,.59,f.z)
    m.rod(0,0,0,0,y,0,.18,.13,jade)
    for(let i=0;i<6;i++)m.leaf(0,.1,0,i*1.04,1.77,.51,.71,-.63,jade,lime)
    for(let i=0;i<11;i++){
      const l=i*2.4
      m.leaf(0,y,0,l,1.4-i*.057,.51,i%2?.11:.66,.42,pollen[j],blend(pollen[j],ivory,.43))
      if(active&&!g.carry)gem(m,sin(l)*.73,y+.46+((t*.68+i*.414)%1)*1.42,cos(l)*.73,.068,pollen[j])
    }
    gem(m,0,y+.44,0,.45,a.fed>j?mint:gold)
    if(active){
      m.mat=3;m.hoop(0,.093,0,1.87,.03,pollen[j],27,true)
    }
  }
}
function clock(m,g,t){
  const a=g.archive,f=g.burst?clamp(g.burst*.55):+a.bloom
  const h=1.76+f*3.34
  m.set(seed.x,.59,seed.z)
  m.rod(0,0,0,0,.39,0,1.48,1.12,rib,19,brass,true)
  m.rod(0,.36,0,0,h,0,.24,.12,jade,9,lime)
  for(let j=0;j<9;j++){
    m.leaf(0,.19,0,t*.13+j*2.4,1.39,.31,h*.56,-h*.49,rib,lime,6)
    m.leaf(0,h-.35,0,t*.21+j*2.4,.46+1.06*f,.36,1.131,-1.22*f,lime,ivory)
  }
  for(let j=0;j<3;j++){
    const b=j*2.094+t*.78
    gem(m,1.076*cos(b),1.14-.08*sin(b*3),1.076*sin(b),.23,j<a.fed?pollen[j]:0x59dee9)
  }
  gem(m,0,h,0,.41,gold)
  if(f){
    m.set(seed.x,h+.59,seed.z,t*.33,f)
    for(let j=0;j<83;j++){
      const a=j*2.4,v=1-2*j/83,s=Math.sqrt(1-v*v),x=s*cos(a),z=s*sin(a)
      const r=1.71+.19*sin(t+j)
      feather(m,x*.34,v*.34,z*.34,x*r,v*r,z*r,.337)
      m.orb(x*r,v*r,z*r,.207,.091,.176,ivory,5,3,0,a)
      if(j%6===1)gem(m,x*r,v*r,z*r,.12,ivory)
    }
    for(let j=0;j<(g.burst?47:14);j++){
      const u=(t*.13+j*.43)%1,x=sin(j*2.6)*u*15,y=u*6,z=cos(j*2.6)*u*9
      feather(m,x,y,z,x+.31,y+.43,z,.23)
      m.orb(x,y,z,.062,.125,.068,gold,5,3,0,-.34)
    }
  }
}
function shadow(sh,p,r){ // A soft contact on the walking surface.
  sh.set(p.x,.61,p.z);sh.mat=5
  const c=sh.pt(0,0,0,0xc70000)
  for(let i=0;i<=14;i++){
    const a=i*TAU/14
    const v=sh.pt(cos(a)*r,0,sin(a)*r*.76,0)
    if(i)sh.tri(c,v-1,v)
  }
}
export function riverCast(m,sh,g,t,cam,flush,heroPass,eyes){
  const afloat=g.zone==='river'
  if(g.z>-36)water(m,g,t,flush)
  if(g.z<3){
    m.set(-1.86,.29,-23.42,1.64)
    if(!afloat)skiff(m,t,0,g.archive.pearls===63)
    m.set(bee.x,.6,bee.z,bearing(bee,g))
    orris(m,t,eyes);shadow(sh,bee,.76)
    optics(m,g,t);flush()
    clock(m,g,t)
  }
  heroPass()
  if(afloat){
    m.set(g.x,g.y,g.z,g.a)
    skiff(m,t,clamp(g.speed*.26),g.archive.pearls===63,cam,g)
  }else shadow(sh,g,.72)
  if(g.carry||g.spray){
    m.set(g.x,g.y,g.z,g.a)
    const c=pollen[g.archive.fed]
    for(let i=0;i<11;i++){
      const a=t*3+i*TAU/11
      gem(m,.69*cos(a),1+sin(a*4)*.48,.69*sin(a),.069,g.carry?c:mint)
    }
    if(g.carry)gem(m,0,2.24,0,.215,c)
  }
}
