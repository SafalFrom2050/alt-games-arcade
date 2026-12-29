import {cos,sin,PI,TAU,random} from './sea.js'
import {mesh,tint} from './mesh.js'
const iron='#24233c',copper='#ab5738',stone='#64586a',gold='#ffb642',lamp='#ffe388',snow='#f4fffc',ice='#6de6ef',pine='#0c6063'
const bark='#5e3034',leaf='#57ad53',red='#ba2830',jade='#0a5c60',cloud='#ffebc2'
export function frontier(isle,far){
  const {region,id,r,type}=isle,north=region===1,east=region===2,port=type==='port'
  const rand=random(192423+3187*id),range=(x,y)=>x+(y-x)*rand()
  const m=mesh(),{box,tube,line,orb,tri,quad,mark,grade}=m
  const rings=(x,z,w,d,stack,seed=rand()*TAU,count=far?9:16,jitter=.1)=>{
    let last,prev
    const facets=Array.from({length:count},()=>range(1-jitter,1+jitter))
    for(const [y,outer,color,jump=0,ox=0,oz=0] of stack){
      const row=facets.map((k,j)=>{
        const a=j*TAU/count+seed,rr=k*outer
        return [x+sin(a)*w*rr+ox,y+sin(a*4+seed)*jump,z+cos(a)*d*rr+oz]
      })
      if(last)for(let j=0;j<count;j++){
        const i=(j+1)%count
        const shading=.89-.24*sin((j+.5)*TAU/count+seed)+.09*cos(j*7.78+seed)
        const upper=tint(color,shading*1.1),lower=tint(prev,shading*.89)
        grade(last[j],row[j],last[i],lower,upper,lower)
        if(outer>0)grade(last[i],row[j],row[i],lower,upper,tint(color,shading*1.16))
      }
      last=row;prev=color
    }
  }
  function glow(x,y,z,s,c=lamp){
    mark(8,()=>orb(x,y,z,s*.81,s,s*.81,c,5,3))
  }
  function pier(a,len){
    const u=sin(a),v=cos(a),at=(x,z,h)=>[x*v+(r+z)*u,h,(r+z)*v-x*u]
    box(...at(0,0,1.77),7.4,.66,len,bark,a)
    box(...at(0,len/2,1.71),14,.84,4,copper,a)
    for(const side of [-1,1]){
      for(let j=0;j<=4;j++){
        const base=len*(j/4-.5)
        tube(at(3.4*side,base,-1),at(3.4*side,base,2.89),.45,.45,iron,5)
      }
      line(at(side*6,len/2,-1),at(side*6,len/2,10),.28,iron)
      glow(...at(side*6,len/2,10),1.32)
      tri(at(side*6,len/2,8.3),at(side*6,len/2,5),at(side*10,len/2,7),north?'#f26c3b':east?red:gold)
    }
  }
  const shelf=north?'#3963a0':east?'#d5a464':'#35283f',surface=north?snow:east?leaf:stone
  rings(0,0,r,r,[[-6,1.05,iron],[1,1,shelf,.84],[3.6,.939,north?ice:east?'#ffe890':iron,.77],
    [5,.81,surface,1.3],[8,.32,surface,1.2],[7,0,surface]],.08,far?20:32,.053)

  function fir(x,y,z,h){
    if(!far)tube([x,y-2,z],[x,y+h*.4,z],h*.074,h*.045,bark,4)
    for(let j=0;j<(far?2:3);j++){
      const level=far?j*2:j,W=h*(.245-.034*level),H=y+h*(.16+level*.215)
      const tip=[x,H+h*(.59-.057*level),z]
      tube([x,H,z],tip,W,0,pine,5)
      if(!far||level===2)tube([x,H+h*.103,z],[x,tip[1]+.2,z],W*.9,0,snow,5)
    }
  }
  function berg(x,z,w,h,glacier=false){
    const blue=glacier?'#4889b5':'#505979'
    const dx=range(-.27,.27)*w
    rings(x,z,w,w*.89,[[-3,1.23,iron],[h*.31,.9,blue,h*.052],[h*.61,.628,glacier?ice:blue,h*.094,dx*.25],
      [h*.68,.576,glacier?'#bdf9ff':'#bbe8f3',h*.084,dx*.38],[h*.82,.326,snow,h*.06,dx*.69],
      [h,0,snow,0,dx]],rand()*TAU,far?7:12,.19)
    if(!far)for(let j=0;j<10;j++){
      const u=sin(j*TAU/10),v=cos(j*TAU/10),k=range(.66,.97)
      const bottom=[x+u*k*w,h*.26,z+v*k*w*.86]
      const tip=[x+u*w*.445+dx*.61,h*range(.56,.86),z+v*w*.405]
      tube(bottom,tip,w*.203,w*.024,glacier?ice:'#9eb9d4',4)
      if(glacier)tube(tip,[tip[0],tip[1]+h*.116,tip[2]],w*.088,0,snow,4)
    }
  }
  function lodge(x,y,z,w,h){
    const c=[bark,'#9b363a','#486281','#bf6331'][Math.floor(rand()*4)]
    box(x,y+h*.4,z,w,h*1.23,w*.95,c)
    for(const s of [-1,1]){
      const a=[x+w*.67*s,y+h,z-w*.69],b=[x+w*.67*s,y+h,z+w*.69],u=[x,y+h+w*.66,z+w*.69],v=[x,y+h+w*.66,z-w*.69]
      quad(a,b,u,v,snow,s>0?.79:1)
      const Z=z+s*w*.495
      tri([x-w*.5,y+h,Z],[x,y+h+w*.63,Z],[x+w*.5,y+h,Z],c)
      if(!far){
        line(a,v,w*.047,iron);line(b,u,w*.047,iron)
        m.mark(8,()=>{
          box(x+w*.301*s,y+h*.39,z-w*.49,w*.183,h*.28,.18,lamp)
          box(x+w*.51*s,y+h*.59,z,.19,h*.29,w*.36,lamp)
        })
        box(x,y+h*.31,Z,w*.248,h*.63,.14,iron)
        orb(x,y+h*1.19,Z,.76,.76,.26,gold,5,3)
      }
    }
    if(!far)box(x+w*.31,y+h*1.3,z+w*.33,w*.19,w*.74,w*.19,iron)
  }
  function spire(x,y,z,w,h){
    tube([x,1,z],[x,y+h,z],w*1.27,w,'#597189',8)
    tube([x,y+h-2,z],[x,y+h+1,z],w*1.3,w*1.29,snow,8)
    tube([x,y+h+1,z],[x,y+h+w*2.46,z],w*1.42,0,'#295790',8)
    glow(x,y+h+w*2.41,z,w*.123)
    if(!far)for(let j=0;j<8;j++){
      const a=j*TAU/8
      box(x+w*sin(a),y+h*.77,z+w*cos(a),w*.32,h*.27,1,gold,a)
    }
  }
  if(north){
    if(port){
      berg(0,16,r*.59,86)
      berg(-r*.55,9,r*.23,45,true)
      berg(r*.53,14,r*.28,63)
      for(let i=0;i<8;i++){
        const x=(i-3.5)*r*.191
        lodge(x,4.2,-r*(.72-.39*(x/r)**2),r*.157,range(7,11))
      }
      lodge(6,9,-16,17,19)
      spire(-19,5,-20,5,31)
      pier(PI+.21,29)
    }else if(type==='icearch'){
      for(const s of [-1,1])berg(s*r*.595,0,r*.27,s<0?67:85,true)
      const arc=(f,y,z)=>[(f-.5)*r*1.28,30+sin(f*PI)*25+y,z]
      for(let j=0;j<12;j++){
        const f=j/12,g=(j+1)/12
        for(const side of [-1,1]){
          quad(arc(f,0,7*side),arc(g,0,7*side),arc(g,8,7*side),arc(f,8,7*side),ice,range(.8,1.2))
          quad(arc(f,8,7*side),arc(g,8,7*side),arc(g,11,7*side),arc(f,11,7*side),snow)
        }
        quad(arc(f,11,-7),arc(f,11,7),arc(g,11,7),arc(g,11,-7),snow)
        tube(arc(f,1,-4),arc(f,range(-22,-4),-4),2.74,0,ice,5)
      }
    }else if(type==='citadel'){
      berg(-r*.3,r*.27,r*.46,87)
      box(0,14,0,r*1.22,30,r*.75,'#687792')
      box(0,29,0,r*1.26,2,r*.8,snow)
      for(let i=-2;i<=2;i++)spire(i*r*.272,6,-r*(.33+.09*Math.abs(i)),8.56,range(27,48))
      spire(0,31,0,14,45)
      spire(-31,31,15,9,33);spire(29,31,11,9,38)
    }else if(type==='glacier'){
      for(let j=-2;j<=2;j++)berg(j*r*.355,range(-5,23),r*.297,range(54,97),true)
      const y=62
      tube([-15,6,-32],[-15,y,-32],18,12,'#6b6686',10)
      tube([-15,y-3,-32],[-15,y,-32],15,15,gold,10)
      orb(-15,y,-32,11,14,11,jade,12)
      tube([-14,y+3,-34],[9,y+18,-58],3.27,5.48,copper,9)
      tube([8,y+18,-58],[10,y+19,-59],5.59,5.68,gold,9)
    }else{
      for(let j=0;j<7;j++){
        const a=j*TAU/7
        berg(sin(a)*r*.59,cos(a)*r*.59,r*range(.16,.32),range(24,69),true)
      }
      if(id===15)for(const s of [-1,1]){
        tube([s*32,4,-10],[s*18,48,-8],7,4,snow,7)
        tube([s*18,48,-8],[s*5,62,-8],4,0,snow,7)
      }
    }
    for(let j=0;j<(far?14:39);j++){
      const a=rand()*TAU,d=r*range(.52,.876)
      if(port&&cos(a)<-.18)continue
      fir(sin(a)*d,3.4,cos(a)*d,range(9,24))
    }
    for(let j=0;j<(far?5:14);j++){
      const a=rand()*TAU,x=sin(a)*r*.93,z=cos(a)*r*.93
      if(port&&cos(a)<-.8)continue
      const h=range(4,19)
      tube([x,-3,z],[x+h*.18,h,z],h*.43,.015,ice,5)
    }
    return m.finish()
  }
  function karst(x,z,w,h){
    const dx=range(-.16,.16)*w
    rings(x,z,w,w*.88,[[0,1.21,'#3c4050'],[h*.22,.85,'#475f64',1],[h*.77,.72,'#6a8385',h*.071,dx],
      [h*.89,.67,'#a2ac87',h*.037,dx],[h*.925,.61,jade,h*.026,dx],[h*.98,.528,leaf,h*.016,dx],[h,0,leaf]],rand()*PI,far?7:10,.19)
    for(let j=0;j<(far?2:10);j++){
      const a=j*TAU/10,d=range(.25,.58)*w
      const u=x+dx+sin(a)*d,v=z+cos(a)*d
      orb(u,h*.98,v,w*.254,w*.22,w*.22,tint(leaf,range(.7,1.31)),5,3)
      if(!far){
        const p=[x+sin(a)*w*.74,h*.86,z+cos(a)*w*.66]
        tube([p[0],5,p[2]],p,w*.157,w*.054,range(0,1)>.58?'#8b9b90':'#596f6c',5)
        for(let i=0;i<2;i++){
          const v=[x+sin(a+i*.142)*w*.78,h*.9,z+cos(a+i*.142)*w*.72]
          line(v,[v[0],h*range(.53,.79),v[2]],.38,leaf)
        }
      }
    }
  }
  function roofs(x,y,z,w,n){
    const base=w*.48
    for(let j=0;j<n;j++){
      const W=w*(1-j*.066),Y=y+j*base,H=base
      box(x,Y+H*.31,z,W*1.27,H,W*1.22,j%2?'#db6838':red)
      box(x,Y+H*.59,z,W*1.29,H*.44,W*1.24,cloud)
      const v=(a,s,t)=>[x+sin(a)*s,Y+H*t,z+cos(a)*s]
      for(let k=0;k<8;k++){
        const a=TAU*k/8,b=a+TAU/8
        const p=v(a,k%2?1.43*W:W,k%2?1.19:.76),q=v(b,k%2?W:1.43*W,k%2?.76:1.19)
        const u=v(a,k%2?.77*W:W*.51,1.27),o=v(b,k%2?.51*W:W*.77,1.27)
        quad(p,q,o,u,j%2?'#08616a':'#12545a',.88-.22*sin(a))
        if(j===n-1)tri(u,o,[x,Y+H*2.61,z],jade,1-.27*sin(a))
        if(!far){
          line(p,q,.26,gold);line(p,u,.21,iron)
          if(k%2===0){
            for(let l=-1;l<=1;l++){
              const px=x+sin(a)*W*.63+cos(a)*l*W*.4,pz=z+cos(a)*W*.63-sin(a)*l*W*.4
              box(px,Y+H*.51,pz,.54,H*.85,.57,iron)
            }
          }else{
            line(p,[p[0],p[1]-1.87,p[2]],.096,iron)
            glow(p[0],p[1]-2.65,p[2],.96,'#ff6440')
          }
        }
      }
    }
    const top=y+(n+1.57)*base
    tube([x,top-1,z],[x,top+6,z],1.6,0,gold)
  }
  function bloom(x,y,z,h,pink){
    const base=[x,y-3,z]
    const trunk=[x+h*.16,y+h*.56,z]
    tube(base,trunk,h*.081,h*.046,bark,5)
    for(let i=0;i<(far?2:4);i++){
      const a=TAU*i/3
      const tip=[x+sin(a)*h*.29,y+h*(i===3?1:.8),z+cos(a)*h*.26]
      line(trunk,tip,.37,bark)
      mark(5,()=>orb(...tip,h*.37,h*.29,h*.351,tint(pink?'#ff929b':'#78bc42',range(.741,1.19)),6,3),.51)
    }
  }
  function torrent(x,z,w,h){
    const N=far?5:13
    for(let i=0;i<N;i++){
      const px=x+w*(i/N-.5),dz=z+range(-.7,.74)
      const water=(u,v)=>[px+u*w/N,h-(h+1)*v,dz-9*Math.sqrt(v),-1,0,7]
      for(let j=0;j<5;j++){
        const a=j/5,b=(j+1)/5
        quad(water(0,a),water(1.22,a),water(1.22,b),water(0,b),i%3?ice:snow)
      }
      orb(px,2,dz-8,3.34,range(3,8),4,'#d0fff4',5,3)
    }
  }
  if(east){
    if(port||type==='pagoda'){
      karst(-r*.52,8,r*.29,58)
      karst(.41*r,r*.26,.29*r,69)
      karst(.2*r,.29*r,.32*r,84)
      roofs(-.06*r,9,2,16,port?4:7)
      for(const side of [-1,1])roofs(r*.496*side,6,-r*.35,10,port?1:3)
      const N=far?3:6
      for(let i=0;i<N;i++){
        const dx=(i-(N-1)*.5)*r*.178
        roofs(dx,5,-r*.61,6,1)
      }
      if(port){
        pier(PI+.38,37);pier(PI-.26,25)
        for(const s of [-1,1])tube([s*13,0,-r*.96],[s*13,26,-r*.96],1.53,1.43,red)
        box(0,19,-r*.96,36,1.82,2.64,red)
        box(0,26,-r*.96,46,3.44,3.86,iron)
        for(let i=-4;i<=4;i++)glow(i*4.18,23,-r*.96,1.32,'#ff7726')
      }
    }else if(type==='falls'){
      karst(0,6,r*.63,78)
      for(const side of [-1,1])karst(side*.51*r,0,.24*r,84+side*21)
      torrent(0,-.56*r,r*.35,73)
      torrent(.36*r,-.25*r,11,48)
      roofs(-r*.51,74,0,10,2)
      for(let i=0;i<19;i++){
        const plank=(j,y,z)=>[(j/19-.5)*1.34*r,45-13*sin(PI*j/19)+y,-r*.521+z]
        box(...plank(i,0,0),5.17,.89,5,bark)
        for(const s of [-1,1]){
          line(plank(i,4,s*2),plank(i+1,4,s*2),.19,iron)
          line(plank(i,4,s*2),plank(i,0,s*2),.16,bark)
        }
      }
    }else if(type==='idol'){
      karst(-.37*r,14,.35*r,76);karst(.42*r,13,.39*r,58)
      for(const side of [-1,1]){
        const x=side*.286*r,z=-r*.36
        const jadeStone='#498b82'
        tube([x,6,z],[x,26,z],18,9,jadeStone,8)
        box(x,39,z,27,38,28,jadeStone)
        box(x,37,z-14,6,11,8,'#6ba684')
        box(x,28,z-14,14,1.98,2.27,iron)
        for(const s of [-1,1]){
          box(x+8*s,44,z-14,7,3,3,iron)
          glow(x+8*s,44,z-15.4,1.43)
          tube([x+s*9,59,z],[x+s*17,76,z],4.61,0,gold,5)
        }
        box(x,58,z,31,5,31,iron);box(x,61,z,32,2,32,gold)
        orb(x,61,z,17,6,16,leaf)
      }
    }else if(type==='bells'){
      karst(0,r*.26,r*.51,59)
      for(let i=-4;i<=4;i++){
        const x=i*r*.191,z=-r*(.57-.019*i*i),H=29-Math.abs(i)*3
        for(const s of [-1,1])box(x+s*5,H*.5,z,1.6,H,1.88,red)
        box(x,H,z,14,2.06,6,jade)
        tube([x,H-10,z],[x,H-2,z],4.63,2.77,copper,9)
        tube([x,H-11,z],[x,H-9,z],5.1,5.1,gold,9)
        glow(x,H-12,z,1.51)
      }
      roofs(0,62,r*.26,13,3)
    }else{
      for(let i=0;i<8;i++){
        const a=i*TAU/8
        karst(sin(a)*r*.63,cos(a)*r*.57,r*range(.138,.23),range(28,96))
      }
    }
    for(let j=0;j<(far?8:24);j++){
      const a=rand()*TAU,d=range(.58,.91)*r
      if(port&&cos(a)<-.36||type==='falls'&&cos(a)<-.65)continue
      bloom(sin(a)*d,4.64,cos(a)*d,range(6,16),j%4===0)
    }
    return m.finish()
  }
  function basalt(x,z,w,h){
    tube([x,-2,z],[x,h,z],w*1.11,w,'#443452',6)
    tube([x,h-1,z],[x,h+1,z],w*1.06,w*.97,stone,6)
    if(!far&&h>23)for(let j=0;j<3;j++){
      const dir=j*TAU/3
      const u=x+sin(dir)*w,v=z+cos(dir)*w
      mark(6,()=>line([u,3,v],[u,h*.82,v],.43,red))
    }
  }
  function lava(x,z,w,h){
    rings(x,z,w,w*.95,[[-3,1.12,iron],[h*.17,.99,'#43334e',3],
      [h*.55,.664,'#4f394c',3],[h*.93,.38,iron,2.81],[h,.339,copper,2.28],
      [h*.91,.235,red],[h*.9,0,gold]],.14,far?16:23,.055)
    for(let i=0;i<9;i++){
      let oldA,oldB
      for(let j=0;j<=13;j++){
        const a=i*TAU/9+.081*sin(j*1.68+i)
        const f=j/13,d=w*(.326+.79*f)
        const y=h*(1-f)+.9,pt=s=>[x+sin(a+s)*d,y,z+cos(a+s)*d*.96,-1,0,6]
        const u=pt(-.04),v=pt(.039)
        if(oldA){
          quad(oldA,oldB,v,u,'#ff6821')
          if(!far)mark(6,()=>line(oldA,u,.67,gold))
        }
        oldA=u;oldB=v
      }
    }
    mark(6,()=>orb(x,h-.7,z,w*.32,2,w*.32,gold,13,3))
  }
  function tower(x,z,h,w){
    tube([x,0,z],[x,h,z],w*1.23,w,iron,8)
    for(const level of [.45,.86,1])tube([x,h*level-2,z],[x,h*level,z],w*1.29,w*1.29,copper,8)
    for(let j=0;j<8;j++){
      const a=j*TAU/8,u=x+sin(a)*w,v=z+cos(a)*w
      box(u,h+2,v,w*.51,5,w*.44,stone,a)
      if(!far)box(u,h*.7,v,w*.32,h*.22,1.6,'#ff8442',a)
    }
    mark(6,()=>tube([x,h,z],[x,h+9,z],w*.91,0,red))
  }
  if(type==='fire'||type==='crater'){
    lava(0,0,r*.82,type==='crater'?77:137)
    if(type==='crater')for(let i=0;i<13;i++){
      const a=i*TAU/13
      basalt(sin(a)*r*.67,cos(a)*r*.67,r*.16,range(20,58))
    }
  }else if(port){
    for(let j=-3;j<=3;j++){
      const x=j*r*.183
      basalt(x,11,r*.15,range(23,47))
      const high=j%2===0,y=high?63:37
      tube([x,7,4],[x,y,4],6,3.9,copper,9)
      for(let i=1;i<(far?2:5);i++)tube([x,y-9*i,4],[x,y-9*i+2.8,4],4.53+i*.46,4.53+i*.46,iron,8)
      tube([x,y-4,4],[x,y,4],5.7,5.4,stone,8)
      glow(x,y,4,3.32,'#fe702b')
      tower(x,-r*.52,15+(high?6:0),5)
    }
    pier(PI,36)
    for(const side of [-1,1]){
      const x=side*r*.7
      tower(x,-r*.33,32,7)
      line([x,18,-r*.32],[x-side*15,37,-r*.72],1.26,iron)
      line([x,27,-r*.32],[x-side*15,37,-r*.72],.73,copper)
      line([x-side*15,37,-r*.72],[x-side*15,11,-r*.72],.44,gold)
      box(x-side*15,11,-r*.72,6,6,6,bark)
    }
  }else if(type==='iron'){
    box(0,13,0,r*1.3,29,r*.78,stone)
    box(0,26,0,r*1.32,2,r*.83,copper)
    tower(0,0,68,17)
    for(const side of [-1,1]){
      const x=side*.54*r,z=-r*.45
      tower(x,z,44,13)
      tower(x,-z,51,12)
      tower(x*.52,z-16,29,9)
      for(let j=0;j<14;j++){
        const v=i=>[x*i/14,56-27*sin(PI*i/18),z*i/14]
        line(v(j),v(j+1),.93,iron)
        orb(...v(j),1.06,1.06,1.3,copper,5,3)
      }
    }
    box(0,11,-r*.435,19,24,12,iron)
    for(let j=-3;j<=3;j++)box(j*2.5,11,-r*.54,.84,23,.88,copper)
  }else{
    for(let i=0;i<31;i++){
      const a=i*2.4,d=Math.sqrt(i/31)*r*.68
      basalt(sin(a)*d,cos(a)*d,r*.147,range(29,98)*(1-d/r*.91))
    }
    if(id===29){
      const z=-r*.65
      box(0,7,z,34,8,12,bark)
      box(0,11,z,36,1.11,13.5,iron)
      tube([0,7,z],[-14,46,z],1.33,.56,copper)
      line([-25,36,z],[1,29,z],.51,bark)
      tri([-25,35,z],[1,29,z],[-24,22,z],cloud)
    }
  }
  for(let i=0;i<(far?16:38);i++){
    const a=TAU*i/(far?16:38),d=r*range(.76,.986)
    if(port&&cos(a)<-.44||type==='iron'&&cos(a)<-.77)continue
    basalt(sin(a)*d,cos(a)*d,r*range(.049,.12),range(3,17))
  }
  return m.finish()
}
