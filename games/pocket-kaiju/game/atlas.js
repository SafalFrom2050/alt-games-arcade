// Tiny original travel posters, drawn at any DPI without downloading art.
import {cities,clamp,skins,tau} from './world.js'
import {actionable,destination} from './missions.js'
import {countBits} from './progress.js'

const shades=[
  ['#49c6ff','#ffca9d','#ed4b48','#975278'],['#7762ca','#ff8f97','#422059','#854580'],
  ['#41c7d6','#ffe597','#e27835','#a25249'],['#352285','#da4f9e','#5959bd','#30244b'],
  ['#6283be','#ffce80','#ac5a4a','#57415c'],['#33b5ed','#aef6ff','#fbfeeb','#277aad'],
  ['#ef5483','#ffd34a','#457859','#354067'],['#458bdb','#ffd596','#296c97','#635089'],
  ['#201743','#21ddc7','#387da1','#2d3563']
]
const icons=[
  '<path d="M53 4v13l-4 15-3 9-9 14h9l6-11h4l6 11h8L60 40l-2-10-3-14V4z"/><path d="M46 32h15v4H46zm4-11h8v3h-8z" fill="#fff5e7"/><path fill="#f57792" d="M0 45Q7 35 14 41Q19 35 24 43Q32 47 27 52H0ZM80 52Q76 40 86 42Q89 33 99 39Q109 38 111 43V56z"/>',
  '<path d="M51 5h3l2 17 5 15 12 16H62q-10-18-20 0H31l13-17 5-16Z"/><path d="M42 36h21m-15-9h10m-7-18h4" fill="none" stroke="#ffd269" stroke-width="2"/><path d="M49 34l4-5 3 5zm-1 6h10l-5 3z" fill="#ffba95"/>',
  '<path d="M6 52l18-24 18 24m18 0 19-26 23 26" opacity=".66"/><path d="M21 52 53 12l33 40Z"/><path fill="#ffce56" d="M21 52 53 12 56 52Z"/><path d="m47 20 6-8 6 8z" fill="#fff3bc"/>',
  '<path d="M41 53V30h4V19h4v-6h3V3h2v10h3v6h4v11h4v23z"/><path d="M46 47V33m7-1V18m7 16v14" fill="none" stroke="#fdfd90" stroke-width="2"/><path d="M39 46H23V28h16m33 21V23h15v26" fill="#211847"/><path fill="#58ffff" d="M47 23h12v3H47zm-21 8h2v10h-2zm49-4h9v2h-9z"/>',
  '<path d="M41 54V23h-2l5-8L51 4l8 11 5 8h-3v31z"/><path fill="#254762" d="m40 23 11-19 12 19zm4 15h14v16H44z"/><circle cx="51" cy="30" r="7" fill="#ffedac"/><path d="M51 25v5l4 2" stroke="#352445" fill="none" stroke-width="2"/>',
  '<path d="M15 49Q25 33 21 24Q39 28 44 43Q56 17 45 8Q70 18 70 42Q76 27 89 22Q83 37 90 49z"/><path fill="#8ab8dc" d="m21 24 10 25h11zm25-15 9 40h12zm42 14-14 26h8z"/><path d="M9 51h88" stroke="#34427b" stroke-width="5"/>',
  '<path d="M-1 52V41q13-16 31-5Q40 44 56 37Q69 36 71 18Q81-3 93 22L107 50Z"/><path d="M0 27 81 14" stroke="#44394f" stroke-width="1.5"/><path fill="#ffe66b" d="M36 26h14v11H36zM74 11h15v5H74z"/><path d="M43 20v7m-6 4h12" stroke="#4b2b59" stroke-width="3"/>',
  '<path d="M38 53V39h4V32h4V22h4V11h2V3h1v11h3v12h3v8h5v6h4v13z"/><path d="M53 14v39H41z" fill="#bbf6ff"/><path d="M48 29h10m-13 8h17m-22 8h26" stroke="#f5df83" stroke-width="1.5"/>',
  '<path d="M0 12Q27 22 44 11T109 8V0H0Z" fill="#65ffce" opacity=".56"/><path d="M16 49 9 35l18-9 28 4 25-13 14 28-17 8z"/><path d="m53 29 28-13 11 30-34 7z" fill="#274275"/><path d="M14 35l76 8M17 41l76 7m-63-19 6 19m15-18 4 21m8-26 6 25m6-29 7 26" stroke="#79fada" stroke-width="2" fill="none"/>'
]
export function poster(j,book){
  const [a,b,c,d]=shades[j]
  const id='sky'+j,won=book.wins&1<<j
  let blocks=''
  for(let k=0;k<15;k++){
    const h=(j*13+k*17)%22+4
    blocks+='<rect x="'+(k*7.4)+'" y="'+(54-h)+'" width="8.1" height="'+h+'"/>'
  }
  const svg='<svg viewBox="0 0 106 56" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>'+
    '<path fill="url(#'+id+')" d="M0 0H106V56H0z"/><circle cx="'+(j===6?30:77)+'" cy="18" r="11" fill="#fff8c6"/><g fill="'+d+'" opacity=".47">'+blocks+'</g><g fill="'+c+'">'+icons[j]+'</g><rect y="52" width="106" height="5" fill="'+d+'"/></svg>'
  return svg+'<strong>'+cities[j].name+'</strong><span class="ticket">'+(won?'✓':countBits(book.finds[j])+'★')+'</span>'
}
export function face(s){
  const [name,body,ink,fin,cream]=skins[s]
  const rgb=x=>'#'+x.toString(16).padStart(6,'0')
  return '<svg viewBox="0 0 80 54" aria-hidden="true"><g fill="'+rgb(fin)+'" stroke="#221d3f" stroke-width="2" stroke-linejoin="round"><path d="M18 42Q-2 41 12 31Q-9 24 11 21Q2 4 24 16M62 42Q82 41 68 31Q89 24 69 21Q78 4 56 16"/><path d="M20 19 19 4 32 15M60 19 61 4 48 15" fill="'+rgb(cream)+'"/><rect x="12" y="9" width="56" height="42" rx="20" fill="'+rgb(body)+'"/></g><ellipse cx="40" cy="41" rx="18" ry="9" fill="'+rgb(cream)+'"/><path d="M35 37q5 4 10 0Q40 48 35 37" fill="#251c3d"/><g fill="#251c3d"><ellipse cx="28" cy="28" rx="4" ry="5"/><ellipse cx="52" cy="28" rx="4" ry="5"/></g><g fill="white"><circle cx="27" cy="26" r="1.6"/><circle cx="51" cy="26" r="1.6"/></g><path d="M19 34h6m30 0h6" stroke="#ff6175" stroke-width="3" stroke-linecap="round"/><path d="M37 10l3 7 4-7" fill="'+rgb(fin)+'"/></svg>'
}
export function drawMap(canvas,g,mini=false){
  const ctx=canvas.getContext('2d'),p=g.p
  const R=Math.max(g.X,g.Z)+18
  ctx.setTransform(1,0,0,1,0,0)
  ctx.scale(canvas.width/(R*2),canvas.height/(R*2));ctx.translate(R,R)
  const marker=R*(mini?.091:.055)
  const rect=(x,z,w,d,c)=>{ctx.fillStyle=c;ctx.fillRect(x-w/2,z-d/2,w,d)}
  const circ=(o,r,c,edge)=>{
    ctx.beginPath();ctx.arc(o.x,o.z,r,0,tau)
    if(c){ctx.fillStyle=c;ctx.fill()}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=marker*.19;ctx.stroke()}
  }
  const line=(o,v,width,color)=>{
    ctx.strokeStyle=color;ctx.lineWidth=width
    ctx.beginPath();ctx.moveTo(o.x,o.z);ctx.lineTo(v.x,v.z);ctx.stroke()
  }
  const letter=(o,s,c,y=0)=>{
    ctx.font='bold '+marker*(typeof s==='number'&&s>9?1.18:1.51)+'px Arial'
    ctx.fillStyle=c;ctx.textBaseline='middle';ctx.textAlign='center'
    ctx.fillText(s,o.x,o.z+marker*.068+y)
  }
  const yellow='#ffdb4e',mint='#4edeca',ink='#221938',paper='#fff8e3'
  rect(0,0,2*R,2*R,'#226482')
  if(!mini)for(let i=-R;i<R;i+=18)for(let j=-R;j<R;j+=18)rect(i+4*Math.sin(j),j,6,1.7,'#307c95')
  for(const {x,z,w,d} of g.land)rect(x,z,w,d,'#514869')
  for(const {x,z,w,d,broken,stress} of g.bridges){
    if(!broken)rect(x,z,w,d,stress?'#f8775e':'#f8b67d')
    else{
      const k=Math.min(w,d)*.38
      for(const s of [-1,1])line({x:x+s*k,z:z-k},{x:x-s*k,z:z+k},marker*.25,'#ff9868')
    }
  }
  for(const a of g.lots){
    rect(a.x,a.z,a.w,a.d,a.park?(a.district==='beach'?'#e4b67d':a.district==='lava'?'#af545b':'#497e76'):'#6b5e80')
  }
  if(!mini)for(const o of g.roofs)if(!o.dead){
    rect(o.x,o.z,o.w,o.d,'#a799b2')
    rect(o.x,o.z-1,o.w-2,o.d-2,'#8b7e9f')
  }
  const dest=g.pin!=null&&!g.stars[g.pin].dead?g.stars[g.pin]:g.waypoint||destination(g)
  if(dest){
    ctx.setLineDash([marker*.68,marker*.47])
    line(p,dest,marker*.21,paper)
    ctx.setLineDash([])
    circ(dest,marker*1.48,null,paper)
  }
  for(const n of g.nodes)if(actionable(g,n)){
    circ(n,marker,'#7dfaff',ink)
    letter(n,n.variant+1,ink)
  }
  if(g.race){
    const {gates,gate,rival}=g.race
    for(let i=gate+1;i<gates.length;i++)line(gates[i-1],gates[i],marker*.217,'#efe4b6')
    for(let i=gates.length-1;i>=gate;i--){
      const q=gates[i]
      circ(q,marker*.86,i===gate?yellow:paper,ink)
      letter(q,i+1,ink)
    }
    circ(rival,marker*.97,'#ff7897',ink)
  }
  const threat=g.boss||g.mark
  if(!threat.dead&&!g.race){
    circ(threat,marker*1.08,'#ff4765',ink)
    letter(threat,g.boss?'!':'◆',paper)
  }
  for(const o of g.stars)if(!o.dead){
    circ(o,marker,yellow,ink)
    letter(o,'★',ink)
  }
  if(g.waypoint)circ(g.waypoint,.84*marker,ink,paper)
  circ(p,marker*.932,mint,ink)
  ctx.save();ctx.translate(p.x,p.z);ctx.rotate(-p.yaw)
  ctx.fillStyle=paper;ctx.beginPath();ctx.moveTo(0,marker*1.51);ctx.lineTo(-marker*.553,marker*.381);ctx.lineTo(marker*.553,marker*.381);ctx.fill();ctx.restore()
  if(!mini){
    ctx.font='bold '+marker*1.23+'px Arial'
    ctx.fillStyle=paper;ctx.textAlign='right';ctx.fillText('N ↑',R-9,-R+marker*1.2)
    canvas.onclick=e=>{
      if(g.mode==='hunt'||g.race||g.circuit)return
      const r=canvas.getBoundingClientRect()
      const w={x:(e.clientX-r.x)/r.width*R*2-R,z:(e.clientY-r.y)/r.height*R*2-R}
      w.x=clamp(w.x,-g.X+1,g.X-1);w.z=clamp(w.z,-g.Z+1,g.Z-1)
      g.pin=null
      g.waypoint=g.waypoint&&Math.hypot(w.x-g.waypoint.x,w.z-g.waypoint.z)<marker*2?null:{...w,h:0,y:0,r:0}
      drawMap(canvas,g)
      for(const btn of canvas.closest('dialog').querySelectorAll('[data-act^=pin]'))btn.setAttribute('aria-pressed','false')
    }
  }
}
