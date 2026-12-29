import {createGameUi} from './skyloop-game-ui.js'
import {fitCanvas} from './skyloop-mobile.js'
import {clamp,mountains} from './trails.js'
import {DT,newRide,tick,loadSave,storeSave,freshSave,sampleTape,recover,notice,available} from './ride.js'
import {renderer} from './camera.js'
import {controls} from './controls.js'
import {by,panels,logo,signed,canTilt} from './panels.js'
import {instruments} from './hud.js'
import {motor,soundscape} from './effects.js'
import {playMusic,pauseMusic} from './music.js'
import {tapeLength} from './replay.js'

let preview=window.__skyloopPreviewSession?.version===1
const canvas=by('world'),glass=by('glass'),ctx=glass.getContext('2d'),hud=instruments(ctx)
const save=preview?freshSave():loadSave(window)
const effects=soundscape(window),feel=motor(preview?{}:window)
const panel=panels(by('sheet'),save,action)
const deck=by('deck'),launch=by('title'),movie=by('movie')
const scrub=by('scrub'),filmTime=by('film-time'),filmLabel=by('film-label')
const toggleFilm=movie.querySelector('[data-go=film-toggle]'),bestFilm=movie.querySelector('[data-go=film-best]')
const rates=[0,.25,.5,1,2],cameras=['Orbit','Chase','Side','Drone']
let frozen=false,rate=0,duration=0,filmBounds=null
const controlsOn=()=>mode==='play'&&!g.arrived
const pad=controls(deck,controlsOn,action,save)
const small=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4
let g=newRide(0,'free',save),mode='title',root='title',mount=0,activity='free',stack=[]
let render,contextLost=false,last=0,clock=0,bank=0,film=0,lastDraw=-1,lastFound=0,width=1,height=1
let level=small?1:2,total=0,slow=0,healthy=0,ready=null,rolling=!preview
const showroom=newRide(0,'free',{...save},12)
let tab='bike',goal=1.1
const low=()=>save.quality==='low'||save.quality==='auto'&&level===0
const choice=(id,label,choices)=>({id,label,kind:'choice',value:save[id],options:choices.map(([value,label])=>({value,label}))})
const toggle=(id,label)=>({id,label,kind:'toggle',value:save[id]})
const ui=createGameUi({title:'Gravity Rushdown',settings:{
  fields:[
    {...choice('audio','Audio',[['all','Music + effects'],['effects','Effects only'],['music','Music only'],['mute','Mute']]),
      value:save.music?(save.sound?'all':'music'):(save.sound?'effects':'mute')},
    ...(feel.available?[choice('feel','Vibration',[['trail','Trail feel'],['boost','Strong'],['hits','Landings & crashes'],['off','Off']])]:[]),
    toggle('assist','Line assist'),
    toggle('ghost','Personal ghost'),
    ...(canTilt()?[choice('range','Tilt range',[['15','15° · Quick'],['22','22° · Standard'],['34','34° · Gentle']])]:[]),
    choice('quality','Detail',[['auto','Auto'],['low','Light'],['high','Fine']])
  ],
  onChange(id,v){
    if(id==='audio'){
      save.sound=v==='all'||v==='effects'
      save.music=v==='all'||v==='music'
      if(!save.music)pauseMusic()
      if(!save.sound)effects.mute()
    }else save[id]=v
    remember()
    if(id==='quality'){level=small?1:2;resize()}
  },
  onClose:back
}})

function remember(){
  if(!preview)storeSave(window,save)
}
window.addEventListener('alt-games:compact',remember)
function resize(redraw=true){
  const fit=fitCanvas(glass,ctx)
  width=fit.width;height=fit.height
  const max=save.quality==='high'?1980000:save.quality==='low'?270000:[270000,530000,1010000][level]
  const zoom=Math.min(devicePixelRatio||1,2,Math.sqrt(max/(width*height)))
  const w=Math.max(1,Math.round(width*zoom)),h=Math.max(1,Math.round(height*zoom))
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  filmBounds=null
  if(redraw!==false)paint()
}
function budget(delta){
  if(save.quality!=='auto'||delta<=0)return
  if(delta>.032)slow++
  if(++total<88)return
  const prior=level
  if(slow>26){level=Math.max(0,level-1);healthy=0}
  else if(slow<5&&++healthy>=4){level=Math.min(2,level+1);healthy=0}
  else if(slow>=5)healthy=0
  total=slow=0
  if(prior!==level)resize(false)
}
function clear(finishing=false){
  pad.clear()
  g.pumping=false;g.charge=0
  if(finishing)effects.finish()
  else{feel.stop();effects.mute()}
  pauseMusic()
  panel.close()
  ui.dismiss()
  deck.hidden=movie.hidden=launch.hidden=true
  last=bank=0
}
function home(){
  clear()
  stack=[]
  mode='title'
  pad.stop()
  g=newRide(0,'free',save,6)
  launch.hidden=preview
  paint()
}
function begin(id,mode,start=0){
  g=newRide(id,mode,preview?freshSave():{...save},start)
  mount=id;activity=mode
  lastFound=0
  rolling=!preview
  resume()
}
function resume(){
  clear()
  pad.center()
  mode='play'
  stack=[]
  // Tune changes in the garage start on the next run to keep times fair.
  const fixed=g.save.bike
  if(!preview)Object.assign(g.save,save,{bike:fixed})
  deck.hidden=false
  deck.classList.toggle('preview',preview)
  if(!preview){
    effects.wake(save.sound)
    playMusic(save.music)
  }
  deck.focus({preventScroll:true})
  paint()
}
function replay(){
  clear()
  stack=[]
  mode='replay'
  film=rate=g.camera=0
  duration=tapeLength(g.tape)
  scrub.max=Math.max(.001,duration-.001)
  bestFilm.hidden=!g.highlightValue
  frozen=false
  filmBounds=null
  movie.hidden=false
  filmControls()
  paint()
}
function filmControls(){
  toggleFilm.querySelector('use').setAttribute('href',frozen?'#i-play':'#i-pause')
  toggleFilm.setAttribute('aria-label',frozen?'Play replay':'Pause replay')
  movie.querySelector('[data-go=film-rate]').textContent=rate?rates[rate]+'×':'Auto'
  movie.querySelector('[data-go=film-cam] span').textContent=cameras[g.camera]
}
function seek(t){
  film=clamp(t,0,duration-.001)
  frozen=true
  filmControls()
  paint()
}
scrub.addEventListener('input',()=>{if(mode==='replay')seek(scrub.valueAsNumber)})
function filmCommand(id){
  if(id==='film-best'){
    film=clamp(g.highlight-1.62,0,duration-.001)
    frozen=false
  }else if(id==='film-rate')rate=(rate+1)%rates.length
  else if(id==='film-cam')g.camera=(g.camera+1)%cameras.length
  else if(id==='film-toggle')frozen=!frozen
  filmControls()
  paint()
}
function results(finishing=false){
  clear(finishing)
  mode='results'
  stack=[]
  panel.finish(g)
  paint()
}
function menu(name){
  if(name==='shop'){
    tab='bike'
    showroom.save={...save}
    showroom.inspection=goal=1.1
  }
  if(mode!=='menu'){
    root=mode
    stack=[]
    clear()
    mode='menu'
  }
  stack.push(name)
  show()
}
function show(){
  const name=stack.at(-1)
  if(name==='settings'){panel.close();ui.showSettings()}
  else if(name==='shop')panel.shop(root==='play',tab,showroom.save)
  else if(name==='mount')panel.mountain(mount)
  else if(name==='brief')panel.brief(mount,activity)
  else if(name==='pause')panel.pause(g,pad.sensor)
  else panel[name]()
  paint()
}
function back(){
  if(mode==='results'||mode!=='menu'||preview)return
  stack.pop()
  if(stack.length)show()
  else if(root==='title')home()
  else if(root==='results')results()
  else resume()
}
function action(id){
  if(preview||!id)return
  if(id==='back')return back()
  if(id==='quick')return begin(0,'free')
  if(id==='home')return home()
  if(id==='resume')return resume()
  if(id==='restart')return begin(g.id,g.mode)
  if(id==='replay')return replay()
  if(id==='skip')return results()
  if(mode==='replay'&&id.startsWith('film-'))return filmCommand(id)
  if(id==='recover'&&controlsOn()){
    pad.clear();pad.center();recover(g);return
  }
  if(id==='unload'){g.pumping=false;g.charge=0;return}
  if(id==='tilt'){
    if(mode==='menu')resume()
    pad.toggle();return
  }
  if(id.startsWith('sensor-')){
    const v=id==='sensor-on'?'Tilt on':id==='sensor-off'?'Tilt off':'Tilt unavailable'
    notice(g,v,id==='sensor-on'?'Touch to override':'Drag to steer',2)
    return
  }
  const [cmd,value]=id.split('-')
  if(cmd==='mount'){mount=+value;return menu('mount')}
  if(cmd==='brief'){activity=value;if(value==='jam')mount=1;return menu('brief')}
  if(cmd==='start')return begin(mount,value)
  if(cmd==='section')return begin(mount,'free',Math.max(0,mountains[mount].forks[+value][0]-47))
  if(cmd==='view'){
    goal+=Math.PI*.5
    return
  }
  if(cmd==='tab'){
    tab=value
    showroom.save={...save}
    return show()
  }
  if(['bike','frame','kit'].includes(cmd)){
    showroom.save[cmd]=+value
    if(!available(save,cmd,+value)){save[cmd]=+value;remember()}
    show()
    return
  }
  if(['trails','pause','settings','help','shop','points'].includes(id))menu(id)
}

by('stage').addEventListener('click',e=>{
  const b=e.target.closest('[data-go]')
  if(!b||b.disabled)return
  e.preventDefault()
  action(b.dataset.go)
})
window.addEventListener('keydown',e=>{
  if(preview||e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(mode==='title'&&e.target.tagName!=='BUTTON'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();action('quick')}
  if(mode==='replay'){
    if(e.code==='Escape'){e.preventDefault();action('skip')}
    if(e.code==='Space'||e.code==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();filmCommand('film-toggle')}
    if(e.code==='KeyC')filmCommand('film-cam')
    if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
      e.preventDefault()
      seek(film+(e.shiftKey?2:1/30)*(e.code==='ArrowLeft'?-1:1))
    }
  }
  if(mode==='menu'&&stack.at(-1)==='pause'&&e.code==='KeyP')resume()
})
function hide(){
  pad.clear();feel.stop();effects.mute();pauseMusic()
  last=bank=0
  if(controlsOn()&&!preview)menu('pause')
}
window.addEventListener('pagehide',hide)
window.addEventListener('blur',hide)
document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()})
window.addEventListener('resize',()=>{g.pumping=false;g.charge=0;pad.clear();pad.center();resize()})
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();contextLost=true;hide()
})
canvas.addEventListener('webglcontextrestored',()=>{
  render=renderer(canvas);contextLost=false;resize()
})

function displayArea(shop){
  const portrait=width<=height
  if(shop){
    const box=by('sheet').getBoundingClientRect()
    return portrait?[.061,.042,.939,box.top/height-.028]:[.032,.067,box.left/width-.025,.945]
  }
  if(portrait){
    const top=document.querySelector('h1').getBoundingClientRect().bottom
    const bottom=by('launch').getBoundingClientRect().top
    return [.064,top/height+.014,.936,bottom/height-.036]
  }
  return [by('mast').getBoundingClientRect().right/width+.014,.112,.952,.92]
}
function paint(){
  if(!render||contextLost)return
  const shop=mode==='menu'&&stack.at(-1)==='shop'
  const title=mode==='title'||mode==='menu'&&root==='title'
  const kind=shop?'shop':title?'title':mode==='replay'?'replay':'play'
  const scene=shop?showroom:g
  const rider=mode==='replay'?sampleTape(g.tape,film)||g:scene
  if(mode==='replay'){
    const i=g.sectors.findIndex(s=>film<s.elapsed)
    const s=g.sectors[i],label=s?'S'+(i+1)+'  ·  '+(s.delta!=null?signed(s.delta)+' PB':s.seconds.toFixed(2)+' s'):'Run replay'
    if(filmLabel.textContent!==label)filmLabel.textContent=label
    const time=film.toFixed(1)+' / '+duration.toFixed(1)+' s'
    if(filmTime.textContent!==time)filmTime.textContent=time
    scrub.value=film
    scrub.style.setProperty('--at',film/duration*100+'%')
    if(!filmBounds){
      const top=movie.querySelector('header').getBoundingClientRect().bottom
      const bottom=movie.querySelector('nav').getBoundingClientRect().top
      const margin=Math.min(.44,(top+4)/height)
      filmBounds=[.024,margin,.976,Math.max(.56,(bottom-4)/height)]
    }
  }
  const framing=mode==='replay'?filmBounds:shop||mode==='title'&&!launch.hidden?displayArea(shop):null
  const cam=render(scene,rider,mode==='replay'?film:clock,kind,low(),framing)
  if(mode==='play'&&!preview)hud.draw(g,width,height,cam,pad)
  else if(mode==='play'||mode==='title')hud.effects(g,width,height,cam,clock)
  else ctx.clearRect(0,0,width,height)
}
function step(){
  const input=pad.read()
  if(preview&&!rolling&&(input.turn||input.pitch||input.pump||input.brake))rolling=true
  if(!rolling)return
  tick(g,input)
}
function frame(now){
  const dt=last?clamp((now-last)/1000,0,.1):0
  last=now
  if(!document.hidden&&!contextLost){
    if(mode==='play'){
      bank+=dt
      clock+=dt
      while(bank>=DT&&!g.arrived){step();bank-=DT}
      if(!preview){
        if(lastFound!==g.found){remember();lastFound=g.found}
        feel.update(g,now)
        effects.update(g)
        for(const signal of g.effects)effects.hit(...signal)
      }
      g.effects.length=0
      budget(dt)
      if(g.arrived){
        if(preview)begin(0,'free')
        else{remember();results(true)}
      }else paint()
    }else if(mode==='replay'&&!frozen){
      clock+=dt;film+=dt*(rates[rate]||(g.highlightValue&&Math.abs(film-g.highlight)<1.45?.53:1.33))
      for(const [start,end] of g.cuts)if(film>=start&&film<end)film=end
      if(film>=duration)results()
      else paint()
    }else if(mode==='title'||mode==='menu'&&stack.at(-1)==='shop'){
      if(now-lastDraw>33){
        const span=lastDraw<0?.025:Math.min(.13,(now-lastDraw)*.001)
        lastDraw=now
        clock+=span
        if(mode==='title'){
          bank+=span*.48
          while(bank>=DT){tick(g);bank-=DT}
          g.effects.length=0
          if(g.z>190)g=newRide(0,'free',save,6)
        }else showroom.inspection+=(goal-showroom.inspection)*(1-Math.exp(-span*8.7))
        paint()
      }
    }
  }
  requestAnimationFrame(frame)
}

const afterPaint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
window.skyloopPreview={
  version:1,
  start(){
    if(ready)return ready
    preview=true;pad.stop()
    begin(0,'free')
    ready=afterPaint().then(()=>({version:1,state:'ready'}))
    return ready
  },
  async smokeTest({touch,observe}={}){
    const report=observe?.(()=>({actions:[g.steer,g.leanY],progress:g.z,playing:mode==='play'}))
    const x=width*.37,y=height*.68
    if(touch){
      for(let i=0;i<2;i++){
        if(!await touch(x,y,x-56,y-54,385))throw Error('Steering gesture rejected')
        if(g.z>0)break
        await afterPaint()
      }
    }else{
      pad.press(-1,'turn',x,y)
      pad.move(-1,x-56,y-54)
      for(let i=0;i<44;i++)step()
      pad.release(-1)
    }
    if(g.z<.01||g.x>=0)throw Error('Steering input missing')
    report?.()
    begin(0,'free')
    await afterPaint()
    if(g.z||g.steer||g.leanY||mode!=='play')throw Error('Restart failed')
    return {version:1,state:'passed'}
  }
}

logo()
render=renderer(canvas)
if(render){
  resize()
  by('boot').hidden=true
  home()
  requestAnimationFrame(frame)
}else by('boot').textContent='WebGL unavailable. Enable hardware acceleration and reload.'
