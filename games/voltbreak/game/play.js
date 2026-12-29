import {controller,keys as padKey} from '../../shared/gamepad.js'
import {Engine,tint,mix} from './engine.js'
import {render,suits} from './scene.js'
import {effects,course} from './rooftops.js'
import {dt,step,track,start,clamp,rx,ry} from './ride.js'
import {jobs,labels,rule,met,tally} from './jobs.js'
import {all,read,save,available,finish,Trace,next,checkpoint} from './book.js'
import {Radio} from './radio.js'
import {controls} from './input.js'
import {lesson,hud,pace} from './coach.js'
import {content} from './panels.js'

const $=s=>document.querySelector(s),canvas=$('#world'),panel=$('#panel'),overlay=$('#hud')
const book=read(),prefs=book.prefs,radio=new Radio(prefs)
const state={book,view:'title',job:all[next(book)],d:all[next(book)].district,local:save(book),trial:false,tip:'',spin:0,
  preview:book.suit,hex:suits.map(n=>'#'+n.toString(16).padStart(6,'0'))}
const persist=intent=>{state.local=save(book,undefined,intent)}
const words={cut:'Gold line',snap:'Perfect release',slack:'Late line',wall:'Wallrun',kick:'Wall kick',roll:'Roll',trick:'Clean roll',swing:'Swing',stamp:'Stamp',thermal:'Thermal',glide:'Wing landing',brush:'Close call',skim:'Glove skim',vault:'Fan vault',thread:'Lime thread',stumble:'Short roll',wait:'Hold the wall',wide:'Wide pass'}
let g,broken=false,now=performance.now(),seconds=0,acc=0,lastDraw=-1,dpr=devicePixelRatio>1.7?.75:1,slow=0,fast=0,ready=0
let trace,ghost,key,history=[],dirty=true,viewed=true
const active=()=>state.view==='play'&&!broken
function set(view,remember=false){
 const previous=state.view
 if(remember)history.push(previous)
 else if(!['options','how','shop'].includes(view))history=[]
 if(view==='credits'&&previous!==view)state.firstLight=seconds
 state.view=view
 const ingame=view==='play'
 if(!ingame){
   controlsPad.clear();radio.hush()
   const trackId=['title','map','credits','done'].includes(view)?0:radio.target
   radio.cue(trackId,['paused','failed','tip'].includes(view)?.129:.236)
 }
 overlay.hidden=!ingame;overlay.classList.toggle('left',prefs.left)
 document.body.classList.toggle('reduce',prefs.reduced)
 panel.className=view
 panel.innerHTML=ingame?'':content(state,gamepad.label)
 panel.scrollTop=0
 $('#announcer').textContent=ingame?state.job.name+' · Run':panel.querySelector('h2')?.textContent||'Voltbreak'
 if(!ingame){
    const first=panel.querySelector('.primary:not(:disabled),.job.active')||panel.querySelector('button')
    // Leave initial focus with the portal until the player enters this frame.
    if(first&&(window.parent===window||document.hasFocus()||navigator.userActivation?.isActive)){
      if(first.getBoundingClientRect().bottom>innerHeight){
        const title=panel.querySelector('h2')||panel.firstElementChild
        title.tabIndex=-1;title.focus({preventScroll:true})
      }else first.focus({preventScroll:true})
    }
 }else document.activeElement?.blur?.()
 dirty=true
}
let handle
panel.addEventListener('pointerdown',e=>{
 if(state.view==='shop'&&!e.target.closest('.sheet')){
   handle={id:e.pointerId,x:e.clientX}
   try{panel.setPointerCapture(handle.id)}catch{}
 }
})
panel.addEventListener('pointermove',e=>{
 if(state.view==='shop'&&e.pointerId===handle?.id){
    state.spin+=(e.clientX-handle.x)*.016;handle.x=e.clientX;dirty=true
 }
})
for(let name of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(name,()=>{handle=null})
function select(id){
 if(!available(book,id))return
 state.p=null;book.focus=id;state.job=all[id];state.d=all[id].district
 state.trial=id>=48;persist();set('brief')
}
function runMusic(){
 const {job,sector}=state.p.course
 const which=job.id===47&&sector===3?0:job.trial||job.district===5||job.district===4||sector===3||job.goal.key==='race'?2:1
 radio.cue(which,which===2?.33:.30)
}
function resume(delay=.34){
 set('play');ready=delay;acc=0;now=performance.now();runMusic()
 hud(state.p,book,state.run)
}
function launch(fresh=false){
 const j=state.job
 if(fresh){delete book.check[j.id];persist(j.id)}
 const run=state.run=book.check[j.id]||checkpoint(j)
 const c=track(j,run.sector,run.branch),p=state.p=start(c,book.gear)
 p.par=(run.time+c.end/15)+.5
 if(run.sector===3)p.rival=j.goal.key==='race'?rule(p).limit:j.star.key==='race'?c.end/15+.5:0
 p.sparks=[];key='.'+[j.id,run.sector,run.branch].join('.')
 trace=new Trace();ghost=prefs.ghost?Trace.load(key):null
 controlsPad.clear();resume(.34)
}
function pause(){
 if(active())set('paused')
}
function retry(){
 if(!state.p)return
 if(state.view!=='failed')state.run.tries++
 if(!state.job.trial&&state.run.sector)book.check[state.job.id]=state.run
 const tries=state.run.tries
 launch();state.run.tries=tries
}
function back(){
 const to=history.pop()||'title'
 if(to==='paused'&&!state.p)set('title')
 else set(to)
}
function action(a){
 if(broken)return
 const v=state.view
 radio.unlock()
 if(a!=='mute')radio.play('tap')
 if(a.startsWith('job-'))return select(+a.slice(4))
 if(a.startsWith('option-')){
   const k=a.slice(7)
   prefs[k]=!prefs[k];persist();radio.unlock();radio.mix()
   const offset=panel.scrollTop
   set(v)
   panel.querySelector('[data-act="'+a+'"]')?.focus({preventScroll:true})
   panel.scrollTop=offset;return
 }
 if(a.startsWith('colour-')){state.preview=+a.slice(7);return set('shop')}
 switch(a){
    case 'go':launch();break
    case 'new':launch(true);break
    case 'again':select(state.job.id);break
    case 'home':set('title');break
    case 'continue':if(v==='title'&&book.done[47]){state.trial=true;set('map')}else select(next(book));break
    case 'map':state.trial=v==='title'?false:state.job.trial&&v!=='map';state.d=state.job.district;set('map');break
    case 'trials':state.trial=true;set('map');break
    case 'credits':set('credits');break
    case 'prev':case 'next':state.d=(state.d+(a==='prev'?7:1))%8;set('map');break
    case 'options':case 'how':set(a,true);break
    case 'shop':state.preview=book.suit;state.kit=book.gear;set('shop',true);break
    case 'gear-prev':case 'gear-next':state.kit=(state.kit+(a==='gear-prev'?3:1))%4;set('shop');break
    case 'equip':book.gear=state.kit;book.suit=state.preview;persist();back();break
    case 'back':back();break
    case 'mute':{
      const muted=prefs.sfx||prefs.music
      if(muted)state.prev=[prefs.music,prefs.sfx]
      ;[prefs.music,prefs.sfx]=muted?[false,false]:state.prev||[true,true]
      persist();radio.unlock();radio.mix();set(v);break
    }
    case 'pause':pause();break
    case 'resume':resume();break
    case 'relax':prefs.relaxed=!prefs.relaxed;persist();set('failed');break
    case 'skip':prefs.guide=false;persist();resume(.59);break
    case 'got':book.tips[state.tip]=true;persist();resume(.56);break
    case 'retry':retry();break
 }
}
const controlsPad=controls({active,pause,retry,left:()=>prefs.left,unlock:()=>{if(radio.c?.state!=='running')radio.unlock()},onKeyboard:()=>{},menu:menuKey})
function menuKey(code){
 if(state.view==='paused'&&code!=='KeyR')action('resume')
 else if(code==='KeyR'&&['paused','failed'].includes(state.view))action('retry')
 else if(code==='Escape'){
   if(['shop','how','options'].includes(state.view))back()
   else if(state.view==='tip')action('got')
   else if(state.view!=='title')action('home')
 }
}
// Keep short taps until the next physics step, even at a high refresh rate.
let stick=null,takeoff=false,roll=false
const gamepad=controller({
 mode:()=>state.view,active,pause,root:()=>panel,primary:'.primary,.job.active',
 back:()=>menuKey('Escape'),start:()=>state.view==='title'?action('continue'):menuKey('Escape'),
 bindings:[['Stick','Steer / sprint / brake'],['south rt','Jump, hold to glide'],['west lt','Hold line, release to swing'],['east rb','Air trick']],
 clear(){stick=null;takeoff=roll=false},
 play(p){
   stick=p
   if(p.hit(padKey.south|padKey.rt))takeoff=true
   if(p.hit(padKey.east|padKey.rb))roll=true
 }
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(b&&!b.disabled)action(b.dataset.act)
})
function conclude(p){
 if(p.status==='fail'||!met(p)){
   state.fault=p.status==='done'
   const r=rule(p)
   state.fail=state.fault?(r.key==='race'?'Lo crossed in '+r.limit.toFixed(1)+'s. Push forward to sprint, especially on rooftops.':'You scored '+tally(r.key,p.counts)+' of '+r.n+'. Check Moves and try this leg again.'):p.reason
   state.run.tries++
   if(!state.job.trial&&state.run.sector)book.check[state.job.id]=state.run
   persist();set('failed')
 }else{
   trace.save(key,p.time)
   const result=finish(book,p,state.run)
   persist(state.job.id)
   if(result.complete){state.record=result;set('done')}
   else{state.run=result;set('relay')}
 }
}
function advance(cmd){
 const p=state.p
 step(p,cmd);trace.push(p)
 for(const [k,n] of p.events){
    radio.play(k)
    if(words[k]){
       p.word=words[k]+(n>1?' ×'+n:'');p.flash=p.time+.66
       if(!prefs.reduced&&['stamp','snap','skim','kick','brush','trick'].includes(k)){
          p.sparks.push({x:p.x,y:p.y+(k==='skim'?.06:1.11),z:p.z,t:p.time,c:tint(k==='stamp'?0xfaff50:0x65fffe)})
          if(p.sparks.length>5)p.sparks.shift()
       }
    }
 }
 p.events.length=0
 if(p.status!=='go')return conclude(p)
 if(prefs.guide){
   const tip=lesson(p,book.tips)
   if(tip){state.tip=tip;set('tip')}
 }
}
// Lo follows a district timetable. Her horizontal and vertical path connects
// the actual moving platforms. Her finish line is the displayed time limit.
function other(p){
 const r=rule(p)
 if(!p.rival)return prefs.ghost&&ghost?.at(p.time)
 const c=p.course,z=c.end*p.time/p.rival,t=p.time
 if(z>c.end)return
 let a=c.turns.find(a=>z<a.b.start)
 const d=a?.a||c.roofs.at(-1),q=a?clamp((z-a.z)/a.gap):0
 const x=rx(d,t),y=ry(d,t),wing=q>0&&a.gap>20
 return {x:(q?mix(x,rx(a.b,t),q):x)+1.32,y:q?mix(y,ry(a.b,t),q)+Math.sin(q*Math.PI)*3.18:y,z,ground:q===0,stride:t*2.43,wing:wing?1:0}
}
function fit(){
 const limit=Math.min(2,devicePixelRatio||1,Math.sqrt(1520000/(innerWidth*innerHeight)))
 const scale=limit*dpr
 const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 dirty=true
}
function draw(){
 const {view:v,job:j,p}=state
 const menu=!p||['title','shop','map','brief','credits','done','relay'].includes(v)||['options','how'].includes(v)&&!history.includes('paused')
 let t=prefs.reduced?0:seconds
 let player=menu?{x:0,y:0,z:0,ground:true,speed:0}:p
 let opts={aspect:canvas.width/canvas.height,mode:menu?v==='shop'?'shop':'title':'play',district:v==='title'?0:v==='map'?state.d:j.district,
    t:menu?t:p.time,still:prefs.reduced,spin:state.spin+Math.sin(t*.42)*.66-.37,low:dpr<.84,suit:v==='shop'?state.preview:book.suit}
 if(v==='credits'){
   const u=prefs.reduced?7:seconds-state.firstLight
   opts.mode='credits';opts.district=7;opts.t=u;opts.votes=book.votes
   player={x:Math.sin(u*.39)*1.42,y:31+.68*Math.sin(u*.67),z:u*10.8,wing:1,glide:true,steer:Math.sin(.61*u),speed:11,vx:.55*Math.cos(u*.39)}
 }
 if(!menu){
   opts.course=course;opts.other=other(p)
   opts.after=()=>effects(g,p,opts)
 }
 render(g,player,opts);dirty=false
}
function frame(ms){
 requestAnimationFrame(frame)
 let elapsed=Math.max(0,(ms-now)/1000);now=ms
 if(broken||document.hidden)return
 gamepad.poll(ms)
 seconds+=Math.min(.05,elapsed)
 if(active()){
    const p=state.p
    if(elapsed<.4&&ready<=0){
       slow=elapsed>.024?slow+1:Math.max(0,slow-1)
       fast=elapsed<.0185?fast+1:0
       if(slow>=9&&dpr>.59){dpr=Math.max(.58,dpr*.84);fit();slow=0}
       if(fast>=190&&dpr<1){dpr=Math.min(1,dpr+.075);fit();fast=0}
    }
    if(ready>0)ready-=elapsed
    else acc+=Math.min(elapsed,.08334)*pace(p,book)
    if(acc>=dt-1e-8){
      const cmd=controlsPad.read()
      if(stick){
        cmd.x=stick.x;cmd.y=-stick.y
        cmd.wing=stick.down(padKey.south|padKey.rt);cmd.hook=stick.down(padKey.west|padKey.lt)
        cmd.jump=cmd.jump||takeoff;cmd.trick=cmd.trick||roll
        takeoff=roll=false
      }
      controlsPad.show(cmd)
      while(acc>=dt-1e-8&&active()){
         acc-=dt;advance(cmd);cmd.jump=cmd.trick=false
      }
    }
    if(active()){
       hud(p,book,state.run);radio.update(p)
    }
    dirty=true
 }
 if(!dirty&&(prefs.reduced||!['title','map','shop','done','relay','brief','credits'].includes(state.view)||ms-lastDraw<40))return
 draw();lastDraw=ms
}
function hidden(){
 if(active())pause()
 controlsPad.clear();radio.sleep();acc=0
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)hidden()
 else{fit();now=performance.now();if(state.view!=='paused'&&radio.c)radio.unlock()}
})
window.addEventListener('blur',hidden)
window.addEventListener('focus',()=>{if(!document.hidden&&state.view!=='paused'&&radio.c)radio.unlock()})
window.addEventListener('pagehide',hidden)
window.addEventListener('resize',()=>{fit();if(viewed&&active())pause();viewed=true})
window.addEventListener('orientationchange',()=>{if(active())pause();controlsPad.clear()})
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();hidden();broken=true
 panel.innerHTML='<section class="sheet"><h2>Reconnecting</h2><p>Your last relay is safe. Waiting for the graphics system.</p></section>'
})
canvas.addEventListener('webglcontextrestored',()=>{
 g.init();broken=false;fit()
 const stale=['play','paused','tip','failed'].includes(state.view)&&state.job.id!==state.p?.course.job.id
 set(stale?'title':state.view==='play'?'paused':state.view)
})
try{
 g=new Engine(canvas);fit();set('title')
 g.sky.addEventListener('load',()=>{dirty=true})
 requestAnimationFrame(frame)
}catch(e){
 panel.innerHTML='<section class="sheet"><h2>Graphics unavailable</h2><p>Voltbreak needs WebGL. Try a browser with hardware acceleration enabled.</p></section>'
 console.error(e)
}
