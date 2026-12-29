import {controller,keys as padKey} from './gamepad.js'
import {createGameUi} from './skyloop-game-ui.js'
import {fitCanvas} from './skyloop-mobile.js'
import {clamp,bearing} from './yard.js'
import {storageKey,say,unlocked,deliver} from './story.js'
import {fresh,tick,recover,rest,offer,aim,speak,land,craft,snapshot,restore,DT} from './sim.js'
import {launch,returnHome,ferry} from './rain.js'
import {cast} from './friends.js'
import {sunshine,camera} from './sun.js'
import {playMusic,pauseMusic} from './music.js'
import {feedback} from './feedback.js'
import {atmosphere} from './light.js'
import {guide} from './guide.js'
import {controls} from './touch.js'
import {fit} from './wardrobe.js'

const by=id=>document.getElementById(id)
const glass=by('glass'),surface=by('garden'),ctx=glass.getContext('2d'),panel=guide(action)
let drawLights=atmosphere(ctx)
let preview=window.__skyloopPreviewSession?.version===1,ready
const small=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4
const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
let game=fresh(),mode='title',stack=[],origin='title',held=0,clock=0,dt=0,last=0,bank=0
let width=0,height=0,left=0,bottom=0,lost=false,paint,slow=0,frames=0,quality=small?1:2,stable=0
let turnMoss=null,hello=-10,outfit=null,shownAt=0,dirty=false
let best=0,save=null,stored=true,lastSave=0,ending=0
const prefs={sound:true,music:true,vibration:true,graphics:'auto',motion:!matchMedia('(prefers-reduced-motion:reduce)').matches}
if(!preview){
  try{
    const data=JSON.parse(localStorage.getItem(storageKey)||'{}')
    if(data.game?.version===1)save=data.game
    best=Math.max(0,Math.floor(Number(data.best)||0))
    for(const id of ['sound','vibration','motion'])if(typeof data.prefs?.[id]==='boolean')prefs[id]=data.prefs[id]
    prefs.music=typeof data.prefs?.music==='boolean'?data.prefs.music:prefs.sound
    if(['auto','fine','lite'].includes(data.prefs?.graphics))prefs.graphics=data.prefs.graphics
  }catch{stored=false}
}
const sound=feedback(preview?{}:window,prefs)
const ctrl=controls(glass,()=>mode==='play'&&!game.outcome&&!game.finale&&!game.burst,()=>game,action,wake)
const ui=createGameUi({title:'Tiny World',settings:{
  fields:[
    {id:'sound',kind:'toggle',label:'Sound effects',value:prefs.sound},
    {id:'music',kind:'toggle',label:'Music',value:prefs.music},
    ...(sound.available?[{id:'vibration',kind:'toggle',label:'Vibration',value:prefs.vibration}]:[]),
    {id:'motion',kind:'toggle',label:'Camera motion',value:prefs.motion},
    {id:'graphics',kind:'choice',label:'Scenery',value:prefs.graphics,options:[{value:'auto',label:'Auto'},{value:'lite',label:'Light'},{value:'fine',label:'Fine'}]}
  ],
  onChange(id,v){prefs[id]=v;remember(false);if(id==='graphics'){resolution();render()}},
  onClose:back
}})
function remember(run=true){
  if(preview)return
  if(run&&!game.race&&mode!=='title'&&!(mode==='menu'&&origin==='title'))save=snapshot(game)
  try{localStorage.setItem(storageKey,JSON.stringify({game:save,prefs,best}));stored=true}catch{stored=false}
  lastSave=game.t
}
function silence(){pauseMusic();sound.stop()}
function wake(){
  if(!preview&&mode==='play'&&!document.hidden&&!game.outcome){
    sound.start()
    playMusic(prefs.music)
  }
}
function reset(){
  turnMoss=null;outfit=null;ctrl.clear();panel.close();ui.dismiss();stack=[];last=bank=dt=0
  by('start').hidden=by('hud').hidden=true
}
function resume(){
  reset();mode='play';by('hud').hidden=preview
  wake();glass.focus({preventScroll:true});render()
}
function begin(race=false,newGame=false){
  game=race||newGame||preview||!save?fresh(race):restore(save)
  drawLights=atmosphere(ctx);clock=lastSave=ending=0
  if(race)ctrl.calibrate()
  resume()
  if(!game.race)remember()
}
function restart(){begin(game.race,true)}
function title(){
  if(mode!=='title')remember()
  reset();silence();mode='title';game=fresh()
  game.yaw=width>height*1.2?-.32:0
  hello=-10
  game.a=game.yaw+Math.PI-.48
  if(save&&unlocked(save)[save.hat])game.hat=save.hat
  if(save?.stamps===7)game.stamps=7
  panel.title(save,best);by('start').hidden=preview;render()
}
function menu(id){
  if(preview)return
  if(mode!=='menu'){
    origin=mode
    remember();ctrl.clear();mode='menu';silence();stack=[]
    by('hud').hidden=by('start').hidden=true
  }
  stack.push(id)
  show(id)
}
function show(id){
  if(id==='settings'){panel.close();ui.showSettings()}
  else panel.open(id,game,{best,tilt:ctrl.tilt,stored})
  if(id==='outfit'){
    shownAt=0
    outfit=fit(game,()=>{dirty=true})
    render()
  }
}
function back(){
  if(mode!=='menu'||stack.at(-1)==='finish')return
  const id=stack.pop()
  if(id==='outfit'){outfit=null;render()}
  if(id==='talk')game.tale=null
  if(stack.length)show(stack.at(-1))
  else if(origin==='title')title()
  else resume()
}
function focus(){
  const q=aim(game)
  if(!q.p){menu(game.under?'map':'pack');return}
  game.face=bearing(game,q.p);game.pitch=0
  if(q.hint)say(game,q.hint,3.4)
}
function action(id){
  if(preview)return
  if(id==='back')return back()
  if(id==='title')return title()
  if(id==='play')return begin()
  if(id==='run'||id==='retry')return begin(true)
  if(id==='new')return begin(false,true)
  if(id==='retry-water'||id==='shore'||id==='ferry'){
    if(id==='retry-water')launch(game,true)
    else if(id==='shore')returnHome(game)
    else ferry(game)
    ending=0;remember();return resume()
  }
  if(id==='continue'){ending=0;game.outcome='';game.finale=0;return resume()}
  if(id==='recover'){ending=0;recover(game,!!game.outcome);remember();return resume()}
  if(id==='tilt'){ctrl.toggle();if(mode==='menu')resume();return}
  if(id.startsWith('tilt')){say(game,id==='tiltOff'?'Tilt off':id==='tiltWait'?'Hold still to centre tilt':'Tilt unavailable · Drag to steer');return}
  if(id.startsWith('post-')){if(deliver(game,+id.slice(5))){resume();focus()}return}
  if(id==='story'){game.pin=null;resume();return focus()}
  if(id==='dawn'||id==='dusk'){rest(game,id==='dusk');remember();return resume()}
  if(id==='outfit'&&stack.at(-1)==='pack')return menu('outfit')
  if(outfit){
    if(id==='wear'&&outfit.wear()){remember();back()}
    else if(id==='left'||id==='right')outfit.turn(id==='left'?1:-1)
    else if(id.startsWith('try-'))outfit.select(+id.slice(4))
    return
  }
  if(id.startsWith('craft-')||id==='heal'){
    if(game.zone)return
    if(craft(game,id==='heal'?'salve':id.slice(6))){
      remember();resume();if(game.tale)menu('talk')
    }
    return
  }
  if(id==='focus')return focus()
  if(id==='use'){
    const key=offer(game)?.[0]
    if(!key)return
    if(key==='home')return menu('home')
    if(key==='land')land(game)
    else speak(game,key)
    if(game.tale)menu('talk')
    else if(game.finale||game.burst){ctrl.clear();by('hud').hidden=true}
    remember()
    return
  }
  if(game.zone&&id==='pack')id='map'
  if(game.race&&['map','pack'].includes(id))return
  if(['pause','race','points','settings','map','pack','home','help','erase'].includes(id))menu(id)
}
// A second finger can trigger an interaction while the movement finger is
// still down. Mobile browsers may suppress the compatibility click entirely.
by('hud').addEventListener('touchend',e=>{
  if(e.target.closest('button[data-act]')&&e.cancelable)e.preventDefault()
},{passive:false})
by('hud').addEventListener('pointerup',e=>{
  if(e.pointerType!=='touch'||mode!=='play')return
  const b=e.target.closest('button[data-act]')
  if(!b||b.disabled)return
  const r=b.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return
  e.preventDefault()
  action(b.dataset.act)
})
by('game').addEventListener('click',e=>{
  if(e.pointerType==='touch'&&e.target.closest('#hud button[data-act]'))return
  const b=e.target.closest('button[data-act]')
  if(!b||b.disabled)return
  e.preventDefault();action(b.dataset.act)
  if(mode==='play')glass.focus({preventScroll:true})
})
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||preview||e.repeat||e.metaKey||e.altKey||e.ctrlKey)return
  if(outfit&&['ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();outfit.turn(e.code==='ArrowLeft'?1:-1)
    return
  }
  if(mode==='title'&&['ArrowLeft','ArrowRight'].includes(e.code)){
    game.a+=(e.code==='ArrowRight'?-1:1)*Math.PI/6
    return
  }
  if(mode==='title'&&['Space','Enter'].includes(e.code)&&e.target.tagName!=='BUTTON'){e.preventDefault();begin()}
  if(mode==='menu'&&(e.code==='KeyP'&&stack.at(-1)==='pause'||e.code==='KeyB'&&stack.at(-1)==='pack'||e.code==='KeyM'&&stack.at(-1)==='map')){
    e.preventDefault();back()
  }
})
// The character on the title is the live rig. Rotate it without starting a
// game, even on a phone with motion control enabled in the previous session.
glass.addEventListener('pointerdown',e=>{
  if(mode!=='title'||preview||turnMoss||e.button!==0)return
  turnMoss={id:e.pointerId,x:e.clientX,y:e.clientY,a:game.a}
  glass.setPointerCapture(e.pointerId)
})
glass.addEventListener('pointermove',e=>{
  if(turnMoss?.id!==e.pointerId)return
  const dx=e.clientX-turnMoss.x
  if(Math.abs(dx)>3)game.a=turnMoss.a-dx*6.2/Math.min(width,height)
})
glass.addEventListener('pointerup',e=>{
  if(turnMoss?.id!==e.pointerId)return
  if(Math.hypot(e.clientX-turnMoss.x,e.clientY-turnMoss.y)<8){
    hello=clock
    game.a=game.yaw+Math.PI-.48
  }
  turnMoss=null
})
glass.addEventListener('lostpointercapture',e=>{if(e.pointerId===turnMoss?.id)turnMoss=null})
function suspend(){
  turnMoss=null
  ctrl.clear();silence();last=bank=0
  if(mode==='play'&&!preview&&!game.outcome&&!game.finale)menu('pause')
  else if(mode==='play')remember()
}
window.addEventListener('blur',suspend)
window.addEventListener('pagehide',suspend)
window.addEventListener('alt-games:checkpoint',suspend)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
function detail(){return prefs.graphics==='auto'?quality:prefs.graphics==='lite'?0:2}
function resolution(){
  const level=detail(),cap=prefs.graphics==='fine'?1800000:[285000,560000,1090000][level]
  const dpr=Math.min(Math.max(1.05,devicePixelRatio||1),[1,1.32,2][level],Math.sqrt(cap/width/height))
  const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr))
  if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
}
function resize(){
  const b=fitCanvas(glass,ctx),css=getComputedStyle(by('game'))
  width=b.width;height=b.height;left=parseFloat(css.paddingLeft);bottom=parseFloat(css.paddingBottom)
  ctrl.resize(width,height);resolution()
  if(mode==='title'){
    const angle=width>height*1.2?-.32:0
    game.a+=angle-game.yaw;game.yaw=angle
  }
  render()
}
function render(){
  if(lost||!paint||!width)return
  if(outfit){
    ctx.clearRect(0,0,width,height)
    return outfit.render(paint,width,height,performance.now()*.001,true)
  }
  const title=mode==='title'||mode==='menu'&&origin==='title'
  const cam=camera(game,width,height,clock,title,!prefs.motion)
  if(title&&clock-hello<2.23)cam.greeting=clock-hello+.98
  paint(cam,game,clock,detail(),cast)
  const q=aim(game)
  drawLights(game,cam,clock,dt,width,height,{title,preview,stick:ctrl.stick,aim:q,left,bottom})
  if(!title&&!preview&&mode==='play'){
    by('hud').hidden=!!(game.finale||game.burst)
    if(!by('hud').hidden)panel.hud(game,q,touch,pad.label)
  }
}
function finish(){
  if(game.race&&game.outcome==='won'){
    best=Math.max(best,game.score);remember();reset();silence();mode='results';panel.results(game)
  }else menu('finish')
}
let hand=null,pulse=0
const pad=controller({
  mode:()=>mode+(stack.at(-1)||''),root:()=>by('start'),primary:'#play,button.gold:not([data-act=new])',
  active:()=>mode==='play',pause:()=>menu('pause'),back,start:()=>mode==='title'?begin():back(),
  bindings:[['Stick','Move'],['Right-stick','Look'],['south','Leap / rise'],['west','Strike / dive'],['east rt','Dash'],['north','Interact'],['lt','Face objective'],['lb','Pack'],['rb','Map'],['l3','Heal']],
  clear(){hand=null;pulse=0},
  play(p,seconds){
    if(game.outcome||game.finale||game.burst)return
    hand=p;pulse|=p.pressed
    if(p.rx||p.ry){
      game.face=null
      game.pitch=clamp(game.pitch+p.ry*seconds*1.66,-.31,.57)
    }
    for(const [mask,id] of [[padKey.north,'use'],[padKey.lt,'focus'],[padKey.lb,'pack'],[padKey.rb,'map'],[padKey.l3,'heal']]){
      if(p.hit(mask)){action(id);return}
    }
  }
})
function input(){
  const control=ctrl.read()
  if(!hand)return control
  const buttons=hand.held|pulse
  pulse=0
  return {x:hand.x,z:-hand.y,look:hand.rx,leap:!!(buttons&padKey.south),
    strike:!!(buttons&padKey.west),boost:!!(buttons&(padKey.rt|padKey.east))}
}
function loop(now){
  requestAnimationFrame(loop)
  if(document.hidden||lost)return
  if(!preview)pad.poll(now)
  if(outfit){
    if(dirty||now-shownAt>=50){
      outfit.render(paint,width,height,now*.001)
      dirty=false;shownAt=now
    }
    return
  }
  if(mode==='menu'||mode==='results')return
  if(mode==='title'&&now-held<50)return
  dt=last?clamp((now-last)/1000,0,.128):0;last=held=now;clock+=dt
  if(mode==='title'){render();return}
  bank+=dt
  while(bank>=DT&&!game.tale&&!game.outcome){tick(game,input());bank-=DT}
  if(prefs.graphics==='auto'){
    if(dt>.032)slow++
    if(++frames>=80){
      if(slow>21){quality=Math.max(0,quality-1);stable=0}
      else if(slow<4&&++stable>=3){quality=Math.min(small?1:2,quality+1);stable=0}
      frames=slow=0;resolution()
    }
  }
  if(!preview){
    if(game.t-lastSave>1||game.events.some(e=>['craft','crack','pop','star','win'].includes(e.id)))remember()
    sound.update(game)
  }
  render()
  game.events.length=0
  if(game.tale)menu('talk')
  else if(game.outcome&&!preview){if(!ending)pauseMusic();ending+=dt;if(ending>.68)finish()}
}
window.addEventListener('resize',resize)
surface.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;suspend()})
surface.addEventListener('webglcontextrestored',()=>{lost=false;paint=sunshine(surface);resize()})

const painted=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
window.skyloopPreview={
  version:1,
  start(){
    if(ready)return ready
    preview=true;ctrl.off();silence();begin()
    ready=painted().then(()=>({version:1,state:'ready'}))
    return ready
  },
  async smokeTest({touch,observe}={}){
    const checkpoint=observe?.(()=>({actions:[game.vx,game.vz],progress:game.distance,playing:mode==='play'}))
    const x=width*.33,y=height*.72
    if(touch){
      for(let i=0;i<2;i++){
        if(!await touch(x,y,x-36,y-82,412))throw Error('Gesture rejected')
        if(game.distance>.01)break
        await painted()
      }
    }else{
      ctrl.press(1,'stick',x,y);ctrl.move(1,x-36,y-82)
      for(let j=0;j<32;j++)tick(game,ctrl.read())
      ctrl.release(1)
    }
    if(game.distance<=.01||game.z>=25||game.x>=0)throw Error('No movement')
    checkpoint?.()
    restart();await painted()
    if(game.distance!==0||game.z!==25||game.vx!==0||game.vz!==0||mode!=='play')throw Error('Restart failed')
    return {version:1,state:'passed'}
  }
}
paint=sunshine(surface)
if(paint){resize();if(preview)begin();else title();by('loading').hidden=true;requestAnimationFrame(loop)}
else by('loading').textContent='Tiny World needs WebGL. Enable hardware acceleration to play.'
