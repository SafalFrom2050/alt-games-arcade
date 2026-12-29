// Layered illustrated skies, stadium cloth and turf. Generated only at venue changes.
import {PI,TAU,sin,cos} from './gl.js'
export const venues=[
 // name · high sky · horizon · mist · light · planet · shadow · turf · lights · attraction
 ['Bud Bay','1a1863','525dd2','ff9a98','ffe09d','37f4e0','2448a6','188987','3ce1c9','Bloom'],
 ['Salt Halo','111948','225ac0','39d9f3','ffdfbb','ffbf69','d14175','156fa4','80ffff','Spire'],
 ['Forge Run','280c42','8a2260','ff4a5f','ffcb64','ff9564','901761','634183','ffac46','Ring engine'],
 ['Lilac Rink','1e135f','6548cf','dd86ff','ffd4b8','affaff','4748c5','367ca4','b5eeff','Spire'],
 ['Night Orchard','110e46','293489','15b5aa','cbff57','a9fd33','07868f','146879','8ef956','Bloom'],
 ['Storm Crown','0d1030','362673','44a6fd','ffe2bc','fd7bc9','652bb8','2859a3','f9acfe','Ring engine'],
 ['Ember Docks','4a195f','da4567','ffa44d','fff197','44effa','9731a2','9e465f','ffde74','Spire'],
 ['Heartside','120748','293cbd','fd4284','fff491','ffce38','d3216d','3b4398','ffbc32','Ring engine']
]
export function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const canvas=(w,h)=>{
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
}
function disk(g,x,y,r,c,ry=r){
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU);g.fill()
}
function ramp(g,colors,y=0,h=1024){
 const m=g.createLinearGradient(0,y,0,h)
 colors.forEach((c,j)=>m.addColorStop(j/(colors.length-1),c))
 return m
}
export function sky(index){
 const [,a,b,c,d,e,f]=venues[index],r=random(index+472),g=canvas(2048,1200)
 g.fillStyle=ramp(g,['#'+a,'#'+b,'#'+c,'#'+d,'#'+f],-80,1230)
 g.fillRect(0,0,2048,1200)
 function glow(x,y,q,col,intensity='88'){
  const m=g.createRadialGradient(x,y,0,x,y,q)
  m.addColorStop(0,'#'+col+intensity);m.addColorStop(1,'#'+col+'00')
  disk(g,x,y,q,m)
 }
 for(let j=0;j<420;j++){
  let x=r()*2048,y=450-.2*x+84*sin(x*.008)+r()*180
  glow(x,y,20+140*r(),j%2?e:c,'13')
 }
 for(let j=0;j<1600;j++){
  let x=r()*2048,y=r()*810,q=r()**5*1.8+.47
  disk(g,x,y,q,'rgba(255,255,255,'+(.85*r()+.15)+')')
  if(j%31===0){
   glow(x,y,16,e);disk(g,x,y,6,'#fff',.82);disk(g,x,y,1,'#fff',8)
  }
 }
 for(let j=0;j<17;j++){
  let x=r()*2050,y=r()*680,w=50+r()*187
  let m=g.createLinearGradient(x,y,x+w,y-w*.5)
  m.addColorStop(0,'#ffffff');m.addColorStop(1,'#ffffff00');g.strokeStyle=m
  g.lineWidth=1+r()*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y-w*.5);g.stroke()
  glow(x,y,29,d)
 }
 function planet(x,y,q,tilt,base,shade,major=false){
  g.save();g.translate(x,y);g.rotate(tilt);g.scale(q,q)
  glow(0,0,1.42,base,'dd')
  function belt(front){
   for(let j=0;j<29;j++){
    const rad=1.18+j*.028
    g.lineWidth=j%6===0?.012:.029;g.strokeStyle=['#'+d+'ef','#ffffff83','#'+base+'78','#'+c+'66'][j%4]
    if(j===21||j===22||j===5)continue
    g.beginPath();g.ellipse(0,0,rad,.244*rad,0,front?0:PI,front?PI:TAU);g.stroke()
   }
  }
  if(major)belt(false)
  disk(g,0,0,1.013,'#fff4c4')
  const m=g.createRadialGradient(-.61,-.56,0,-.37,-.52,1.53)
  m.addColorStop(0,'#fff6dc');m.addColorStop(.31,'#'+base);m.addColorStop(.86,'#'+shade);m.addColorStop(1,'#'+b)
  disk(g,0,0,1,m);g.save();g.clip()
  for(let j=0;j<85;j++){
   const h=r()*2-1
   g.beginPath();g.moveTo(-1,h-.19);g.quadraticCurveTo(.23,h+.29,1,h-.14)
   g.strokeStyle=j%3?'#ffffff1a':'#'+shade+'29';g.lineWidth=r()**4*.14+.002;g.stroke()
  }
  for(let j=0;j<210;j++){
   let u=r()*2-1,v=r()*2-1,t=r()*.1+.035
   disk(g,u,v,t,'#ffffff2c',t*.16)
  }
  g.restore()
  if(major)belt(true)
  g.restore()
 }
 planet(1405,344,278,-.3,e,f,true)
 planet(587,367,100,.23,d,c)
 planet(494,234,32,.4,e,f)
 // Stormbanks below the suspended field
 for(let l=0;l<4;l++){
  for(let j=0;j<60;j++){
   const x=r()*2170,y=814+l*94+cos(x*.012+l)*51+r()*64,q=40+r()*95
   const m=ramp(g,['#'+d+'a8','#'+c+'95','#'+b+'77'],y-q,y+q)
   disk(g,x,y,q*1.8,m,q)
  }
 }
 return g.canvas
}
export function pitch(index){
 const v=venues[index],g=canvas(1280,1920),r=random(772+index)
 g.translate(640,960);g.scale(64,64)
 g.fillStyle='#'+v[7];g.fillRect(-10,-15,20,30)
 for(let j=-7;j<=7;j++){
  g.fillStyle=j%2?'#ffffff09':'#1406470c'
  g.fillRect(-10,j*2-1,20,2)
 }
 const glow=g.createRadialGradient(.5,-3,.4,0,0,17)
 glow.addColorStop(0,'#afffce37');glow.addColorStop(.61,'#267daa08');glow.addColorStop(1,'#090d5bac')
 g.fillStyle=glow;g.fillRect(-10,-15,20,30)
 g.lineWidth=.01;g.strokeStyle='#ffffff18'
 for(let i=-10;i<=10;i++)for(let j=-13;j<=13;j++){
  g.beginPath();for(let k=0;k<=6;k++){
   const a=k*PI/3;g.lineTo(1.08*i+.72*cos(a),1.248*(j+(i%2)*.5)+.72*sin(a))
  }g.stroke()
 }
 for(let j=0;j<6500;j++){
  g.fillStyle=j%2?'#ffffff18':'#00135120';g.fillRect(r()*20-10,r()*30-15,.012,.04)
 }
 function line(points,col='#edffffb8',w=.061){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(let [x,z] of points)g.lineTo(x,z);g.stroke()
 }
 function circle(x,z,w,c,t=.058){
  g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.arc(x,z,w,0,TAU);g.stroke()
 }
 for(let s of [-1,1]){
  g.save();g.scale(s,s)
  const c=s===1?'#4ef5ff':'#ff8274'
  const grad=ramp(g,[c+'00',c+'58'],8,14)
  g.fillStyle=grad;g.fillRect(-9,8,18,6)
  for(const q of [-1,1]){
   g.fillStyle='#090e583f';g.fillRect(q*8.22,0,q*.78,14)
   line([[q*8.65,0],[q*8.65,13.62],[0,13.62]],'#f3ffffe1',.104)
   line([[q*8.22,0],[q*8.22,13.23],[0,13.23]],c+'bb',.028)
   line([[q*5.18,13.65],[q*5.18,10.8],[q*4.35,9.96],[q*2.29,9.96]],'#e6fffdb3',.072)
   line([[q*3.24,13.65],[q*3.24,12.56],[q*2.93,12.23],[0,12.23]],c,.078)
   for(let i=0;i<12;i++)line([[q*8.57,i+.63],[q*8.32,i+.4]],c,.07)
   for(let i=0;i<4;i++)line([[q*7.86,6+i*.31],[q*7.58,6.13+i*.31],[q*7.3,6+i*.31]],c+'bd',.095)
  }
  g.beginPath();g.arc(0,12.23,3.22,PI*1.25,PI*1.75);g.lineWidth=.074;g.strokeStyle='#fff9';g.stroke()
  disk(g,0,10.83,.112,'#fff9')
  line([[8.65,0],[3.17,0]])
  g.restore()
 }
 circle(0,0,3.17,'#ffffffc6',.09)
 circle(0,0,2.95,'#ffffff96',.04)
 for(let k=0;k<40;k++){
  const a=k*PI/20,x=sin(a),z=cos(a)
  line([[x*2.68,z*2.68],[x*2.84,z*2.84]],'#f1ffff9a',.066)
 }
 disk(g,0,0,2.5,'#0b175826')
 g.rotate(-.37)
 g.strokeStyle='#b9fcff73';g.lineWidth=.084
 g.beginPath();g.ellipse(0,0,2.14,.615,0,0,TAU);g.stroke()
 disk(g,0,0,1.24,'#cdffff44')
 const pts=[[0,-1.82],[-.75,.18],[-.17,.13],[-.34,1.82],[.79,-.24],[.22,-.16]]
 g.fillStyle='#ffffff9c';g.beginPath();for(const a of pts)g.lineTo(...a);g.fill()
 return g.canvas
}
export function bleachers(index){
 const g=canvas(1024,256),r=random(89+index),v=venues[index]
 g.fillStyle='#161340';g.fillRect(0,0,1024,256)
 for(let j=0;j<7;j++){
  const y=31+j*37
  for(let i=-1;i<27;i++){
   const x=i*41+(j%2)*20,h=y+r()*6
   const c=['#'+v[8],'#ff5885','#fff6b3','#807ffb','#19bedf','#b25186','#363382'][Math.floor(r()*7)]
   disk(g,x,h,16,c,15)
   disk(g,x-8,h-8,4,c,6);disk(g,x+8,h-8,4,c,6)
   disk(g,x,h+1,12,'#1a183f',5)
   for(let s of [-1,1])disk(g,x+s*4,h,1.6,'#fff',2.4)
  }
  g.fillStyle='#0e0a5261';g.fillRect(0,y+8,1024,8)
 }
 return g.canvas
}
