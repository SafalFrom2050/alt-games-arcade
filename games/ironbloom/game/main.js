import {controller,keys as padKey} from '../../shared/gamepad.js'
import {World} from './world.js'
import {unpack,clamp} from './matrix.js'
import {plan,input,tick,DT,snapshot} from './duel.js'
import {book,unlocked,next} from './book.js'
import {savegame,record,buy} from './save.js'
import {Sound,score} from './sound.js'
import * as ui from './ui.js'
const canvas=document.querySelector('#basin'),root=document.querySelector('#ui')
const store=savegame(),s=store.data,p=s.settings,audio=new Sound(p)
let w,bank,g,preview,screen='',stack=[],pan=2.8,mode='story',item=0,zone=0,slot='frame',choice=0
let prize={},practice=null,wave=0,finish=null,hidden=false,panPointer=null,held=new Map(),lost=false
let photoDrag=null,photoTip=0
let last=performance.now(),accum=0,now=0,previous=-1,forced=false,priorGap=0
const qa=location.hash==='#qa'
function render(){
 let html=''
 switch(screen){
  case 'title':html=ui.mainScreen(s,store.ok);break
  case 'intro':html=ui.intro();break
  case 'brief':html=ui.brief(s,item,mode);break
  case 'map':html=ui.map(s,zone,mode);break
  case 'options':html=ui.options(s,store.ok);break
  case 'help':html=ui.help(s);break
  case 'forge':html=ui.forge(s,slot,choice);break
  case 'after':html=ui.after(s);break
  case 'ending':html=ui.ending(s,finish);break
  case 'game':html=ui.hud(s);break
  case 'photo':html='<button id="photo" aria-label="Return to pause"><span>Drag to frame · tap to return</span></button>';break
  case 'pause':html=ui.pause(g);break
  case 'result':html=ui.result(g,prize,s);break
 }
 root.className=['title','game'].includes(screen)?'':'shade'+(screen==='forge'?' workshop':'')
 root.innerHTML=html
 if(screen==='ending'&&finish!==null){
   root.className='workshop ending'
   const text=root.querySelector('.scroll')
   const cue=()=>text.parentNode.classList.toggle('more',text.scrollHeight-text.scrollTop>text.clientHeight+2)
   text.onscroll=cue;cue()
 }
 if(screen==='photo')root.className='photo'
 if(screen==='game'&&hidden)root.className='hide'
 if(screen!=='game')root.querySelector('button')?.blur()
 panPointer=null;held.clear()
 const i=screen==='brief'?item:screen==='map'?zone*7:screen==='after'||screen==='ending'?62:0
 if(!preview||preview.level!==i)preview=plan(i,s.frame,s.graft)
 if(screen==='game'||screen==='pause'||screen==='result')audio.switchTo(score(g))
 else if(!stack.includes('pause'))audio.switchTo('orchard')
 previous=-1
}
function show(page,replace=false){
 if(page==='title'||page==='game'||page==='after'||page==='result')stack=[]
 else if(!replace&&screen&&screen!==page)stack.push(screen)
 screen=page;render()
}
function back(){
 if(screen==='game'){pause();return}
 if(screen==='pause'){resume();return}
 if(screen==='result'){title();return}
 const name=stack.pop()||'title'
 show(name,true)
}
function title(){mode='story';g=null;show('title')}
function pause(){
 if(screen!=='game')return
 g.queue=null;held.clear()
 hidden=false;show('pause')
}
function resume(){if(!g||lost)return;accum=0;last=performance.now();audio.quiet(false);show('game')}
function choose(id){
 if(mode!=='spar'&&!unlocked(s.records,id))return
 item=id;zone=book[id].zone;show('brief')
}
function chart(k,at){
 mode=k;zone=at==null?Math.floor((s.checkpoint?.level??s.selected)/7):at
 show('map')
}
function begin(id,m='story',resumePoint=null){
 mode=m;item=id
 g=plan(id,resumePoint?.frame??s.frame,resumePoint?.graft??s.graft,m,resumePoint?.assist??p.assist,resumePoint)
 if(m==='story'){
  s.selected=id;s.intro=true
  if(!resumePoint)s.checkpoint=null
  store.save('start');g.owner=s.last
 }
 practice=resumePoint;last=performance.now();accum=0;hidden=false
 show('game')
}
function watch(n){
 const hull=n?g.hull:Infinity
 wave=n;begin(([0,4,1,2,3,6,7,5,8][n%9]*7+(n%2?6:4)),'wake')
 g.hull=Math.min(g.maxHull,hull+(s.endings.includes(1)?28:20))
 if(s.endings.includes(0))g.pollen=Math.min(100,g.pollen+32)
}
function route(){
 const i=next(s.records,-1)
 if(i<0){show('after');return}
 if(i%7===2){chart('story',Math.floor(i/7));return}
 mode='story';choose(i)
}
function command(action){
 const [a,n]=action.split('-'),i=Number(n)
 if(a==='mute'||a==='set'&&n==='mute')p.mute=!p.mute
 audio.unlock()
 if(a!=='pause'&&a!=='resume')audio.fx('tap')
 switch(a){
  case 'back':back();return
  case 'title':title();return
  case 'mute':audio.update();store.save();render();return
  case 'help':case 'options':case 'after':show(a);return
  case 'continue':
   // The title may have been left open while another tab finished a phase.
   store.save();audio.update()
   mode='story'
   if(s.checkpoint){begin(s.checkpoint.level,'story',s.checkpoint);return}
   if(s.records[62]){show(s.endings.length?'after':'ending');return}
   if(!s.intro){show('intro');return}
   route();return
  case 'first':mode='story';choose(0);return
  case 'map':chart('story');return
  case 'missing':{const i=book.findIndex(q=>!s.records[q.id]);chart('story',Math.max(0,Math.floor(i/7)));return}
  case 'photo':w.photo={az:.985,zoom:1.04,y:2.83};show('photo');return
  case 'spar':chart('spar',0);return
  case 'iron':chart('iron',0);return
  case 'zone':zone=i;render();return
  case 'pick':choose(i);return
  case 'advance':if(s.records[62])show('after');else route();return
  case 'start':begin(item,mode);return
  case 'forge':slot='frame';choice=s.frame;show('forge');return
  case 'tab':slot=n;choice=s[n];render();return
  case 'choice':choice=i;render();return
  case 'buy':if(buy(s,slot,choice)){store.save();audio.fx('break');render()}return
  case 'set':{
   if(n==='quality')p.quality={auto:'eco',eco:'fine',fine:'auto'}[p.quality]
   else if(n!=='mute')p[n]=!p[n]
   const y=root.querySelector('.scroll').scrollTop
   audio.update();store.save();render()
   root.querySelector('.scroll').scrollTop=y
   root.querySelector('[data-do="'+action+'"]').focus({preventScroll:true})
   return
  }
  case 'pause':pause();return
  case 'resume':resume();return
  case 'retry':if(g.mode==='wake')watch(0);else begin(g.level,g.mode,practice);return
  case 'restart':if(g.mode==='wake')watch(0);else begin(g.level,g.mode);return
  case 'end':finish=null;show('ending');return
  case 'plant':finish=i;if(!s.endings.includes(i))s.endings.push(i);store.save();audio.fx('won');render();return
  case 'wake':watch(0);return
  case 'surge':watch(wave+1);return
 }
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled||lost)return
 if(b.dataset.do)command(b.dataset.do)
 if(!e.detail&&b.dataset.key&&screen==='game')input(g,b.dataset.key)
})
root.addEventListener('pointerdown',e=>{
 if(lost||e.button!==0)return
 if(screen==='photo'){
   root.setPointerCapture?.(e.pointerId)
   photoDrag={id:e.pointerId,x:e.clientX,y:e.clientY,...w.photo}
   document.querySelector('#photo span')?.remove();return
 }
 if(screen==='forge'&&!e.target.closest('section')){
  panPointer={id:e.pointerId,x:e.clientX,yaw:pan};root.setPointerCapture(e.pointerId);return
 }
 const b=e.target.closest('[data-key]')
 if(!b||screen!=='game')return
 e.preventDefault()
 try{b.setPointerCapture(e.pointerId)}catch{}
 audio.unlock()
 held.set(e.pointerId,b.dataset.key);input(g,b.dataset.key)
})
root.addEventListener('pointermove',e=>{
 if(photoDrag?.id===e.pointerId&&screen==='photo'){
   w.photo.az=clamp(photoDrag.az-(e.clientX-photoDrag.x)*.006,.19,1.58)
   w.photo.zoom=clamp(photoDrag.zoom+(photoDrag.y-e.clientY)*.003,.74,1.55)
   previous=-1;return
 }
 if(panPointer?.id===e.pointerId){pan=panPointer.yaw-(e.clientX-panPointer.x)*.017;previous=-1}
})
for(const name of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(name,e=>{
 if(photoDrag?.id===e.pointerId){
   const tap=Math.hypot(photoDrag.x-e.clientX,photoDrag.y-e.clientY)<5
   photoDrag=null
   if(tap&&name==='pointerup'&&screen==='photo')back()
 }
 if(panPointer?.id===e.pointerId)panPointer=null
 if(name==='pointercancel'&&g&&g.queue?.key===held.get(e.pointerId))g.queue=null
 held.delete(e.pointerId)
})
const shortcuts={KeyA:'west',KeyD:'east',ArrowLeft:'west',ArrowRight:'east',KeyJ:'left',KeyK:'core',KeyL:'right',Space:'guard',KeyF:'bloom',ArrowUp:'core'}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||lost)return
 if(screen==='photo'&&e.code.startsWith('Arrow')){
    e.preventDefault()
    w.photo.az=clamp(w.photo.az+(e.code==='ArrowLeft'?-.05:e.code==='ArrowRight'?.05:0),.19,1.58)
    w.photo.zoom=clamp(w.photo.zoom+(e.code==='ArrowUp'?.05:e.code==='ArrowDown'?-.05:0),.74,1.55)
    document.querySelector('#photo span')?.remove();previous=-1;return
 }
 if(screen==='photo'&&e.code==='Enter'){back();return}
 if(e.code==='Escape'||e.code==='KeyP'&&(screen==='pause'||screen==='game')){
   e.preventDefault();if(!e.repeat&&screen!=='title')back();return
 }
 if(screen!=='game')return
 if(e.code==='Space'&&document.activeElement?.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return
 const k=shortcuts[e.code]
 if(k||['KeyR','KeyM'].includes(e.code)){
   e.preventDefault();if(e.repeat)return
   if(k){audio.unlock();input(g,k)}
   else command(e.code==='KeyR'?'retry':'mute')
 }
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){pause();audio.quiet(true)}
 else{last=performance.now();audio.quiet(false)}
})
window.addEventListener('blur',()=>{if(!qa)pause()})
window.addEventListener('resize',()=>{held.clear();panPointer=null;if(g)g.queue=null;previous=-1;root.querySelector('.ending .scroll')?.onscroll?.()})
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();lost=true;pause();audio.quiet(true);root.innerHTML='<div class="loading">RESTORING THE SEA</div>'
})
canvas.addEventListener('webglcontextrestored',()=>{
 try{const photo=w?.photo;w=new World(canvas,bank,p);if(photo)w.photo=photo;lost=false;render();audio.quiet(false)}catch(e){failed(e)}
})
function advance(dt,draw=true,wall=dt){
 if(!w||lost)return
 let ev=[],view='title',q=preview
 if(screen==='game'){
   accum+=dt
   while(accum>=DT-1e-7){
    accum-=DT;tick(g)
    if(g.events.length){
      for(const e of g.events){
       if(e.type==='checkpoint'){
         practice=snapshot(g)
         if(g.mode==='story'){s.checkpoint=practice;store.save('phase',g.owner)}
         audio.switchTo(score(g))
       }
       if(e.type!=='break'||!g.events.some(v=>v.type==='pier'))audio.fx(e.type,e.dir,e.power)
       ev.push(e)
      }
      g.events.length=0
    }
    if(['lost','won'].includes(g.status)&&g.left<=0){
     if(g.status==='won'){
      prize=record(s,g)
      if(g.mode==='wake')s.wake=Math.max(s.wake,wave+1)
      store.save(g.mode==='story'?'finish':'merge',g.owner)
     }else prize={}
     show('result');break
    }
   }
 }
 if(!draw)return
 if(screen==='game'||screen==='pause'||screen==='result'||stack.includes('pause')){
  view='duel';q=g
 }else if(screen==='forge'){
  view='forge'
  preview.frame=slot==='frame'?choice:s.frame
  preview.graft=slot==='graft'?choice:s.graft
 }
 if(screen==='photo')view='photo'
 if(screen==='ending'&&finish!==null)view=finish?'bell':'seeds'
 if(!q)return
 if(previous===now&&screen!=='game')return
 previous=now
 w.resize(wall,screen==='game'&&!forced)
 w.render(q,view==='duel'||view==='photo'?g.time:p.reduce?0:now,view,pan,ev,hidden)
 if(screen==='game'&&!hidden)ui.paint(g,w,pad.label)
}
let lean=0,buttonLabel=null
const pad=controller({
 mode:()=>screen,root:()=>root,active:()=>screen==='game'||screen==='photo',
 pause:()=>screen==='photo'?back():pause(),back,
 start:()=>{if(screen==='pause')resume();else if(screen==='title')command('continue');else back()},
 bindings:[['south','Guard on gold'],['west','Left strike'],['north','Core strike'],['east','Right strike'],['lb rb','Dodge left / right'],['lt rt','Bloom'],['Stick','Dodge or frame a photo']],
 clear(){lean=0;if(buttonLabel){buttonLabel=null;previous=-1}},
 play(p,dt){
   if(screen==='photo'){
     if(p.hit(padKey.east|padKey.south))return back()
     if(p.x||p.y||p.rx||p.ry){
       w.photo.az=clamp(w.photo.az+(p.x||p.rx)*dt*1.38,.19,1.58)
       w.photo.zoom=clamp(w.photo.zoom-(p.y||p.ry)*dt,.74,1.55)
       root.querySelector('#photo span')?.remove();previous=-1
     }
     return
   }
   if(!buttonLabel&&p.active){buttonLabel=p.label;previous=-1}
   const tilt=Math.abs(p.x)>.51?Math.sign(p.x):Math.abs(p.x)<.24?0:lean
   let k
   if(p.hit(padKey.south))k='guard'
   else if(p.hit(padKey.west))k='left'
   else if(p.hit(padKey.east))k='right'
   else if(p.hit(padKey.north))k='core'
   else if(p.hit(padKey.lb))k='west'
   else if(p.hit(padKey.rb))k='east'
   else if(p.hit(padKey.lt|padKey.rt))k='bloom'
   else if(tilt&&tilt!==lean)k=tilt<0?'west':'east'
   lean=tilt
   if(k)input(g,k)
 }
})
function animate(n){
 if(forced)return
 if(!lost)pad.poll(n)
 const gap=(n-last)/1000,wall=clamp(gap,0,.125)
 // A missed presentation must not use up the end of a guard window.
 // Hold the first frame back. Sustained low frame rates still advance.
 const dt=screen==='game'&&gap>.15&&priorGap<.08?0:wall
 last=n;priorGap=gap;now+=dt
 if(!document.hidden){
   const frozen=screen==='photo'||screen==='pause'||screen==='result'||stack.includes('pause')||screen==='game'&&g.lesson
   if(previous<0||!frozen&&(screen==='game'||!p.reduce&&now-previous>.032))advance(dt,true,wall)
 }
 requestAnimationFrame(animate)
}
function failed(e){
 console.error(e);root.innerHTML='<section class="paper"><h2>The foundry needs WebGL 2</h2><p>Reopen this file in a recent browser with graphics acceleration enabled.</p><button data-do="reload">Try again</button></section>'
 root.querySelector('button').onclick=()=>location.reload()
}
async function init(){
 bank={...await unpack('giants'),...await unpack('basin')}
 w=new World(canvas,bank,p)
 show('title');advance(0)
 if(qa){
   window.studio={
    get game(){return g},get screen(){return screen},get world(){return w},
    get save(){return s},get audio(){return audio},get held(){return held.size},
    freeze(){forced=true},run(){if(forced){forced=false;last=performance.now();requestAnimationFrame(animate)}},
    step(n=4,draw=true){now+=n*DT;advance(n*DT,draw)},
    start:(i,m='story')=>begin(i,m),input:k=>input(g,k),command,
    clean(v=true){hidden=v;root.classList.toggle('hide',v);advance(0)}
   }
 }
 requestAnimationFrame(animate)
}
init().catch(failed)
