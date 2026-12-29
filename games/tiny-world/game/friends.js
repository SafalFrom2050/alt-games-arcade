import {sin,cos,TAU,PI,clamp,abs,max,min,hypot,dist,bearing,places,soil,floorAt,track,loot,amber,relics,stars,nests,spindles,bells} from './yard.js'
import {tint,blend} from './mesh.js'
import {riverCast,boatwright,parasol,seedPost} from './canopy.js'
import {grip,footfall} from './moss-pose.js'
import {gem} from './garden.js'
const ink=0x281d32,shoe=0x552736,fox=0xff5324,teal=0x168989,honey=0xffab16,cream=0xffe39d,lemon=0xffda32,mint=0x83ffe4
function eyes(m,y,z,r,t,col=ink){
  for(const s of [-1,1]){
    const x=r*.64*s
    m.orb(x,y,z,r*.54,r*.63,r*.49,cream)
    m.orb(x,y,z-r*.21,r*.465,r*.548,r*.465,col)
    m.orb(x-r*.147,y+r*.225,z-r*.61,r*.147,r*.175,r*.134,0xffffff,5,3)
    const h=y+r*2.65+.054*sin(5*t+s)
    m.rod(x,y+r*.39,z,s*r*1.18,h,z-r*.82,.027,.017,ink)
    m.orb(s*r*1.18,h,z-r*.82,.062,.069,.062,honey)
  }
}
function legs(m,t,length,y,n,c=ink,move=1){
  for(let i=0;i<n;i++)for(const s of [-1,1]){
    const z=(i-(n-1)*.5)*.31,a=t+PI*(i+(s+1)*.5),swing=sin(a)*.18*move
    const k=s*(length*.75+.072*cos(a)*move),h=y*1.48+.061*sin(a)*move
    m.rod(s*.19,y,z,k,h,z*1.47+swing,.065,.052,c,5)
    m.rod(k,h,z*1.47+swing,s*length,.034+max(0,cos(a))*.21*move,z*1.95+swing,.065,.024,c,5)
  }
}
// Embroidered saddle cloth and brass fittings follow the beetle's rounded
// wing cases. Work on the ellipsoid so that a gallop can't separate the trim.
function saddle(m,h,s){
  const cloth=0x085864,lip=0xffb439
  function vertex(a,b,k,color,value){
    return m.pt(s*.678*sin(a)*cos(b)*k,h+.13+.54*cos(a)*cos(b)*k,.23+.85*sin(b)*k,color,value)
  }
  for(let i=0;i<=10;i++){
    const a=i*.104+.245,width=.26*(1-.24*(i/10)**4),mid=-.114+.047*sin(a)
    for(let j=0;j<4;j++){
      const b=mid+(j<2?-1:1)*(width-(j===1||j===2?.029:0))
      const p=vertex(a,b,1.021,j===0||j===3?lip:cloth,1.11-i*.034)
      if(i&&j)m.quad(p-5,p-4,p,p-1)
    }
  }
  for(let i=0;i<4;i++){
    const a=[.91,1.23,.83,1.22][i],b=[-.07,.42,.91,-.68][i],r=i===0?.103:i===1?.14:.098
    const k=i===0?1.036:1.012
    const p=vertex(a,b,k+.021,i===0?mint:cream,1.09)
    for(let n=0;n<10;n++){
      vertex(a+r*sin(n*TAU/10),b+.76*r*cos(n*TAU/10),k,i===0?0x18beb6:lip,.85)
      m.tri(p,p+1+n,p+1+(n+1)%10)
    }
  }
}
function bug(m,id,t,move=0){
  const big=id==='bram',pip=id==='pip',spider=id==='spider'||id==='queenweb',mite=id==='mite'
  const shell=big?0x0bb19c:pip?0xf42b24:spider?0x543461:mite?0xf3611e:0x913639
  const h=(big?.51:.41)+.035*sin(t*3.1)
  legs(m,move?t*13:t,big?1.09:spider?1.04:.77,h,spider?4:3,spider?0x331835:ink,move||.13)
  m.orb(0,h,0,big?.597:.42,.37,.68,ink,10,5)
  m.orb(0,h+.13,.23,big?.678:.536,big?.54:.455,big?.85:.643,shell,big?20:12,big?12:7,0,0,.37)
  m.orb(0,h+.065,-.493,big?.47:.38,.35,.357,spider?0x2c1833:ink,10,6)
  if(spider||mite){
    m.mat=3
    for(let j=-2;j<=2;j++)m.orb(j*.131,h+.112-.013*j*j,-.839+.034*j*j,.06,.078,.055,0xff3d33,6,4)
    m.mat=0
    for(const s of [-1,1]){
      m.rod(.107*s,h-.03,-.76,.133*s,h-.26,-.98,.079,.001,cream)
      m.rod(.3*s,h+.29,.57,s*.19,h+.56,.22,.05,.06,fox)
    }
  }else eyes(m,h+.127,-.739,.224,t)
  if(big||pip){
    m.rod(0,h+.236,big?1.09:.876,0,h+(big?.68:.595),.19,.024,.016,ink)
    for(const s of [-1,1]){
      if(big)saddle(m,h,s)
      else for(let j=0;j<3;j++)m.orb(s*(j===1?.222:.394),h+(j===1?.51:.371),j*.312-.064,.118,.084,.14,ink,7,4)
      m.orb(s*.23,h+.015,-.794,.09,.045,.067,0xe86c62)
    }
    if(big){
      m.rod(0,h+.2,-.698,0,h+.66,-1.03,.114,.07,0x07546b)
      m.rod(0,h+.66,-1.03,0,h+.98,-1.08,.076,.012,honey)
      m.orb(0,h+.61,.032,.385,.105,.452,shoe,16,7)
      m.orb(0,h+.668,.022,.371,.061,.428,honey,16,7)
      m.orb(0,h+.676,.016,.351,.086,.396,0xb9502c,16,7)
      m.orb(0,h+.7,.324,.326,.078,.103,0x68332a,14,6)
      for(const s of [-1,1])m.orb(s*.237,h+.701,.324,.036,.081,.105,0xffb744)
    }else{
      m.rod(-.42,h+.53,.048,.42,h+.53,.048,.112,.112,0xffce77,8,cream,true)
      m.rod(-.045,h+.53,.048,.045,h+.53,.048,.119,.119,teal)
    }
  }
}
function wings(m,t,id){
  const dart=id==='dart'
  const speed=dart?34:7
  for(const side of [-1,1])for(let i=0;i<2;i++){
    const a=side*((dart?1.38:1.22)+.68*i),r=dart?1.92-.37*i:1.05-.32*i
    const socket=dart?.248:0,height=dart?.165:.25
    const dy=r*(.21+.36*sin(t*speed+i*.64))
    m.leaf(0,height,socket,a,r,dart?.279:.49,dy,.13,dart?0x3fabda:0xb3396a,dart?mint:0xffd651,7)
    m.rod(0,height,socket,sin(a)*r,dy+.13+height,socket-cos(a)*r,.033,.008,cream)
    if(dart){
      // Fine struts run from the thick leading vein down to the trailing edge.
      for(let j=2;j<7;j+=2){
        const u=j/7,v=(j+1)/7,w=.258*sin(PI*v)**.72*side
        const end=v*r
        m.rod(sin(a)*r*u,height+dy*u+.13*u*u,socket-cos(a)*r*u,
          sin(a)*end+cos(a)*w,height+dy*v+.13*v*v+.21*abs(w),socket-cos(a)*end+sin(a)*w,.012,.007,0xdefbcb,4)
      }
    }else m.orb(.76*side*inset(i),.37+dy*.8,i*.43-.25,.186,.072,.172,0x4f214a)
  }
  function inset(i){return i?.68:1}
  m.orb(0,.13,0,.26,.247,.59,dart?0x0d8bb4:0xffd861)
  m.orb(0,.18,-.59,.342,.301,.32,dart?0x36cac4:0xffe5b6)
  eyes(m,.23,-.777,.263,t)
  if(dart){
    m.orb(0,.343,-.035,.23,.071,.29,shoe,14,6)
    m.orb(0,.379,-.055,.207,.047,.254,honey,14,6)
    m.orb(0,.395,-.06,.192,.049,.237,0xbd5234,12,5)
  }
  if(dart)for(let j=0;j<8;j++)m.orb(.079*sin(t*5+j*.3),.13+j*.024,.43+.21*j,.142-j*.009,.136-j*.009,.17,j%2?0x0bc2be:0x196987,7,4)
}
// The webbing runs from brass eyes on the harness through both palms.
// grip() is in the mount's axes, while the insect meshes have their own scale.
function reins(m,t,g,cam,air){
  const base=air?.425:.791+.035*sin(3.1*t)
  const tip=air?-.575:-.707
  for(const s of [-1,1]){
    const p=grip(cam,g,s),x=p[0]/m.k,y=p[1]/m.k,z=p[2]/m.k
    const a=s*(air?.205:.247),b=(x+a)*.5+s*.046,c=(y+base)*.5-.044,d=(z+tip)*.5
    m.orb(a,base,tip,.047,.051,.045,honey,8,5)
    m.rod(a,base,tip,b,c,d,.021,.016,0x824426,6,0xb86131)
    m.rod(b,c,d,x,y,z,.017,.022,0xb86131,6,0x693026)
    m.rod(x,y-.067,z-.018,x,y+.074,z+.02,.024,.022,shoe,6)
    m.orb(x,y+.074,z+.02,.026,.025,.024,honey,6,4)
  }
}
function snail(m,t){
  m.orb(0,.21,0,.51,.23,1,0xe3ae58)
  m.orb(0,.58,-.68,.42,.58,.38,0xffda7e)
  eyes(m,1,-.97,.235,t)
  m.orb(0,.84,.31,.607,.87,.857,0xca5651,14,7)
  for(const s of [-1,1])for(let i=0;i<32;i++){
    const r=.709-i*.021,a=i*.32
    m.orb(s*.611*Math.sqrt(1-r*r/.78),.84+r*sin(a),.31+r*cos(a),.081,.105,.105,cream,5,3)
  }
}
function shelter(m,n){
  for(const s of [-1,1]){
    m.rod(s*1.62,-.23,0,0,2.6,0,.104,.085,shoe)
    m.rod(s*1.58,-.23,-2.47,0,2.6,-2.47,.087,.114,0x9b4a21)
    if(n)for(let j=0;j<5;j++){
      m.leaf(0,2.53,-j*.577,s*1.571,1.97,.67,-1.06,-1.41,j%2?0x5c9d20:0xa0ca29,0x277742,7)
      m.rod(0,2.579,-j*.577,s*1.15,1.54,-j*.577,.019,.009,lemon)
    }
    if(n>=2)for(let i=0;i<7;i++)m.rod(s*(1.51-i*.21),0,-2.4,s*(1.51-i*.21),.13+i*.352,-2.4,.159,.124,0xa55639)
  }
  m.rod(0,2.4,-2.8,0,2.4,.28,.115,.12,0x994b24,7,0xcf7d38,true)
  for(let i=0;i<9;i++)m.rod(-1.61,.055,-i*.29,1.61,.055,-i*.29,.16,.16,0xa45e3c,7,0xc97b39,true)
  if(n>=2){
    m.orb(0,.34,-1.46,1.04,.169,.747,0xe26335)
    m.rod(0,2.43,.23,0,1.91,.23,.03,.03,ink)
    gem(m,0,1.8,.23,.205,lemon)
  }
  if(n>=3)for(const s of [-1,1]){
    m.rod(1.9*s,0,.33,1.9*s,2,.33,.084,.072,shoe)
    m.rod(1.9*s,1.84,.33,0,2.56,.4,.037,.04,cream)
    for(let j=0;j<5;j++)gem(m,1.9*s*(1-j*.2),1.72+j*.149,.36,.107,j%2?lemon:mint)
  }
}
function bell(m,n,time){
  m.rod(0,-.62,0,0,5,0,1.03,.57,0x195458,16,0x69ab8e)
  m.rod(0,5,0,0,7.7,0,2.53,1.07,0xffb61e,18,0xe16122,true)
  for(const y of [4.98,5.33,7.62])m.rod(0,y,0,0,y+.16,0,y<7?2.68:1.37,y<7?2.68:1.37,lemon,22,cream)
  m.hoop(0,8.29,0,.71,.154,lemon)
  for(let j=0;j<3;j++){
    m.mat=n>j?3:0
    m.orb(0,1+j*1.1,.93,.37,.37,.28,n>j?[lemon,0xe979fc,mint][j]:ink)
  }
  m.mat=0
  if(n===4)for(let j=0;j<12;j++)m.leaf(0,7.83,0,j*TAU/12,5*clamp(time*.6),1.06,3,-3.9*clamp(time*.57),fox,lemon)
}
function cave(m){
  for(let j=0;j<11;j++){
    const a=j*PI/10
    m.orb(2.12*cos(a),2.15*sin(a),0,.796,.886,1.18,j%2?0x8e5348:0xaa6249,7,4)
    if(j%2)gem(m,2.12*cos(a),2.18*sin(a),1.116,.129,lemon)
  }
  m.orb(0,0,-.92,2.7,3.11,1.12,0x271d33)
}
function item(m,type,t){
  if(type==='leaf')for(let i=0;i<3;i++){
    const a=2.4*i+t*.75
    m.leaf(0,.08,0,a,.38,.172,.65,-.41,0x058965,0xcbfc22)
    m.rod(0,.08,0,sin(a)*.32,.38,-cos(a)*.32,.015,.007,cream)
  }
  if(type==='twig')for(let j=0;j<3;j++){
    m.rod(-.35,.11+j*.081,j*.083,.35,.28+j*.081,j*.093,.063,.058,0xb45722,6,0xf89632,true)
    m.rod(.14,.24+j*.08,j*.088,.27,.426+j*.08,j*.09,.042,.025,0xa24d2b)
  }
  if(type==='twig')m.rod(0,.273,-.016,0,.273,.2,.165,.165,0xfed754)
  if(type==='dew')gem(m,0,.278,0,.245)
  if(type==='silk')m.orb(0,.294,0,.28,.28,.28,0xffeaf2)
  m.mat=3
  m.hoop(0,.61+.084*sin(t*3),0,.061,.019,0xffef89,4,false,PI/2,PI/2+TAU)
}
function web(m){
  m.orb(0,.46,0,.61,.67,.58,0xc6c1de)
  for(let j=0;j<9;j++){
    const a=j*TAU/9
    m.rod(0,.51,0,1.05*cos(a),.44+1.13*sin(a),.12,.029,.018,cream)
    m.hoop(0,.5,.08,j*.112,.018,0xffeada,9)
  }
}
export function cast(m,sh,g,t,cam,flush,heroPass){
  if(g.zone)return riverCast(m,sh,g,t,cam,flush,heroPass,eyes)
  const sun=g.dark,under=g.under
  function shadow(p,r,weight=1){
    sh.set(p.x,0,p.z)
    for(let j=0;j<2;j++)for(let i=0;i<=15;i++){
      const a=i*TAU/15,x=r*cos(a)*(j?.43:1),z=r*sin(a)*(j?.35:.77)
      const k=sh.pt(x,floorAt(p.x+x,p.z+z,under)+.08,z,[j?.95*weight:0,0,0],1,0,5)
      if(i){if(j){sh.quad(k-16,k-17,k-1,k);if(i>1)sh.tri(k-i,k-1,k)}}
    }
  }
  function at(p,r=0,angle=0,size=1,h=0,range=22){
    if(!!p.under!==under||dist(g,p)>range)return false
    if(r)shadow(p,r)
    m.set(p.x,floorAt(p.x,p.z,under)+h,p.z,angle,size)
    return true
  }
  if(g.race){
    for(let j=g.gate+1;j<min(track.length,g.gate+5);j++){
      const p=track[j],a=bearing(track[j-1],p),active=j===g.gate+1
      m.set(p.x,p.y+.83,p.z,a)
      m.mat=3
      m.hoop(0,0,0,3.15,active?.136:.066,active?lemon:mint,36)
      for(let i=0;i<12;i++){
        m.hoop(0,0,0,3.48,.048,cream,4,false,i*TAU/12+t,i*TAU/12+t+.26)
      }
      if(active)gem(m,0,0,0,.38,honey)
    }
  }else{
    if(g.win&&!g.under){boatwright(m,g,t,at,eyes);flush()}
    if(at(places.home,1.7,.11))shelter(m,g.house)
    if(g.archive.bloom&&at({x:-6.32,z:17.57},.61))seedPost(m,t)
    if(at(places.tower,2.1,0,1,0,53))bell(m,g.win?4:g.notes,g.finale||5)
    for(const id of ['mound','exit','west','fern']){
      const p=places[id]
      if(dist(g,p)>1.1&&at(p,2,id==='exit'?PI:id==='west'?1.57:id==='fern'?-1.57:.12))cave(m)
    }
    if(at(places.pip,.91,bearing(places.pip,g),1,0,17))bug(m,'pip',t)
    if(at(places.snail,1.32,bearing(places.snail,g)))snail(m,t)
    if(g.riding!=='bram'&&at(places.bram,1.44,-1.3,1.21))bug(m,'bram',t)
    if(!g.riding&&(!g.win||hypot(cam.eye[0]-places.dart.x,cam.eye[2]-places.dart.z)>2.55)&&at(places.dart,1.77,1.46,1.24,1.07+.17*sin(t*3)))wings(m,t,'dart')
    if(at(places.moth,.8,bearing(places.moth,g),1,1.1+.16*sin(t*4)))wings(m,t,'moth')
    if(at(places.queen,1.19,bearing(places.queen,g),1.35)){
      bug(m,'ant',t)
      for(let i=-2;i<=2;i++)m.rod(i*.09,.87,-.54,i*.12,1.21-abs(i)*.064,-.54,.08,.012,lemon)
    }
    if(under)for(let j=0;j<5;j++){
      const a=t*.49+j*TAU/5,p={x:sin(a)*4,z:cos(a)*4,under}
      if(at(p,.52,PI/2+a,.67))bug(m,'ant',t,1)
    }
    flush()
    for(const [i,p] of nests.entries())if(!(g.webs&1<<i)&&at(p,.83,i*2.09))web(m)
    for(const [i,p] of amber.entries())if(!(g.shells&1<<i)&&at(p,1.27,i)){
      for(let j=0;j<5;j++)m.rod(sin(j)*.26,0,cos(j)*.26,sin(j)*.67,1+.34*sin(j*2),cos(j)*.67,.5,.066,0xd74f14,5,0xffc628)
      gem(m,0,1.45,0,.33,lemon)
    }
    for(const [i,p] of bells.entries())if(at(p,1.06,bearing(p,g))){
      m.rod(0,0,0,0,1,0,.69,.48,0x623344,9,0xd8853d,true)
      gem(m,0,1.43,0,.465,[0xff7057,0x80fff4,lemon][i])
      m.mat=3
      for(let j=0;j<=i;j++)m.orb((j-i*.5)*.297,.681,.531,.087,.086,.086,cream,6,3)
    }
    if(sun>.46&&g.notes===2)for(let j=g.lights;j<3;j++){
      const p=stars[j]
      m.set(p.x,7+j*1.7,p.z,cam.angle);gem(m,0,0,0,.51,lemon)
      m.mat=3;m.hoop(0,0,0,1.4+.15*sin(t*4),.044,mint,16)
    }
    for(const [j,p] of relics.entries())if(!(g.found&1<<j)&&at(p,.6,t,1,.82+.11*sin(t*3))){
      m.orb(0,0,0,.46,.46,.112,honey,10,5);m.hoop(0,0,.084,.38,.042,cream)
      for(let i=0;i<4;i++)m.orb(sin(i*1.57)*.15,cos(i*1.57)*.15,.02,.064,.064,.116,ink,6,3)
    }
    for(let i=0;i<loot.length;i++){
      const p=loot[i]
      if(!(g.taken[i]>g.t)&&at(p,.39,cam.angle,1,.07+.054*sin(t*4+i),13))item(m,p.type,t)
    }
    flush()
    if(g.threads){
      const e=g.enemies.find(p=>p.boss&&p.hp)
      for(const [j,p] of spindles.entries())if(g.threads&1<<j){
        at(p,1,t);web(m);m.mat=3
        m.hoop(0,.68,0,1.07,.068,lemon)
        m.hoop(0,.68,0,1.09,.04,mint,16,true)
        m.set();m.mat=3
        m.rod(p.x,soil(p.x,p.z)+.9,p.z,e.x,soil(e.x,e.z)+1,e.z,.025,.018,mint,4)
      }
    }
    for(const e of g.enemies)if(e.hp>0&&at(e,e.size*1.08,e.a,e.size,e.jump||0)){
      m.flash=e.flash>0?.72:0;bug(m,e.id,t,e.walk)
      if(g.threads&&e.boss){
        m.mat=3
        for(let i=0;i<4;i++)m.hoop(0,.21+i*.22,0,1.06,.019,mint,20,true,t+i,t+i+4.8)
      }
      flush()
    }
  }
  if(!under){
    for(let j=0;j<4;j++){
      const a=t*(.34+j*.018)+j*1.7
      m.set(sin(a)*11+j*2-4,3+j*1.05+sin(a*4),16+cos(a)*7-j*3,PI/2+a,.44)
      wings(m,t+j,'moth')
    }
  }
  heroPass()
  shadow(g,g.riding?1.45:.76)
  if(!g.riding&&g.lift<.18){
    for(const s of [-1,1]){
      const p=footfall(cam,g,s)
      shadow(p,.232,clamp(1.12-4*(p.y-floorAt(p.x,p.z,under))))
    }
    if(!g.under&&sun<.46)shadow({x:g.x+.45,z:g.z+.31},.63)
  }
  if(g.riding==='bram'){
    m.set(g.x,g.y,g.z,g.a,1.16);bug(m,'bram',t,g.speed*.14);reins(m,t,g,cam,false)
  }else if(g.riding){
    m.set(g.x,g.y,g.z,g.a,1.23);wings(m,t,'dart');reins(m,t,g,cam,true)
  }
  if(g.floating){
    m.set(g.x,g.y,g.z,g.a)
    parasol(m,t,grip(cam,g))
  }
  if(g.swing>0){
    m.set(g.x,g.y,g.z,g.a)
    m.mat=3
    const a=1.2-g.swing*8
    m.hoop(0,.631,0,g.tools.needle?1.46:1.05,.043*sin(g.swing*PI/.32),cream,22,true,a-1.7,a+1.3)
  }
}
