import {cities,meals,powers,clamp,tau} from './world.js'
import {findAmmo} from './game.js'
import {by,icon,powerIcon} from './panels.js'
import {countBits} from './progress.js'
import {destination,shielded,instruction,angleAt,waveSpeed} from './missions.js'
const ink='#251b3d',cream='#fff7df',mint='#68ffe0',gold='#ffdc41',hot='#ff5160'
const change=(id,v)=>{const el=by(id);if(el.textContent!==v)el.textContent=v}
const markup=(id,v)=>{const el=by(id);if(el._markup!==v){el.innerHTML=v;el._markup=v}}
const fmt=v=>v.toLocaleString('en-US')
const message=(g,ammo)=>{
  const p=g.p
  if(g.race){
    if(g.end)return g.end==='win'?'First place!':'Pip wins!'
    if(g.race.countdown>0)return 'Through the gates  •  Beat Pip'
    if(g.noteTime>0)return g.note
    if(g.time<4.2)return 'Drag to run  •  Boost through buildings'
    if(g.race.meter<.5&&g.time%10<3)return 'Smash to recharge Boost'
    return ''
  }
  if(g.end)return g.end==='win'?g.mode==='hunt'?'All stars found!':'Guardian down!':g.end==='time'?'Time!':g.end==='ko'?'Knocked out!':'Time up!'
  if(g.noteTime>0)return g.note
  if(g.mode==='hunt')return g.blocked?'Stomp or use Blaze to clear a path':''
  if(g.boss&&!g.boss.dead)return ''
  if(g.mode==='free'&&g.time<14&&p.stage>1){
    if(g.time<4.5&&p.stage>=3)return 'Stomp a bridge to break it'
    return 'Pause to change size or summon a boss'
  }
  if(g.time<6&&g.odometer<2)return 'Drag to move  •  Gobble the snacks'
  if(g.stomps===0&&g.time<16)return 'Hold Stomp to smash bigger things'
  if(g.flings===0&&p.stage>=1&&g.time<11&&ammo)return 'Throw  •  Tap or drag to aim'
  if(p.stage>=2&&!g.uses&&p.power>=0&&g.time<23)return 'Try '+powers[p.power][0]+' on the buildings'
  if(g.mode==='free'&&g.time<14)return 'Pause to change size or summon a boss'
  if(shielded(g)&&p.stage>=2&&g.time%18<4.5)return instruction(g,true)
  if(g.time>15&&p.stage<4&&g.mode==='tour'&&g.time%19<4)return 'Wreck the city  •  Reach 21 m'
  if(g.blocked&&p.stomp===0)return 'Stomp to break through'
  return ''
}
function action(el,label,ico,k){
  if(el.dataset.label!==label){
    el.innerHTML=icon(ico)+'<small>'+label+'</small>'
    el.dataset.label=label
  }
  const step=Math.round(clamp(k)*50)
  if(el._step!==step){el.style.setProperty('--lock',step/50);el._step=step}
}
function objective(g){
  if(g.race)return [destination(g),g.race.gate+1===g.race.gates.length?'Finish':'Gate '+(g.race.gate+1),mint]
  if(g.pin!=null){
    const star=g.objects[1+g.pin]
    if(!star.dead)return [star,cities[g.city].finds[g.pin],gold]
    g.pin=null
  }
  if(g.waypoint)return [g.waypoint,'Waypoint',mint]
  if(g.boss&&!g.boss.dead)return []
  if(shielded(g)&&g.p.stage>=2){
    const o=destination(g)
    const task={bell:'Stomp bell',vent:'Stomp vent',ferry:'Catch ferry',race:'Cross gate',mirror:'Smash mirror',relay:'Smash relay'}
    return [o,task[o.kind]+' '+(g.secured+1)+'/'+g.nodes.length,mint]
  }
  if(g.p.stage>=4&&!g.mark.dead)return [g.mark,cities[g.city].mark,gold]
  if(g.mode==='free'||g.time<8||g.p.stage>=4)return []
  let cost=Infinity,near
  for(const o of g.objects){
    if(o.dead||o.submerged||o.type==='node'||o.min>g.p.stage||o.food<2||o.min<g.p.stage-1)continue
    const d=Math.hypot(g.p.x-o.x,g.p.z-o.z)
    const score=d/(o.food**.54)
    if(score<cost){near=o;cost=score}
  }
  return [near,'Grow',mint]
}
export function hud(ctx,w,h,g,cam,controls){
  const p=g.p,free=g.mode==='free',hunt=g.mode==='hunt'
  const x=p.size<1?p.size.toFixed(2):p.size.toFixed(1)
  const circuit=g.circuit
  change('height',g.race?'Gate '+Math.min(g.race.gate+1,g.race.gates.length)+'/'+g.race.gates.length:circuit?'★ '+circuit.round+'/9':x+' m')
  markup('hp',g.race?'<em>'+(g.race.lead>=0?'1st':'2nd')+'</em>':free?'<em>FREE</em>':hunt?'<em>'+countBits(g.found)+' / 3 ★</em>':Array.from({length:6},(_,i)=>i<p.hp?icon('heart'):'<span style="opacity:.32">'+icon('heart')+'</span>').join(''))
  const t=Math.ceil(g.remaining)
  const time=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
  const sub=circuit?(circuit.shield?'Shield':circuit.haste?'Frenzy':x+' m'):hunt?'Star Hunt':fmt(g.score)+' pts'
  markup('clock',g.race?g.time.toFixed(1)+' s<small>'+(g.race.lead>=0?'+':'−')+Math.round(Math.abs(g.race.lead))+' m</small>':free?fmt(g.score):time+'<small>'+sub+'</small>')
  by('clock').classList.toggle('warn',!free&&t<15)
  by('fill').style.width=(g.race?g.race.meter*100:hunt?countBits(g.found)*100/3:!Number.isFinite(meals[p.stage])?100:Math.round(100*clamp(p.meal/meals[p.stage])))+'%'
  by('fill').classList.toggle('empty',!!g.race&&g.race.meter<.5)
  if(circuit)by('fill').style.width=100*clamp(circuit.counter/2.12)+'%'
  const ammo=findAmmo(g)
  action(by('fling'),g.race?'Boost':ammo?'Throw':'Dash',ammo?'fling':'dash',g.race?g.race.meter<.5?1:p.fling/1.12:p.fling/.87)
  action(by('stomp'),circuit?.counter?'Counter':'Stomp','foot',p.stomp/((.9+p.stage*.038)*(circuit?.haste?.76:1)))
  by('stomp').classList.toggle('counter',!!circuit?.counter)
  by('power').hidden=p.power<0
  if(p.power>=0)action(by('power'),powers[p.power][0],powerIcon[p.power],p.cool/([6,6.5,7][p.power]*(circuit?.haste?.59:1)))
  const tip=message(g,ammo)
  change('message',tip)
  const bar=by('vital').getBoundingClientRect()
  const banner=tip?by('message').getBoundingClientRect():null
  const top=Math.max(bar.bottom,banner?.bottom||0)
  function line(x,y,u,v,color,width){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
  }
  function circle(x,y,r,fill,border,width=2){
    ctx.beginPath();ctx.arc(x,y,r,0,tau)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(border){ctx.strokeStyle=border;ctx.lineWidth=width;ctx.stroke()}
  }
  function label(text,x,y,size=14,color=cream){
    ctx.font='italic 1000 '+size+'px Arial, sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
    ctx.lineWidth=4;ctx.strokeStyle=ink;ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y)
  }
  const mid=cam.project(p.x,p.y+p.size*.5,p.z)
  const mx=mid.x*w,my=mid.y*h
  if(g.race){
    const a=g.race,r=a.rival,q=cam.project(r.x,r.h*1.21+r.y,r.z)
    if(q.depth>.1&&q.y>.16&&q.y<.84&&q.x>.06&&q.x<.94)label('Pip',q.x*w,q.y*h-8,15,'#ff99b3')
    if(a.countdown||g.time<.57)label(a.countdown?Math.ceil(a.countdown)+'':'GO!',w*.5,h*.391,52,gold)
  }
  if(p.hurt>.93){
    const a=ctx.createRadialGradient(mx,my,h*.21,mx,my,Math.max(h,w)*.77)
    a.addColorStop(0,'#ff204400');a.addColorStop(1,'#ff224477')
    ctx.fillStyle=a;ctx.fillRect(0,0,w,h)
  }
  // Thin simultaneous awards in screen space. Keep the face, warnings and
  // top line legible, even when a whole block collapses in one frame.
  const placed=[]
  const textSize=clamp(w*.038,13,18)
  for(let i=g.texts.length-1;i>=0&&placed.length<4;i--){
    if(hunt||g.race)break
    const s=g.texts[i]
    if(circuit&&!s.text.startsWith('−'))continue
    const v=cam.project(s.x,s.y,s.z)
    if(v.depth<0||v.y>.86||v.y<.12)continue
    const dz=(1-s.t)*Math.min(96,h*.147)
    const x=v.x*w,y=v.y*h-dz,len=s.text.length*textSize*.32
    if(x<len+4||x>w-len-4||y<top+(g.boss?52:20)||y>h*.78)continue
    if(Math.abs(x-mx)<h*.085+len&&Math.abs(y-my)<h*.115)continue
    if(placed.some(q=>Math.abs(q.x-x)<q.len+len+7&&Math.abs(q.y-y)<textSize*1.5))continue
    placed.push({x,y,len})
    ctx.globalAlpha=clamp(s.t*4)
    label(s.text,x,y,textSize,s.color)
  }
  ctx.globalAlpha=1
  if(g.boss&&!g.boss.dead&&!g.end){
    const cx=w*.5,cy=top+17
    line(cx-46,cy+13,cx+46,cy+13,ink,9)
    line(cx-44,cy+13,cx-44+88*clamp(g.boss.hp/g.boss.max),cy+13,g.boss.guard>0?mint:hot,5)
    label(cities[g.city].boss,cx,cy,14,hot)
  }
  const [goal,name,color]=objective(g)
  if(goal&&!g.end){
    const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz)
    if(name!=='Grow'||d>p.size*1.47){
      const v=cam.project(goal.x,goal.y+Math.min(goal.h,p.size*1.18),goal.z)
      let x=v.x*w,y=v.y*h-18
      const ymax=h*.738,ymin=Math.min(top+(g.boss?57:28),h*.41)
      if(Math.abs(x-mx)<h*.13&&Math.abs(y-my)<h*.19)y=my-h*.21
      const margin=Math.max(54,6+name.length*4.38)
      let distance=false
      if(x<margin||x>w-margin||y<ymin||y>ymax||v.depth<.1||!Number.isFinite(x+y)){
        distance=name!=='Grow'
        const a=Math.atan2(dz,dx),r=h*.29
        x=clamp(mx+r*Math.cos(a),margin,w-margin)
        y=clamp(my+r*Math.sin(a),ymin,ymax-27)
        if(h>440&&x>w*.56&&y>h-227)y=h-227
        if(Math.abs(x-mx)<h*.13+margin*.7&&Math.abs(y-my)<h*.143)y=Math.max(ymin,my-h*.211)
        ctx.save();ctx.translate(x,y);ctx.rotate(a)
        ctx.fillStyle=color;ctx.strokeStyle=ink;ctx.lineWidth=2.7
        ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-7,10);ctx.lineTo(-4,0);ctx.lineTo(-7,-10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
        y+=21
      }
      if(goal===g.mark||goal.type==='node'&&(goal.kind==='relay'||goal.kind==='mirror')&&!distance){
        line(x-40,y+13,x+40,y+13,ink,8)
        line(x-38,y+13,x-38+76*clamp(goal.hp/goal.max),y+13,color,4)
      }
      label(name,x,y,13,color)
      if(distance)label(Math.round(d)+' m',x,y+(goal===g.mark?28:16),12,cream)
    }
  }
  // The giant can eclipse its own feet. A second outline renders above the
  // meshes only for incoming strikes whose warning would be hidden.
  for(const q of g.warnings){
    if(q.t<0||q.o.dead)continue
    if(Math.hypot(p.x-q.x,p.z-q.z)>p.size+q.r&&q.type!=='lane')continue
    const v=cam.project(q.x,.2,q.z)
    const u=cam.project(q.sx,.2,q.sz)
    if(v.depth<=0||u.depth<=0)continue
    const ax=v.x*w,ay=v.y*h
    ctx.save()
    ctx.lineWidth=2.6
    ctx.setLineDash([7,6]);ctx.lineDashOffset=-q.t*18
    ctx.strokeStyle=q.type==='wave'?q.c===0x18ddff?'#4bffff':gold:'#ff324b'
    ctx.beginPath()
    if(q.type==='lane'||q.type==='feather'){
      ctx.moveTo(u.x*w,u.y*h);ctx.lineTo(ax,ay)
    }else if(q.type==='beam'){
      for(let j=0;j<q.arms;j++){
        const a=angleAt(q)+tau*j/q.arms
        const b=cam.project(q.x+Math.sin(a)*q.r,.23,q.z+Math.cos(a)*q.r)
        if(b.depth>0){ctx.moveTo(ax,ay);ctx.lineTo(b.x*w,b.y*h)}
      }
    }else{
      const radius=q.type==='wave'?(q.t<q.D?7+q.t/q.D*7:(q.t-q.D)*waveSpeed(q)):q.r
      const r=radius*cam.f*h/(2*v.depth)
      ctx.ellipse(ax,ay,r,r*cam.s,0,0,tau)
    }
    ctx.stroke();ctx.restore()
  }
  for(const o of g.foes){
    if(o.dead||o===g.boss||o.spawn>0)continue
    const q=cam.project(o.x,o.y+o.h,o.z)
    if(q.depth>0&&q.y>.16&&q.y<.83){
      const x=q.x*w,y=q.y*h-8
      line(x-12,y,x+12,y,ink,6)
      line(x-11,y,x-11+22*o.hp/o.max,y,hot,3)
    }
  }
  if(!hunt&&!g.race&&!circuit&&g.combo>=3&&g.chain>0){
    const x=bar.left+40,y=Math.max(bar.bottom+22,banner&&banner.left<x+53?banner.bottom+18:0)
    label(g.combo+' ×'+g.bonus,x,y,17,gold)
    line(x-30,y+14,x+30,y+14,ink,6);line(x-29,y+14,x-29+58*clamp(g.chain/2.8),y+14,gold,3)
  }
  if(controls.aim?.yaw!=null){
    const a=controls.aim.yaw,r=p.size
    const q=cam.project(p.x+Math.sin(a)*r*1.5,p.size*.5,p.z+Math.cos(a)*r*1.5)
    line(mx,my,q.x*w,q.y*h,ink,7);line(mx,my,q.x*w,q.y*h,mint,4);circle(q.x*w,q.y*h,11,null,mint,4)
  }
  const stick=controls.stick,rad=controls.radius()
  const sx=stick?stick.x:rad+34,sy=stick?stick.z:h-rad-38
  if(stick||g.walking<3.4||w>700){
    ctx.globalAlpha=stick?.88:g.walking>3?.42:.72
    circle(sx,sy,rad+7,'#251b3d78',cream)
    circle(sx+(stick?.dx||0)*rad,sy+(stick?.dz||0)*rad,rad*.49,cream,ink,3)
    if(!stick)for(let i=0;i<4;i++){
      ctx.save();ctx.translate(sx,sy);ctx.rotate(i*tau/4)
      line(-4,-rad+6,0,-rad+1,cream,2);line(0,-rad+1,4,-rad+6,cream,2)
      ctx.restore()
    }
    ctx.globalAlpha=1
  }
}
