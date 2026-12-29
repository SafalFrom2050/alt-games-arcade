import {renderer,random,abs,sin,cos,hypot,min,max,TAU,clamp,mix,rgb,PI} from './gl.js'
export const palettes=[
 [0x83ffec,0x05658b,0x070f39,0x95ffdb,68],
 [0xffec9e,0x057790,0x061136,0xf193ff,65],
 [0xbcadff,0x263d9f,0x160935,0xdf90ff,74],
 [0x66e1ff,0x173f75,0x380e32,0xff8083,64],
 [0xffc6cf,0x854793,0x170d3f,0xffb595,63],
 [0xc2fff9,0x115299,0x100c2e,0x86afff,77],
 [0xffba83,0x584485,0x1a0c2c,0xff8673,65],
 [0xf4ffcc,0x008fa2,0x0b114b,0xf9d0ff,83]]
const vec=(y,p)=>[sin(y)*cos(p),sin(p),cos(y)*cos(p)]
export function camera(a,eye,yaw,pitch,t,ping){
 const fx=1/max(.519,a*.61),fy=fx*a
 return {eye,front:vec(yaw,pitch),up:vec(yaw,pitch+PI/2),right:vec(yaw+PI/2,0),lens:[fx,fy,t,ping]}
}
export function projection(cam,x,y,z){
 const a=x-cam.eye[0],b=y-cam.eye[1],c=z-cam.eye[2],dp=v=>a*v[0]+b*v[1]+c*v[2],d=dp(cam.front)
 return [dp(cam.right)*cam.lens[0]/max(.2,d),dp(cam.up)*cam.lens[1]/max(.2,d),d]
}
import {target,home,active} from './dive.js'
import {isPod} from './atlas.js'
import {dist,angle} from './math.js'
export function ocean(canvas){
 const gl=renderer(canvas),{draw,dot}=gl
 const stream=(p,b,c,t,n=21,slack=0)=>{
   for(let i=0;i<n;i++){
     let q=i/n
     dot(mix(p.x,b.x,q),mix(p.y,b.y,q)-slack*sin(q*PI),mix(p.z,b.z,q),.13+.1*sin(q*18-t*7)**2,c,.9)
   }
 }
 function stations(g,t,low){
  const {x,y,z,yaw}=g
  const p=g.escort||target(g)
  for(const b of g.land){
    let d=dist(g,b)
    if(d>96||d<b.s*2.6&&b.name!=='gate'||b.name==='ice'&&hypot(b.x-x,b.z-z)<19)continue
    draw(b.name,b.x,b.y,b.z,b.s,b.yaw,b.flip?PI:0,b.tilt||0,t*.12,0,b.name==='ice'?b.s*.56:b.s,b.s,.28)
  }
  if(dist(g,home)<82){
    draw('harbor',0,-5,0,1.32,t*.046)
    for(let i=0;i<27;i++){
      const a=TAU*i/27+t*.44
      dot(6.1*sin(a),-2+sin(a*3+t)*.34,6.1*cos(a),.92,0x5cfaff,.64,1)
    }
    if(p.k==='O')dot(0,-.72,0,9,0x3bf9ff,.47)
  }
  for(const q of g.air)if(!q.used&&dist(g,q)<76){
    draw('breath',q.x,q.y,q.z,1.41,t*.47)
    dot(q.x,q.y,q.z,4.1,0xa4fd72,.55)
    for(let i=0;i<15;i++){
      let f=(i*.26+t*.29)%1
      dot(q.x+sin(i+t),q.y+f*9,q.z+cos(i+t),.081+.29*f,0xa4ffed,.71*(1-f),2)
    }
  }
  for(const q of [p,g.extra,g.echo]){
    if(q!==p&&(q===g.extra&&g.bonus||q===g.echo&&g.secret))continue
    if(q!==p&&(q.k===p.k||g.pingAge>11&&dist(g,q)>15))continue
    let d=dist(g,q)
    if(d>96||q.k==='O'||q.k==='A'||d<1.2)continue
    const on=isPod(q.k),c=on?0xffbf5a:q.k==='E'?0xfe7dff:0x6affe3
    if(on){
      if(g.light||g.pingAge<7)draw('pod',q.x,q.y+.15*sin(t*2),q.z,1.04,angle(q,g),0,sin(t)*.086)
      dot(q.x,q.y+1.61,q.z,1.96,c,.58+.4*sin(t*6),1)
    }else if(q.k==='J'||q.k==='G'||q.k==='K'){
      if(q.k==='K'||q===g.escort)draw('gate',q.x,q.y,q.z,1.8,q.a||0)
      if(q.k==='K')draw('beacon',q.x,q.y,q.z,1.52,t*1.2)
      for(let i=0;i<27;i++){
         let a=TAU*i/27+t*.56,r=6.9
         dot(q.x+cos(q.a||0)*r*cos(a),q.y+r*sin(a),q.z-sin(q.a||0)*r*cos(a),.53,c,.93,1)
      }
    }else if(q.k!=='V'){
      draw(q.k==='L'||q.k==='B'?'breath':'beacon',q.x,q.y,q.z,1.39,t*.71,0,.14*sin(t*1.66))
      if(q.k==='E')draw('vault',q.x,q.y+7.6,q.z,1.53,t*.1)
    }
    if(d>2)dot(q.x,q.y,q.z,4.7,c,.4)
    if(g.hold&&p===q&&'PFQMWBXTK'.includes(q.k)){
      let from={x:x+1.07*cos(yaw),y:y+.41,z:z-1.07*sin(yaw)}
      stream(from,q,0xffcf4d,t,68,q.k==='W'?0:-1.51)
      dot(q.x,q.y+.86,q.z,2.5,0xffcb65,.5+.22*sin(t*9),1)
    }
  }
  if(g.escort)draw('iris',x+2.72*cos(yaw)+3*sin(yaw),y+1.52,z-2.72*sin(yaw)+3*cos(yaw),.226,yaw,.18,.31*sin(t),.9)
  if(g.seed)dot(x,y+1.48,z,1.6,0xff71ae,.73,1)
  for(const v of g.vents){
    if(dist(g,v)>68)continue
    let hot=v.type==='hot',a=sin(g.time*1.26+v.phase)
    draw(hot?'chimney':v.type==='spore'?'lotus':'gate',v.x,-23,v.z,4.13,v.a,0,0,0,0,4,4,.43)
    let c=hot?(a>.18?0xff6635:0xffb431):v.type==='rip'?0xc854ff:0xfed046
    for(let i=0;i<(low?32:71);i++){
      let ph=(i*.315+t*(.125+.035*cos(i)))%1,u=v.rad*(.24+.71*abs(cos(i)))
      dot(v.x+u*sin(i+t*.14),ph*33-18,v.z+u*cos(i+t*.14),hot?2:.36,c,hot?.23*(1+.56*a):.73,hot?0:1)
    }
  }
  for(const h of g.danger){
    let d=dist(g,h)
    if(d>78)continue
    const threat=h.mode==='chase'||h.mode==='wind'||h.mode==='rush'
    const scale=g.region===5?1.38:1.12
    draw('needle',h.x,h.y,h.z,scale,h.yaw,0,sin(t*3)*.23,h.phase,threat?1:0,scale,scale,.75)
    dot(h.x+sin(h.yaw)*scale*2,h.y+.31,h.z+cos(h.yaw)*scale*2,threat?4:2.6,0xff2a33,threat?.77:.43)
    if(h.mode==='wind')stream(h,h.goal,0xff4343,t,28)
  }
  if(g.way){
    for(let i=0;i<5;i++){
      const r=(i+t*1.13)%5/5
      let q=mix(.21,.9,r)
      dot(mix(x,g.way.x,q),mix(y,g.way.y,q),mix(z,g.way.z,q),.21+.021*min(23,dist(g.way,g)),0x7be4ff,.81*(1-r),1)
    }
  }
  if(g.pingAge<4.1){
    let r=g.pingAge*24
    for(let i=0;i<104;i++){
      let a=i*TAU/104
      dot(g.origin.x+sin(a)*r,g.origin.y,g.origin.z+cos(a)*r,.33+.017*r,0x84ffff,.48*(1-r/102))
    }
  }
  // Watchers and fixed landmarks at the heart of each chart.
  for(const q of g.path){
    let d=dist(g,q)
    if(d>92)continue
    const j=g.path.indexOf(q),s=j%2?1:-1
    let X=q.x+29*cos(q.a)*s,Z=q.z-29*sin(q.a)*s
    if(g.region===0&&j>0)draw('frond',X,-7,Z,4.3,q.a,0,s*.37)
    if(g.region===1)draw('ribs',X,-19,Z,2.44,q.a)
    if(g.region===2)draw('vault',X,24,Z,2.27,q.a+t*.12)
    if(g.region===4){
      draw('lace',X,4+sin(t+j)*2.6,Z,1.92,t*.18,0,0,j)
      draw('lotus',X,-21,Z,6.13,t*.06)
      dot(X,-9,Z,11,0xfa6d99,.34)
    }
    if(g.region===3){
      draw('chimney',X,-23,Z,6.3,q.a)
      for(let i=0;i<18;i++){
        const f=(t*.22+i*.17)%1
        dot(X+3*cos(i+t),f*27-8,Z+3*sin(i+t),3.7+3*f,0xfb5734,.39*(1-f))
      }
    }
    if(g.region===5&&hypot(X-x,Z-z)>27)draw('ice',X,-24,Z,2.68,q.a)
    if((g.region===6||g.region===7)&&hypot(X-x,Z-z)>25)draw('vault',X,18,Z,2.08,t*.25,0,s*.42)
  }
  if(g.apparition>0){
    const q=g.apex,a=q.a,f=1-g.apparition/15
    let side=f*114-59
    let X=q.x+sin(a)*36+cos(a)*side,Z=q.z+cos(a)*36-sin(a)*side
    draw(g.region===4?'lace':'iris',X,10+sin(t),Z,g.region===7?2.92:2.24,a+PI*.5,.13,.21*sin(t))
  }
 }
 function render(g,t,title=false,low=false,still=false){
  let {x,y,z,yaw,pitch,speed,bank,region,light}=g
  let a=canvas.width/canvas.height
  let D=title?(a<1?10:7):max(7.2,12.7-5.25*a)
  let bob=still?0:sin(t*2)*.092
  let py=yaw,pp=pitch*.64
  if(title){py=-.56+.115*sin(t*.29);pp=.035; yaw=.22; pitch=.085;bank=-.23+.09*sin(t)}
  const end=g.finale?.choice,age=end?min(8.5,g.finale.age):0,u=age/8.5
  if(end){
    const s=u*u*(3-2*u)
    if(end==='harbor'){
      D+=s*4;py=-.36+.79*s;pp=-.03+s*.14;bank=-.21+s*.44;yaw=.24-.42*s
    }else if(end==='crossing'){
      D+=2.4*sin(u*PI);py=.11*cos(u*PI);pp=.038;bank=.29*sin(7*u);yaw=-.13*cos(PI*u);speed=6.7
    }else{
      D+=s*3;py=.21-.51*s;pp=.06+.21*s;bank=.22-.48*s;yaw=py-.36
    }
    pitch=pp+.04
  }
  const f=vec(yaw,pitch)
  let cam=camera(a,[x-D*sin(py)*cos(pp),y+(title?1.6:a>1?2.15:2.52)-D*sin(pp),z-D*cos(py)*cos(pp)],py,pp+(title?.081:-.038),t,24*(g.pingAge??100))
  if(title&&a>1&&!end){
     cam.eye[0]-=cam.right[0]*D*.22;cam.eye[2]-=cam.right[2]*D*.22
  }
  if(!title&&!still){
    const q=g.escort||target(g)
    // Ease alongside a pod to expose the winch line and the pilot's visor.
    if('PMFQWBXTK'.includes(q.k)){
      let u=clamp((26-dist(g,q))/16)
      let w=u*u*(3-2*u)
      cam.eye[0]+=cam.right[0]*w*2.15;cam.eye[2]+=cam.right[2]*w*2.15
      cam.eye[1]+=w*1.06
      let a=py-.15*w,b=pp-.038-.092*w
      cam.front=vec(a,b);cam.right=vec(a+PI/2,0);cam.up=vec(a,b+PI/2)
    }
  }
  let [sky,base,depth,tint,reach]=palettes[region]
  if(end==='harbor'){sky=0xffd090;base=0x138f84;depth=0x092a45}
  if(end==='crossing'){sky=0xd2faff;base=0x1859ae;depth=0x050c31;reach=115}
  if(end==='chorus'){sky=0xffadcf;base=0x6037a6;depth=0x170930}
  let torch=rgb(tint).map(v=>.12+v*1.05)
  const trim=rgb([0xffb330,0x94f0cb,0xff7663,0xffe5ba,0xf982ce,0x88affe][g.rig||0])
  gl.begin(cam,{boat:[x,y,z],origin:g.origin?[g.origin.x,g.origin.y,g.origin.z]:[0,0,0],beam:f,top:rgb(sky),water:rgb(base),deep:rgb(depth),torch,trim,key:vec(-.34,.53),fog:[reach,light?1:0,still?0:1,g.alert||0]},low)
  const rnd=random(362)
  // Chipped limestone shelves and volcanic chimneys
  const U=region%4
  let opening=title||!g.id&&z<42&&abs(x)<40
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    let ix=Math.round(x/24)+i,iz=Math.round(z/24)+j
    const q=random((ix*748027)^((iz+724)*393241))
    let h=q()*3
    draw(region===3?'basalt':'crag',ix*24,-44+h,iz*24,24,q()*6,0,0,0,0,16,25,.8)
  }
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
    let ix=Math.round(x/13)+i,iz=Math.round(z/13)+j
    const q=random((ix*948277)^((iz+834)*193241)^5146)
    let X=ix*13+(q()-.5)*12,Z=iz*13+(q()-.5)*12
    if(opening&&Z>-18&&Z<37&&abs(X)<(title?28:21))continue
    let d=hypot(X-x,Z-z),h=-24+q()*3
    if(d>67)continue
    draw(U===3?'basalt':'reef',X,h-8,Z,6+q()*5,q()*6,0,0,0,0,q()*7+9,8,.61)
    if(d>(low?32:51)||d<6&&y<6)continue
    if(region!==5||d>24&&q()<.39)draw(['kelp','fan','ribbon','chimney','lotus','ice','ribbon','frond'][region],X,h,Z,1+q()*.85,q()*6,0,0,q()*4,0,1+q()*1.43,1.21,.63)
    if(d<(low?22:35))draw(q()<.51?'lotus':'fan',X+1,h+4,Z+1,1.9,q()*6,0,0,q()*4)
  }
  for(const b of g.rocks||[]){
    if(end)continue
    let d=hypot(b.x-x,b.z-z)
    if(d>126||d<b.r+1.52||opening&&b.z<36&&b.z>-19&&abs(b.x)<32)continue
    if(title&&Math.abs(b.x*cos(py)-b.z*sin(py))<14)continue
    if(hypot(b.x-cam.eye[0],b.z-cam.eye[2])<b.r+2.6)continue
    let X=b.x,Z=b.z,h=b.h
    draw(U===3?'basalt':'crag',X,-30,Z,b.r,b.a,0,0,0,0,(h+30)/(U===3?.867:1.163),b.r,.87)
    if(d<77){
      if(U===3)draw('crag',X,h-6,Z,b.r*.87,b.a,0,0,0,0,4.6,b.r*.78,.94)
      if(region!==5||d>22)draw(['kelp','fan','spire','chimney','lotus','ice','ribbon','frond'][region],X,h-1.6,Z,b.r*(region===5?.11:.36),b.a,0,0,b.a,0,b.r*(region===5?.13:.36),b.r*(region===5?.11:.36),.3)
      if(d<51){
        draw('fan',X+b.r*.43,h-2.35,Z,2.22,b.a)
        draw('lotus',X-b.r*.38,h-2.4,Z,2.61,b.a)
      }
    }
  }
  // Schools swim independently around the local shoals.
  for(let j=0;j<(low?5:11);j++){
    const ang=t*(region===4?.32:region===5?.09:.16)+j*2
    let X=sin(ang)*16+j*29.22,Z=j*19.21+cos(ang)*12
    X+=Math.round((x-X)/93)*93;Z+=Math.round((z-Z)/93)*93
    for(let k=0;k<(low?7:12);k++){
       let X1=X+rnd()*10,Y=sin(j*7.34)*10+rnd()*4+sin(t*2+k)*.56,Z1=Z+rnd()*9
       let scatter=clamp(1-hypot(X1-x,Y-y,Z1-z)/9)+clamp(1-(g.pingAge||0)*.26)*.49
       const q=k*2.39+j
       if(region===4&&g.light){Y+=sin(k+ang*5)*3;X1=mix(X1,x,.23)}
       draw(['dart','koi','moth'][(j+region)%3],X1+sin(q)*scatter*4,Y+cos(q)*scatter*3,Z1+cos(q)*scatter*4,.44+rnd()*.67,ang+PI/2+scatter*sin(q),.23*cos(t*2+k),sin(k+t)*.26,k)
    }
  }
  if(opening&&(!end||end==='harbor')){
    // Near foreground fronds frame the harbor but leave a lane for Iris.
    for(const s of [-1,1]){
      let a=title?py:0
      for(let i=0;i<3;i++){
        const X=s*((canvas.width>canvas.height?16:10.5)+i*4),Z=i*5+2
        let A=X*cos(a)+Z*sin(a),B=-X*sin(a)+Z*cos(a)
        draw('kelp',A,-23,B,2.04,i,0,0,i*1.4,0,1.67+.37*i,1.8)
        draw('fan',A,-18,B,2.2,i*.41)
      }
    }
  }
  for(let j=0;j<(low?4:9);j++){
    let X=sin(j*26.42+t*.03)*36,Z=cos(j*18.71+t*.085)*37,Y=sin(t*.26+j*2.81)*13
    X+=Math.round((x-X)/80)*80;Z+=Math.round((z-Z)/80)*80
    if(hypot(X-x,Y-y,Z-z)<7)continue
    draw('veil',X,Y,Z,.61+rnd()*.72,0,0,sin(j+t)*.18,j);dot(X,Y,Z,3.6,0xd240fe,.22)
  }
  if(!title&&g.path)stations(g,t,low)
  let life=g.reveal??100
  if(end==='harbor'){
    // A mast has taken root inside the old docking collar.
    draw('harbor',0,-7,16,1.76,.4)
    draw('beacon',0,9,16,1.37,t*.39)
    for(let i=0;i<7;i++){
       const q=i*2.39,r=i*.61
       draw(i%3?'ribbon':'kelp',cos(q)*r,-7,sin(q)*r+16,.62,q,0,.1*sin(q),i,0,i%3?1.74:.88)
       draw('lotus',cos(q)*r,i*1.83-5,sin(q)*r+16,1.29,q)
    }
    dot(0,9,16,6,0xffe354,.61+.17*sin(t*3))
    for(const sign of [-1,1]){
      draw('iris',sign*(4.26+.67*sin(age)),1.96+sin(t+sign)*.79,4.63+cos(t+sign)*1.23,.257,.29*sin(t*.83+sign),.11,sign*.28*sin(t),sign)
      for(let j=0;j<8;j++){
        let X=sign*(7.1+sin(j*1.34)*3.2),Z=11+j*1.62
        draw(j%2?'fan':'lotus',X,-6+sin(j)*1.67,Z,1.76,t*.11+j)
      }
    }
  }else if(end==='crossing'){
    // Follow Iris's towline out through a succession of folding arches.
    let lead={x:.78*sin(7*u),y:5.8+.74*sin(6*u),z:22+u*8}
    draw('iris',lead.x,lead.y,lead.z,.89,.14*cos(u*7),.08,.24*sin(u*7))
    stream({x:0,y:0,z:1.6},{...lead,y:lead.y-1.33,z:lead.z+5.7},0xffd98a,t,96,.79)
    for(let i=0;i<6;i++){
      let Z=14+i*19-74*u*u
      if(Z<-10)continue
      draw('gate',0,2,Z,1.97,0,0,i+t*(i%2?.16:-.17))
      for(let j=0;j<24;j++){
        let q=j*TAU/24+t*.18
        dot(11.7*cos(q),2+11.7*sin(q),Z,1.51,0x82fcff,.83,1)
      }
    }
    for(let i=0;i<105;i++){
      let q=i*2.39,R=5+i%7,Z=(i*.773+162-154*u*u)%43-9
      stream({x:R*cos(q),y:R*sin(q),z:Z},{x:R*cos(q),y:R*sin(q),z:Z+u*2},0x8befff,t,6)
    }
    dot(0,7,60,10+u**5*89,0xffefab,.4+u**4*3)
  }else if(end==='chorus'){
    // Calling by name lights a succession of inverted towers from below.
    for(let j=0;j<13;j++){
       const side=j%2?1:-1, X=j===12?0:side*(12+(j%5)*3),Z=18+j*3.22
       const Y=9+sin(j*3.7)*5,s=1.35+j*.067,w=clamp(u*2.1-j*.077)
       draw('spire',X,Y+14*s,Z,s,j,PI)
       draw('vault',X,Y+11*s,Z,.62+s*.22,t*.05+j)
       for(let i=0;i<42;i++){
         const a=i*2.39
         dot(X+s*1.4*cos(a),Y+i*.53,Z+s*1.4*sin(a),.27+.79*w,0xffc451,w*.56,1)
       }
       dot(X,Y+3,Z,8,0xff952b,w*.34)
    }
    draw('iris',16-34*u,5+u*3,16+sin(t)*1.85,1.06,-1.39,.17,.21*sin(t))
    for(let i=0;i<g.finale.names;i++){
      const v=clamp(1.83*u-i/g.finale.names),q=i*2.39+t*.33
      const R=2+v*11,X=cos(q)*R,Y=v*24-1,Z=sin(q)*R+1+v*21
      dot(X,Y,Z,.79,0xffbe43,.83*sin(v*PI),1)
      dot(X,Y,Z,2.32,0xff9224,.17*sin(v*PI))
    }
  }else if(title||life<10){
    let u=title?.45+.05*sin(t*.39):life/7
    let F=title?29:36-15*sin(u*PI)
    let side=title?(a>1?1:-5.8):(u-.52)*72
    let axis=title?py:0
    let X=sin(axis)*F+cos(axis)*side,Z=cos(axis)*F-sin(axis)*side,H=(title?8:4.33)+sin(t*.94)*1.09
    let Y=axis+(title?1.853+.207*sin(t*.54):1.86+.58*cos(u*PI))
    draw('iris',X,H,Z,title?1.83:1.82,Y,.12,.24*sin(t*.82),.16)
    if(!title)for(let s of [-1,1])dot(X+sin(Y)*6.7+s*cos(Y)*3.64,H+1.4,Z+cos(Y)*6.7-s*sin(Y)*3.64,3,0xffc56a,.36)
  }
  draw('kestrel',x,y+bob,z,1,yaw,pitch,bank||0,0,speed/7)
  for(const s of [-1,1]){
    const wing=s*1.035*cos(bank)-.01*sin(bank),v=s*1.035*sin(bank)+.01*cos(bank),deep=-1.61*cos(pitch)-v*sin(pitch)
    const X=x+wing*cos(yaw)+deep*sin(yaw),Y=y+bob+v*cos(pitch)-1.61*sin(pitch),Z=z-wing*sin(yaw)+deep*cos(yaw)
    dot(X,Y,Z,.96,0x29ffff,.56)
    dot(X,Y,Z,.41,0x9fffff,.62,1)
    for(let i=0;i<13;i++){
      let e=(i/13+t*1.11)%1,v=e*(1.6+.46*speed)
      dot(X-v*f[0]+e*.12*sin(i),Y+e*e*.45-v*f[1],Z-v*f[2],.091+.192*(1-e),0x37dcff,(1-e)*.28,i%2?2:0)
    }
    if(light){
      let X=x+s*1.035*cos(yaw),Z=z-s*1.035*sin(yaw)
      for(let i=0;i<14;i++){
        let r=1.23+i*.85
        dot(X+f[0]*r,y+bob+f[1]*r,Z+f[2]*r,.28+r*.233,0xcaffd3,.105-i*.006)
      }
    }
  }
  // Dust grains and tiny larvae, fixed in world space.
  const wrap=d=>d-50*Math.floor((d+25)/50)
  for(let i=0;i<(low?380:860);i++){
    let A=wrap(rnd()*50-x+sin(t*.93+i)*.22),B=wrap(rnd()*50-y+t*(.18+rnd()*.29)),C=wrap(rnd()*50-z)
    dot(A+x,B+y,C+z,.025+rnd()**4*.16,i%11===0?0xffca6f:0x70fdfd,.64*(1-max(abs(A),abs(B),abs(C))*.04),1)
  }
  gl.flush()
  return cam
 }
 return {render,stats:gl.stats}
}
