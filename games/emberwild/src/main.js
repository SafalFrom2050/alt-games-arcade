import {controller,keys as padKey} from '../../shared/gamepad.js'
import {world} from './world.js'
import {init,win,key} from './play.js'
import {hearth} from './save.js'
import {open,book} from './atlas.js'
import {step} from './travel.js'
import {ui} from './interface.js'
import {studio} from './sound.js'
const canvas=document.querySelector('canvas'),page=document.querySelector('dialog'),error=document.getElementById('error')
function boot(){
 let store
 try{store=localStorage}catch{}
 const record=hearth(store,matchMedia('(prefers-reduced-motion:reduce)').matches)
 const {d,save}=record
 let g=init(d),paint=world(canvas),audio=studio(d),lost=false,time=0,seen=0,acc=0,quality=2,ratio=1,avg=16,counter=0,lastFrame
 const down=new Set(),fingers=new Map()
 let walk=null,actions={},aim={x:0,z:0}
 function clear(){
  walk=null;down.clear();fingers.clear();aim={x:0,z:0};actions={}
  const stick=document.querySelector('#stick')
  if(stick){stick.removeAttribute('style');stick.firstChild.removeAttribute('style')}
  for(let b of document.querySelectorAll('.held'))b.classList.remove('held')
 }
 const panel=ui(d,{
  controller:()=>pad.label,
  start(id,restart=false,skip=false){
   if(!open(id,d))return
   d.cleared=false
   if(id===g.id&&g.mode==='play'&&!restart&&!skip&&panel.mode==='map'&&d.seen[id]){panel.show(g,'game',true);return}
   g=init(d,id,restart);save(restart?'restart':'')
   panel.show(g,g.mode==='choice'?'choice':skip||g.k>0?'game':'story',true)
  },canSave:()=>record.ok&&!record.conflict,conflict:()=>record.conflict,save,clear,
  win(k){win(g,k);save('choose');panel.show(g,'win',true)},
  home(){save();if(record.conflict&&record.refresh())g=init(d);panel.show(g,'title',true)},
  tone(k){actions.tone=k}
 })
 function pause(){
  if(panel.mode==='game'){save();panel.show(g,'pause',true)}
  else if(panel.mode==='pause')panel.handle('resume',g)
  else if(['map','chart','settings','help','journal','pageRead','restart'].includes(panel.mode))panel.handle('back',g)
 }
 panel.show(g,'title',true)
 window.addEventListener('storage',event=>{
  if(event.key!==key||!event.newValue)return
  if(panel.mode==='title'&&record.refresh()){
   g=init(d);panel.show(g,'title',true)
  }else{
   const was=record.conflict
   record.observe()
   if(!was&&record.conflict){
    if(panel.mode==='game')pause()
    else if(panel.mode==='pause')panel.show(g,'pause',true)
   }
  }
 })
 function resize(resetInput=true){
  const w=canvas.clientWidth,h=canvas.clientHeight
  ratio=Math.min(devicePixelRatio||1,quality===2?2:quality?1.53:1.06,Math.sqrt((quality===2?1670000:quality?881000:471000)/(w*h)))
  canvas.width=Math.max(1,Math.floor(w*ratio));canvas.height=Math.max(1,Math.floor(h*ratio))
  if(resetInput)clear()
 }
 resize()
 window.addEventListener('resize',resize)
 window.addEventListener('orientationchange',clear)
 canvas.addEventListener('webglcontextlost',ev=>{
  ev.preventDefault();lost=true;save();clear()
  if(panel.mode==='game')pause()
  error.textContent='Resting the lanterns…'
 })
 canvas.addEventListener('webglcontextrestored',()=>{paint=world(canvas);resize();lost=false;error.textContent='';seen=0})
 function visibility(hidden=document.hidden){
  audio.visibility(hidden);seen=0
  if(hidden){clear();if(panel.mode==='game')pause();else save()}
 }
 document.addEventListener('visibilitychange',()=>visibility())
 window.addEventListener('pagehide',()=>visibility(true))
 window.addEventListener('pageshow',()=>visibility())
 window.addEventListener('blur',()=>{clear();if(panel.mode==='game')pause()})
 page.addEventListener('cancel',ev=>{ev.preventDefault();pause()})
 function move(ev){
  if(walk?.id!==ev.pointerId)return
  let x=ev.clientX-walk.x,y=ev.clientY-walk.y
  let l=Math.hypot(x,y),n=Math.min(1,l/walk.r)
  aim.x=l>4?x*n/l:0;aim.z=l>4?y*n/l:0
  const knob=document.querySelector('#stick i')
  if(knob)knob.style.transform='translate('+aim.x*32+'px,'+aim.z*32+'px)'
 }
 function button(ev){
  const el=ev.target.closest('button')
  if(!el||el.disabled)return
  if(el.dataset.do==='muted'){
   panel.handle('muted',g)
   if(!d.muted)audio.start()
   audio.sync(g,panel.mode)
   return
  }
  audio.start()
  if(el.dataset.do){
   audio.effect({kind:'tap'});panel.handle(el.dataset.do,g)
  }else if(el.dataset.act&&ev.detail===0)actions[el.dataset.act]=true
 }
 document.addEventListener('click',button)
 function pointer(ev){
  if(ev.target.closest('[data-do="muted"]'))return
  audio.start()
  if(panel.mode!=='game'||g.dance||ev.button>0)return
  const el=ev.target.closest('button')
  if(el&&!el.dataset.act)return
  if(!el&&walk!==null)return
  ev.preventDefault()
  try{ev.target.setPointerCapture(ev.pointerId)}catch{}
  if(el){
   const k=el.dataset.act;actions[k]=true;fingers.set(ev.pointerId,k);el.classList.add('held');return
  }
  const mouse=ev.pointerType==='mouse'
  const stick=document.querySelector('#stick')
  const box=stick.getBoundingClientRect()
  const fixed=Math.hypot(ev.clientX-box.x-box.width/2,ev.clientY-box.y-box.height/2)<box.width*.71
  walk={id:ev.pointerId,x:fixed?box.x+box.width/2:mouse?innerWidth/2:ev.clientX,y:fixed?box.y+box.height/2:mouse?innerHeight*.54:ev.clientY,r:mouse&&!fixed?68:32}
  if(!mouse&&!fixed){
   stick.style.left=walk.x-box.width*.5+'px';stick.style.top=walk.y-box.height*.5+'px'
  }
  move(ev)
 }
 function lift(ev){
  // Some touch browsers only grant activation on release.
  if(ev.type==='pointerup'&&ev.pointerType==='touch'&&!d.muted&&!ev.target.closest?.('[data-do="muted"]'))audio.start()
  let id=ev.pointerId
  if(walk?.id===id){
   walk=null;aim.x=aim.z=0
   const stick=document.querySelector('#stick')
   if(stick){stick.removeAttribute('style');stick.firstChild.removeAttribute('style')}
  }
  if(fingers.has(id)){
   let k=fingers.get(id);fingers.delete(id)
   if(![...fingers.values()].includes(k))document.getElementById(k)?.classList.remove('held')
   if(ev.type==='pointercancel')delete actions[k]
  }
 }
 document.addEventListener('pointerdown',pointer)
 document.addEventListener('pointermove',move)
 for(let name of ['pointercancel','lostpointercapture','pointerup'])document.addEventListener(name,lift)
 document.addEventListener('contextmenu',ev=>ev.preventDefault())
 const mapping={KeyE:'song',KeyJ:'attack',KeyK:'dash',Space:'attack',KeyR:'ride',ShiftLeft:'dash'}
 document.addEventListener('keydown',ev=>{
  if(ev.altKey||ev.ctrlKey||ev.metaKey)return
  const c=ev.code
  if(c==='KeyM'){
   if(ev.repeat)return
   d.muted=!d.muted;save()
   if(!d.muted)audio.start()
   audio.sync(g,panel.mode)
   if(panel.mode==='title'||panel.mode==='settings')panel.show(g,panel.mode)
   return
  }
  audio.start()
  if(c==='Escape'||c==='KeyP'){if(!ev.repeat){ev.preventDefault();pause()}return}
  if(panel.mode!=='game'){
   if(c==='Enter'&&!ev.repeat&&document.activeElement?.tagName!=='BUTTON')document.querySelector('dialog[open] .primary,#ui .primary')?.click()
   return
  }
  if(c==='Space'&&ev.target.closest('button'))return
  if(g.dance&&/^Digit[123]$/.test(c)){if(!ev.repeat)actions.tone=Number(c.at(-1))-1;return}
  if(mapping[c]||c.startsWith('Arrow'))ev.preventDefault()
  down.add(c)
  if(mapping[c]&&!ev.repeat)actions[mapping[c]]=true
 })
 document.addEventListener('keyup',ev=>down.delete(ev.code))
 let padX=0,padZ=0,strike=false
 const pad=controller({
  mode:()=>panel.mode+(panel.mode==='game'&&g.dance?'-duet':''),
  active:()=>panel.mode==='game',pause,back:pause,
  start:()=>panel.mode==='title'?panel.handle('begin',g):pause(),
  bindings:[['Stick','Walk / ride'],['south rt','Hold to attack'],['east rb','Dash'],['west','Sing'],['north','Mount / dismount'],['lb','Trail map'],['lt','Journal'],['west south east','Duet notes 1 / 2 / 3']],
  clear(){padX=padZ=0;strike=false},
  play(p){
   if(g.dance){
    if(p.hit(padKey.west))actions.tone=0
    if(p.hit(padKey.south))actions.tone=1
    if(p.hit(padKey.east))actions.tone=2
    return
   }
   if(p.hit(padKey.lb|padKey.lt))return panel.handle(p.hit(padKey.lb)?'map':'journal',g)
   padX=p.x;padZ=p.y;strike=p.down(padKey.south|padKey.rt)
   if(p.hit(padKey.south|padKey.rt))actions.attack=true
   if(p.hit(padKey.east|padKey.rb))actions.dash=true
   if(p.hit(padKey.west))actions.song=true
   if(p.hit(padKey.north))actions.ride=true
  }
 })
 function tick(){
  const key=(a,b)=>Number(down.has('Key'+a)||down.has('Arrow'+b))
  const x=aim.x+padX+key('D','Right')-key('A','Left'),z=aim.z+padZ+key('S','Down')-key('W','Up')
  const yaw=g.bridge?.v.mode==='^'?.01:.119
  const inputs={...actions,x:x*Math.cos(yaw)+z*Math.sin(yaw),z:z*Math.cos(yaw)-x*Math.sin(yaw),attack:actions.attack||strike||down.has('KeyJ')||down.has('Space')||[...fingers.values()].includes('attack')}
  actions={}
  let duet=g.dance
  step(g,inputs)
  if(!!duet!==!!g.dance)clear()
  for(let ev of g.events){
   if(ev.kind==='save')save()
   else{audio.effect(ev);paint.burst(ev)}
  }
  g.events.length=0
  if(g.mode!=='play'){save();panel.show(g,g.mode,true)}
 }
 function frame(now){
  if(document.hidden||lost){requestAnimationFrame(frame);return}
  pad.poll(now)
  const ms=seen?now-seen:16.66
  seen=now
  const dt=Math.min(.12,ms*.001)
  if(panel.mode==='game'){
   acc+=dt
   while(acc>=1/60&&panel.mode==='game'){tick();acc-=1/60}
   // Include sustained slow frames in the decision. Keep isolated stalls
   // from dominating the average and recover detail gradually.
   avg=avg*.946+Math.min(ms,150)*.054
   if(++counter>(avg>64?8:avg>46?15:avg>40?29:112)){
    const desired=avg>27?Math.max(0,quality-1):avg<18.21?Math.min(2,quality+1):quality
    if(desired!==quality){quality=desired;resize(false)}
    counter=0
   }
  }else acc=0
  audio.sync(g,panel.mode)
  let active=['game','title','story','hub','win','choice','page','lost'].includes(panel.mode)
  if(active)time+=dt*(d.quiet?.25:1)
  let view=panel.mode==='title'?'title':['hub','win','choice'].includes(panel.mode)?'hub':['story','page','lost'].includes(panel.mode)?'story':'game'
  if(panel.mode==='game'||!lastFrame||now-lastFrame>=(active&&!d.quiet?32:91)){
   const space=page.open&&panel.mode!=='choice'&&(view==='hub'||view==='story')?Math.max(.2,1-(page.offsetHeight+16)/innerHeight):1
   let result=paint.render(g,time,dt,quality,view,space)
   panel.update(g,result,pad.label);lastFrame=now
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
try{boot()}catch(e){error.textContent=e.message;console.error(e)}
