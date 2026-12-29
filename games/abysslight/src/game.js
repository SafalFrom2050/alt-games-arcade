import {controller,keys as padKey} from '../../shared/gamepad.js'
import {ocean} from './scene.js'
import {dive,update,step,select,tag} from './dive.js'
import {library,record,count,numberOfCrew} from './progress.js'
import {mixer} from './music.js'
import {charts,nextDive,rigs,unlocked} from './atlas.js'
import {showMenu} from './screens.js'
import {cockpit,instruments} from './hud.js'
import {clamp,abs,max,min} from './math.js'
import {resolution} from './quality.js'
export function game(canvas,ui){
 const store=library(),{save,sync}=store
 const opt=save.options,mix=mixer(opt),boot=dive(0)
 const view={id:save.selected||nextDive(save),region:0,final:'',newRig:''}
 view.region=charts[view.id].region
 const stick={},hold=new Map(),keyboard=new Set(),pressed={}
 let gl,mode='title',last='title',g=save.mid||null,stack=[],lost=false,cam,t=0,prev=performance.now(),accum=0,menuDraw=0,checkpoint=0
 const quality=resolution()
 function config(){
    document.documentElement.classList.toggle('reduced',opt.motion)
    mix.settings()
 }
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   const cap=Math.min(opt.compact?1.2:2.2,window.devicePixelRatio||1,Math.sqrt((opt.compact?318000:1340000)/(w*h)))
   // Keep at least 0.9 pixels per CSS pixel on small low-DPR displays.
   const floor=Math.min(.9,Math.sqrt(228000/(w*h)))
   const ratio=opt.compact?cap:Math.max(floor,cap*quality.scale)
   const W=Math.max(2,Math.round(w*ratio)),H=Math.max(2,Math.round(h*ratio))
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;menuDraw=0}
 }
 const reset=()=>{
   for(let k of Object.keys(pressed))delete pressed[k]
   hold.clear();keyboard.clear();stick.x=stick.y=0;stick.id=null
   for(const e of ui.querySelectorAll('.held'))e.classList.remove('held')
 }
 function freeze(){
   reset()
   if(mode==='play'&&g&&!g.result){save.mid=g;sync();show('pause')}
 }
 function show(next,push=false){
    if(push)stack.push(mode)
    reset();accum=0;last=mode;mode=next
    document.body.dataset.mode=mode
    ui.innerHTML=mode==='play'?cockpit():showMenu(mode,g,view,save,store.blocked)
    if(mode!=='play')ui.querySelector('section')?.scrollTo(0,0)
    menuDraw=0;quality.reset();prev=performance.now()
 }
 function start(resume=false){
   stack=[]
   g=resume?(save.mid||g):dive(view.id,save.rig,opt.relaxed)
   if(!g||g.result)return show('title')
   view.id=save.selected=g.id;view.region=g.region
   if(!resume)g.flight=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
   save.mid=g;sync(!resume);checkpoint=g.time+8;view.newRig=''
   show('play')
 }
 function chart(){
    stack=[]
    let id=nextDive(save)
    if(mode==='pause'||mode==='lost'||mode==='won'&&g.id%5!==4)id=g.id
    if(mode==='title'&&save.selected%5!==4&&save.records[save.selected]&&!save.records[save.selected+1])id=save.selected+1
    view.region=charts[id].region;show('chart')
 }
 function tap(action){
   if(!action)return
   mix.unlock()
   const [k,a]=action.split('-')
   let v=Number(a)
   if(k!=='sound'&&k!=='focus'&&k!=='launch'&&k!=='plot')mix.sound('tick')
   switch(k){
     case 'intro':view.id=0;view.region=0;show('brief',true);break
     case 'sound':opt.sound=!opt.sound;config();sync();show(mode);break
     case 'settings':case 'journal':case 'guide':case 'rig':show(k,true);break
     case 'back':{
       if(mode==='play'){freeze();break}
       if(mode==='pause'){start(true);break}
       if(mode==='choice')return
       if(mode==='chart'){show('title');break}
       if(mode==='course'){const dest=stack.pop()||'pause';show(dest);break}
       show(stack.pop()||'title');break
     }
     case 'opt':if(Object.hasOwn(opt,a)){
       opt[a]=!opt[a];config();sync();resize()
       const sw=ui.querySelector('[data-do="'+action+'"]')
       sw.setAttribute('aria-checked',opt[a]);sw.querySelector('i').textContent=opt[a]?'On':'Off'
     }break
     case 'chart':chart();break
     case 'sea':view.region=v;show('chart');break
     case 'brief':if(unlocked(v,save)){
       view.id=v;view.region=charts[v].region;save.selected=v;sync()
       if(mode==='won'){stack=['chart'];show('brief')}
       else show('brief',true)
     }break
     case 'equip':if(rigs[v]&&count(save)>=rigs[v][2]*5){save.rig=v;sync();show('rig')}break
     case 'retry':view.id=g.id;start();break
     case 'launch':start();break
     case 'resume':start(true);break
     case 'pause':freeze();break
     case 'focus':pressed.focus=true;break
     case 'course':save.mid=g;sync();show('course',true);break
     case 'plot':select(g,a);save.mid=g;start(true);break
     case 'ending':view.final='';stack=[];show('ending');break
     case 'end':view.final=save.ending=a;view.names=numberOfCrew(save);view.epoch=t;view.skip=opt.motion;sync();show('ending');mix.sound('iris');break
     case 'names':view.skip=true;show('ending');break
   }
 }
 function coords(e){
   if(hold.get(e.pointerId)==='tether'&&g.path[g.i]?.k==='W'){
     stick.pull=e.clientY-stick.winY>18
   }
   if(e.pointerId!==stick.id)return
   let x=(e.clientX-stick.startX)/stick.r,y=(stick.startY-e.clientY)/stick.r
   stick.x=abs(x)<.13?0:clamp(x,-1,1);stick.y=abs(y)<.14?0:clamp(y,-1,1)
 }
 function release(e){
   const name=hold.get(e.pointerId)
   if(name==='tether')stick.pull=false
   hold.delete(e.pointerId)
   if(stick.id===e.pointerId){stick.x=stick.y=0;stick.id=null}
   if(name&&![...hold.values()].includes(name))ui.querySelector('[data-hold="'+name+'"]')?.classList.remove('held')
 }
 ui.addEventListener('pointerdown',e=>{
   if(e.button>0)return
   mix.unlock()
   if(mode!=='play')return
   let el=e.target.closest('[data-hold],[data-tap]')
   if(!el&&e.clientX<innerWidth*.52&&e.clientY>innerHeight*.36&&!e.target.closest('button'))el=ui.querySelector('#steer')
   if(!el)return
   e.preventDefault()
   try{el.setPointerCapture(e.pointerId)}catch{}
   if(el.dataset.tap){
     pressed[el.dataset.tap==='sonar'?'ping':el.dataset.tap]=true
     return
   }
   if(el.dataset.hold==='tether'){stick.winY=e.clientY;stick.pull=false}
   if(el.dataset.hold==='stick'){
     if(stick.id!=null)return
     const r=ui.querySelector('#joy').getBoundingClientRect()
     stick.id=e.pointerId;stick.r=r.width*.36
     const x=r.x+r.width*.5,y=r.y+r.height*.5
     const direct=abs(e.clientX-x)<r.width*.66&&abs(e.clientY-y)<r.height*.66
     stick.startX=direct?x:e.clientX;stick.startY=direct?y:e.clientY;coords(e)
   }
   el.classList.add('held')
   hold.set(e.pointerId,el.dataset.hold)
 })
 ui.addEventListener('pointermove',coords)
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,release)
 ui.addEventListener('click',e=>{
    const el=e.target.closest('button')
    if(!el)return
    if(el.dataset.do)tap(el.dataset.do)
    if(e.detail===0&&el.dataset.tap)pressed[el.dataset.tap==='sonar'?'ping':'light']=true
 })
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return
   if(e.code==='Escape'||e.code==='KeyP'){
     if(!e.repeat)tap('back')
     e.preventDefault()
     return
   }
   if(mode!=='play'){
      if(e.code==='Enter'&&e.target===document.body&&mode==='title')tap(save.mid?'resume':count(save)?'chart':'intro')
      return
   }
   if(e.code==='Enter'&&e.target.dataset.hold){
     e.preventDefault()
     hold.set('keyboard',e.target.dataset.hold);e.target.classList.add('held');return
   }
   if(!['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyW','KeyS','KeyA','KeyD','KeyR','KeyF','KeyL','KeyM','KeyQ','KeyE','ShiftLeft','ShiftRight'].includes(e.code))return
   e.preventDefault()
   if(e.repeat)return
   mix.unlock()
   if(e.code==='KeyM')return tap('course')
   const key={Space:'ping',KeyL:'light',KeyQ:'focus'}[e.code]
   if(key)pressed[key]=true
   keyboard.add(e.code)
 })
 window.addEventListener('keyup',e=>{keyboard.delete(e.code);if(e.code==='Enter')release({pointerId:'keyboard'})})
 let helm=null
 const pad=controller({
   mode:()=>mode,active:()=>mode==='play',pause:freeze,root:()=>ui,
   back:()=>tap('back'),start:()=>tap(mode==='title'?(save.mid?'resume':count(save)?'chart':'intro'):'back'),
   view:()=>tap('course'),
   bindings:[['Stick','Turn / thrust / reverse'],['Right-stick','Depth'],['lb rb','Dive / rise'],['south','Sonar'],['west lt','Tether, reverse to pull'],['east rt','Boost'],['north','Lamp'],['l3','Change focus'],['view','Course chart']],
   clear(){helm=null},
   play(p){
     helm=p
     if(p.hit(padKey.south))pressed.ping=true
     if(p.hit(padKey.north))pressed.light=true
     if(p.hit(padKey.l3))pressed.focus=true
   }
 })
 function input(){
   const k=(a,b)=>keyboard.has(a)||keyboard.has(b),held=x=>{for(let j of hold.values())if(j===x)return true;return false}
   if(helm)return {go:-helm.y,turn:helm.x,lift:+helm.down(padKey.rb)-helm.down(padKey.lb)||-helm.ry,
     boost:helm.down(padKey.east|padKey.rt),tether:helm.down(padKey.west|padKey.lt),...pressed}
   return {go:stick.pull&&held('tether')?-1:stick.y||(+k('KeyW','ArrowUp')-k('KeyS','ArrowDown')),turn:stick.x||(+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')),
    lift:+(held('rise')||k('KeyR'))-(held('sink')||k('KeyF')),boost:held('boost')||k('ShiftLeft','ShiftRight'),tether:held('tether')||k('KeyE'),...pressed}
 }
 window.addEventListener('pagehide',()=>{freeze();mix.suspend()})
 window.addEventListener('blur',()=>{freeze();mix.suspend()})
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){freeze();mix.suspend()}
   else{prev=performance.now();menuDraw=0}
 })
 document.addEventListener('contextmenu',e=>e.preventDefault())
 // Resize the drawing buffer only immediately before submitting a frame.
 // A delayed orientation event must not clear a paused or restored canvas.
 window.addEventListener('resize',()=>{reset();menuDraw=0})
 canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();lost=true;freeze()
   ui.insertAdjacentHTML('beforeend','<b id="recovery">Restoring the ocean…</b>')
 })
 const init=()=>{try{gl=ocean(canvas);lost=false;menuDraw=0;resize()}catch{lost=true;ui.innerHTML='<main class="veil"><div class="sheet"><h1>The sea needs WebGL 2</h1><p>Try a browser with hardware acceleration enabled, then reopen the game.</p></div></main>'}}
 canvas.addEventListener('webglcontextrestored',()=>{ui.querySelector('#recovery')?.remove();init()})
 function tick(){
    let c=input()
    update(g,c)
    for(const k in pressed)delete pressed[k]
    let ask=false
    if(g.events.length>1){
       const priority={hit:5,warn:4,alert:3,rescue:2,arrive:2}
       g.events.sort((a,b)=>(priority[b]||0)-(priority[a]||0))
    }
    for(const e of g.events){
       if(e==='turn'&&!g.bonus)ask=true
       if(e==='ping'&&g.reveal===0)ask=false
       mix.sound(e)
    }
    g.events.length=0
    if(g.result){
       if(g.result==='air')mix.sound('air')
       const n=count(save)
       if(g.result==='won'){
          record(save,g)
          let rig=rigs.find(v=>v[2]*5===count(save)&&count(save)>n)
          if(rig)view.newRig=rig[0]
       }
       save.mid=null;sync();stack=[]
       show(g.result==='won'?'won':'lost')
    }else if(ask){
       save.mid=g;sync();show('choice')
    }else if(g.time>checkpoint){
       checkpoint=g.time+8;save.mid=g;sync()
    }
 }
 function frame(now){
   let delta=(now-prev)/1000;prev=now
   if(!lost&&!document.hidden){
     pad.poll(now)
     let dt=clamp(delta,0,.125)
     const live=mode==='play'
     if(live||mode==='title'||mode==='ending'||mode==='chart'||mode==='brief')t+=dt*(opt.motion?.31:1)
     if(mode==='ending'&&view.final&&!view.skip&&t-view.epoch>=8.5){view.skip=true;show('ending')}
     if(live){
       accum+=dt
       while(accum>=step&&mode==='play'){accum-=step;tick()}
       if(!opt.compact&&quality.sample(delta))resize()
     }
     mix.frame(g,mode)
     if(mode==='play'||!menuDraw||(['title','ending'].includes(mode)&&now-menuDraw>33)){
        if(!menuDraw)resize()
        const demo=!g||['title','chart','ending','brief','journal'].includes(mode)
        const world=demo?boot:g
        if(demo)boot.region=mode==='ending'?7:mode==='title'?0:view.region
        boot.finale=mode==='ending'&&view.final?{choice:view.final,age:t-view.epoch,names:view.names}:null
        boot.rig=save.rig
        cam=gl.render(world,t,demo,opt.compact||quality.low,opt.motion)
        menuDraw=now
        if(mode==='play')instruments(g,cam,input(),pad.label)
     }
   }
   requestAnimationFrame(frame)
 }
 config();show('title');init();requestAnimationFrame(frame)
}
