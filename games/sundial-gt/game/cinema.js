import {wrap,clamp,mix,smooth,height,nearBlocks,separation,gates,TAU} from './island.js'
import {Mesh,add,axes,pose,local,point,tint,blend,dot,sub,norm,identity,WHITE} from './mesh.js'
import {awning} from './province.js'
import {vehicle} from './coupe.js'
import {cableway,routeMarkers} from './wayfinding.js'
import {living} from './living.js'
import {windClock} from './observatory.js'
import {underCover} from './passages.js'
import {trails} from './trails.js'
export function camera(g,aspect,mode='drive',extra=0){
 const narrow=clamp((1.05-aspect)/.63),tall=clamp((.47-aspect)*13,0,2.8)
 let scale=.92-.27*narrow-.076*clamp(g.speed/34)
 let back=7.35+narrow*1.83+tall+g.speed*.027,up=2.68+narrow*.66,angle=g.cam,place=aspect>1.16?.563:.61,view=g,pan=0
 if(g.race){place+=.012;up-=.17;back+=.18}
 if(g.run?.id==='ashfall'&&g.run.stage!=='go'){
  // Show the eruption over the car's left shoulder before turning down
  // the escape road. The driving camera is settled before the green light.
  const k=g.run.stage==='ready'?1:smooth((g.run.count-.18)/1.04)
  angle+=wrap(2.26+.456*narrow-angle)*k
  place=mix(place,.675,k);scale=mix(scale,.415-.051*narrow,k)
  up=mix(up,1.11,k);back=mix(back,7.64,k)
 }
 if(g.run?.id==='express'||g.run?.id==='summit'){
  const hill=g.run.id==='summit'
  const u=(1-narrow*.85)*(1-smooth((g.t-(hill?8:4.5))/3.4))
  scale=mix(scale,hill?.604:.674,u);place=mix(place,hill?.702:.652,u)
  back=mix(back,10,u);up=mix(up,2.89,u)
 }
 if(g.sky&&g.outcome==='pass'){
  // Swing out over the sorting office so the driver can see all thirteen
  // beacons relit around the clock. Keep both vehicles low in the frame.
  const k=smooth((g.finalHold-.12)/4.24)
  angle+=wrap(2.18-angle)*k
  back=mix(back,73+13*narrow,k)
  up=mix(up,45,k)
  scale=mix(scale,.83-.17*narrow,k)
  place=mix(place,.738,k)
 }
 if(g.airCam){
   // Ease back and show the landing zone and displaced shadow under the car.
   back+=g.airCam*1.85;up+=g.airCam*.78
   place-=g.airCam*.074
   angle+=g.airCam*.115
 }
 if(g.activity==='free'&&(g.signal||g.liftoff)){
  const k=(1-narrow*.6)*(g.signal?smooth((g.t-g.signal.from)/1.8):1-smooth((g.t-g.liftoff.at-1.5)/2))
  place+=.092*k;scale*=1-.128*k;back+=.72*k
 }
 // A gentle change of lens through the clearings leaves the tall landmarks
 // in frame on a wide phone without swinging the camera away from the road.
 let vista=0
 if(!g.finale&&g.z< -154&&g.z> -269){
  for(const {hideaway:[x,z]} of trails){
    const d=(g.x-x)**2+(g.z-z)**2
    if(d<41*41)vista=smooth((41-Math.sqrt(d))/25)
  }
  vista*=1-.78*narrow
  scale*=1-.21*vista;place+=.092*vista;back+=.73*vista
 }
 let intro=mode==='start'?1:mode==='cover'?.925:mode==='intro'?1-smooth(g.t/1.84):0
 if(intro){
   angle+=intro*((mode==='cover'?.585:.402)+.046*Math.sin(extra*.48));back-=intro*(1.51-narrow*.63)
   up-=intro*1.14;place-=.023*intro;scale-=intro*.053
 }
 if(g.finale){
   let t=g.finale
   if(t<2.36&&g.highlight.length>2){
    let u=clamp(t/2.36),r=smooth(u*.42)*.27+u*.875
    let a=clamp(r)*(g.highlight.length-1),i=Math.floor(a),p=g.highlight[i],q=g.highlight[Math.min(i+1,g.highlight.length-1)]
    view={...g,...p,phase:1,finale:0};for(let key of ['x','y','z','pitch','roll','steer','slope','lean','spring'])view[key]=mix(p[key],q[key],a-i)
    for(let key of ['a','spin'])view[key]=p[key]+wrap(q[key]-p[key])*(a-i)
    angle=view.a-.86+.82*u;back=7.8+tall+2.3*narrow;up=1.7+1.28*u;place=.636;scale=.91-.247*narrow
   }else{
    // Fit both the car and lantern to the safe vertical window on every aspect.
    let a=smooth((t-2.36)/3.92),dir=Math.atan2(342-g.x,163-g.z),d=Math.hypot(342-g.x,163-g.z)
    angle=dir-.115+.206*a;back=12+tall+7*a+3*narrow;up=6.2+7.6*a
    let eye=[g.x-Math.sin(angle)*back,g.y+up,g.z-Math.cos(angle)*back]
    let low=Math.atan2(.65-up,back),high=Math.atan2(height(342,163)+40.77-eye[1],d+back)
    const pitch=(low+high)/2
    let cam=axes(eye,angle-.035*(1-a),pitch,aspect,.223/Math.tan((high-low)/2))
    cam.view=g;cam.glow=clamp((t-2.36)*1.6);cam.intro=0
    return cam
   }
 }
 if(mode==='start'){
  if(aspect>1){
   // Leave the left third of the view clear for the launch controls.
   angle=g.cam+.48+.09*Math.sin(extra*.12)
   scale=.85;back=5.38;up=1.49;place=.63
   pan=-Math.atan(.154*Math.min(2.35,aspect)/scale)
  }else{place=.62;back=8.5+tall*.6;up=1.95;scale=.65}
 }
 if(mode==='cover'){place=.70;up=1.65;scale=.81;back=6.38;pan=-.024}
 let dx=Math.sin(angle),dz=Math.cos(angle)
 let cx=view.x,cz=view.z,cy=view.y
 let grade=clamp(view.slope*Math.cos(angle-view.a)+view.lean*Math.sin(angle-view.a),-.3,.3)
 if(!g.finale)grade=mix(grade,g.camRise,g.offroad>=0||g.air?.92:.66)
 if(g.offroad>=0||g.air)grade=clamp(grade,-.19,.125)
 let rise=up-grade*back
 if(vista)rise=mix(rise,up-.38,vista*.68)
 // Lift the boom above slopes and occluders. Fade nearby foliage on the line of sight.
 let safe=back
 for(let d=.95;d<=back+.41;d+=.42){
  let x=cx-d*dx,z=cz-d*dz
  rise=Math.max(rise,(height(x,z,g.sky)-cy+.39)*back/d)
  if(g.sky)continue
  if(d<1.1)continue
  for(let o of nearBlocks(x,z))if(o.tag!=='tree'&&o.tag!=='rail'&&separation(x,z,o)[2]<.42){safe=Math.min(safe,d-.45);break}
  if(safe<back)break
 }
 let shake=g.rumble*Math.sin(g.t*72)
 if(safe<back){
  const squeezed=smooth((back-safe)/4)
  back=Math.max(.86,safe);rise=Math.max(rise,up+squeezed*(3+narrow*1.8))
  place=mix(place,.535,squeezed);scale*=1-.14*squeezed
 }
 const eye=[cx-dx*back,cy+rise+shake*.096+view.spring*.13,cz-dz*back]
 const pitch=Math.atan2(cy+.66-eye[1],back)+Math.atan((place-.5)/scale)
 const cam=axes(eye,angle+pan+shake*.008,pitch,aspect,scale)
 cam.tunnel=underCover(g.x,g.z)
 cam.view=view;cam.intro=intro;cam.glow=g.finale?smooth((g.finale-1.5)/2):0
 return cam
}
// The panorama supplies the daytime clouds. Layer a sun or moon, tinted
// cloud banks and a direction-locked star field as conditions change.
function atmosphere(c,w,h,cam,f,horizon,t){
 const {night=0,sunset=0,rain=0,fog=0,lightning=0,hour=14}=cam.view.climate||{}
 const magic=cam.view.sky
 const mist=Math.max(rain,fog)
 if(!(night||sunset||mist||magic))return
 c.save()
 const wash=(colors,alpha)=>{
  if(!alpha)return
  c.globalAlpha=alpha
  const grad=c.createLinearGradient(0,horizon-f*.65,0,horizon)
  colors.forEach((v,i)=>grad.addColorStop([0,.47,.8,1][i],v))
  c.fillStyle=grad;c.fillRect(0,0,w,h)
 }
 wash(['#17295d','#984573','#f47459','#ffc975'],sunset*.86)
 wash(['#050b23','#0a1640','#1c3166','#68518a'],night*.977)
 if(magic)wash(['#131640','#502476','#bf5697','#ffae65'],.86)
 if(night>.06||magic){
  c.globalAlpha=(magic?.82:night)*(1-mist*.86)
  for(let j=0;j<593;j++){
   const a=TAU*(.61803*j%1),v=.04+((j*37)%109)*.008
   const d=wrap(a-cam.a)
   if(Math.abs(d)>1.42)continue
   const x=w*.5+f*Math.tan(d),y=horizon-f*v/Math.cos(d)
   if(x<0||y<0||x>w||y>h)continue
   c.fillStyle=j%4?'#fff2d8':'#a2cfff'
   const size=.63+.46*Math.sin(j+t*.7)+(j%11===0?1.05:.33)
   c.fillRect(x,y,size,size)
  }
 }
 if(magic){
  c.globalCompositeOperation='screen'
  for(let j=0;j<3;j++){
   const glow=c.createLinearGradient(0,horizon-f*.65,0,horizon)
   glow.addColorStop(0,'#927cff00');glow.addColorStop(.55,j===1?'#46daca85':'#df6adb60');glow.addColorStop(1,'#fee27000')
   c.globalAlpha=.52;c.fillStyle=glow;c.beginPath()
   for(let x=-10;x<w+12;x+=7){
    const a=cam.a+Math.atan((x-w*.5)/f)
    c.lineTo(x,horizon-f*(.26+.069*j+.071*Math.sin(a*6+t*.17+j*.6)+.043*Math.sin(a*9+t*.32)))
   }
   c.lineTo(w+10,0);c.lineTo(-10,0);c.fill()
  }
  c.globalCompositeOperation='source-over'
 }
 const moon=night>.55,angle=magic?-2.36:moon?1.32+(hour-23)*.15:hour<12?1.12:-1.14
 const aim=wrap(angle-cam.a)
 if(Math.abs(aim)<1.48){
  const X=w*.5+Math.tan(aim)*f,Y=horizon-f*(magic?.238:moon?.31:.12)/Math.cos(aim)
  const R=f*(magic?.091:moon?.043:.052)
  const halo=c.createRadialGradient(X,Y,0,X,Y,R*6)
  const tone=moon?'#9ae0ff':'#ffab51'
  halo.addColorStop(0,tone+'d0');halo.addColorStop(.28,tone+'5b');halo.addColorStop(1,tone+'00')
  c.globalAlpha=clamp(magic?1:Math.max(night,sunset))*(1-mist*.9)
  c.fillStyle=halo;c.fillRect(X-R*6,Y-R*6,R*12,R*12)
  c.fillStyle=moon?'#ecfeff':'#ffedb8';c.beginPath();c.arc(X,Y,R,0,TAU);c.fill()
  if(magic)for(let j=0;j<13;j++){
   const a=j*TAU/13
   c.beginPath();c.moveTo(X+R*1.18*Math.sin(a),Y+R*1.18*Math.cos(a))
   c.lineTo(X+R*1.37*Math.sin(a),Y+R*1.37*Math.cos(a))
   c.strokeStyle='#ffebaf';c.lineWidth=1.9;c.stroke()
  }
 }
 wash(['#243353','#445b76','#8797a9','#adbac6'],mist*(1-night*.53)*.94)
 if(mist){
  c.globalAlpha=mist*(night?.11:.4)
  for(let j=0;j<12;j++){
   const a=wrap(cam.a+t*.008+j*2.4)
   if(Math.abs(a)>1.43)continue
   const X=w*.5-f*Math.tan(a),Y=horizon-f*(.23+.16*Math.sin(j))
   const grad=c.createRadialGradient(X,Y,0,X,Y,f*.32)
   grad.addColorStop(0,'#20384c');grad.addColorStop(1,'#45627d00')
   c.fillStyle=grad;c.fillRect(X-f*.33,Y-f*.33,.66*f,.66*f)
  }
 }
 if(lightning>0){
  c.globalAlpha=lightning*.57;c.fillStyle='#e1edff';c.fillRect(0,0,w,h)
 }
 c.restore()
}
export function sky(c,w,h,cam,pano,t){
 const f=h*cam.scale,horizon=h*.5+f*Math.tan(cam.p),r=f*TAU,x=w*.5-r*(.5+cam.a/TAU)
 c.fillStyle='#114690';c.fillRect(0,0,w,h)
 c.fillStyle='#ffcc98';c.fillRect(0,horizon-1,w,h)
 for(let b=-1;b<2;b++)c.drawImage(pano,x+r*b,horizon-f, r+1,f*768/652)
 atmosphere(c,w,h,cam,f,horizon,t)
 if(cam.view.sky||cam.view.climate?.night>.36||cam.view.climate?.rain>.52)return
 const wind=Math.sin(t*.147)*.19
 for(let j=0;j<14;j++){
   let a=-.08+j*.043+wind+.1*Math.sin(j*11),p=point(cam,add(cam.eye,[Math.sin(a),.13+.11*Math.cos(j*.7)+.024*Math.cos(t*.4+j),Math.cos(a)]))
   if(!p)continue
   let X=p[0]*w,Y=p[1]*h,k=f*(.003+j%5*.0014),flap=Math.sin(t*3.1+j*4)*.55
   c.strokeStyle='#674457';c.lineWidth=Math.max(1,k*.165);c.beginPath();c.moveTo(X-k,Y+k*flap);c.quadraticCurveTo(X-.3*k,Y-.52*k,X,Y);c.quadraticCurveTo(X+.3*k,Y-.52*k,X+k,Y+k*flap);c.stroke()
 }
}
export function visible(cam,t,range,margin=44){
 let x=t.x-cam.eye[0],z=t.z-cam.eye[2],s=x*cam.r[0]+z*cam.r[2],d=z*cam.r[0]-x*cam.r[2]
 return d>=-margin&&d<range&&Math.abs(s)<margin+Math.max(0,d+margin)*cam.aspect/(2*cam.scale)&&x*x+z*z<range*range
}
function plume(m,x,y,z,r,h,color,cam,kind=9,alpha=1){
 let X=cam.r[0]*r,Z=cam.r[2]*r
 m.quad([x-X,y-h,z-Z],[x+X,y-h,z+Z],[x+X,y+h,z+Z],[x-X,y+h,z-Z],color,kind+alpha*.1)
}
function foliage(m,cam,o,d,t){
 let {x,z,y,i,w,h,light}=o
 if(d<18){
  let s=(x-cam.eye[0])*cam.r[0]+(z-cam.eye[2])*cam.r[2],f=(z-cam.eye[2])*cam.r[0]-(x-cam.eye[0])*cam.r[2]
  if(f<10&&Math.abs(s)<w*.36+1.3)return
 }
 let X=cam.r[0]*w*.5,Z=cam.r[2]*w*.5,V=h*.014*Math.sin(t*1.8+z)
 m.quad([x-X,y,z-Z],[x+X,y,z+Z],[x+X+V,y+h,z+Z],[x-X+V,y+h,z-Z],tint(WHITE,light*.87),6,awning(i,o.flip),tint(WHITE,light*1.12))
}
function balloons(m,t,cam,positions){
 for(let [x,y,z,r,b] of positions||[[351,61,68,12,0],[210,81,115,7,1],[-199,106,-97,15,1],[-38,128,206,10,0],[12,63,-330,11,0]]){
  x+=Math.sin(t*.045+b)*18;y+=Math.cos(t*.23+z)*2
  if(!visible(cam,{x,z},900,r*2))continue
  let P=(i,a)=>[x+r*Math.sin(i*TAU/16)*Math.sin(a),y+r*(1.14*Math.cos(a)-Math.max(0,a-2.1)*.44),z+r*Math.cos(i*TAU/16)*Math.sin(a)]
  for(let i=0;i<16;i++)for(let j=0;j<6;j++){
   let a=j*.48,c=(i%2?b?'2ba2a6':'fc4e2c':'fff3c0')
   m.quad(P(i,a),P(i+1,a),P(i+1,a+.48),P(i,a+.48),tint(c,.89+.21*Math.sin(i*.39)+.08*Math.cos(a)))
  }
  m.box(x,y-1.99*r,z,r*.34,r*.28,r*.3,'64394a')
  for(let i of [0,4,8,12])m.rod(P(i,2.88),[x,y-1.99*r,z],.066,'72493b')
 }
}
function life(m,cam,world,t,g){
 for(let [x,y,z] of world.mills){
   if(!visible(cam,{x,z},510,15))continue
   for(let j=0;j<6;j++){
    let a=t*.45+j*TAU/6+x
    let P=(r,k)=>[x+Math.cos(a)*r-Math.sin(a)*k,y+Math.sin(a)*r+Math.cos(a)*k,z]
    m.rod(P(0,0),P(12.7,0),.134,'442535')
    m.quad(P(1,.17),P(11.9,.17),P(11.5,3.45),P(4,1.2),'fff6db')
    m.quad(P(11.25,.18),P(11.9,.18),P(11.5,3.45),P(10.77,3.22),'f44824')
   }
 }
 balloons(m,t,cam)
 for(let i=0;i<18;i++){
  let a=i*TAU/18+t*.004,r=548+42*Math.cos(i*4.1),x=Math.sin(a)*r,z=Math.cos(a)*r,k=1.2+.44*Math.cos(i)
  if(!visible(cam,{x,z},1060,14))continue
  m.box(x,.55,z,3,1.7,11,'854143');m.post(x,.4,z,.11,17*k,'4e3c45',5)
  m.tri([x,3,z],[x,16.7*k,z],[x+4,3,z+8],'fff5da');m.tri([x,2.4,z-7],[x,2.4,z-1],[x,14*k,z-1],i%2?'fff2bb':'e85736')
 }
 let ly=height(342,163)+40.83
 m.post(342,ly-.9,163,2.79,1.8,'ffffe8',12,2.79,5)
}
function festival(m,g,t){
 if(!g.rally||g.finale)return
 let j=g.phase,[x,z,a]=gates[j],y=height(x,z),c=Math.cos(a),s=Math.sin(a),col=j===1?'36ffea':'ffb222'
 if(j<2){
  const p=(a,r)=>[x+c*r*Math.cos(a),y+.21+Math.sin(a)*r,z-s*r*Math.cos(a)]
  for(let i=0;i<40;i++){
   let a=i*Math.PI/40,b=a+Math.PI/40
   m.quad(p(a,10.15),p(b,10.15),p(b,10.74),p(a,10.74),i%5?col:'fffbc5',5)
   m.quad(p(a,10.03),p(b,10.03),p(b,10.15),p(a,10.15),'fffdeb',5)
  }
 }else{
  let p=(a,r)=>{let X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;return [X,height(X,Z)+.064,Z]}
  for(let i=0;i<76;i++){
   let a=i*TAU/76,b=(i+1)*TAU/76
   m.quad(p(a,10.36),p(b,10.36),p(b,10.95),p(a,10.95),g.ready?'68ffcf':col,5)
   if(i%4===0)m.post(...p(a,11),.099,1.06+.44*Math.sin(t*3+a),col,5,.112,5)
  }
 }
}
function trace(m,g,cam){
 const gap=g.lift||0
 let root=pose(g.x-.81*gap,g.y,g.z-.38*gap,g.a,g.slope,g.lean)
 const P=(x,z)=>{let v=local(root,x,0,z);v[1]=g.showroom?g.y+.025:height(v[0],v[2],g.sky)+.13;return v}
 for(let j=-3;j<3;j++)for(let i=-2;i<2;i++){
   let p=(a,b)=>P(.85*a-.16,.98*b-.12)
   let uv=(a,b)=>[a/4+.5,b/6+.5]
   m.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),'130c20',8+.05*clamp(gap/3),[uv(i,j),uv(i+1,j),uv(i+1,j+1),uv(i,j+1)])
 }
 // Tight wheel contact patches and the long, displaced sun shadow.
 if(!g.air)for(let b of [-1,1])for(let d of [-1,1]){
   let x=.86*b,z=d*1.29
   m.quad(P(x-.26,z-.49),P(x+.26,z-.49),P(x+.26,z+.49),P(x-.26,z+.49),'0b0913',8)
 }
 let x0=-.71*Math.cos(g.a)+.4*Math.sin(g.a),z0=-.4*Math.cos(g.a)-.71*Math.sin(g.a)
 if(!g.air)m.quad(P(-1.69+x0,-2.91+z0),P(1.69+x0,-2.91+z0),P(1.69+x0,2.91+z0),P(-1.69+x0,2.91+z0),'211332',8)
 for(let [a,b,x,z,t,k] of g.skids){
  let v=[x,0,-z];m.quad(add(a,v),add(a,v,-1),add(b,v,-1),add(b,v),k?'784433':'261f30',12+clamp((g.t-t)/7)*.1)
 }
}
function fx(m,g,cam,t){
 for(let p of g.puffs)plume(m,p.x,p.y,p.z,.31+p.time*.73,.28+p.time*.78,p.kind?'ffc77c':'f7dbcb',cam,9,(1-p.time)*.31)
 let ly=height(342,163)+40.77
 const strength=Math.pow(Math.cos(t*1.8),8)
 plume(m,342,ly,160,6+strength*8,5,'fff794',cam,10,.45+strength*.55)
 if(g.rally&&g.phase<3&&!g.finale){
  let [x,z]=gates[g.phase],y=height(x,z)
  plume(m,x,y+7,z,3.5,19,g.phase===1?'57ffdd':'ffbf54',cam,10,.56)
 }
 for(let p of g.shards)plume(m,p.x,p.y,p.z,.167,.21,p.hot?'ffdc5a':'ff6030',cam,10,1)
}
export function scene(world,car,cam,game,time,detail,draw){
 let g=cam.view,plants=new Mesh(),dyn=new Mesh(),blobs=new Mesh(),overlay=new Mesh(),items=[]
 let range=detail===0?287:detail===1?405:540
 draw(world.far,pose(g.x,0,g.z));draw(world.water)
 for(let t of world.tiles)if(visible(cam,t,780)){
   let d=Math.hypot(t.x-cam.eye[0],t.z-cam.eye[2])
   items.push([d,t])
 }
 items.sort((a,b)=>a[0]-b[0])
 const ground=world.ground,cutoff=detail===0?145:detail===1?202:287
 ground.used=0
 for(let [d,t] of items)if(t.land){
   const list=d>cutoff?t.distant:t.land
   ground.indices.set(list,ground.used)
   ground.used+=list.length
 }
 if(ground.used)draw(ground)
 for(const zone of world.outer.zones){
   if(!visible(cam,zone.region,1910,680))continue
   const ground=zone.ground
   ground.used=0
   for(const t of zone.tiles)if(visible(cam,t,1150)){
    const d=(t.x-cam.eye[0])**2+(t.z-cam.eye[2])**2
    const list=d>cutoff*cutoff?t.distant:t.land
    ground.indices.set(list,ground.used)
    ground.used+=list.length
   }
   if(ground.used)draw(ground)
 }
 if(g.sky){
   // Low cloud banks drift under the last three jumps. Keep the top of
   // every bank well below the road and off the receiving island.
   const high=smooth((g.nav.s-395)/160)
   if(high>0)for(let j=0;j<51;j++){
    const a=j*2.39996,r=202+68*Math.sin(j*17.23)+113*(j%3)
    const x=-868+Math.cos(a)*r+Math.sin(time*.037+j)*17,z=-721+Math.sin(a)*r
    const y=54+13*Math.cos(j*33),w=37+9*(j%5)
    if(!visible(cam,{x,z},680,w*2))continue
    plume(overlay,x,y,z,w*1.96,w*.49,'b9a1dd',cam,9,.79*high)
    for(let k=-2;k<=2;k++){
     const h=9+w*(.17+.08*Math.cos(j*28+k*7))
     plume(overlay,x+k*w*.47,y+h*.62,z+18*Math.cos(k*j),w*.77,h,'ffd4de',cam,9,.85*high)
    }
   }
   for(const chunk of world.outer.fantasy.list)if(Math.abs(chunk.s-g.nav.s)<580)draw(chunk.m)
   draw(world.outer.fantasy.island)
   windClock(world.outer.fantasy.clock,g,time,draw,dyn,overlay,cam,plume)
 }
 for(const t of world.outer.tiles)if(visible(cam,t,range+125,67)){
   items.push([Math.hypot(t.x-cam.eye[0],t.z-cam.eye[2]),t])
 }
 for(let [d,t] of items){
   if(d>range+140)continue
   draw(t.geo)
   if(d<range*.73)draw(t.mid)
   if(d<(detail===0?87:detail===1?136:175))draw(t.near)
   if(d<range)for(let o of t.flora){
     let r=Math.hypot(o.x-cam.eye[0],o.z-cam.eye[2])
     if((o.i>3&&r>(detail===0?57:117))||!visible(cam,o,range-20,10))continue
     foliage(plants,cam,o,r,time)
   }
 }
 if(Math.abs(g.x)<670&&Math.abs(g.z)<710)cableway(g,time,draw)
 routeMarkers(dyn,g,draw)
 if(g.showroom){
  const {x,y,z}=g
  const a=-.94,R=Math.cos(a),F=Math.sin(a)
  const spot=(u,h,v)=>[x+u*R+v*F,y+h,z-u*F+v*R]
  dyn.box(x,y-.331,z,26,.638,25,'697687',15)
  dyn.post(x,y-.094,z,3.31,.09,'152138',60)
  dyn.post(x,y-.024,z,3.18,.028,'ffb640',60,3.18,5)
  dyn.post(x,y-.024,z,3.124,.036,'313d55',60)
  for(let i=0;i<=34;i++){
   const b=i*TAU/35
   dyn.rod([x+Math.cos(b)*2.89,y+.013,z+Math.sin(b)*2.89],[x+Math.cos(b)*3.01,y+.013,z+Math.sin(b)*3.01],.011,'ffc35f',5)
  }
  for(let j=-4;j<=4;j++)dyn.box(...spot(j*2,.65,3.7),.1,1.34,.1,'0d2236')
  for(const h of [.28,.74,1.24])dyn.rod(spot(-8,h,3.7),spot(8,h,3.7),.038,'f8ebbf',5)
  for(let j of [-1,1])for(let k=0;k<4;k++){
   dyn.box(...spot(5.09*j,1.4,k-2),.26,4.9,.27,'18233b')
   dyn.box(...spot(5.08*j,2.13,k-2),.29,.28,.3,'ffc158',5)
  }
 }else life(dyn,cam,world,time,g)
 living(dyn,overlay,g,cam,draw,time,plume,balloons)
 festival(dyn,g,time)
 draw(dyn.seal(),identity,false,true)
 draw(plants.seal(),identity,false,true)
 trace(blobs,g,cam);draw(blobs.seal(),identity,true,true)
 vehicle(car,g,draw)
 fx(overlay,g,cam,time)
 draw(overlay.seal(),identity,true,true)
}
// Each stamp uses its own lookout. Horizontal offsets and camera heights
// are relative to the point of interest, avoiding generic rear bumper shots.
// [east, north, aim height, camera east, north, height, lens]
const lookouts=[
 [342,163,20,-48,-39,27,1.05],[270,-22,13,4,-49,26,.97],
 [163,29,13,-33,-44,28,1.12],[-99,191,14,-37,-54,31,1.27],
 [-392,119,11,34,52,32,1.13],[-287,-226,1,9,-58,41,1.06],
 [30,-382,2,-24,41,22,.88],[320,-163,10,-10,-48,17,1.08],
 [-392,-349,5,4.5,20,7,1.19],[245,-212,9,5,-35,15,1.02],
 [-75,-200,6,1,-21,6,.92],
 [6,1044,11,-42,39,25,1.01],[-286,1231,6,15,-36,12,1.06],
 [72,1414,26,-70,108,79,1.05],[-231,1614,14,42,-41,35,1.16],
 [351,1322,13,-40,-61,41,1.06],
 [1085,116,7,89,-27,39,.96],[1435,37,59,-88,124,85,.88],
 [1730,317,34,-42,-88,48,1.02],[1543,-224,10,-37,32,26,1.02],
 [1702,25,11,26,44,17,.88],
 [-1049,65,11,-44,-16,25,.94],[-1743,179,5,-4,-32,14,1.13],
 [-1598,49,17,-46,-17,21,.82],[-1304,206,10,5,31,14,.92],
 [-1440,-170,10,-27,-28,22,.99],
 [44,-1043,12,-29,-46,26,1.14],[-359,-1395,4,10,-26,9,1.07],
 [171,-1412,4,-49,3,9,1.21],[-268,-1651,5,-25,-26,12,1.12],
 [284,-1204,33,-48,66,31,.92]
]
export function postcardCamera(i,g,aspect){
 let cam
 if(i===31){
  const a=.413,d=17.9
  const x=g.x+Math.cos(g.a)*(-1.8),z=g.z-Math.sin(g.a)*(-1.8)
  cam=axes([x-Math.sin(a)*d,g.y+4.8,z-Math.cos(a)*d],a,-.014,aspect,.987)
 }else{
  const [x,z,k,u,v,h,scale]=lookouts[i]
  const y=height(x,z),Y=Math.max(y+h,height(x+u,z+v)+3)
  cam=axes([x+u,Y,z+v],Math.atan2(-u,-v),Math.atan2(y+k-Y,Math.hypot(u,v)),aspect,scale*Math.min(1,aspect*.735))
 }
 cam.intro=0;cam.view=g;cam.glow=0;cam.photo=true
 return cam
}
