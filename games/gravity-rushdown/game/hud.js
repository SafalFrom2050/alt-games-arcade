import {clamp,line,ground,lipAt,TAU,random,ringCount} from './trails.js'
import {project} from './camera.js'
import {by,signed} from './panels.js'
import {key,sampleTape,flipWindow,trickName} from './ride.js'

function text(el,v){if(el.textContent!==String(v))el.textContent=v}
// The side trail is still too close to the main trail for the first few
// metres. Lead its useful steering window by a short reaction time.
export function ringCue(g){
  if(g.ready||g.wipe||g.mode!=='free'&&g.mode!=='race')return null
  const f=g.m.forks.find(f=>f[0]-25<g.z&&f[0]+22>g.z)
  if(!f)return null
  const d=f[2]
  if(g.alt)return g.save.assist&&g.steer*d>.24?{phase:'ease',d}:null
  // Two forks turn almost immediately onto a jump. Leave enough time
  // to straighten before the other thumb releases Pump.
  const lead=lipAt(g.m,f[0],22)?1.6*clamp((g.vz-15)*.25):0
  const at=f[0]+clamp(6.65-g.vz*.226,1,4)-lead
  if(g.z>=f[0]+13.5)return null
  const metres=Math.ceil(at-g.z)
  return {d,metres,phase:metres>0?'soon':'turn'}
}
function ringLabel(g,cue,l){
  const {d,metres,phase}=cue
  const pump=l&&!g.air&&l[0]-g.z<18&&!g.launch
  let action=''
  if(g.roller)action=g.roller.start===g.pressed?'Drive!':g.charge>.21&&g.roller.phase>.5&&g.roller.phase<.93?'Release!':'Hold Pump'
  else if(pump)action=g.charge>.12&&l[0]-g.z<8?'Release!':'Hold Pump'
  else if(g.surface.mat==='ford'&&phase!=='ease')action='Water'
  if(phase==='ease')return (action?action+'  ·  ':'')+'Ease steering'
  const body=phase==='turn'?(action?'Ring now':g.air?'Ring  ·  Steer gently':'Ring  ·  Turn now'):
    (action?'Ring ':'Ring turn ')+metres+' m'
  const withAction=action?(d>0?action+'  ·  '+body:body+'  ·  '+action):body
  return d>0?withAction+' →':'← '+withAction
}
function clock(time){
  const t=Math.round(time*100)
  return Math.floor(t/6000)+':'+(t%6000/100).toFixed(2).padStart(5,'0')
}
export function instruments(ctx){
  const speed=by('speed').firstChild,stat=by('stat'),bar=by('ribbon'),toast=by('toast'),hint=by('hint')
  const steer=by('steer'),buttons=by('actions')
  const r=random(563)
  const stars=Array.from({length:42},()=>[r()*TAU,r(),r()*.15])
  function effects(g,w,h,cam,time){
    ctx.clearRect(0,0,w,h)
    if(g.ready)return
    const v=clamp((g.speed-15)/10)
    if(v>.15&&!g.wipe){
      ctx.strokeStyle='rgba(255,250,223,'+(.07+v*.22)+')'
      ctx.lineWidth=1.36
      ctx.beginPath()
      for(const [a,b,l] of stars){
        const d=.38+.33*((b+time*1.73)%1)
        const x=Math.cos(a)*w,y=Math.sin(a)*h
        ctx.moveTo(w*.5+x*d,h*.5+y*d)
        ctx.lineTo(w*.5+x*(d+l*v),h*.5+y*(d+l*v))
      }
      ctx.stroke()
    }
    for(const p of g.spray){
      const t=g.time-p.t
      if(t<0||t>.46)continue
      const world=[p.x+p.vx*t,p.y+p.vy*t-7.2*t*t,p.z+p.vz*t]
      const xy=project(cam,world,w,h)
      if(!xy||xy[2]<1.05||xy[0]<-42||xy[0]>w+42||xy[1]>h+44)continue
      const [x,y,depth]=xy
      const radius=p.radius*h*cam.scale[1]*.5/depth
      const fade=clamp(1-t*2.24)
      const color=p.mat==='ford'?'#deffff':p.wet?'#9ce9ff':p.snow?'#f3feff':p.mat==='scree'?'#e5ceb2':p.mat==='ash'?'#d9c6bd':
        p.mat==='sand'||p.mat==='dune'?'#f7ac61':'#e5b481'
      if(p.haze){
        ctx.globalAlpha=fade*(.163+p.slip*.102)
        ctx.fillStyle=color
        ctx.beginPath()
        ctx.arc(x,y,radius*(2+12*t),0,TAU)
        ctx.fill()
      }else if(p.wet){
        ctx.globalAlpha=.64*fade
        ctx.strokeStyle=color
        ctx.lineWidth=p.mat==='ford'?clamp(radius*.57,1.41,5.31):1.14
        ctx.beginPath()
        ctx.moveTo(x,y)
        ctx.lineTo(x-p.vx*radius*.72,y+(p.vy-13*t)*radius*.69)
        ctx.stroke()
      }else{
        ctx.globalAlpha=fade*(.47+.42*p.value)
        ctx.fillStyle=!p.snow&&p.value<.21?'#663b31':color
        ctx.beginPath()
        ctx.moveTo(x-radius,y)
        ctx.lineTo(x+.219*radius,y-radius*.87)
        ctx.lineTo(x+radius,y+radius*.627)
        ctx.fill()
      }
    }
    ctx.globalAlpha=1
    if(g.wipe){
      ctx.fillStyle='rgba(255,77,55,'+(g.wipe*.25)+')'
      ctx.fillRect(0,0,w,h)
    }
  }
  function draw(g,w,h,cam,control){
    effects(g,w,h,cam,g.time)
    const movement=g.wipe?.37*clamp(1-(1-g.wipe)/.842)**2:1
    text(speed,Math.round(g.speed*movement*3.6))
    let small='',big='',side=''
    const padTarget=g.mode==='landing'?g.m.pads.find(p=>!g.judged.has(p.lip)):null
    if(g.mode==='landing'){
      small='Touchdown  /  '+g.judged.size+' of 5'
      big=g.pads+' / 10'
      side=padTarget?(padTarget.pump?'Long':'Short'):''
    }else if(g.mode==='race'){
      small='Downhill  /  '+(1+g.riders.filter(r=>r.z>g.z).length)+' of 3'
      big=clock(g.time)
      const ghost=g.save.ghost&&sampleTape(g.save.ghosts[key(g)],g.time)
      if(ghost)side='PB '+(ghost.z>g.z?'−':'+')+Math.abs(Math.round(g.z-ghost.z))+' m'
    }else if(g.mode==='jam'){
      small='Air Jam'
      big=g.points+' pts'
      side='×'+(1+Math.max(0,g.chain-1)*.25)
    }else if(g.mode==='gates'){
      small='Slalom  /  '+g.flags+' of '+g.m.gates.length
      big=clock(g.time)
      const gate=g.m.gates[g.gateIndex]
      side=gate?(gate[1]<-1?'← ':gate[1]>1?'→ ':'')+Math.ceil(gate[0]-g.z)+' m':''
    }else{
      small='Explore   /   '+g.save.marks.length+' of '+ringCount
      big=g.points+' pts'
    }
    text(stat.firstChild,small);text(stat.children[1],big);text(stat.lastChild,side)
    const last=g.sectors.at(-1),split=last&&g.time-last.elapsed<2.65&&!g.wipe
    const delta=split&&g.save.ghost?last.delta:null
    const label=split?'S'+g.sectors.length+'  '+(delta==null?last.seconds.toFixed(2)+' s':signed(delta)+'  PB'):g.section[1]
    text(bar.firstChild,label)
    bar.firstChild.classList.toggle('ahead',delta<-.005)
    bar.firstChild.classList.toggle('behind',delta>.005)
    text(bar.children[1],Math.max(0,Math.ceil(g.end-g.z))+' m')
    bar.lastChild.style.width=clamp((g.z-g.start)/(g.end-g.start))*100+'%'
    const pad=control.stick
    steer.children[1].style.transform='translateX('+Math.round(g.steer*32)+'px)'
    if(pad&&pad.k==='turn'){
      ctx.strokeStyle='#fffc';ctx.lineWidth=2
      ctx.beginPath();ctx.arc(pad.x,pad.y,35,0,TAU);ctx.stroke()
      ctx.beginPath();ctx.fillStyle='#c9ff3de8';ctx.arc(pad.x+g.steer*31,pad.y+g.leanY*31,13,0,TAU);ctx.fill()
    }
    buttons.style.setProperty('--charge',Math.round(g.charge*100)+'%')
    buttons.firstElementChild.classList.toggle('lit',!!flipWindow(g))
    const n=g.ready>0?Math.ceil(g.ready):0
    let title='',info='',tip=''
    if(n){title=n;info=g.mode==='race'?'Beat both riders':g.mode==='gates'?'Aim for the blue gates':g.mode==='landing'?'Land on the gold stripes':'Flip off the bright arrows'}
    else if(g.pop?.life>0){title=g.pop.title;info=g.pop.info}
    else if(g.air>.23){
      if(g.spin||g.sequence)title=trickName(g.sequence+(g.spin>0?'B':g.spin<0?'F':''),g.maxWhip>.56)
      else if(g.maxWhip>.56)title='Whip'
      info=title?g.air.toFixed(1)+' s':''
    }
    toast.hidden=!title
    toast.classList.toggle('big',!!n)
    text(toast.firstChild,title);text(toast.lastChild,info)
    const l=lipAt(g.m,g.z,28)
    const cue=g.air&&Math.abs(g.whip)>.45?null:ringCue(g)
    if(!n&&!g.wipe){
      if(padTarget&&g.air&&g.jump)tip='Aim for gold  ·  '+Math.max(0,Math.round(padTarget.z-g.z))+' m'
      else if(padTarget&&padTarget.lip-g.z<36)tip=padTarget.pump?
        g.launch?'Long jump':g.charge>.1?(padTarget.lip-g.z<8?'Release!':'Hold for the arrows'):'Long  ·  Hold Pump':'Short  ·  Coast'
      else if(g.air&&Math.abs(g.whip)>.45)tip='Release to straighten'
      else if((g.z<140&&!g.sequence||g.mode==='jam')&&flipWindow(g))tip=g.sequence.length>1?'Tap for another':g.sequence?'Tap for a double':'Tap Flip now'
      else if(g.roller)tip=g.roller.start===g.pressed?'Drive!':g.charge>.21&&g.roller.phase>.5&&g.roller.phase<.93?'Release downhill':'Rollers  ·  Hold Pump'
      else if(g.surface.mat==='ford')tip='Water  ·  Easy steering'
      else if(l&&!g.air&&l[0]-g.z<18)tip=g.launch?'Loaded':g.charge>.12?(l[0]-g.z<8?'Release!':'Hold for the arrows'):l[0]-g.z>4?'Hold Pump':'Lift off'
      else if(g.alt&&g.surface.f&&!l)tip=g.surface.f[3]+'  ·  Side trail'
      else if(g.time<2.7)tip='Drag to steer  ·  Auto speed'
      else if(l&&!g.air)tip='Hold Pump'
      else if(g.braking&&Math.abs(g.slip)>.38)tip='Brake slide'
      else if(g.time>6.5&&g.time<9)tip='Up / down to shift weight'
      if(cue)tip=ringLabel(g,cue,l)
    }
    hint.classList.toggle('approach',cue?.phase==='soon')
    hint.classList.toggle('turn',cue?.phase==='turn')
    hint.hidden=!tip
    text(hint,tip)
  }
  return {draw,effects}
}
