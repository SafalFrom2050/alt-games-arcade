import {random,sin,cos,TAU,PI,atan2,vaults} from './sea.js'
import {frontier} from './frontier.js'
import {mesh,tint} from './mesh.js'
const rock='#82645a',bark='#6f3a24',sand='#ffce79',leaf='#67ac35',cream='#ffedb8',gold='#ffb840',red='#d23629',navy='#194355'
export function island(isle,far=false){
  if(isle.region)return frontier(isle,far)
  const {r,type,id}=isle
  const rng=random(101+id*3214),roll=(a,b)=>a+(b-a)*rng()
  const m=mesh(),{tube,orb,tri,quad,box,line}=m
  const fire=type==='fire',bone=type==='skull',reef=type==='reef'
  const stone=fire?'#48374a':bone?'#716772':rock,green=fire?'#964831':bone?'#45715b':leaf
  function cliff(x,y,z,w,d,h,rings,col,n=10){
    const offset=rng()*4
    let row
    for(const [f,l,color] of rings){
      const next=[]
      for(let j=0;j<n;j++){
        const a=TAU*j/n+offset,b=f*roll(.88,1.12)
        next.push([x+w*b*sin(a),y+h*l+roll(-.032,.032)*h,z+d*b*cos(a)])
      }
      if(row)for(let i=0;i<n;i++){
        const k=(i+1)%n
        const shade=.89-.18*sin(TAU*(i+.5)/n+offset)+roll(-.1,.12)
        const lower=tint(color||col,shade*.8),edge=tint(color||col,shade),top=tint(color||col,shade*1.14)
        m.grade(row[i],row[k],next[i],lower,lower,top)
        m.grade(next[i],next[k],row[k],top,edge,lower)
      }
      row=next
    }
  }
  function peak(x,z,w,h){
    const p=far?8:13
    cliff(x,1,z,w,w*.84,h,[[1.18,-.16],[.96,.23],[.91,.38],[.77,.47],[.72,.78],
      [.66,.88],[.57,.917,green],[.47,.966,green],[0,1,green]],stone,p)
    if(!far){
      for(let i=0;i<11;i++){
        const a=i*TAU/11,cv=cos(a),sv=sin(a),v=roll(.115,.216)*w
        const cx=x+.56*w*cv,cz=z+.41*w*sv
        orb(cx,h*.963,cz,v*1.33,v*.76,v,tint(green,roll(.58,1.34)),7,4)
        if(h>25&&i%2===0){
          const high=h*roll(.56,.81)
          const p=[x+w*.79*cv,high,z+.58*w*sv]
          tube([x+w*.92*cv,3,z+.7*w*sv],p,w*.18,w*.102,tint(stone,roll(.82,1.32)),5)
          orb(...p,w*.126,w*.058,w*.141,tint(green,.72),5,3)
        }
        if(h>27&&!fire){
          const top=[x+w*.69*cv,h*.919,z+w*.558*sv]
          for(let f=0;f<3;f++){
            const delta=h*roll(.05,.3)
            line([top[0]+f*.67,top[1],top[2]],[top[0]+f*.64,top[1]-delta,top[2]],.29,tint(green,.69))
          }
        }
      }
    }
  }
  function palm(x,z,h,y=2.5){
    const a=roll(0,TAU),u=x+cos(a)*h*.28,v=z+sin(a)*h*.28
    const crown=[u,y+h,v],mid=[x+(u-x)*.28,y+h*.42,z+(v-z)*.28]
    if(far)tube([x,y-1.4,z],crown,h*.052,h*.026,'#8d4c2b',5)
    else{
      tube([x,y-1.4,z],mid,h*.057,h*.039,bark,6)
      tube(mid,crown,h*.04,h*.027,'#8d542d',6)
      for(let j=0;j<3;j++)orb(u+cos(j*2.1)*h*.061,y+h*.96,v+sin(j*2.1)*h*.061,h*.052,h*.081,h*.052,'#814522',5,3)
    }
    const n=far?6:9
    for(let i=0;i<n;i++){
      const ang=TAU*i/n+a,L=h*roll(.46,.83),b=roll(.57,1.37)
      const shade=i%3?'#278149':'#78b539'
      const p=(f,w,t=0)=>[u+L*(f*cos(ang)-w*sin(ang)),y+h+L*(b*f-1.17*f*f+t),v+L*(f*sin(ang)+w*cos(ang)),-1,f*f,5]
      const start=p(0,0),mid=p(.5,0,.09),end=p(1,0)
      if(far){
        tri(start,p(.42,.175,.052),end,shade);tri(start,p(.42,-.175,.052),end,shade,.74)
        continue
      }
      for(const s of [-1,1]){
        const edge=p(.39,.137*s),l=p(.72,.096*s)
        const base=tint(shade,.53),bright=tint(shade,s<0?1.24:.96),tip=tint('#afda3c',s<0?1.03:.84)
        m.grade(start,mid,edge,base,bright,bright)
        m.grade(mid,edge,l,bright,bright,tip)
        m.grade(mid,end,l,bright,tip,tip)
        for(let j=1;j<=3;j++){
          const f=j*.156
          tri(p(f,.052*s),p(f+.28,.172*s,-.035),p(f+.15,.052*s),shade,1-.14*s)
        }
      }
    }
  }
  function windmill(){
    const x=-r*.11,z=r*.21,y=44
    tube([x,y,z],[x,63,z],6.84,4.21,cream,10)
    tube([x,62,z],[x,64,z],5.1,5.14,red,10)
    tube([x,64,z],[x,71,z],5.61,0,'#ad3926',10)
    for(let i=0;i<6;i++){
      const a=i*TAU/6
      box(x+sin(a)*5.38,54,z+cos(a)*5.38,1.65,3.11,.49,navy,a)
    }
    line([x,61,z],[x,61,z-6.41],.83,bark)
    for(const side of [-1,1])palm(x+13*side,z,12+side*3,45)
  }
  function verandas(x,y,z,w,h,col){
    // Latticed shutters and canvas awnings facing the quays.
    const s=z>0?1:-1,V=z+s*w*.446
    const T=y+h*.56
    for(const side of [-1,1]){
      const X=x+side*w*.313,l=w*.075
      const Y=y+h*.59
      quad([X-l,Y,V],[X+l,Y,V],[X+l,Y+.92,V],[X-l,Y+.92,V],gold)
      box(X,Y-.31,V,w*.22,.22,.72,bark)
      box(X,Y+.35,V,.11,1.21,.12,navy)
    }
    const canvas=(j,k)=>[x+w*(j*.132-.326),T+.84-k*1.2,V+k*s*2.36]
    for(let j=0;j<5;j++){
      quad(canvas(j,0),canvas(j,1),canvas(j+1,1),canvas(j+1,0),j%2?cream:col)
      tri(canvas(j,1),canvas(j+1,1),[x+w*(j*.132-.261),T-1,V+2.36*s],j%2?cream:col)
    }
    if(h>8.48){
      const X=x+w*.25
      box(X,y+h+w*.18,z,w*.162,h*.56,w*.174,bark)
      box(X,y+h*1.26+w*.18,z,w*.23,.54,w*.221,cream)
    }
  }
  function marketStall(x,z,angle){
    const pt=(u,v,h)=>[x+cos(angle)*u+sin(angle)*v,h,z+cos(angle)*v-sin(angle)*u]
    box(...pt(0,0,3.32),6.44,2.61,2.45,bark,angle)
    for(const s of [-1,1]){
      line(pt(s*3.12,0,2.2),pt(s*3.12,0,8),.19,bark)
      box(...pt(s*2.22,0,4.82),1.64,.61,1.43,cream,angle)
      for(let j=0;j<3;j++)orb(...pt(s*2.31+j*.45-.49,0,5.25),.44,.5,.44,j%2?'#fd5931':gold,5,3)
    }
    for(let j=-3;j<3;j++){
      const u=j*1.34
      for(const s of [-1,1])quad(pt(u,0,8.98),pt(u+1.34,0,8.98),pt(u+1.34,2.44*s,7.36),pt(u,2.44*s,7.36),j%2?red:cream)
    }
  }
  function beacon(x,z,y,h){
    tube([x,0,z],[x,y+h,z],4.3,2.38,cream,10)
    for(let i=0;i<3;i++){
      const b=y+h*(.18+i*.27),rr=4.4-(b/(y+h))*1.9
      tube([x,b,z],[x,b+.12*h,z],rr,rr-.16,red,10)
    }
    tube([x,y+h,z],[x,y+h+1,z],3.94,3.94,navy,10)
    m.mark(8,()=>tube([x,y+h+1,z],[x,y+h+5,z],2.34,2.34,'#fff080',8))
    tube([x,y+h+5,z],[x,y+h+8,z],3.78,0,red,8)
    line([x,y+h+7,z],[x,y+h+12,z],.16,navy)
    tri([x,y+h+12,z],[x+6,y+h+11,z],[x,y+h+9,z],red)
    for(let j=0;j<8;j++){
      const a=j*TAU/8,p=x+cos(a)*2.3,q=z+sin(a)*2.3
      line([p,y+h,q],[p,y+h+5,q],.18,navy)
    }
  }
  function house(x,y,z,w,h){
    const c=[cream,'#feb856','#fff6cf','#eb8264'][Math.floor(rng()*4)]
    box(x,y+h*.42,z,w,h*1.16,w*.82,c)
    const u=w*.6,v=w*.48,k=w*.42,b=y+h
    const roofs=id===3?['#105675','#299298','#097b89','#273a66']:id===6?['#702533','#6b373f','#a04a31','#51425f']:[red,'#a83c21','#f76c34','#156775']
    const col=roofs[Math.floor(rng()*4)]
    if(!far)verandas(x,y,z,w,h,col)
    for(const s of [-1,1]){
      quad([x-u,b,z+v*s],[x+u,b,z+v*s],[x+u*.66,b+k,z],[x-u*.66,b+k,z],col,s===1?.8:1)
      tri([x+u*s,b,z-v],[x+u*s,b,z+v],[x+u*.66*s,b+k,z],col,1-.22*s)
      if(far){
        quad([x-.15*w,y,z+s*v*.88],[x+.15*w,y,z+s*v*.88],[x+.15*w,y+h*.61,z+s*v*.88],[x-.15*w,y+h*.61,z+s*v*.88],navy)
        continue
      }
      box(x,y+h*.87,z+s*w*.425,w,.32,.48,col)
      for(const g of [-1,1]){
        box(x+w*.51*s,y+h*.58,z+g*.19*w,.22,h*.25,w*.15,navy)
        box(x+w*.313*g,y+h*.48,z+v*.9*s,w*.22,.28,.43,col)
      }
      for(let l=1;l<=3;l++){
        const t=l*.234
        line([x-u*(1-t*.34),b+k*t+.036,z+v*s*(1-t)],[x+u*(1-t*.34),b+k*t+.036,z+v*s*(1-t)],.052,tint(col,.62))
      }
      if(h>11){
        box(x,y+h*.77,z+v*.87*s,w*.76,.7,.6,cream)
        box(x+w*.52*s,y+h*.74,z,.4,.61,w*.75,cream)
      }
      box(x,y+h*.32,z+v*.87*s,w*.23,h*.67,.2,navy)
      for(const g of [-1,1])box(x+w*.313*g,y+h*.62,z+v*.87*s,w*.15,h*.24,.28,navy)
    }
  }
  function pier(angle,len){
    const a=sin(angle),b=cos(angle)
    box((r-1)*a,1.47,(r-1)*b,6,.56,len,'#af622d',angle)
    if(!far)for(let j=0;j<13;j++){
      const t=r+len*(.5-j/13)-1
      box(t*a,1.77,t*b,6.02,.052,.09,bark,angle)
      if(j===4||j===7){
        const x=t*a-1.73*b,z=t*b+1.73*a
        tube([x,1.86,z],[x,3.47,z],.73,.73,'#9e5834')
        tube([x,2.97,z],[x,3.26,z],.79,.79,navy)
      }
    }
    for(const s of [-1,1])for(let i=0;i<=5;i++){
      const d=r+len*(.5-i*.2)-1,x=d*a+2.84*b*s,z=d*b-2.84*a*s
      tube([x,-1,z],[x,2.48,z],.41,.41,'#503343',5)
      if(i>0&&!far){
        const t=len*.2
        line([x,2.41,z],[x+a*t*.5,2.03,z+b*t*.5],.069,bark)
        line([x+a*t*.5,2.03,z+b*t*.5],[x+a*t,2.41,z+b*t],.069,bark)
      }
      if(i===0){
        line([x,2,z],[x,9,z],.13,navy)
        tri([x,9,z],[x+4,8,z+1],[x,6,z],gold)
      }
    }
  }
  cliff(0,-2,0,r,r,7,[[1.06,-.46],[.983,.48,fire?stone:sand],[.88,.72,fire?rock:'#ffe395'],[.75,.86,green],[0,1,green]],sand,far?17:36)
  if(type==='port'){
    peak(-r*.11,r*.21,r*.52,46+id*1.9)
    if(id===0)windmill()
    if(id===3){
      // Aqueduct of the dyers
      for(let j=0;j<5;j++)tube([-29+j*14,2,23],[-29+j*14,37,23],3,2,cream,7)
      box(-1,37,23,65,4,6,cream)
      for(let j=0;j<3;j++)orb(-28+j*28,40,23,6,7,6,'#147481')
    }else if(id===6){
      for(let j=0;j<3;j++){
        const x=-21+j*13,h=43+8*j
        tube([x,13,19],[x,h,19],6,3.3,'#914837',8)
        tube([x,h-4,19],[x,h,19],4.1,4.1,navy,8)
        tube([x,h,19],[x,h+.84,19],4.26,4.26,red,8)
      }
    }
    peak(-.49*r,0,.26*r,25)
    peak(.34*r,.23*r,.33*r,31)
    for(let i=0;i<15;i++){
      const a=i*TAU/15,b=r*(i%2?.68:.6)
      house(sin(a)*b,3,cos(a)*b,roll(7.4,10),roll(5,12))
    }
    for(let i=0;i<4;i++)house((i-1.5)*11,5,-r*.33,10,13+i%2*6)
    beacon(-r*.59,-r*.47,3,23)
    pier(PI+.12,27);pier(PI-.58,23)
    if(!far){
      marketStall(-r*.31,-r*.79,.27)
      marketStall(r*.19,-r*.84,-.23)
      for(let j=0;j<13;j++){
        const f=j/13,p=(g,h)=>[-36+g*60,13-sin(PI*g)*5-h,-34-g*11]
        line(p(f,0),p(f+1/13,0),.076,navy)
        tri(p(f,0),p(f+.055,0),p(f+.027,2.61),j%2?red:gold)
      }
    }
  }else if(type==='arch'){
    for(const s of [-1,1]){
      peak(r*s*.47,0,.23*r,r*(s===1?1.23:1))
      peak(r*s*.69,-r*.18,.18*r,r*.58)
    }
    for(let i=0;i<8;i++){
      const p=(j,t,d)=>[(.44+t*.17)*r*cos(PI*j/8),r*(.38+(.32+t*.19)*sin(PI*j/8)),r*.15*d]
      for(const s of [-1,1])quad(p(i,0,s),p(i+1,0,s),p(i+1,1,s),p(i,1,s),rock,.76+sin(i*9)*.2)
      for(let j=0;j<2;j++)quad(p(i,j,-1),p(i+1,j,-1),p(i+1,j,1),p(i,j,1),j?green:rock,j?1:.58)
    }
  }else if(type==='fort'||type==='ruin'){
    peak(0,0,.65*r,19)
    for(let i=0;i<6;i++){
      const x=sin(TAU*i/6)*r*.52,z=cos(TAU*i/6)*r*.52,h=roll(18,31)
      tube([x,1,z],[x,h,z],10,8,'#a67d6b',8)
      for(let j=0;j<8;j++)box(x+7*cos(j*TAU/8),h,z+7*sin(j*TAU/8),3.1,5,3.1,cream)
      tube([x,h-3,z],[x,h-1.95,z],8.7,8.7,cream,8)
      tube([x,h-6,z],[x,h-5.35,z],8.8,8.8,navy,8)
      if(!far)for(let j=0;j<8;j++){
        const a=j*TAU/8
        box(x+8.35*sin(a),h-9,z+8.35*cos(a),1.32,4,1,navy,a)
      }
      if(type==='fort')tube([x,h,z],[x,h+10,z],7,0,red)
    }
    if(type==='ruin')beacon(0,0,19,32)
    else{
      house(0,16,0,21,21)
      line([0,35,0],[0,61,0],.48,navy)
      quad([0,61,0],[21,60,4],[21,50,4],[0,51,0],red)
    }
  }else if(fire){
    cliff(0,0,0,r*.88,r*.82,88,[[1,0],[.69,.39],[.39,.87],[.32,1],[.21,.87,red],[0,.89,gold]],stone,18)
    for(let i=0;i<7;i++){
      let p
      for(let j=0;j<=9;j++){
        const a=i*TAU/7+sin(j*2+i)*.077,d=(.31+.066*j)*r,q=[sin(a)*d,85-j*8.7,cos(a)*d]
        if(p){line(p,q,1.92,red);line(p,q,1.18,gold)}
        p=q
      }
    }
  }else if(bone){
    const ivory='#e2c79e'
    orb(1,31,0,30,30,33,ivory,11,8)
    for(let i=-2;i<=2;i++)box(-21,14,i*7,12,23,6.21,ivory)
    for(const s of [-1,1])orb(-24,34,s*13,6,10,9,'#261f33')
    orb(-29,25,0,4,5,3.5,'#543944')
    peak(r*.34,11,18,24)
  }else{
    for(let i=-1;i<=1;i++)peak(i*r*.36,0,r*.27,r*roll(.22,.5))
  }
  const hole=vaults.find(v=>v.id===id)
  if(hole){
    const a=atan2(hole.x-isle.x,hole.z-isle.z)
    const at=(d,f)=>[sin(a)*d+f*cos(a),cos(a)*d-f*sin(a)]
    const [x,z]=at(r*.84,0)
    orb(x,4,z,14,13,14,stone,9)
    const [u,v]=at(r*.94,0)
    orb(u,2,v,9.6,9.6,9.6,'#191731')
    for(const s of [-1,1]){
      const [p,q]=at(r*1.02,8*s)
      tube([p,-1,q],[p,8,q],1.3,1,navy)
      orb(p,8,q,1.55,2,1.55,gold)
    }
  }
  for(let i=0;i<(far?12:31);i++){
    const a=roll(0,TAU),d=roll(.68,.92)*r,x=sin(a)*d,z=cos(a)*d,h=roll(2,6)
    if(hole&&Math.hypot(x+isle.x-hole.x,z+isle.z-hole.z)<32)continue
    if(i%3===0)orb(x*1.08,1,z*1.08,h,h*.89,h*.8,stone,6,3)
    else {
      orb(x,3,z,h*1.2,h*.9,h,tint(green,roll(.63,1.2)),6,3)
      if(!fire&&!bone&&(!far||i%2))palm(x,z,roll(7,16))
    }
  }
  return m.finish()
}
