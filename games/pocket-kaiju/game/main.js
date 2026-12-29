import {createGameUi} from './skyloop-game-ui.js'
import {fitCanvas} from './skyloop-mobile.js'
import {clamp,sizes,cities} from './world.js'
import {newGame,duel,DT,step,changeSize,choose,summon,rally} from './game.js'
import {controls} from './controls.js'
import {feedback} from './feel.js'
import {playMusic,pauseMusic} from './music.js'
import {by,initIcons,cityLabel,panels} from './panels.js'
import {loadBook,writeBook,collect,unlocked} from './progress.js'
import {hud} from './hud.js'
import {renderer,camera} from './render.js'

let preview=window.__skyloopPreviewSession?.version===1
let surface=by('world'),cpu=false
const glass=by('hud'),ctx=glass.getContext('2d')
const book=loadBook(preview?{}:window)
const feel=feedback(preview?{}:window,book)
const low=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4
let game=newGame(book.city,'tour',0,book.skin),mode='home',origin='home',stack=[]
let width=1,height=1,paint,lost=false,store=true,ready=null
let dtBank=0,last=0,clock=0,lastDraw=0,warm=0,detail=2,scale=1,frames=0,slow=0,smooth=0,photo={}
initIcons()
const ui=createGameUi({title:'Pocket Kaiju',settings:{
  fields:[
    {id:'sound',kind:'toggle',label:'Sound effects',value:book.sound},
    {id:'music',kind:'toggle',label:'Music',value:book.music},
    ...(feel.available?[{id:'haptic',kind:'toggle',label:'Vibration',value:book.haptic}]:[]),
    {id:'steady',kind:'toggle',label:'Reduce camera shake',value:book.steady},
    {id:'quality',kind:'choice',label:'Graphics',value:book.quality,options:[
      {value:'auto',label:'Auto'},{value:'lite',label:'Light'},{value:'fine',label:'Fine'}]}
  ],
  onChange(key,value){
    book[key]=value;save()
    if(key==='quality'){resetQuality();size();draw()}
    if(key==='sound'&&!value)feel.stop()
    if(key==='music'&&!value)pauseMusic()
  },onClose:back
}})
const panel=panels(book,act,ui)
const active=()=>mode==='play'&&!game.end&&!game.mutation&&!lost
const control=controls(glass,active,act,wake,()=>mode==='photo',(x,y,zoom=0)=>{
  photo.az-=x*.009
  photo.pitch=clamp(photo.pitch+y*.009,.04,1.45)
  photo.zoom=clamp(photo.zoom+zoom*.003,.5,1.6)
  draw()
})
glass.addEventListener('wheel',e=>{
  if(mode!=='photo')return
  e.preventDefault();photo.zoom=clamp(photo.zoom+e.deltaY*.001,.5,1.6);draw()
},{passive:false})
function save(){if(!preview)store=writeBook(book,window)}
function remember(){
  if(!preview){collect(book,game);save()}
}
function wake(){
  if(!preview&&mode==='play'&&!game.end&&!document.hidden){
    feel.wake();playMusic(book.music)
  }
}
function quiet(){feel.stop();pauseMusic()}
function resetQuality(){
  const auto=book.quality==='auto'
  scale=auto&&low?.84:1;detail=cpu||book.quality==='lite'?0:auto&&low?1:2;frames=slow=smooth=0
}
function resolution(){
  const fine=book.quality==='fine',lite=book.quality==='lite'
  const max=cpu?(fine?300000:lite?89000:164000):fine?1920000:lite?320000:low?570000:1110000
  const d=Math.min(fine?2:lite?1:clamp(devicePixelRatio||1,1,1.76),Math.sqrt(max/(width*height)))*scale
  const w=Math.max(1,Math.round(width*d)),h=Math.max(1,Math.round(height*d))
  if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
}
function size(){
  const bounds=fitCanvas(glass,ctx)
  width=Math.max(1,bounds.width);height=Math.max(1,bounds.height)
  resolution()
}
function adapt(delta){
  if(book.quality!=='auto'||!delta||mode!=='play')return
  if(delta>.031)slow++
  if(++frames<72)return
  if(slow>19){
    scale=Math.max(.62,scale*.855)
    detail=Math.max(0,detail-1)
    smooth=0;resolution()
  }else if(slow<4&&++smooth>=3){
    scale=Math.min(1,scale+.073);smooth=0
    if(!cpu&&scale>.86)detail=Math.min(low?1:2,detail+1)
    resolution()
  }else if(slow>=4)smooth=0
  frames=slow=0
}
function draw(){
  if(!paint||lost)return
  game.visor=book.visor
  game.cape=book.cape?book.rounds:0
  const home=mode==='home'||mode==='menu'&&origin==='home'
  const portrait=mode==='photo'
  const cam=camera(game,clock,width/height,home,portrait?photo:{still:book.steady,intro:warm})
  paint(game,clock,cam,home,detail)
  ctx.clearRect(0,0,width,height)
  if(mode==='play'&&!preview)hud(ctx,width,height,game,cam,control)
}
function reset(){
  panel.dismiss();control.clear()
  by('play').hidden=by('home').hidden=by('photo').hidden=true
  last=dtBank=lastDraw=0;stack=[]
}
function home(){
  quiet();reset()
  mode='home';clock=warm=0
  game=newGame(book.city,'tour',0,book.skin)
  cityLabel(book)
  by('home').hidden=preview
  draw()
}
function resume(){
  reset();mode='play'
  by('play').hidden=preview
  glass.focus({preventScroll:true})
  wake();draw()
}
function begin(kind,city=book.city,stage=0){
  game=newGame(city,kind,stage,preview?0:book.skin)
  clock=0;warm=preview||stage>0?0:1
  resume()
}
function arena(power,previous,perk){
  game=duel(power,book.skin,previous,perk)
  clock=warm=0
  resume()
}
function restart(){
  if(game.circuit)return arena(game.p.power)
  begin(game.mode,game.city,game.mode==='free'?game.initial:0)
}
function present(){
  panel.open(stack.at(-1),game,!store)
}
function menu(name){
  if(preview)return
  if(mode!=='menu'){
    origin=mode;reset();mode='menu';quiet();draw()
  }
  stack.push(name);present()
}
function back(){
  if(mode!=='menu'||stack.at(-1)==='mutation'||stack.at(-1)==='finished')return
  stack.pop()
  if(stack.length)present()
  else if(origin==='home')home()
  else resume()
}
function result(){
  if(mode!=='play'||preview)return
  quiet()
  if(game.mode==='rush'){
    reset();mode='result';panel.rushResult(game)
  }else menu('finished')
}
function act(a){
  if(preview)return
  const g=game
  if(a==='escape'){
    if(mode==='photo')return act('photoExit')
    if(mode==='play'&&active())return menu('pause')
    if(mode==='menu'&&stack.at(-1)!=='settings')return back()
    return
  }
  if(a==='enter'){if(mode==='home')act('tour');return}
  if(a==='home'){if(!g.end&&origin!=='home')remember();home();return}
  if(a==='resume')return resume()
  if(a==='back')return back()
  if(a.startsWith('city')||a.startsWith('look')){
    book.city=+a.slice(4)
    save()
    game=newGame(book.city,'tour',0,book.skin)
    draw();present()
    return
  }
  if(a==='prev'||a==='next'){
    book.city=(book.city+(a==='next'?1:cities.length-1))%cities.length
    save();return home()
  }
  if(a==='tour')return begin('tour')
  if(a==='hunt')return begin('hunt')
  if(a==='race')return begin('race')
  if(a==='circuit'){
    if(book.wins)menu(a)
    return
  }
  if(/^duel[012]$/.test(a)&&book.wins)return arena(+a.slice(4))
  if(/^gift[012]$/.test(a)&&g.circuit&&g.end==='win'&&g.city<cities.length-1)
    return arena(g.p.power,g,+a.slice(4))
  if(a==='cape'){
    if(book.rounds>=3){book.cape=!book.cape;save();draw();present()}
    return
  }
  if(a==='visor'){
    if(book.race.some(Boolean)){book.visor=!book.visor;save();draw();present()}
    return
  }
  if(a==='advance'&&!g.circuit){book.city=(g.city+1)%cities.length;save();return begin(g.mode)}
  if(a==='startRush')return begin('rush',0)
  if(a==='free'){begin('free',book.city,3);menu('lab');return}
  if(a==='restart')return restart()
  if(a==='rally'&&rally(g))return resume()
  if(a.startsWith('power')){
    const n=+a.slice(5)
    if(n!==2||book.wins){choose(g,n);resume()}
    return
  }
  if(a==='larger'||a==='smaller'){
    changeSize(g,(g.p.stage+(a==='larger'?1:sizes.length-1))%sizes.length)
    if(g.time===0){g.p.size=sizes[g.p.stage];g.initial=g.p.stage}
    present();draw();return
  }
  if(a==='boss'){summon(g);resume();return}
  if(a.startsWith('lab')&&a.length===4){choose(g,+a.slice(3));present();return}
  if(a.startsWith('skin')){
    const i=+a.slice(4)
    if(unlocked(book,i)){g.skin=book.skin=i;save();draw();present()}
    return
  }
  if(a.startsWith('pin')){
    const n=+a.slice(3)
    g.waypoint=null
    g.pin=g.mode!=='hunt'&&g.pin===n?null:n
    return resume()
  }
  if(a==='photo'){
    photo={az:0,zoom:.78,pitch:.32,still:true}
    by('photo').classList.add('guide')
    panel.dismiss();mode='photo';by('photo').hidden=false;draw();return
  }
  if(a==='clean'){by('photo').hidden=true;return}
  if(a==='reveal'){by('photo').hidden=false;return}
  if(a==='photoExit'){by('photo').hidden=true;mode='menu';draw();present();return}
  if(a==='pause'&&!active())return
  if(['pause','settings','atlas','rush','book','lab','help','map','huntBrief','raceBrief'].includes(a))menu(a)
}
// A second thumb can pause while the steering thumb stays down. Some
// browsers suppress the synthetic click after a canceled multi-touch drag.
by('play').querySelector('[data-act="pause"]').addEventListener('pointerdown',e=>{
  if(e.button===0&&active()){e.preventDefault();act('pause')}
})
by('bay').addEventListener('click',e=>{
  const el=e.target.closest('button[data-act]')
  if(!el||el.disabled||preview)return
  e.preventDefault();act(el.dataset.act)
})
function suspend(){
  quiet();control.clear();dtBank=last=0
  if(active()&&!preview)menu('pause')
}
window.addEventListener('blur',suspend)
window.addEventListener('pagehide',suspend)
window.addEventListener('resize',()=>{control.clear();size();draw()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
function status(text){
  by('status').textContent=text;by('status').hidden=!text
}
function init(){
  try{paint=renderer(surface)}catch{paint=null}
  if(!paint){
    const alt=document.createElement('canvas')
    alt.id='world';alt.setAttribute('aria-hidden','true')
    surface.replaceWith(alt);surface=alt
    cpu=true;detail=0
    paint=renderer(surface,true)
  }
  size();draw()
}
surface.addEventListener('webglcontextlost',e=>{e.preventDefault();suspend();lost=true;status('Restoring the city…')})
surface.addEventListener('webglcontextrestored',()=>{lost=false;status('');init()})

function advance(dt,now){
  const g=game,found=g.found
  dtBank+=dt
  while(dtBank>=DT){
    step(g,g.stop>0?{}:control.read(g.p));dtBank-=DT;clock+=DT
    warm=Math.max(0,warm-DT*2.42)
    if(g.mutation&&preview)choose(g,0)
    if(g.mutation)break
  }
  // Persist before the first victory frame. The celebration is optional
  // for progress, including when a tab is closed in that short window.
  if(g.end&&!g.recorded){
    g.first=g.mode==='tour'&&g.end==='win'&&!book.wins
    g.recorded=true
    remember()
    pauseMusic()
  }else if(found!==g.found&&g.mode!=='free')remember()
  if(g.events.length&&!preview)feel.play(g.events,now)
  g.events.length=0
  if(g.mutation)menu('mutation')
  else if(g.endTime>1.24)result()
}
function frame(now){
  const dt=last?clamp((now-last)*.001,0,.138):0
  last=now
  if(!document.hidden&&!lost&&paint){
    if(mode==='play'){
      advance(dt,now)
      if(mode==='play'){adapt(dt);draw()}
    }else if(mode==='home'&&now-lastDraw>=39){
      clock+=Math.min(.097,(now-lastDraw)*.001);lastDraw=now;draw()
    }
  }
  requestAnimationFrame(frame)
}
const afterPaint=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
window.skyloopPreview={
  version:1,
  start(){
    if(ready)return ready
    preview=true;quiet();begin('tour',0)
    ready=afterPaint().then(()=>({version:1,state:'ready'}))
    return ready
  },
  async smokeTest({touch,observe}={}){
    const checkpoint=observe?.(()=>({actions:[game.p.vx,game.p.vz],progress:game.odometer,playing:mode==='play'}))
    const x=width*.33,y=height*.76
    if(touch){
      for(let i=0;i<2&&game.odometer===0;i++){
        if(!await touch(x,y,x-17,y-92,420))throw Error('Touch rejected')
        await afterPaint()
      }
    }else{
      control.press(-1,x,y);control.move(-1,x-17,y-92)
      for(let i=0;i<29;i++)step(game,control.read())
      control.release(-1)
    }
    if(game.odometer<.04||game.p.z>=27.98)throw Error('Mochi did not move')
    checkpoint?.()
    restart();await afterPaint()
    if(mode!=='play'||game.odometer!==0||game.score!==0||game.p.z!==28)throw Error('Round did not reset')
    return {version:1,state:'passed'}
  }
}
resetQuality();cityLabel(book);init();by('home').hidden=preview
requestAnimationFrame(frame)
