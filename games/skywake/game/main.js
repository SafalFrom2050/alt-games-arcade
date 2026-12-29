import {fitCanvas} from './skyloop-mobile.js'
import {createGameUi} from './skyloop-game-ui.js'
import {showGameResults} from './skyloop-results.js'
import {activities,depart,lessonFlight,DT,tick,archive,journal,say,recover,travel,objective,visit,launchFromHaven} from './flight.js'
import {canFly,companionNames} from './flock.js'
import {breeds,rank} from './atlas.js'
import {fullMarks} from './lessons.js'
import {min,max,clamp,atan2,angle,abs,sin} from './mesh.js'
import {icon,panel,instruments,receipt} from './charts.js'
import {controls} from './controls.js'
import {voices,pulse} from './sound.js'
import {playMusic,pauseMusic} from './music.js'
import {photography} from './photo.js'
import {camera,daylight} from './daylight.js'

const by=id=>document.getElementById(id)
const world=by('world'),hud=by('hud'),ctx=hud.getContext('2d'),sheet=by('panel'),bar=by('controls')
const launch=by('launch'),pads=by('pads'),fire=pads.querySelector('[data-pad=fire]'),dash=pads.querySelector('[data-pad=dash]')
let preview=window.__skyloopPreviewSession?.version===1
const sound=voices(),motor=pulse(preview?{}:window),store=archive(window)
let book=preview?journal():store.load(),g=depart(book)
let state='ready',origin='ready',stack=[],selection=0,ready=null,lost=false
let width=0,height=0,last=0,bank=0,intro=0,previousPaint=-100,slow=0,fast=0,samples=0
const compact=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4
let quality=compact?1:2,scale=1,safe={}
bar.querySelector('.compass').innerHTML=icon('map')
bar.querySelector('.pause').innerHTML=icon('pause')
fire.innerHTML=icon('fire')+'Fire';dash.innerHTML=icon('dash')+'Dash'
launch.innerHTML=icon('feather')+'Drag to fly'
by('challenge').innerHTML=icon('flag')+'Challenges'
const compass=bar.querySelector('.compass')
const controller=controls({screen:hud,active:()=>!lost&&['ready','play'].includes(state),begin,act,feedback:text=>say(g,text,2.6)})
const tilt=controller.motion
const save=()=>{if(!preview)store.save(book)}
const ui=createGameUi({title:'Skywake',settings:{
 fields:[
  {id:'sound',kind:'toggle',label:'Sound effects',value:book.sound},
  {id:'music',kind:'toggle',label:'Music',value:book.music},
  ...(motor.available?[{id:'haptic',kind:'toggle',label:'Vibration',value:book.haptic}]:[]),
  {id:'invert',kind:'toggle',label:'Invert climb and dive',value:book.invert},
  {id:'quality',kind:'choice',label:'Scenery',value:book.quality,options:[
   {value:'auto',label:'Adaptive'},{value:'light',label:'Light'},{value:'fine',label:'Fine'}]}
 ],
 onChange(id,v){book[id]=v;save();if(id==='quality'){scale=1;resize();paint()}},
 onClose:back
}})
const photo=photography(hud,paint,()=>{
 if(state!=='photo')return
 photo.exit();state='menu'
 show()
 sheet.querySelector('[data-do=photo]')?.focus({preventScroll:true})
})
let render=daylight(world)
function resolution(){
 const mode=book.quality
 const cap=mode==='fine'?1810000:mode==='light'?303000:compact?536000:977000
 const factor=mode==='auto'?scale:1
 const ratio=min(mode==='fine'?2:mode==='light'?1:clamp(devicePixelRatio,1.14,1.85),Math.sqrt(cap/(width*height)))*factor
 const w=Math.round(width*ratio),h=Math.round(height*ratio)
 if(world.width!==w||world.height!==h){world.width=w;world.height=h}
}
function adapt(dt){
 if(book.quality!=='auto'||!dt)return
 if(dt>.031)slow++
 if(++samples<59)return
 if(slow>19){
   quality=max(0,quality-1);scale=max(.64,scale*.86);fast=0
 }else if(slow<4&&++fast>=3){
   scale=min(1,scale+.074);fast=0
   if(scale>.84)quality=min(compact?1:2,quality+1)
 }else if(slow>=4)fast=0
 samples=slow=0;resolution()
}
function resize(){
 photo.cancel()
 const d=fitCanvas(hud,ctx)
 width=d.width;height=d.height
 const css=getComputedStyle(by('stage'))
 safe={top:parseFloat(css.paddingTop)||0,bottom:parseFloat(css.paddingBottom)||0,
       left:parseFloat(css.paddingLeft)||0,right:parseFloat(css.paddingRight)||0}
 resolution()
}
function hudMode(){
 bar.hidden=preview||!['ready','play'].includes(state)
 const call=activities[g.id]?.flock
 fire.innerHTML=call?icon('call')+'Call':icon('fire')+'Fire'
 fire.classList.toggle('call',!!call)
 fire.setAttribute('aria-label',call?'Call the flock':'Breathe fire')
 const school=g.school
 dash.hidden=school?.i===6
 compass.dataset.do=school?'school':g.id>=0?'events':'map'
 compass.innerHTML=icon(school?'feather':g.id>=0?'flag':'map')
 compass.setAttribute('aria-label',school?'Flight school':g.id>=0?'Challenges':'World map')
 launch.hidden=by('challenge').hidden=state!=='ready'
 pads.hidden=state!=='play'
 by('rescue').hidden=true;by('dock').hidden=true;by('home').hidden=true
}
function begin(){
 if(state==='ready'){
   state='play';last=bank=0;hudMode()
 }
 if(!preview){sound.wake(book.sound);playMusic(book.music)}
}
function halt(){
 controller.clear();sound.stop();pauseMusic();motor.stop();last=bank=0
}
function resume(mode='play'){
 sheet.close();ui.dismiss();stack=[]
 state=mode;last=bank=0;tilt.center()
 hudMode()
 if(state==='play')begin()
 hud.focus({preventScroll:true})
 paint()
}
function start(id=-1,lesson=-1){
 halt();photo.exit()
 if(preview)book=journal()
 g=lesson>=0?lessonFlight(book,lesson):depart(book,id,id<0||activities[id].flock?0:g.time)
 resume()
}
function show(){
 const page=stack.at(-1)
 if(page==='settings'){sheet.close();ui.showSettings();return}
 panel(sheet,page,g,selection,tilt.state,store.available,i=>act('pick-'+i))
}
function menu(page){
 if(state!=='menu'){
   origin=state;state='menu';halt();hudMode()
   stack=[]
 }
 if(page==='map')selection=g.region
 stack.push(page);show()
}
function back(){
 if(state!=='menu')return
 stack.pop()
 if(stack.length)show()
 else if(origin==='result'){state='result';panel(sheet,'result',g)}
 else resume(origin)
}
function act(cmd){
 if(preview||lost)return
 const [key,n,index]=cmd.split('-')
 if(key==='photo'){
   if(state!=='menu')menu('pause')
   sheet.close();state='photo';hudMode();photo.open(g);paint()
   return
 }
 if(key==='back')return back()
 if(key==='resume')return resume(origin)
 if(key==='restart'||key==='recover'&&g.school)return start(g.id,g.school?.i)
 if(key==='train')return start(-1,Number(n))
 if(key==='crest'){
   if(book.marks===fullMarks){book.crest=!book.crest;save();show()}
   return
 }
 if(key==='leave')return start()
 if(key==='play')return start(Number(n))
 if(key==='recover'){recover(g);return resume()}
 if(key==='visit'){visit(g);return resume()}
 if(key==='depart'){launchFromHaven(g);return resume()}
 if(key==='fly'){if(g.orbit)launchFromHaven(g);begin();return}
 if(key==='tilt'){resume();tilt.toggle();return}
 if(key==='pick'){selection=Number(n);show();return}
 if(key==='partner'||key==='solo'){
   const i=key==='solo'?-1:Number(n)
   if(canFly(book,i)){
     book.partner=i;g.friend=null;save()
     say(g,i===-1?'Flying solo':companionNames[i]+' joined you')
     resume()
   }
   return
 }
 if(key==='breed'){
   if(breeds[n]?.unlocked(book)){
     book.kind=Number(n);save();say(g,'Flying as '+breeds[n].name)
     resume()
   }
   return
 }
 if(key==='travel'||key==='route'||key==='clear'){
   if(g.id>=0||g.school)g=depart(book,-1,g.time)
   if(g.orbit)launchFromHaven(g)
   g.auto=g.approach=false
   if(key==='travel')travel(g,Number(n))
   else if(key==='clear')g.nav=null
   else{
     g.nav=n==='zone'&&index==='5'?['home',0]:[n,Number(index)]
     say(g,n==='pup'?'Hold Fire near the cage':n==='egg'?'Fly through the egg':'Follow the marker')
   }
   return resume()
 }
 if(g.school&&cmd==='map')cmd='school'
 if(g.id>=0&&cmd==='map')cmd='events'
 if((g.id>=0||g.school)&&cmd==='sanctuary')cmd='pause'
 menu(cmd)
}
by('stage').addEventListener('click',e=>{
 const cmd=e.target.closest('button[data-do]')?.dataset.do
 if(cmd){e.preventDefault();act(cmd)}
})
sheet.addEventListener('cancel',e=>{e.preventDefault();back()})
function outcome(){
 state='result';controller.clear();pauseMusic();motor.stop();hudMode()
 if(g.id===0&&g.outcome==='win'){
   const close=showGameResults({title:'River Rush',score:g.score+' pts',record:g.best,leaderboard:{metric:'points',value:g.score,step:1},
     replayLabel:'Replay',onReplay:()=>start(0)})
   const dialog=document.querySelector('dialog.skyloop-results')
   const summary=document.createElement('section')
   summary.className='receipt';summary.innerHTML=receipt(g)
   summary.querySelector('button').addEventListener('click',e=>{e.stopPropagation();close();start()})
   const picture=dialog.querySelector('.skyloop-picture')
   if(picture)picture.replaceWith(summary)
   else dialog.append(summary)
 }else panel(sheet,'result',g)
}
function paint(){
 if(!render||lost)return
 const cam=state==='photo'?photo.view(g,width/height):camera(g,width/height)
 render(cam,g,book.quality==='fine'?2:book.quality==='light'?0:quality)
 if(preview||state!=='play'){ctx.clearRect(0,0,width,height);return}
 pads.hidden=g.orbit
 by('home').hidden=!g.orbit
 by('dock').hidden=g.orbit||g.id!==-1||g.time-g.lastHome>5
 if(g.orbit){
   by('home').dataset.label='Haven  ·  Level '+rank(book)
   ctx.clearRect(0,0,width,height)
   return
 }
 instruments(ctx,width,height,g,cam,safe,controller.stick)
 fire.classList.toggle('aim',!!g.lock&&!g.overheat&&(!g.shield||g.id===7))
 fire.classList.toggle('hot',!!g.overheat)
 dash.classList.toggle('empty',g.energy<.34)
 const p=objective(g)
 by('rescue').textContent=activities[g.id]?.lights||activities[g.id]?.flock?'Aim +3 s':'Recover'
 by('rescue').hidden=!(p&&g.id>=0&&!g.boss&&abs(angle(atan2(p[0]-g.x,p[2]-g.z)-g.yaw))>1.65)
}
function advance(dt){
 bank+=dt
 while(bank>=DT&&!g.outcome){
   tick(g,controller.read(DT,book.invert))
   bank-=DT
 }
 if(g.dirty){save();g.dirty=false}
 if(!preview){
   sound.update(g)
   for(const e of g.signals){
     sound.play(e)
     if(book.haptic)motor.play(e,performance.now())
   }
 }
 g.signals.length=0
}
function frame(now){
 const dt=last?clamp((now-last)*.001,0,.132):0
 last=now
 if(!lost&&!document.hidden&&render){
   if(state==='play'){
     advance(dt);adapt(dt);paint()
     if(g.outcome&&!preview)outcome()
   }else if(state==='ready'&&!preview&&now-previousPaint>=49){
     previousPaint=now;intro+=dt
     g.time=1.1*sin(intro*.39)
     g.phase+=dt*3.3;g.stroke=.145+.088*sin(intro*1.8)
     paint()
   }
 }
 requestAnimationFrame(frame)
}
function blur(){
 if(state==='photo')photo.cancel()
 if(state==='play'&&!preview)menu('pause')
 else halt()
}
window.addEventListener('blur',blur)
window.addEventListener('pagehide',blur)
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
window.addEventListener('resize',()=>{controller.clear();tilt.center();resize();paint()})
world.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;blur()})
world.addEventListener('webglcontextrestored',()=>{render=daylight(world);lost=false;resize();paint()})
const painted=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
window.skyloopPreview={
 version:1,
 start(){
   if(ready)return ready
   preview=true;tilt.stop();start()
   ready=painted().then(()=>({version:1,state:'ready'}))
   return ready
 },
 async smokeTest({touch,observe}={}){
   // Captures can leave assisted flight running for several bends before
   // the observer attaches. Begin with the same fresh flight used by Replay.
   if(!preview)throw Error('Start the preview first')
   start()
   const beforeReset=observe?.(()=>({actions:[g.turn,g.pitch],progress:g.y-2.08,playing:state==='play'}))
   const x=width*.37,y=height*.69
   if(touch){
     if(!await touch(x,y,x-65,y-96,470))throw Error('Flight input rejected')
   }else{
     controller.press(-1,x,y,'fly')
     controller.move(-1,x-65,y-96)
     advance(.45)
     controller.release(-1)
   }
   if(g.y<=2.1||g.yaw>=0||g.turn>=0||g.pitch<=0)throw Error('Bank and climb missing')
   beforeReset?.()
   start()
   await painted()
   if(state!=='play'||g.turn!==0||g.pitch!==0||g.y!==2.08)throw Error('Flight restart failed')
   return {version:1,state:'passed'}
 }
}
if(render){
 resize();hudMode();paint();by('message').hidden=true
 requestAnimationFrame(frame)
}else by('message').textContent='Skywake needs WebGL. Enable graphics acceleration or try another browser.'
