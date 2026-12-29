import {mesh} from './mesh.js'
import {TAU,cos,sin} from './sea.js'
const gold='#ffb438',ivory='#fff2bb',ink='#191733',coral='#ee4c35'
export function cacheBox(){
  const m=mesh(),{box,tube}=m
  box(0,.8,0,3.6,1.85,2.28,'#8f4024')
  tube([-1.76,1.69,0],[1.76,1.69,0],1.11,1.11,'#ed8426',10)
  for(const i of [-1,1]){
    tube([1.32*i,1.69,0],[1.57*i,1.69,0],1.19,1.19,gold,10)
    box(i*1.44,.83,0,.32,1.9,2.48,gold)
    box(0,1.16,i*1.17,3.8,.32,.26,gold)
    box(0,1.16,i*1.34,.64,.84,.16,ivory)
    box(0,1.2,i*1.46,.18,.36,.08,ink)
  }
  return m.finish()
}
export function gate(){
  const m=mesh()
  for(const s of [-1,1]){
    const x=s*17
    m.tube([x,-1,0],[x,2,0],2,1.44,gold)
    m.tube([x,2,0],[x,12,0],.48,.32,ink)
    for(let j=0;j<3;j++)m.tube([x,3+j*2,0],[x,4+j*2,0],.54,.54,ivory)
    m.tri([x,12,0],[x,7,0],[x-s*6,9.5,0,-1,0,-1],'#3fffd2')
    m.orb(x,12.3,0,1,1,1,gold)
  }
  return m.finish()
}
export function beast(kraken){
  const m=mesh(),{tube,orb}=m
  const skin=kraken?'#472048':'#13606b',scale=kraken?'#b8385a':'#2ec4a0'
  if(kraken){
    orb(0,6,0,10,14,10,skin,14,10)
    for(let j=0;j<9;j++){
      const a=j*TAU/9
      const v=(radius,y,s=0)=>[cos(a+s)*radius,y,sin(a+s)*radius]
      tube(v(6,12),v(13,21+j%2*6),3,0,scale)
      orb(...v(9,8),3.2,3.72,3.1,scale)
      orb(...v(10,8),2.58,2.58,2.58,gold)
      orb(...v(12,8),.95,2.1,.95,ink)
      tube(v(10,5),v(13,.6),1.87,0,ivory)
      let p=v(7,-4)
      for(let i=1;i<=11;i++){
        const t=i/11,q=v(7+24*t+4*sin(t*5),-4+sin(t*4)*9+t*t*(27+9*cos(j*3.2)),.34*sin(t*6+j))
        tube(p,q,3.66-.27*i,3.39-.27*i,skin,7,false)
        orb(q[0]*1.08,q[1],q[2]*1.08,1.72-t,1.72-t,1.72-t,scale,5,3)
        p=q
      }
    }
  }else{
    for(let i=0;i<22;i++){
      const a=i*.52,x=sin(i*.58)*4,y=3+6.7*cos(a),z=6-2.25*i,r=4-i*.14
      orb(x,y,z,r,r,r+2,skin)
      tube([x,y+r*.68,z],[x,y+r*2.19,z-3],r*.54,0,scale)
    }
    orb(0,12,8,5.8,5.28,7.02,skin,11)
    orb(0,9,14,4.9,2.82,5.5,scale)
    for(const s of [-1,1]){
      tube([s*3,14,8],[s*8,20,1],2.18,0,ivory)
      orb(s*4.51,13,10,1.78,1.78,2,coral)
      orb(s*5.14,13,10.6,1,1.16,1,gold)
      for(let j=0;j<5;j++)tube([s*4,9,11+j*1.43],[s*4.11,5.74,11+j*1.43],.77,0,ivory)
    }
  }
  const v=m.finish()
  for(let i=0;i<v.length;i+=9)v[i+8]=kraken?2:3
  return v
}
// Regional creatures share the same physical broadside and intercept rules
// as the core campaign. Their motion and vulnerable states are visible.
export function tusk(armoured=false){
  const m=mesh(),{tube,orb,tri,line}=m
  const skin='#21407a',fin='#179aa8',ice='#c3f8f4'
  orb(0,3,-1,8.9,7.6,15.7,skin,14,8)
  orb(0,3.9,8,7.8,7.63,9.4,fin,15,9)
  orb(0,1.32,9,7.86,3.5,9.8,ice,14,5)
  tube([0,7,13],[0,9,34],2.12,0,ivory,9)
  for(let i=0;i<11;i++){
    const z=13.5+i*1.74,r=(34-z)*.103
    tube([0,7.1+i*.17,z],[0,7.18+i*.17,z+.58],r,r*.967,i%3?ice:gold,8)
  }
  for(let i=0;i<7;i++){
    const t=i/7,d=9+t*12
    tube([0,7.61,-d+13],[0,15-t*2.7,-d+8.8],2.28,0,ice,6)
  }
  for(const s of [-1,1]){
    orb(6.78*s,6.44,10,1.83,1.83,2.02,ink)
    orb(7.32*s,6.73,10.89,1.36,1.26,1.56,gold)
    orb(7.82*s,6.73,11.64,.72,.99,.68,ink)
    tube([s*7,4.31,6],[s*18,.89,-3],2.45,0,fin,6)
    tube([s*7,4.31,6],[s*18,.89,-2.7],1.4,0,ice,5)
    for(let j=0;j<6;j++){
      tube([s*7.3,7.87,.5-j*1.77],[s*8.4,9,-1.6-j*1.77],.93,0,ice,5)
    }
    line([s*6.33,3.33,13],[s*2.92,3.77,17.7],.26,ink)
    m.mark(9,()=>{
      tube([0,1,-9],[0,6,-27],6,1.68,skin,8)
      tri([0,5,-24],[s*15,8,-30],[0,5.65,-29],fin)
      tri([0,5,-24],[s*15,8,-30],[s*12,10,-22],skin)
    },(x,y,z)=>Math.max(0,(-z-12)*.27))
  }
  if(armoured)for(let j=0;j<7;j++){
    const a=j*.92,base=[sin(a)*6,9,cos(a)*7]
    const tip=[sin(a)*11,16+3.1*cos(a*2),cos(a)*11]
    m.mark(8,()=>tube(base,tip,3.8,.02,j%2?'#84e9ff':'#b9fcf6',5))
  }
  return m.finish()
}
export function basaltCrab(closed){
  const m=mesh(),{tube,orb,mark,tri}=m
  const armor='#42283e',lava='#ff6d25',bone='#bd4c25'
  orb(0,5,0,17,9.3,14,armor,13,7)
  orb(0,4.52,10,12.77,5.86,6.27,bone)
  if(!closed){
    mark(6,()=>orb(0,7,1,16.44,9,12.72,lava,12,6))
    orb(0,11,0,10,7,9.81,armor,10)
  }
  for(let i=0;i<9;i++){
    const a=TAU*i/9
    const at=(d,y)=>[sin(a)*d,y,cos(a)*d]
    tube(at(10,11),at(closed?9:16,closed?17:24),3.7,0,bone,6)
    if(closed){
      orb(...at(11,13),6,6,6,armor,7,4)
      mark(6,()=>tube(at(14.28,15),at(15.69,14),.83,.71,lava))
    }else{
      tri(at(9,8),at(16,15),at(8,16),bone)
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const base=[s*11,3,7-i*5.1],knee=[s*(21-i*.36),10-i,sin(i*1.64)*4+6-i*7.45],foot=[s*26,-4,knee[2]-2]
      tube(base,knee,3.93,2.5,bone)
      tube(knee,foot,2.94,1.31,armor)
      orb(...knee,2.67,2.74,2.82,coral,6,4)
    }
    const socket=[s*5.96,12,14]
    tube([s*4,5,13],socket,1.72,1.23,armor)
    orb(...socket,2.86,2.65,3,ink)
    mark(8,()=>orb(s*5.96,12,15.34,2.02,1.94,2.2,gold))
    orb(s*6.22,12.25,17.16,.97,1.66,.71,ink,6,4)
    const hand=[s*18.42,8,17.72]
    mark(9,()=>{
      tube([s*10,3,5],hand,3.32,3.63,armor)
      orb(...hand,5.63,5.31,6.98,coral)
      tube([s*20,9,19],[s*18,15,29],4.21,0,bone)
      tube([s*17,6,19],[s*12,closed?9:3,28],3.34,0,coral)
      for(let j=0;j<3;j++)tube([s*18.75,10+j,22+j*2],[s*16,8+j,23+j*2],1.22,0,ivory,4)
    },(x,y,z)=>Math.max(0,(z-7)*.112))
    for(let i=0;i<3;i++)tube([s*(i*2+1),6,16],[s*(i*2+1),3,18],1.44,0,ivory,5)
  }
  return m.finish()
}

export function arm(){
  const m=mesh(),{tube,orb}=m
  const p=i=>[sin(i*.69)*1.63,-4+i*2.61,sin(i*.58)*4.5]
  for(let j=0;j<9;j++){
    tube(p(j),p(j+1),3.27-j*.32,2.95-j*.32,'#4c204a',7,false)
    const [x,y,z]=p(j+1),r=2.74-j*.28
    orb(x,y,z+r,r*.47,r*.48,r*.25,'#fa6471',6,4)
    orb(x,y,z+r*1.16,r*.29,r*.28,r*.15,'#791846',5,3)
  }
  return m.finish()
}

export function harbourObject(kind){
  const m=mesh(),{box,tube,orb,line,tri,mark}=m
  if(kind==='dolphin'){
    // Broad flukes and dark countershading over a continuous tapered body.
    const sections=[[-2.18,.11,.13,-.12],[-1.43,.26,.28,-.09],[-.52,.47,.5,.01],[.47,.54,.56,.08],[1.18,.46,.44,.073],[1.44,.29,.28,0],[1.53,.21,.13,-.089],[2.04,.097,.099,-.05],[2.08,.02,.02,-.05]]
    const skin='#28516c',back='#162c49',belly='#ccfaff'
    function point(i,j){
      const [z,w,h,y]=sections[i],a=j*TAU/10
      return [sin(a)*w,y+cos(a)*h,z]
    }
    for(let i=0;i<sections.length-1;i++)for(let j=0;j<10;j++){
      const color=[back,skin,'#518ead',belly,belly,belly,belly,'#5597af',skin,back][j]
      m.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),color,.88+.106*cos((j+.5)*TAU/10))
    }
    for(const s of [-1,1]){
      const tip=[s*.86,-.15,-2.68]
      m.quad([0,-.071,-1.71],[s*.72,.018,-2.24],tip,[0,-.13,-2.25],skin)
      tri([s*.37,.029,.71],[s*.96,-.48,-.16],[s*.39,-.137,-.3],skin)
      orb(s*.42,.103,1.15,.074,.068,.082,'#09192b',4,3)
      tri([s*.06,.41,.33],[0,1.12,-.59],[s*.17,.41,-.61],back)
    }
  }else if(kind==='wreck'){
    // A canted ribs-and-keel silhouette with the guild's brass marker.
    for(let i=-3;i<=3;i++){
      const z=i*2.16,k=1-Math.abs(i)*.14
      for(const s of [-1,1]){
        const top=[s*4.37*k,2.9+i*.32,z]
        line([0,-3.4,z],top,.28,'#64382e')
        if(i<3){
          const next=[s*4.37*(1-Math.abs(i+1)*.14),2.9+(i+1)*.32,z+2.16]
          line(top,next,.27,'#a05e32')
          if(i!==-1&&i!==2)m.quad([0,-3,z],top,next,[0,-3,z+2.16],'#62313b')
        }
      }
    }
    line([0,-2,2],[-6,14,6],.48,'#633426')
    line([-11,11,4],[3,9,5],.34,'#913f2a')
    tri([-10,10.8,4],[2,9.4,5],[-7,4,5,-1,0,-1],ivory)
    tube([0,2,6],[0,14,6],.33,.26,ink)
    tri([0,14,6],[0,10,6],[5,12,6,-1,0,-1],gold)
    mark(8,()=>orb(0,9,6,1.66,1.77,1.61,gold,6,3))
  }else if(kind==='mill'){
    for(let i=0;i<4;i++){
      const a=i*TAU/4,pt=(q,w)=>[sin(a)*q+cos(a)*w,cos(a)*q-sin(a)*w,0]
      line(pt(0,0),pt(14,0),.37,'#5c3123')
      for(let j=0;j<6;j++){
        const y=3+j*1.73,w=3.22
        m.quad(pt(y,0),pt(y,w),pt(y+1.69,w),pt(y+1.69,0),j===4?coral:ivory)
      }
      line(pt(3.2,3.22),pt(13.1,3.22),.13,ink)
    }
    orb(0,0,0,1.44,1.44,1.44,gold)
  }else if(kind==='pincer'){
    // An articulated claw rises through the strike ring and snaps shut.
    tube([2,-11,-4],[-1,1,0],3.77,3.22,'#992737')
    orb(0,2,0,5,4.6,4,coral)
    mark(9,()=>{
      tube([-2,3,0],[-4.7,9,0],3.4,2.58,coral)
      tube([-4.7,9,0],[.8,14,0],2.58,0,gold)
      for(let i=0;i<3;i++)tube([-3.9,7+i*1.43,0],[-.86,7.42+i*1.43,0],1.1,0,ivory,5)
    },(x,y)=>-Math.max(y-6,0)*.2)
    tube([2,3,0],[5,7.42,0],3.34,1.86,coral)
    tube([5,7.42,0],[2.24,11,0],1.86,0,gold)
  }else if(kind==='powder'){
    tube([0,-1,0],[0,7,0],3.71,3.71,coral,10)
    for(const h of [0,1.89,5.4,6.63])mark(8,()=>tube([0,h,0],[0,h+.57,0],3.87,3.87,gold,10))
    line([0,5,0],[0,13,0],.27,ink)
    mark(8,()=>orb(0,11.32,0,2.17,3.4,2.17,ivory,6,3))
    for(let j=0;j<7;j++){
      const x=sin(j*TAU/7)*3.64,z=cos(j*TAU/7)*3.64
      orb(x,3.68,z,.89,1.2,.89,ivory,5,3)
    }
  }else if(kind==='tower'||kind==='watch'){
    const tall=kind==='tower'
    tube([0,-3,0],[0,14,0],8.46,5.82,tall?'#425366':'#593941',8)
    for(let j=0;j<3;j++)tube([0,4*j,0],[0,4*j+.58,0],8.65-j*.66,8.65-j*.66,gold,8)
    tube([0,13,0],[0,15,0],8.77,8.71,ink,8)
    tube([0,15,0],[0,22,0],5.21,5.21,'#923338',8)
    for(let j=0;j<8;j++){
      const a=j*TAU/8
      mark(8,()=>box(sin(a)*5.18,18.63,cos(a)*5.18,1.74,3.19,.71,ivory,a))
      box(7.8*sin(a),15.7,7.8*cos(a),2.36,2.61,2.36,coral,a)
    }
    if(tall){
      tube([0,21,0],[0,25,0],8.76,3.71,'#084d59',8)
      tube([0,22,0],[0,29,0],2.34,2,ink,7)
      tube([0,28,0],[0,30,0],2.37,2.37,gold,7)
    }else{
      tube([0,21.4,0],[0,22.3,0],7.46,7.46,gold,8)
      mark(8,()=>orb(0,25,4,2.92,2.92,2.92,ivory))
      tube([0,23,0],[0,28,0],3.29,3.29,ink,7)
      tube([0,28,0],[0,32,0],4.92,0,coral,7)
    }
  }else if(kind==='winch'){
    tube([0,-3,0],[0,5,0],8.41,6.13,'#4a4053',8)
    tube([0,4,0],[0,5,0],7.18,7.28,gold,8)
    for(const s of [-1,1]){
      box(0,7,s*3.26,5.1,7,1.78,coral)
      tube([0,9,s*4],[0,9,s*4.67],4.26,4.26,ink,10)
      tube([0,9,s*4.67],[0,9,s*4.89],3.71,3.71,gold,10)
    }
    for(let i=0;i<6;i++)tube([0,9,i-3],[0,9,i-2.21],2.91,2.91,'#592c28',10)
    line([0,8,0],[0,18,0],.29,ink)
    tri([0,18,0],[0,14,0],[7,16,0,-1,0,-1],coral)
  }else if(kind==='light'||kind==='stealth'){
    tube([0,-1,0],[0,1.4,0],2.9,2.52,gold,8)
    tube([0,1.4,0],[0,7.68,0],1.43,1.11,ink,6)
    tube([0,7.18,0],[0,7.98,0],2.59,2.59,gold,6)
    mark(8,()=>orb(0,10,0,1.83,2.43,1.83,kind==='light'?'#ffce65':'#81ffed',8,5))
    tube([0,12,0],[0,14,0],2.77,0,coral,6)
  }else if(kind==='floe'||kind==='reef'){
    const ice=kind==='floe'
    tube([0,-.22,0],[0,.21,0],1,.78,ice?'#62ddeb':'#735660',7)
    for(let i=0;i<4;i++){
      const x=cos(i*TAU/4)*.44,z=sin(i*TAU/4)*.41
      tube([x,-.13,z],[x*.6,.42+.34*sin(i*2.12),z*.65],.41,.28,ice?'#c7fbff':'#494255',6)
    }
  }else{
    const tow=kind==='tow',c=tow?'#874627':coral
    const shape=[[-5.4,1.34,.51],[-3.78,2,.22],[0,2.26,0],[3.81,1.86,.18],[5.67,.71,.69],[6.51,.05,1.1]]
    const rail=(i,s,h=1)=>{
      const [z,r,lift]=shape[i]
      return [s*r*(.57+.43*h),h*2.81-.81+lift,z]
    }
    for(let i=1;i<shape.length;i++){
      for(const s of [-1,1]){
        const L=(h)=>rail(i-1,s,h),R=(h)=>rail(i,s,h)
        for(let j=0;j<5;j++)m.quad(L(j*.2),R(j*.2),R((j+1)*.2),L((j+1)*.2),j===3?ink:c,(s>0?.76:.96)+j*.029)
        line(L(1),R(1),.139,gold)
        line(L(.79),R(.79),.073,ivory)
        line(L(.49),L(1),.108,ink)
        line([0,.91,shape[i-1][0]],L(.78),.13,'#673321')
      }
      m.quad(rail(i-1,-1,.52),rail(i-1,1,.52),rail(i,1,.52),rail(i,-1,.52),'#622d21')
    }
    m.quad(rail(0,-1,0),rail(0,-1),rail(0,1),rail(0,1,0),c)
    line(rail(0,-1),rail(0,1),.15,gold)
    for(let j=-1;j<=1;j++){
      box(0,1.81,j*3,3.67,.19,.81,'#cb7c3a')
      for(const s of [-1,1])line([s*1.59,1.93,j*3+.38],[s*1.59,1.93,j*3-.38],.051,gold)
    }
    if(tow){
      tube([0,1.09,1.25],[-.59,3.92,1.34],.23,.17,ink)
      line([.24,2.15,4.42],[1.29,2.91,-5.36],.21,'#79332c')
      for(const j of [-1,1]){
        tube([j*.86,1.93,-1.4],[j*.86,3.21,-1.4],.72,.72,'#b46829',9)
        for(const y of [2.08,2.87])tube([j*.86,y,-1.4],[j*.86,y+.14,-1.4],.75,.75,ink,9)
      }
      for(let i=0;i<3;i++){
        const x=-1.56+i*.67
        line([x,2.08,2.01],[x,2.17,-3.65],.08,'#e1a758')
        box(x,2.19,-3.88,.46,.14,1.27,'#d78442')
      }
      tri([-.59,3.91,1.31],[.83,3.71,.78],[-.39,2.94,1.09],coral)
      mark(8,()=>orb(0,3.04,-5.43,.31,.48,.34,ivory,6,4))
      line([0,2.19,-5.4],[0,2.76,-5.4],.11,ink)
    }else{
      for(const s of [-1,1]){
        orb(s,3.31,-1,.52,.59,.52,'#d98b57',6,3)
        tube([s,3.48,-1],[s,3.96,-1],.57,.37,coral)
        tube([s,1.93,-1],[s,2.91,-1],.33,.44,ink)
        line([s,2.82,-1],[s*1.68,3.91,0],.14,ivory)
        line([s*.55,2.39,1.63],[s*3.42,.06,-2.16],.092,'#874627')
      }
      line([0,1,2],[0,11,2],.19,ink)
      tri([0,11,2],[0,7,2],[5,9,2,-1,0,-1],coral)
    }
  }
  return m.finish()
}
// Wildlife plates use the ship renderer. Birds share the same eight
// radial primary feathers, with a separate skin for each silhouette.
const birds={
  parrot:['#d8292b','#f42f26','#f9bd24','#146da5','#302048',2.23,.47],
  frigate:['#14203d','#211834','#333959','#101934','#d6dbdc',2.73,.71],
  puffin:['#223048','#fff8db','#535776','#1e1d30','#fc682d',1.86,.59],
  owl:['#edf5fb','#fffcdd','#c3d2da','#fcfff8','#452c33',2.46,.3],
  crane:['#fff5da','#f7f4eb','#ffefda','#172235','#c97835',2.81,1.02],
  fisher:['#0393bc','#108898','#0367a4','#16275a','#182239',2.08,1.11],
  hawk:['#595366','#3a3750','#897563','#322844','#ffb532',2.31,.48],
  bat:['#8d3921','#bd5c2f','#802536','#421734','#2b162b',2.52,.37]
}
function winged(kind){
  const m=mesh(),{orb,tube,tri,quad,line,mark}=m
  const [back,face,arm,tip,bill,span,beak]=birds[kind]
  const owl=kind==='owl',parrot=kind==='parrot',hawk=kind==='hawk',wader=kind==='crane',bat=kind==='bat',puffin=kind==='puffin'
  const belly=kind==='frigate'?'#bc1930':kind==='fisher'?'#ff8d38':bat?'#381e36':ivory
  const bulk=owl||puffin?.52:wader?.36:.432
  orb(0,.09,.03,bulk,.39,.89,back,12,7)
  orb(0,-.09,.23,bulk*.82,.334,.648,belly,12,6)
  if(parrot)orb(0,-.01,.32,.414,.398,.65,face,10,6)
  if(kind==='frigate')orb(0,-.261,.61,.386,.317,.38,coral)
  let Y=wader?.55:.31,Z=wader?1.45:.68
  const R=owl?.46:bat?.328:wader?.246:puffin?.406:.375
  if(wader){
    tube([0,.19,.54],[0,.3,1.1],.243,.15,face,9)
    tube([0,.3,1.09],[0,Y,Z],.145,.158,face,9)
    orb(0,Y+.19,Z,.204,.11,.17,'#ef2736')
  }
  orb(0,Y,Z,R,R*.93,R*1.13,face,12,8)
  if(puffin||hawk)orb(0,Y+.087,Z-.11,R*1.02,R*.9,R*.943,back,10)
  for(const s of [-1,1]){
    if(bat){
      tube([s*.211,Y+.13,Z-.09],[s*.277,Y+.55,Z+.03],.136,.025,tip,6)
      tri([s*.31,Y+.29,Z],[s*.27,Y+.46,Z+.05],[s*.16,Y+.22,Z+.09],coral)
    }
    if(owl)orb(s*.187,Y+.076,Z+.29,.269,.297,.19,'#cfcbba',9,6)
    if(parrot||puffin)orb(s*.244,Y,Z+.167,.149,.23,.251,ivory,9,6)
    const X=R*(owl?.51:.79),z=Z+R*(owl?.98:.57)
    orb(X*s,Y+.062,z,R*.241,R*.271,R*.24,owl?gold:ink,8,4)
    if(owl){
      orb(X*s,Y+.059,z+.072,.074,.089,.08,ink,7,4)
      orb(.338*s,Y+.091,Z+.413,.088,.105,.079,gold,7,4)
      orb(.374*s,Y+.093,Z+.432,.066,.084,.058,ink,7,4)
    }
    orb((X+.036)*s,Y+.094,z+.051,R*.068,R*.078,R*.081,'#fffdf4',6,4)
    const foot=wader?1.94:.843
    line([s*.17,-.098,-.12],[s*.201,-.18,-foot],wader?.045:.063,wader?ink:bat?tip:gold)
    if(puffin||wader)tri([s*.19,-.19,-foot+.05],[s*.314,-.22,-foot-.31],[s*.091,-.21,-foot-.25],puffin?coral:ink)
    const length=kind==='frigate'?1.88:parrot?2.04:wader?.98:1.21
    const split=kind==='frigate'?.7:.267
    if(!bat)for(let j=0;j<3;j++){
      const d=(j+1)/3
      const end=-length*(1+(kind==='frigate'?1:-1)*.31*d)
      quad([0,.05,-.4],[s*.22,.11,-.44],[s*split*d,-.132,end],[s*split*(d-.35),-.16,end-.12],parrot?[coral,gold,tip][j]:j===1?arm:tip)
    }
    // A rigid upper arm rides the beat. The longer primaries flex at
    // the wrist so the wing tips lag behind on the upstroke.
    mark(bat?9.625:9.25,()=>{
      const wing=(f,y,z)=>[s*span*f,y,z]
      const a=wing(.07,.29,.46),b=wing(.09,.031,-.5),w=wing(.46,.46,.25),v=wing(.52,.25,-.54)
      quad(a,b,v,w,arm)
      tri(a,v,w,back,.96)
      if(bat){
        const tips=[w,wing(.72,.38,.55),wing(1,.26,.13),wing(.83,.071,-.41),wing(.59,-.12,-.73),wing(.28,.05,-.84),b]
        for(let j=1;j<tips.length-1;j++){
          const x=tips[j],u=tips[j+1]
          const cut=[(x[0]+u[0])*.46,(x[1]+u[1])*.41,(x[2]+u[2])*.36]
          tri(w,x,cut,j%2?tip:arm);tri(w,cut,u,tip)
          line(w,x,.026,back)
        }
        line(w,a,.058,back)
      }else{
        const sweep=hawk||kind==='frigate'?.875:.51
        // Underwing spans the elbow under the individually cut primaries.
        quad(w,wing(.93,.16,.282),wing(.82,.105,-.35),v,arm,.88)
        for(let j=0;j<8;j++){
          const k=j/8 ,r=.62+.4*cos(k*1.74)
          const z=.31-sweep*1.63*k
          const outer=wing(r,.13-k*.09,z)
          const point=wing(r-.023,.02-k*.09,z-.142)
          const f=wing(.41-k*.067,.317-.143*k,.17-k*.62)
          const end=wing(.4-k*.07,.354-.183*k,.069-k*.63)
          quad(f,outer,point,end,j%3===0?arm:tip,.79+j*.038)
          tri(w,outer,wing(.74,.341,z*.65),arm,1-.024*j)
          if(owl||hawk)line(wing(r*.79,.164-k*.09,z*.75),wing(r*.83,.132-k*.11,z*.83),.024,'#67534a')
        }
      }
    },x=>Math.max(0,Math.abs(x)-.28))
  }
  const start=[0,Y-.019,Z+.68*R],end=[0,Y-.06,Z+R+beak]
  if(owl||parrot||hawk){
    tube(start,[0,Y+.06,Z+R+.137],.164,.154,owl?ink:gold,7)
    tube([0,Y+.06,Z+R+.13],[0,Y-.19,Z+R+.226],.153,0,bill,7)
  }else if(bat){
    orb(0,Y-.038,Z+.351,.167,.174,.194,bill,7,5)
  }else if(puffin){
    for(const s of [-1,1]){
      tri([s*.14,Y+.16,Z+.35],[s*.14,Y-.21,Z+.36],[0,Y-.14,Z+.8],coral)
      line([s*.163,Y+.129,Z+.41],[s*.138,Y-.159,Z+.48],.061,gold)
    }
  }else tube(start,end,.14,0,bill,8)
  return m.finish()
}

export function wildlifeMesh(kind){
  if(birds[kind])return winged(kind)
  const m=mesh(),{orb,tube,tri,quad,line,mark}=m
  if(kind==='ray'){
    const top='#15234d'
    orb(0,.03,-.04,1.327,.53,1.92,top,12,7)
    orb(0,-.29,.41,1.25,.34,1.46,'#b5edf5',10,6)
    for(const s of [-1,1]){
      tube([s*.68,.1,1.22],[s*.84,.43,2.21],.27,.125,top,7)
      orb(s*.96,.129,1.08,.13,.16,.21,'#73ebfa')
      mark(9.75,()=>{
        const root=[s*.52,.01,1.72],u=[s*2.87,.47,.33],v=[s*4.36,.116,-.31],tail=[s*.85,-.08,-1.52]
        tri(root,u,tail,top);tri(u,v,tail,'#254779')
        line(root,u,.111,'#84d9ed');line(u,v,.066,'#84d9ed')
        for(let j=0;j<4;j++)orb((1.21+.42*j)*s,.28+.018*j,.99-j*.36,.128,.053,.19,'#73ecff',5,3)
      },x=>Math.max(0,Math.abs(x)-.7))
    }
    tube([0,0,-1.47],[0,-.59,-4.71],.116,0,top,5)
    return m.finish()
  }
  const whale=kind==='whale',koi=kind==='koi'
  const body=whale?'#2a4767':koi?'#f45d29':'#103974'
  const low=whale?'#b1dcdd':koi?'#fff2b2':'#50cdf3'
  const a=whale?1.44:koi?.61:.46
  const length=whale?4.94:koi?1.53:2.19
  const high=whale?1.45:koi?.78:.68
  const rows=[[-1,.143,0],[-.68,.413,.012],[-.31,.736,.035],[.17,1,.07],[.5,.98,.069],[.79,.86,0],[.957,.52,-.08],[1,.163,-.073]]
  const v=(i,j)=>{
    const [z,r,y]=rows[i],u=TAU*j/12
    return [sin(u)*r*a,cos(u)*r*high+y,z*length]
  }
  for(let i=0;i<7;i++)for(let j=0;j<12;j++){
    const col=j>=4&&j<8?low:koi&&(i*23+j*7)%5<2?ivory:j===3||j===8?koi?gold:'#53889c':body
    quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),col,1.06-.162*sin(j*TAU/12))
  }
  for(const s of [-1,1]){
    orb(a*.863*s,high*.124,length*.771,a*.127,a*.143,a*.16,gold,7,4)
    orb(a*.911*s,high*.12,length*.788,a*.105,a*.124,a*.13,ink,6,3)
    if(whale){
      const p=[a*.83*s,-.31,1.26],u=[a*2.67*s,-1.43,-1.82]
      tube(p,u,.381,.083,low,8)
      tri(p,[1.22*s,-.3,-.81],u,body)
      for(let j=1;j<6;j++)line(v(4,s*4),v(6,s*(4+j*.27)),.036,low)
      mark(9.75,()=>tri(v(0,0),[s*1.86,.07,-6.32],[0,0,-5.82],body),(_,y,z)=>Math.max(0,-z-4))
    }else{
      tri([a*.72*s,.138,.69],[a*2.27*s,-.54,-.566],[a*.91*s,-.22,-.31],low)
      tri([0,.047,-length+.22],[0,1.14*s,-length-.75],[0,.017,-length-.23],koi?gold:body)
      if(!koi)for(let j=0;j<5;j++)line(v(j+1,2.6*s),v(j+1,3.1*s),.043,low)
    }
  }
  if(koi){
    for(const s of [-1,1])line([s*.17,-.18,1.39],[s*.51,-.49,1.69],.026,ivory)
  }else if(!whale){
    tube([0,.076,1.96],[0,.25,3.77],.129,0,'#295883',7)
    for(let j=0;j<10;j++){
      const z=1.06-j*.231
      tri([0,.53,z],[0,1.73-.061*j,z-.49],[0,.13,z-.39],j%2?'#135cc2':'#043990')
    }
  }else{
    tri([0,.98,0],[0,2.06,-1.57],[0,.78,-2.04],body)
    for(const s of [-1,1]){
      line([0,-.43,4.96],[s*1.22,-.24,3.81],.084,ink)
      line([s*1.22,-.24,3.81],[s*1.47,-.34,2.41],.08,ink)
      for(let j=0;j<5;j++)
        orb((.25+j*.18)*s,.58+j*.08,4.39-j*.42,.127,.107,.184,'#5d8da9',6,3)
    }
  }
  return m.finish()
}
