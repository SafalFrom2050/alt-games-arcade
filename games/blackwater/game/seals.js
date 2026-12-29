import {sin,cos,TAU,clamp} from './sea.js'
// Interactive locks in the Bone and Ember caves. The Pearl Gate uses the
// ship's familiar compass symbols in panels.js.
const screen=(hot,body)=>`<div class="lock-art"><svg viewBox="0 0 418 202" aria-hidden="true">
  <defs>
    <radialGradient id="cave-halo">
      <stop stop-color="${hot?'#ffca55':'#cafff5'}"/>
      <stop offset=".44" stop-color="${hot?'#ea5d25':'#22b4ab'}"/>
      <stop offset="1" stop-color="${hot?'#33192f':'#0a2034'}"/>
    </radialGradient>
    <linearGradient id="cave-pool" x2="0" y2="1">
      <stop stop-color="${hot?'#ff8e32':'#64ebcc'}"/>
      <stop offset="1" stop-color="${hot?'#6e2334':'#0a3141'}"/>
    </linearGradient>
  </defs>
  <rect width="418" height="202" fill="url(#cave-halo)"/>
  <g fill="${hot?'#8b333b':'#15586a'}">
  <path d="M0 2H60L104 63 86 149 138 68 154 130 176 156H0ZM418 0H370L354 44 346 135 310 87 284 133 267 137 250 163H418Z"/>
  </g>
  <path fill="url(#cave-pool)" d="M0 146H418V202H0Z"/>
  <path fill="#ffe4ac" opacity=".63" d="M23 168H178L119 171H22ZM108 183H156L141 185H93ZM271 159H360L270 161ZM304 177H403L308 180ZM276 186H305L312 188H274ZM105 160H205L114 163Z"/>
  <g fill="#0a1427"><path d="M0 0H418V13L381 26 367 107 348 32 331 41 320 11 266 0H132L103 21 99 63 86 28 60 33 47 62 18 33H0Z"/>
    <path d="M0 58L36 128 57 87 67 147 81 140 92 174 153 202H0ZM418 38L393 151 364 108 344 172 275 202H418Z"/>
  </g>
  ${body}
</svg></div>`
const needle=(a,id)=>`<g id="dial${id}" transform="rotate(${a} 209 102)">
  <path stroke="#fff7d5" stroke-width="4" d="M209 ${38+20*id}v14"/>
  <path fill="#ffbd54" d="M209 ${26+20*id}l8 14h-16Z"/>
</g>`
const spaces=['Outer','Middle','Inner']
export function bone(panel,put,head,act){
  const steps=[2,1,3]
  put(head+screen(false,`
    <circle cx="209" cy="102" r="83" fill="#092334" stroke="#e9a546" stroke-width="4"/>
    ${steps.map((n,i)=>`<circle cx="209" cy="102" r="${68-i*20}" stroke="#ffcd75" stroke-width="17" opacity=".22"/>
      <circle cx="209" cy="102" r="${68-i*20}" stroke="#ffce75" stroke-width="2" stroke-dasharray="2 6"/>
      ${needle(n*90,i)}`).join('')}
    <path fill="#ffe5ae" d="M196 100q0-13 13-13t13 13l-7 5v7h-12v-7Z"/>
    <path fill="#0b2432" d="M201 96l6 2v4h-6Zm16 0-6 2v4h6Z"/>
    <path fill="#76ffdf" d="M209 28l-10-17h20Z"/>
  `)+
    '<p>Turn all three gold arrows towards the mint mark at the top. Each tap turns one ring a quarter turn.</p>'+
    '<div class="row">'+steps.map((n,i)=>'<button data-act="dial-'+i+'">'+spaces[i]+' ↻</button>').join('')+'</div>'+
    '<p class="lock-line" role="status">0 of 3 rings aligned</p>')
  function tap(id){
    const i=+id.slice(5)
    if(!id.startsWith('dial-')||!steps[i]&&steps[i]!==0)return
    steps[i]=(steps[i]+1)%4
    panel.querySelector('#dial'+i).setAttribute('transform','rotate('+steps[i]*90+' 209 102)')
    const n=steps.filter(s=>!s).length
    panel.querySelector('.lock-line').textContent=n+' of 3 rings aligned'
    const btn=panel.querySelector('[data-act="'+id+'"]')
    btn.classList.toggle('aligned',!steps[i]);btn.textContent=spaces[i]+(!steps[i]?' ✓':' ↻')
    btn.setAttribute('aria-label',spaces[i]+' ring, facing '+['up','right','down','left'][steps[i]])
    if(n===3)act('unseal')
  }
  return {tap}
}

export function ember(panel,put,head,act){
  const gold='#ffd378',mint='#76ffdf',windows=[.28,.72,.43]
  let at=0,miss=0,last=0,t=0,frame=0,off=false
  put(head+screen(true,`
    <g fill="#ffbf47"><path d="M115 3H123L125 103 114 153 120 96ZM305 0H317L310 76 321 124 309 139 313 75Z"/>
    <circle cx="129" cy="66" r="3"/><circle cx="99" cy="113" r="2"/><circle cx="338" cy="81" r="2"/></g>
    <circle cx="209" cy="83" r="65" fill="#381a29" stroke="#fabc49" stroke-width="4"/>
    <circle cx="209" cy="83" r="55" fill="#241523" stroke="#e87633" stroke-width="4" stroke-dasharray="9 4"/>
    <path fill="#ff7835" d="M207 37Q251 91 222 110Q184 126 177 90L190 55 196 83Z"/>
    <path fill="#ffde5e" d="M204 67Q238 99 211 110 182 108 199 87L205 95Z"/>
    ${windows.map((_,i)=>`<circle id="coal${i}" cx="${191+18*i}" cy="124" r="6" fill="#281222" stroke="#ffca74" stroke-width="2"/>`).join('')}
    <rect x="45" y="145" width="328" height="32" rx="10" fill="#170f22" stroke="#fcce82" stroke-width="3"/>
    <rect id="strike-zone" y="151" height="20" rx="5" fill="${mint}"/>
    <path id="iron" d="M0 143l8 18-8 18-8-18Z" stroke="#372027" stroke-width="3" fill="${gold}"/>
  `)+
    '<p>Strike three times when the gold diamond crosses the mint band. You keep each successful strike.</p>'+
    '<button class="block gold" data-act="strike">Strike</button><p class="lock-line" role="status">0 of 3 sparks</p>')
  const iron=panel.querySelector('#iron'),band=panel.querySelector('#strike-zone')
  const btn=panel.querySelector('[data-act="strike"]'),caption=panel.querySelector('.lock-line')
  function loop(now){
    if(off)return
    if(last&&!document.hidden)t+=Math.min(55,now-last)*.001
    last=now
    const f=.5-.5*Math.cos(t*(1.49+at*.13)/(1+miss*.13))
    const width=Math.min(.34,.136+miss*.048)
    band.setAttribute('x',54+(windows[at]-width)*310)
    band.setAttribute('width',620*width)
    iron.setAttribute('transform','translate('+(54+f*310)+' 0)')
    btn.classList.toggle('aligned',Math.abs(f-windows[at])<=width)
    frame=requestAnimationFrame(loop)
  }
  frame=requestAnimationFrame(loop)
  function tap(id){
    if(id!=='strike'||off)return
    if(btn.classList.contains('aligned')){
      panel.querySelector('#coal'+at).setAttribute('fill',mint)
      btn.classList.remove('aligned')
      if(++at===3){act('unseal');return}
      caption.textContent=at+' of 3 sparks · Well timed'
    }else{
      miss=Math.min(5,miss+1)
      caption.textContent='Wide of the mark · Watch for the green button'
    }
  }
  return {tap,close(){off=true;cancelAnimationFrame(frame)}}
}

// Wreck dives use depth below the surface as their vertical coordinate.
// Both legs run at a fixed 60 Hz. The bell has inertia, cable drag and
// limited side thrust. A held line can slip sideways in a thermal vent.
export function newDive(site,rank){
  const depth=Math.min(rank,2),i=site.index
  const spacing=104,pace=36+depth*3
  const path=[
    [121,229,155,245,124],[237,126,204,91,188],[98,181,265,136,223]
  ][i]
  const gates=path.slice(0,3+depth).map((x,j)=>({
    x,home:x,z:(j+1)*spacing,space:64-depth*6+(i===2&&j===2?6:0),
    pulse:depth===2&&j%2===0,
    gem:false,hit:false
  }))
  const end=(gates.length+1)*spacing
  const air=Math.ceil(2*end/pace)+14
  const goal=clamp(path[2+depth]+(i===2?-60:57),75,278)
  const mines=Array.from({length:depth},(_,j)=>({x:0,z:spacing*(j*2+1.5),phase:i*2.17+j*1.53,cool:0}))
  return {site,rank:depth,gates,mines,end,air,goal,limit:air,pace,x:180,z:0,t:0,vx:0,to:180,hearts:3,hit:0,
    outward:true,done:'',haul:0,waiting:true,notice:'',hint:0,fx:[],claimed:false}
}
export function stepDive(d,dt=1/60){
  if(d.done||d.waiting)return
  const {gates,site,rank}=d,region=site.index
  d.t+=dt;d.air-=dt
  d.hit=Math.max(0,d.hit-dt);d.hint=Math.max(0,d.hint-dt)
  if(d.air<=0){d.done='air';return}
  const sign=d.outward?1:-1
  const current=Math.sin(d.z*.041+d.t*.82+region*2)*(8+rank*5)
  const torque=clamp((d.to-d.x)*7,-114,114)
  d.vx+=(torque+current-d.vx)*dt*8.3
  d.x=clamp(d.x+d.vx*dt,16,344)
  const before=d.z,after=clamp(before+dt*d.pace*sign,0,d.end)
  d.z=after
  function message(text){d.hint=1.17;d.notice=text}
  function strike(){
    if(d.hit>0)return
    d.hearts--;d.hit=1.28;d.fx.push('hit')
    message('Hull struck')
    if(d.hearts<=0)d.done='hull'
  }
  for(const shelf of gates){
    if(shelf.pulse)shelf.x=shelf.home+sin(d.t*1.24+shelf.z)*16
    if(Math.abs(shelf.z-d.z)>18)continue
    const edge=Math.abs(d.x-shelf.x)
    if(edge>shelf.space-9){
      strike()
      d.z=clamp(shelf.z-sign*19,0,d.end)
      d.vx=clamp(shelf.x-d.x,-65,65)
      break
    }
    if(!shelf.gem&&edge<23&&Math.abs(d.z-shelf.z)<10){
      shelf.gem=true;d.haul+=7;d.fx.push('coin')
    }
  }
  for(const mine of d.mines){
    if(mine.spent)continue
    mine.x=180+117*sin(d.t*.91+mine.phase)
    if(!d.hit&&Math.hypot(mine.x-d.x,mine.z-d.z)<21){
      mine.spent=true;strike()
    }
  }
  if(d.outward&&d.z>=d.end-14){
    if(Math.abs(d.x-d.goal)<33){
      d.outward=false;d.fx.push('gate');message('Cargo secured · Surface')
    }else message('Steer to the chest')
  }
  if(!d.outward&&d.z<=0&&d.hearts>0)d.done='surface'
}
export function claimDive(b,d){
  if(d.claimed||d.done!=='surface')return 0
  const i=d.site.index
  if(b.dives[i]<d.rank)return 0
  d.claimed=true
  const fresh=b.dives[i]===d.rank
  const value=(fresh?92+52*d.rank:28)+d.haul
  if(fresh)b.dives[i]++
  b.gold+=value
  return value
}


// A hand-drawn cross-section, with a moving camera that keeps the next
// shelf visible in either orientation. The touch coordinate uses its inverse.
function drawWater(c,w,h,d){
  const t=d.t,theme=d.site.index
  const scale=Math.min(w/360,h/262)
  const vw=w/scale,vh=h/scale
  const x0=(360-vw)*.5
  const down=d.outward
  const follow=down?.29:.71
  const min=-60,max=Math.max(min,d.end-vh+93)
  if(d.camera===undefined)d.camera=clamp(d.z-vh*follow,min,max)
  else d.camera+=.14*(clamp(d.z-vh*follow,min,max)-d.camera)
  const top=d.camera
  const tone=[
    ['#46e5ff','#135777','#07142f','#307fa1','#bcfbff','#367ca8','#67e2f4'],
    ['#6dffdc','#046e75','#062241','#126462','#93e6a0','#e0617d','#ffae95'],
    ['#ff9151','#923349','#1c1634','#823134','#ed763a','#d84528','#ffd348']
  ][theme]
  const [shine,sea,deep,rock,edge,coral,bud]=tone
  const beam='#edfff9',brass='#ffd47a',ink='#071825'
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  function polygon(col,...points){
    c.fillStyle=col;c.beginPath()
    for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
    c.closePath();c.fill()
  }
  function line(col,width,...points){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.stroke()
  }
  function dot(x,z,r,fill,border,width=1.3){
    c.beginPath();c.arc(x,z,r,0,TAU)
    if(fill){c.fillStyle=fill;c.fill()}
    if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}
  }
  function lamp(x,y,w,color){
    const grad=c.createRadialGradient(x,y,0,x,y,w)
    grad.addColorStop(0,color+'af');grad.addColorStop(1,color+'00')
    dot(x,y,w,grad)
  }
  c.save();c.scale(scale,scale);c.translate(-x0,-top)
  c.lineCap='round';c.lineJoin='round'
  const ocean=c.createLinearGradient(0,top,0,top+vh)
  ocean.addColorStop(0,sea);ocean.addColorStop(.47,sea);ocean.addColorStop(1,deep)
  rect(x0,top,vw,vh,ocean)
  if(top<251){
    const daylight=c.createLinearGradient(0,-24,0,251)
    daylight.addColorStop(0,shine);daylight.addColorStop(1,shine+'00')
    rect(x0,top,vw,251-top,daylight)
  }
  const light=c.createLinearGradient(0,top,0,top+vh)
  light.addColorStop(0,'#fdffe735');light.addColorStop(1,'#fffac900')
  for(let j=-3;j<7;j++){
    const x=j*97+sin(t*.35+j*6.8)*39
    polygon(light,x,top,x+38,top,x-62,top+vh,x-173,top+vh)
  }
  if(top<0){
    rect(x0,top,vw,-top,'#93edff3d')
    for(let j=0;j<48;j++){
      const x=x0+vw*(j/48),u=sin(j*3.75+t*2.31)*1.54-5
      line('#fff3d4cb',1.28,x,u,x+9,u-1.45)
    }
  }
  // Parallax pinnacles and schools of fish.
  for(let j=-4;j<12;j++){
    const x=34+j*63,y=d.end*.79+(top-min)*.31+sin(j*17.67)*112
    polygon('#0a1e3a51',x-61,top+vh,x-28,y+51,x-11,y,x+12,y+11,x+38,top+vh)
  }
  for(let j=0;j<32;j++){
    const dir=j%2?-1:1
    const u=((j*87.3+t*22)% (vw+160))-80
    const x=x0+(dir===1?u:vw-u),y=top+vh*(.41+.24*sin(j*2.4)+.12*sin(j*.3+t*.66))
    const f=2.46+sin(j*7.5),tail=2.81+.37*cos(t*9+j)
    polygon('#011c3160',x+dir*2*f,y,x,y-f,x-dir*1.6*f,y,x-dir*f*tail,y-f,x-dir*f*tail,y+f,x-dir*1.6*f,y,x,y+f)
  }
  for(let j=0;j<73;j++){
    const x=x0+((j*97.91)%vw)+4*sin(t+j*2.1)
    const y=top+vh-((j*75.63+t*(4+j%5))%vh)
    dot(x,y,.53+(j%6)*.18,j%2?'#cafaff61':'#f8eda252')
  }
  // Corals growing from jagged outcrops.
  function reef(x,y,size){
    for(let j=-2;j<=2;j++){
      const u=x+j*size*.36,Y=y-size*(.45+.52*cos(j*2.17+x))
      line(coral,2.8,x,y,u,Y)
      line(bud,1.7,u,Y,u+sin(t*1.2+x+j)*2,Y-size*.43)
      dot(u,Y-size*.43,1.9,bud)
    }
  }
  for(const s of [-1,1]){
    c.save();c.translate(180,0);c.scale(s,1);c.translate(-180,0)
    for(let j=-1;j<16;j++){
      const z=j*56,f=rangeHash(j,s),u=-4+f*16
      polygon('#0b263d',x0-8,z-48,u-3,z-18,u+3,z+7,u-5,z+44,x0-12,z+57)
      polygon('#092035',x0-6,z-41,u-18,z-13,u-10,z+18,x0-2,z+39)
      if(j%3===1)reef(u,z+14,14+f*9)
    }
    c.restore()
  }
  for(const g of d.gates){
    if(g.z<top-38||g.z>top+vh+38)continue
    for(const s of [-1,1]){
      c.save()
      c.translate(180,0);c.scale(s,1);c.translate(-180,0)
      const u=(s>0?g.x:360-g.x)-g.space
      const y=g.z,f=rangeHash(g.z,s)
      polygon(deep,-6,y-22,u-17,y-8,u,y-4,u-3,y+6,u-23,y+13,u-31,y+36,u-37,y+22,u*.36,y+18,-6,y+31)
      polygon(rock,-7,y-21,u-16,y-10,u,y-4,u-12,y+6,u*.51,y+4,u*.31,y+11,-7,y+5)
      polygon(edge,-4,y-20,u-11,y-12,u,y-4,u*.52,y-6,u*.26,y-4)
      polygon('#e3ffeb73',u-26,y-11,u-8,y-11,u,y-4,u-18,y-1)
      for(let i=0;i<4;i++){
        const q=u*(.18+i*.2)
        polygon('#010f264d',q-15,y+5,q-8,y-3,q+2,y+8,q-3,y+20)
      }
      if(u>64)reef(u*(.29+f*.21),y-12,14+f*9)
      c.restore()
    }
    if(!g.gem){
      lamp(g.x,g.z,15,'#ffec70')
      dot(g.x,g.z,5.42,brass,'#fffbe1')
      dot(g.x-1.64,g.z-1.72,1.78,'#ffffff')
    }
  }
  for(const m of d.mines){
    if(m.spent)continue
    const y=m.z+sin(t*2.27+m.phase)*1.8
    lamp(m.x,y,23,'#ff3e28')
    for(let j=0;j<12;j++){
      const a=j*TAU/12+t*.7
      line('#ff8054',2,m.x,y,m.x+13*sin(a),y+13*cos(a))
    }
    dot(m.x,y,9,'#650f34','#ff9256',1.7)
    dot(m.x-2,y-3,3,'#ffac63')
  }
  if(top+vh>d.end-83){
    const y=d.end+24,q=d.goal
    rect(x0,y,vw,vh,deep)
    polygon(rock,x0,y-7,47,y+3,119,y-8,172,y+4,316,y-9,360-x0,y+8,360-x0,y+28,x0,y+18)
    // Sand slopes, basalt plates and the winding anchor chain. Extra
    // foreground only appears when there's room below the hold.
    if(top+vh>y+29){
      const veil=c.createLinearGradient(0,y,0,y+182)
      veil.addColorStop(0,rock);veil.addColorStop(1,deep)
      polygon(veil,x0,y+16,64,y+11,128,y+19,252,y+29,332,y+11,360-x0,y+4,360-x0,y+183,x0,y+183)
      for(let j=0;j<18;j++){
        const u=rangeHash(j,1)*426-36,r=y+38+134*rangeHash(j+9,2)
        polygon('#0415312b',u-62,r+6,u+7,r-1,u+31,r,u-12,r+5)
        line('#fff6c634',1.35,u-18,r-3,u+7,r-5)
      }
      for(let i=0;i<14;i++){
        const u=257-i*4.3+19*sin(.39*i),v=y+33+4*i
        dot(u,v,i%2?3.63:2.9,null,ink,2)
      }
      c.save();c.translate(180,y+96);c.rotate(-.75)
      dot(0,-17,5,null,ink,3.18)
      line(ink,5.4,0,-11,0,22)
      line(ink,4.12,-12,-6,12,-6)
      line(ink,4.3,-21,8,-14,18,0,24,14,18,21,8)
      for(const s of [-1,1])polygon(ink,s*23,3,s*24,16,s*15,10)
      line('#ffcf7d92',1.2,-.4,-11,-.4,19)
      c.restore()
      for(let j=0;j<17;j++){
        const u=-31+30*j,v=y+125+46*sin(j*5.73),r=15+26*rangeHash(3,j)
        polygon(deep,u-32,v+r,u-11,v,r+u,v+5,u+r+19,v+54,u+11,v+86)
        polygon('#12354a',u-31,v+r,u-11,v,r+u,v+5,u,v+9)
        polygon('#08223c',u-11,v,u+4,v+7,u+16,v+55,u-31,v+r)
        if(j%2===1)reef(u+1,v+2,19+9*sin(j*2.1))
      }
    }
    // Broken timbers and barnacles along the wreck's exposed keel.
    c.save();c.translate(180,y+4);c.rotate(-.083)
    const timber=['#251d2c','#421632','#271621'][theme]
    polygon(timber,-132,-9,113,-17,84,39,-100,43)
    if(theme===0){
      line('#62384a',6.9,-12,5,-92,-44)
      line('#251e36',2,-89,-44,-113,5)
      polygon('#b3ceda',-84,-42,-66,-21,-76,-29,-77,-22,-86,-28,-96,-20)
    }else if(theme===1){
      polygon('#6a263a',-139,-26,-112,-12,97,-20,119,-42,110,-10,64,23,-124,7)
      line('#efa64c',2.5,-140,-26,-112,-12,97,-20,119,-42)
      line('#efa64c',2,-112,25,84,21)
    }else{
      for(let j=0;j<8;j++){
        const a=j*TAU/8
        line('#9e552c',3,33,6,33+29*sin(a),6+29*cos(a))
      }
      dot(33,6,22,null,'#ae5225',4)
      dot(33,6,8,timber,'#ef9a52',2.5)
    }
    for(let i=0;i<5;i++)line('#6a3f3a',2.2,-118+4*i,6*i,99-i*3,6*i-8)
    for(let i=-4;i<=4;i++){
      line('#936348',4.4,24*i,15,25*i,-18-10*cos(i*31.68))
      dot(24*i,0,4.63,deep,'#bf8061')
    }
    c.restore()
    for(let j=0;j<10;j++)reef(j*49,y+18,16+7*sin(j*4))
    if(d.outward){
      lamp(q,y-25,37,'#ffcc3b')
      rect(q-13,y-23,26,18,'#af5422')
      rect(q-15,y-26,30,8,brass)
      rect(q-14,y-16,28,3,'#f08a39')
      rect(q-3,y-22,6,9,'#fff5aa')
      polygon(brass,q-7,y-43,q+7,y-43,q,y-34)
    }
  }
  const {x,z}=d
  // Lifeline, cabin light and brass ribs.
  // Redirect the taut cable at each lip rather than drawing through rock.
  const cable=[180,-72]
  for(const shelf of d.gates){
    if(shelf.z>=z-16)break
    const u=cable.at(-2),v=cable.at(-1),clear=shelf.space-10
    const through=clamp(u+(x-u)*(shelf.z-v)/(z-v),shelf.x-clear,shelf.x+clear)
    cable.push(through,shelf.z-8,through,shelf.z+9)
  }
  if(z-cable.at(-1)>50)cable.push(x-d.vx*.104,z-41)
  cable.push(x,z-12)
  line(ink,2.72,...cable)
  line('#e5a451',.94,...cable)
  if(!d.waiting)for(const m of d.mines){
    if(m.spent||Math.abs(m.z-z)>100)continue
    const dz=(m.z-z)*(down?1:-1)
    if(dz<13||dz>92)continue
    const cx=180+117*sin((t+dz/d.pace)*.91+m.phase)
    if(Math.abs(cx-x)<32){
      // A warm warning under the pilot's sight as an urchin drifts in.
      const y=z+(down?28:-28),s=x<cx?-1:1
      line('#ff9c70',2.5,x+s*5,y-4,x+s*12,y,x+s*5,y+4)
    }
  }
  const flicker=d.hit>0&&Math.floor(d.hit*12)%2===0
  c.save()
  c.translate(x,z);c.rotate(-d.vx*.00167+.03*sin(t*2.33))
  polygon('#ffed9041',-9,6,9,6,38,97,-38,97)
  if(!down){
    line(brass,1.6,-8,8,0,22,8,8)
    rect(-8,19,16,10,'#9f3f1f');rect(-8,20,16,4,brass);rect(-2,20,4,8,brass)
  }
  lamp(0,6,32,'#ffde6d')
  dot(0,-15,3,ink,brass,1.8)
  dot(0,-3,11,'#bb6424',ink,2.12)
  polygon(flicker?'#ff5147':brass,-11,-1,-13,9,13,9,11,-1)
  rect(-13,6,26,4,ink)
  rect(-14,7,28,2,brass)
  dot(0,-2,7,'#0c3446',brass,2.72)
  dot(0,-2,5.53,'#2796a5',ink,1.18)
  dot(-2,-3.5,2.1,'#edfffc')
  rect(-5,9,10,3,'#fffcd3')
  c.restore()
  for(let j=0;j<8;j++){
    const l=(j*.124+t*.68)%1
    dot(x+sin(8*l+j)*5-d.vx*.163*l,z-11-44*l,1.13+l*1.37,null,'#cafbff82',1)
  }
  const aim=clamp(d.to,x0+10,360-x0-10)
  if(Math.abs(aim-x)>18){
    const y=clamp(z+24,top+26,top+vh-19)
    line('#fff0ab83',1.27,x,y,aim,y)
    dot(aim,y,3.26,brass)
  }
  c.restore()
  return {scale,x0,top}
}
function rangeHash(n,side){return Math.abs(sin(n*127.52+side*456.84))}

export function diveScene(panel,d,{sound,pause,resume,onFinish}){
  const canvas=panel.querySelector('#depth'),ctx=canvas.getContext('2d')
  const start=panel.querySelector('#sub-start'),notice=panel.querySelector('#sub-note')
  const meter=panel.querySelector('#sub-meter'),count=panel.querySelector('#sub-time')
  const shade=panel.querySelector('#sub-shade')
  let down=0,last=0,bank=0,frame=0,sizes,stopped=false,id=null,ended=false
  function position(clientX){
    if(!sizes||stopped||ended)return
    d.waiting=false
    d.to=clamp(sizes.x0+(clientX-canvas.getBoundingClientRect().left)/sizes.scale,16,344)
  }
  canvas.onpointerdown=e=>{
    if(id!==null||stopped)return
    e.preventDefault();id=e.pointerId;canvas.setPointerCapture(id)
    position(e.clientX)
  }
  canvas.onpointermove=e=>{if(e.pointerId===id)position(e.clientX)}
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===id)id=null}
  function stop(){
    if(stopped||ended)return
    stopped=true;down=0;id=null;shade.hidden=false;pause()
  }
  function play(){
    if(!stopped||ended)return
    stopped=false;last=0;shade.hidden=true;resume()
  }
  function key(e){
    if(e.repeat||e.altKey||e.ctrlKey)return
    const k=e.key.toLowerCase()
    if(k==='p'){e.preventDefault();if(e.type==='keydown')stopped?play():stop();return}
    if(stopped||!['a','d','arrowleft','arrowright',' '].includes(k))return
    e.preventDefault()
    if(e.type==='keydown'){
      down=k===' '?0:k==='a'||k==='arrowleft'?-1:1
      d.waiting=false
    }else down=0
  }
  window.addEventListener('keydown',key);window.addEventListener('keyup',key)
  const redraw=()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const ratio=Math.min(devicePixelRatio||1,1.6)
    const W=Math.round(w*ratio),H=Math.round(h*ratio)
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;d.camera=undefined}
    ctx.setTransform(W/w,0,0,H/h,0,0)
    sizes=drawWater(ctx,w,h,d)
    start.hidden=!d.waiting
    notice.textContent=d.hint?d.notice:d.outward?'Descend · '+Math.round(d.z)+' m':'Surface · '+Math.round(d.z)+' m'
    meter.textContent='◆'.repeat(d.hearts)+'◇'.repeat(3-d.hearts)+'  +'+d.haul
    count.textContent=Math.ceil(d.air)+' s'
    count.classList.toggle('warning',d.air<8)
  }
  function loop(now){
    const dt=last?Math.min(.117,(now-last)/1000):0
    last=now
    if(!stopped&&!document.hidden){
      bank+=dt
      while(bank>=1/60){
        if(down)d.to=clamp(d.to+down*2.5,16,344)
        stepDive(d)
        bank-=1/60
      }
      for(const kind of d.fx)sound(kind)
      d.fx.length=0
      redraw()
      if(d.done){
        ended=true;pause();onFinish(d)
        return
      }
    }
    frame=requestAnimationFrame(loop)
  }
  frame=requestAnimationFrame(loop)
  panel.querySelector('#sub-hold').onclick=stop
  panel.querySelector('#sub-play').onclick=play
  return {stop,redraw,get data(){return d},close(){
    ended=true;cancelAnimationFrame(frame);pause()
    window.removeEventListener('keydown',key);window.removeEventListener('keyup',key)
  }}
}
