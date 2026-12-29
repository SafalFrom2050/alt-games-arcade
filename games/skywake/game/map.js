import {height,region,zones,whale,eggs,pups,target} from './atlas.js'
import {hypot,TAU,cos,sin,clamp,random} from './mesh.js'
import {thermals} from './soar.js'

const W=720,H=522,K=W/4660,centre=[W*.5,H*.5]
const point=(x,z)=>[centre[0]+x*K,centre[1]-z*K]
const positions=t=>zones.map((z,i)=>i===5?whale(t):z)
const markPaths=[
 'M-11 9C13 9 -12 0 1-3S2-7 5-12M-2 13C19 9 0 3 10 0',
 'M-15 10L-6-4L1 0L6-5L15 10ZM-4-10L-8-15M2-9L5-15',
 'M-16 10L-3-13L6 3L10-3L16 10ZM-8-2L-5 0L-2-4L2-1',
 'M-12 10L-12-5M-3 10V-5M7 10V-5M-16-7L-3-14L13-7Z M-16 10H13',
 'M-14 4L-10 8L-3 14L10 8L14 4ZM-11-1L-6-12L-1-1ZM2-1L7-9L12-1Z',
 'M-16-4Q-11-4 -8 0Q0-10 11-4L16 1Q8 11 -5 6L-12 1L-16 5M8-1L9 0',
 'M-2 10L0-4L7-4L9 10M-7 10L15 10M-3-8L3-13L10-8ZM-7-5L-14-2M-7-9L-14-10',
 'M-1-13Q-15-9-11 4Q-7 15 7 10L13 5Q-7 9 -1-13ZM9-12V-5M5-9H13'
]
let relief
function field(){
 if(relief)return relief
 relief=document.createElement('canvas');relief.width=W;relief.height=H
 const c=relief.getContext('2d'),r=random(561)
 const sea=c.createRadialGradient(360,245,50,360,245,445)
 sea.addColorStop(0,'#297886');sea.addColorStop(1,'#0a374f')
 c.fillStyle=sea;c.fillRect(0,0,W,H)
 // Use the same terrain as the simulation, including the hidden coves.
 // A two-pixel step keeps initial chart generation small on phones.
 const previous=[]
 for(let y=0;y<H;y+=2){
   let prev=0
   for(let x=0;x<W;x+=2){
     const u=(x-W/2)/K,v=(H/2-y)/K,h=height(u,v)
     const a=previous[x]||0
     if(h>0){
       c.fillStyle=zones[region(u,v)].tint
       c.globalAlpha=.89;c.fillRect(x,y,2,2)
       const sun=clamp((prev-h+a-h)*.005,-.35,.35)
       c.fillStyle=sun<0?'#152745':'#ffffdc'
       c.globalAlpha=.11+Math.abs(sun)
       c.fillRect(x,y,2,2)
       c.globalAlpha=h%49<5?.2:.05
       c.fillStyle='#103549';c.fillRect(x,y,2,2)
     }else if(h>-10||prev>0||a>0){
       c.fillStyle='#90faf0';c.globalAlpha=h>-6?.66:.26;c.fillRect(x,y,2,2)
     }
     prev=h;previous[x]=h
   }
 }
 for(let i=0;i<364;i++){
   const x=r(0,W),z=r(0,H)
   if(height((x-W/2)/K,(H/2-z)/K)>0)continue
   c.globalAlpha=.18;c.strokeStyle='#aafbe7';c.lineWidth=1.8;c.beginPath()
   c.moveTo(x,z);c.quadraticCurveTo(x+4,z+3,x+8,z);c.quadraticCurveTo(x+11,z+3,x+15,z);c.stroke()
 }
 c.globalAlpha=.18
 c.fillStyle='#efffff'
 for(let x=W*.5-6*58;x<W;x+=58)c.fillRect(x,0,1,H)
 for(let y=H*.5-4*58;y<H;y+=58)c.fillRect(0,y,W,1)
 c.globalAlpha=.53;c.strokeStyle='#ecfaf1';c.lineWidth=2;c.setLineDash([7,7])
 c.beginPath();c.ellipse(W/2,H/2,2160*K,1547*K,0,0,TAU);c.stroke()
 c.setLineDash([])
 c.globalAlpha=.77
 c.save();c.translate(50,49);c.fillStyle='#ffeda3'
 c.font='bold 19px Georgia';c.textAlign='center';c.fillText('N',0,-16)
 for(let i=0;i<4;i++){
   c.rotate(TAU/4);c.fillStyle=i===3?'#ffe782':'#a2dbda'
   c.fill(new Path2D('M-5 0L0-17L5 0L0 5Z'))
 }
 c.restore()
 return relief
}
function nearest(g,x,y){
 let result=g.region,best=Infinity
 positions(g.time).forEach(({x:u,z:v},i)=>{
   const [a,b]=point(u,v),d=hypot(a-x,b-y)
   if(d<best){best=d;result=i}
 })
 return result
}
export function paintMap(canvas,g,selection,choose){
 const c=canvas.getContext('2d')
 canvas.width=W;canvas.height=H
 c.drawImage(field(),0,0)
 c.strokeStyle='#04233a';c.lineWidth=3;c.lineJoin='round'
 const dot=(x,z,radius,color)=>{
   c.beginPath();c.arc(...point(x,z),radius,0,TAU)
   c.fillStyle=color;c.fill();c.stroke()
 }
 const pos=positions(g.time)
 const route=target(g.nav,g.time)
 if(route){
   c.save();c.setLineDash([8,7]);c.beginPath()
   c.moveTo(...point(g.x,g.z));c.lineTo(...point(route[0],route[2]))
   c.lineWidth=4;c.strokeStyle='#fff9d4';c.stroke();c.restore()
 }
 for(const [x,z] of thermals)dot(x,z,4.8,'#baffff')
 eggs.forEach(([x,,z],i)=>{if(!(g.book.eggs&1<<i))dot(x,z,7.8,'#ffde46')})
 pups.forEach(([x,,z],i)=>{if(!(g.book.pups&1<<i))dot(x,z,8.4,'#ff6c54')})
 // The whale and Bellwater can briefly overlap. The list stays available
 // as a second, keyboard-friendly way to select either destination.
 for(let i of [0,1,2,3,4,6,7,5].filter(i=>i!==selection).concat(selection)){
   const p=pos[i],active=i===selection
   c.save();c.translate(...point(p.x,p.z))
   if(active){
     c.strokeStyle='#fff1a4';c.lineWidth=4
     c.beginPath();c.arc(0,0,36,0,TAU);c.stroke()
   }
   c.fillStyle=active?'#ffda73':'#05263fe8'
   c.strokeStyle=active?'#fff7ce':zones[i].tint;c.lineWidth=3
   c.beginPath();c.arc(0,0,26,0,TAU);c.fill();c.stroke()
   c.strokeStyle=active?'#4c3419':zones[i].tint;c.lineWidth=3;c.lineCap='round'
   c.stroke(new Path2D(markPaths[i]))
   c.restore()
 }
 c.translate(...point(g.x,g.z));c.rotate(g.yaw)
 c.fillStyle='white';c.strokeStyle='#05263f';c.lineWidth=3.3
 const arrow=new Path2D('M0-22L-13 13L0 7L13 13Z')
 c.fill(arrow);c.stroke(arrow)
 canvas.addEventListener('click',e=>{
   const b=canvas.getBoundingClientRect()
   choose(nearest(g,(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height))
 })
}
