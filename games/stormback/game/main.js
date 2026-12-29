import {journal,record,loadLog,saveBeacon,settleJourney,resumeData,briefing,mapPage,kit,collection} from './journal.js'
import {dress,unlocked} from './gifts.js'
import {regions,logbook} from './atlas.js'
import {journeyStep,voyage,chart,region,eventAt,lineUp,instruction,releaseRange,isFlight,isJaw,skills} from './voyage.js'
import {DT,beasts,boards,course,wake,step as arcadeStep,cue as arcadeCue,windowOpen,active,clamp,score,height} from './surf.js'
import {stage} from './scene.js'
import {sound} from './sound.js'
const $=id=>document.getElementById(id)
const canvas=$('world'),panel=$('panel'),home=$('home'),hud=$('hud'),audio=sound()
const key='alt.stormback.current.v1'
let book={sfx:true,music:true,rumble:true,low:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
  level:0,board:0,unlocked:0,records:{},longest:0,ghost:true,challenge:0},cached=true
function loadArcade(book){
try{
 const raw=JSON.parse(localStorage.getItem(key))||{}
 for(const k in book)if(typeof book[k]==='boolean'&&typeof raw[k]==='boolean')book[k]=raw[k]
 const nat=(v,limit)=>Number.isInteger(v)&&v>=0&&v<=limit?v:0
 book.unlocked=nat(raw.unlocked,2);book.level=nat(raw.level,book.unlocked);book.board=nat(raw.board,book.unlocked)
 book.challenge=nat(raw.challenge,9999)
 book.longest=Number.isFinite(raw.longest)?clamp(raw.longest,0,500):0
 for(const [k,v] of Object.entries(raw.records||{})){
   if(!/^[012]-[0-9]{1,4}$/.test(k)||!Number.isFinite(v?.best)||!Number.isFinite(v.time))continue
   if(!Array.isArray(v.trace)||v.trace.length>800||v.trace.some(r=>!Array.isArray(r)||r.length!==3||!r.every(Number.isFinite)))v.trace=[]
   v.stars=nat(v.stars,3)||1
   v.medals='★'.repeat(v.stars)+'☆'.repeat(3-v.stars)
   book.records[k]={best:v.best,time:v.time,trace:v.trace,stars:v.stars,medals:v.medals}
 }
}catch{cached=false}
}
loadArcade(book)
function save(){
 const latest={unlocked:0,records:{},longest:0}
 loadArcade(latest)
 book.unlocked=Math.max(latest.unlocked,book.unlocked)
 book.longest=Math.max(latest.longest,book.longest)
 const merged={...latest.records,...book.records}
 for(const [k,prev] of Object.entries(latest.records)){
   const here=book.records[k]
   if(!here)continue
   const score=here.best>prev.best||here.best===prev.best&&here.trace.length>=prev.trace.length?here:prev
   const stars=Math.max(prev.stars,here.stars)
   merged[k]={...score,stars,medals:'★'.repeat(stars)+'☆'.repeat(3-stars)}
 }
 const codes=Object.keys(merged).filter(k=>!k.endsWith('-0'))
 for(const k of codes.slice(0,Math.max(0,codes.length-16)))delete merged[k]
 book.records=merged
 try{localStorage.setItem(key,JSON.stringify(book));cached=true}catch{cached=false}
}
loadLog(book)
const cue=g=>g.run?instruction(g):arcadeCue(g)
const step=(g,input)=>g.run?journeyStep(g,input):arcadeStep(g,input)
let sheet='',lastZone=0
let mode='home',g=wake(course(book.level),book.board),paint,prev=0,debt=0,lost=false,skipped=false,code=0
let recording=[],movie=null,slowMotion=false
let motion={down:false,steer:0,up:false,trick:false},pointer=null,origin=0,startY=0,keys=new Set()
const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0
let quality=touch?.48:1,elapsed=0,slow=0,count=0,stamp=0,dirty=true,stable=0
let fitting=null,rotate=null,fromGift=false
function undock(){
 if(!fitting)return
 fitting=rotate=null
 $('stage').prepend(canvas);canvas.removeAttribute('aria-hidden')
 if(mode==='home'){dress(g,journal);g.board=boards[journal.board]}
 skipped=false;resize()
}
function preview(i,angle){
 const zone=i===9?7:Math.max(0,i-1)
 card(...collection(i))
 fitting=wake({...course(),b:region(zone*8),zone},journal.board)
 dress(fitting,journal,i,true)
 Object.assign(fitting,{studio:true,duck:.12,angle:angle??-.91,t:1})
 const dock=panel.querySelector('.turntable')
 dock.prepend(canvas);canvas.setAttribute('aria-hidden','true')
 for(const [c,t] of [['.previous','Previous gift'],['.nextGift','Next gift']])dock.querySelector(c).setAttribute('aria-label',t)
 skipped=false;resize()
}
function neutral(){
 pointer=null;keys.clear();motion={down:false,steer:0,up:false,trick:false}
}
function resize(){
 dirty=true
 const w=canvas.clientWidth,h=canvas.clientHeight
 const factor=Math.min(devicePixelRatio||1,2,Math.sqrt((book.low?370000:1350000*quality)/(w*h||1)))
 canvas.width=Math.max(1,Math.round(w*factor));canvas.height=Math.max(1,Math.round(h*factor))
}
function init(){
 try{paint=stage(canvas);resize();lost=false;$('warning').hidden=true}
 catch(e){$('warning').textContent=e.message;$('warning').hidden=false;lost=true}
}
function show(modeName){
 undock()
 mode=modeName;home.hidden=mode!=='home';hud.hidden=mode!=='play';$('film').hidden=mode!=='replay';debt=0;prev=0
 if(panel.open)panel.close()
 if(mode==='play'||mode==='replay')canvas.focus({preventScroll:true})
 dirty=true
 neutral()
}
function title(){
 show('home');audio.stop();code=0;recording=[];movie=null
 if(journal.selected<journal.done&&!journal.saves[journal.selected]&&journal.done<64)journal.selected=journal.done
 const id=journal.selected,b=region(id)
 g=wake({...course(book.level),zone:Math.floor(id/8),b},journal.board)
 dress(g,journal)
 $('place').textContent=b.place+'  /  '+b.name
 $('mission').textContent='Flight '+(id+1)+'  ·  '+logbook[id][0]
 $('adventure').innerHTML=(journal.done===64&&!journal.saves[id]?'Fly again':journal.done||journal.saves[id]?'Continue':'Begin journey')+' <span>❯❯</span>'
}
function sail(id=journal.selected,reset=false){
 journal.selected=id
 if(reset){delete journal.saves[id];record("reset",id)}
 const p=journal.saves[id]
 show('play');g=resumeData(voyage(chart(id,p?.branch),journal.board,journal.tool,p?.part),p)
 dress(g,journal)
 recording=[];movie=null;code=0
 audio.start({...book,zone:g.path.zone},true);refresh();prev=performance.now()
}
function retry(){
 if(g.run)sail(g.path.id)
 else ride()
}
function ride(){
 show('play');g=wake(course(book.level,code),book.board);recording=[];movie=null
 dress(g,journal)
 g.ghost=book.ghost?book.records[id()]?.trace:null
 audio.start(book,true);refresh();prev=performance.now()
}
function btn(action,label,extra=''){
 return '<button data-do="'+action+'" '+extra+'>'+label+'</button>'
}
const go=(action,label)=>btn(action,label,'class="go"')
const pair=(a,b)=>'<div class="pair">'+a+b+'</div>'
const fmt=v=>String(v).replace(/\B(?=(\d{3})+(?!\d))/g,',')
const id=()=>book.level+'-'+code
function card(title,html){
 undock()
 panel.classList.toggle('mapPage',title==='Bell road')
 panel.classList.toggle('equipment',title==='Flight gear')
 panel.classList.toggle('wardrobe',title==='Guardian gifts')
 sheet=title
 panel.classList.toggle('results',mode==='end'&&(title==='Bell rung'||title==='Chomp!'))
 const close=title==='Guardian gifts'?'leaveLooks':mode==='pause'&&title==='Paused'?'resume':mode==='end'?'home':title==='Flight gear'?'brief':title==='Bell road'?'home':'back'
 panel.innerHTML='<div class="topbar"><h2 id="label">'+title+'</h2><button class="close" data-do="'+close+'" aria-label="Close">×</button></div>'+html
 if(title==='Flight gear')panel.querySelector('.close').replaceWith(panel.querySelector('.go'))
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function menu(which){
 if(mode==='play'){mode='pause';neutral();audio.stop()}
 const back=btn('back','Back')
 if(which==='arcade'){
   const b=beasts[book.level]
   card('Quick ride','<p>'+b.place+' · '+b.name+'<br>Dodge '+b.distance+' bites. Ring the sky bell.</p>'+go('go','Ride now')+pair(btn('routes','Storms'),btn('board','Boards'))+pair(btn('challenge','Challenge'),btn('medals','Medals')))
 }else if(which==='pause'&&g.run){
   const h=g.run,sec=g.path.sections[h.part]
   card('Paused','<small>'+logbook[g.path.id][0]+' · Beacon '+(h.part+1)+'</small><p>'+skills[sec.focus]+' '+h.focus+'/'+sec.hits+' · Moves '+h.marks+'/'+sec.need+'</p>'+go('resume','Continue')+pair(btn('retry','Retry beacon'),btn('home','Exit flight'))+pair(btn('help','How to ride'),btn('settings','Settings')))
 }else if(which==='pause'){
   card('Paused',(code?'<small>'+g.path.b.place+' #'+code+'</small>':'')+go('resume','Continue')+pair(btn('retry','Retry'),btn('home','Exit ride'))+pair(btn('help','How to ride'),btn('settings','Settings')))
 }else if(which==='routes'){
   card('Storms',beasts.map((b,i)=>{
     const r=book.records[i+'-0']
     return btn('route'+i,b.place+'  ·  '+b.name+'<small>'+(book.unlocked<i?'Ring the previous bell':b.distance+' bites  ·  '+(r?fmt(r.best)+' pts  ·  '+(r.medals||'★☆☆'):'No record'))+'</small>',book.unlocked<i?'disabled':book.level===i?'class="chosen"':'')
   }).join('')+btn('challenge','Friend challenge')+btn('medals','Medal goals')+back)
 }else if(which==='medals'){
   card('Storm medals','<p>Earn all three stars on a single ride.</p><p><strong>★ Bell</strong> · Finish the storm.<br><strong>★ Precision</strong> · Land two perfect jumps.<br><strong>★ Daredevil</strong> · Land a spin and grind a fang.</p><p><small>Storms shows the most stars you’ve earned on each route. Your ghost follows your highest score.</small></p>'+btn('routes','Back to storms'))
 }else if(which==='board'){
   card('Boards',boards.map((b,i)=>btn('pick'+i,b.name+'<small>'+(book.unlocked<b.need?'Finish '+beasts[b.need-1].place:b.desc)+'</small>',book.unlocked<b.need?'disabled':book.board===i?'class="chosen"':'')).join('')+'<p>Longest jump · '+Math.round(book.longest)+' m</p>'+back)
 }else if(which==='challenge'){
   card('Friend challenge','<p>Pick the same storm and number as a friend. Race the same fins and jaws for points. Story unlocks stay in the main storms.</p><label>'+beasts[book.level].place+' <input id="seed" type="number" min="1" max="9999" value="'+(code||book.challenge||Math.floor(1+Math.random()*9999))+'"></label>'+go('duel','Ride challenge')+back)
 }else if(which==='help'){
   card('Ring the sky bell','<p>On the bell road, link enough moves and meet the starred goal before each beacon. Choose a path at the fork. Spin on a successful jump, trace a glowing trail precisely or hit every mark in a passage for hidden notes. Spin gates need an accurate landing for the bonus. Hit the required number of marks to break each guardian ward. Every missed mark costs the no-misses star.</p>'+'<p>The serpent guards the bell at the end of its spine. Avoid the bites to finish. A firm landing boosts your speed.</p><p><strong>Hold</strong> for speed. <strong>Drag</strong> sideways to carve. Lift on gold to jump. Press again to dive into the glowing target and hold through contact.</p><p>Swipe up in flight for a spin. Follow mint arrows away from bites. For a risky shortcut, line up with the gold stripe and release when prompted.</p><small>Space · hold &nbsp; ← → · carve &nbsp; Space + ↑ while rising · spin<br>Esc · pause &nbsp; R · retry</small>'+back)
 }else if(which==='settings'){
   let options=[['music','Music'],['sfx','Effects'],['ghost','Best ghost'],['low','Light graphics'],['reduced','Reduced motion']]
   if(navigator.vibrate)options.push(['rumble','Vibration'])
   card('Settings',options.map(([k,label])=>btn('set-'+k,label+'  ·  '+(book[k]?'On':'Off'),book[k]?'class="chosen"':'')).join('')+'<p><small>'+(cached?'Progress stays in this browser':'Session only')+'</small></p>'+back)
 }
}
function finish(){
 show('end');audio.settle()
 commitRun()
 card(...g.results)
}
function commitRun(){
 if(g.results)return
 if(g.run){settleJourney(g);return}
 const win=g.result==='crown',n=score(g),k=id(),old=book.records[k]
 const unlock=win&&!code&&book.unlocked===book.level&&book.level<2
 if(win){
   const medals=1+Number(g.gold>=2)+Number(g.spins>0&&g.fangs>0)
   const stars=Math.max(medals,old?.stars||0)
   book.records[k]={...(!old||n>old.best?{best:n,time:g.time,trace:g.trace}:old),stars,medals:'★'.repeat(stars)+'☆'.repeat(3-stars)}
   g.medals='★'.repeat(medals)+'☆'.repeat(3-medals)
   if(code){
      const seeds=Object.keys(book.records).filter(x=>!x.endsWith('-0'))
      if(seeds.length>16)delete book.records[seeds[0]]
   }
   if(!code)book.unlocked=Math.max(book.unlocked,Math.min(2,book.level+1))
 }
 book.longest=Math.max(book.longest,g.longest)
 save()
 const message=unlock?'Unlocked '+beasts[book.level+1].place+' and the '+boards[book.level+1].name+' board':win?(code?'Challenge complete':(book.level<2?'Next storm · '+beasts[book.level+1].place:'All three bells are ringing')):'Drag '+(active(g).side===1?'left':'right')+' onto the mint arrows before the bite.'
 const info=(code?'<small>'+g.path.b.place+' #'+code+'</small>':'')+'<p><strong>'+(g.medals?g.medals+'  ·  ':'')+fmt(n)+' points</strong> · '+g.time.toFixed(2)+' s<br>'+g.jumps+' jumps · '+g.gold+' perfect · '+g.fangs+' fang grinds</p><p>'+message+'</p>'
 g.results=[win?'Bell rung':'Chomp!',info+go('retry','Ride again')+btn('replay','Watch replay')+pair(btn('home','Home'),win&&!code&&book.level<2?btn('next','Next storm'):btn('help','How to ride'))+'<p><small>'+(cached?(win?('Best · '+fmt(book.records[k].best)):'Longest jump · '+Math.round(book.longest)+' m'):'Session only')+'</small></p>']
 }
// Re-simulate the exact held states and input edges. Viewing never changes records.
function replay(){
 movie={run:g,i:0}
 const run=g
 g=run.run?resumeData(voyage(chart(run.path.id,run.start?.branch),boards.indexOf(run.board),run.run.tool,run.run.first),run.start):wake(g.path,book.board)
 g.replay=true;slowMotion=false;$('rate').textContent='1×'
 g.look=run.look;g.threads=run.threads
 $('filmTrack').firstElementChild.style.transform='scaleX(0)'
 show('replay')
 $('filmTitle').textContent='Replay · '+g.path.b.name
 audio.start({...book,rumble:false,zone:g.path.zone},true);prev=performance.now()
}
function closeFilm(){
 if(!movie)return
 g=movie.run;movie=null;audio.stop();finish()
}
function advanceFilm(dt){
 debt+=dt*(slowMotion?.5:1)
 while(debt>=DT&&movie.i<recording.length){
   const [down,up,trick,steer]=recording[movie.i++]
   step(g,{down,up,trick,steer})
   audio.signals(g.events)
   g.events.length=0;debt-=DT
 }
 $('filmTrack').firstElementChild.style.transform='scaleX('+(movie.i/recording.length)+')'
 audio.update(g)
 if(movie.i===recording.length){
   g.outro=(g.outro||0)+dt*(slowMotion?.5:1)
   if(g.outro>(g.run&&g.path.id%8===7?g.path.id===63?4.8:2.94:.92))closeFilm()
 }
}
function action(k){
 if(k==='go')ride()
 else if(k==='retry')retry()
 else if(k==='sail'||k==='restartStory')sail(journal.selected,k==='restartStory')
 else if(k==='current'){journal.selected=Math.min(63,journal.done);record();action('brief')}
 else if(k==='map'||/^zone[0-7]$/.test(k)){
   lastZone=k==='map'?Math.floor(journal.selected/8):Number(k.at(-1));card(...mapPage(lastZone))
 }
 else if(k==='brief'||/^entry\d+$/.test(k)){
   if(k!=='brief'){
     const id=Number(k.slice(5))
     if(id>journal.done||id>63)return
     journal.selected=id;record()
   }
   if(mode==='end'){const requested=journal.selected;title();journal.selected=requested}
   card(...briefing(journal.selected))
 }
 else if(k==='looks'||/^gift\d$/.test(k)){
   fromGift=k!=='looks'
   preview(fromGift?Number(k.at(-1)):journal.look)
 }
 else if(fitting&&/^look\d$/.test(k))preview(Number(k.at(-1)),fitting.angle)
 else if(k==='wear'&&fitting&&unlocked(journal,fitting.look)){
   journal.look=fitting.look;record('wear');preview(journal.look,fitting.angle)
 }
 else if(k==='leaveLooks'){if(fromGift)card(...g.results);else card(...kit(book))}
 else if(k==='kit'||/^deck\d$|^gear\d$/.test(k)){
   if(k!=='kit'){journal[k.startsWith('deck')?'board':'tool']=Number(k.at(-1));record()}
   if(mode==='home')g.board=boards[journal.board]
   card(...kit(book))
 }
 else if(k==='resume'){show('play');if(!g.run)g.ghost=book.ghost?book.records[id()]?.trace:null;audio.start({...book,zone:g.path.zone});prev=performance.now()}
 else if(k==='replay')replay()
 else if(k==='closeFilm')closeFilm()
 else if(k==='rate'){slowMotion=!slowMotion;$('rate').textContent=slowMotion?'½×':'1×'}
 else if(k==='home')title()
 else if(k==='next'){book.level++;save();ride()}
 else if(k==='back'){
   if(mode==='pause')menu('pause')
   else if(mode==='end')finish()
   else if(['Storms','Boards','Friend challenge','Storm medals'].includes(sheet))menu('arcade')
   else title()
 }else if(/^route\d$/.test(k)){book.level=Number(k.at(-1));save();menu('arcade')}
 else if(/^pick\d$/.test(k)){book.board=Number(k.at(-1));save();menu('arcade')}
 else if(k==='duel'){code=clamp(Math.floor(Number($('seed').value))||1,1,9999);book.challenge=code;save();ride()}
 else if(k.startsWith('set-')){const name=k.slice(4);book[name]=!book[name];save();resize();menu('settings')}
 else menu(k)
}
// A long press may outlive the race. Ignore its synthetic click on the new panel.
let pressedButton=null,giftTouch=null
document.addEventListener('pointerdown',e=>{
 pressedButton=e.target.closest('button')
 giftTouch=fitting&&pressedButton&&e.pointerType==='touch'?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
},true)
// Android can suppress the first synthetic click for a short period after a
// fast carousel drag. Resolve only an unmoved tap on the same preview button.
document.addEventListener('pointerup',e=>{
 if(giftTouch?.id!==e.pointerId)return
 const finger=giftTouch,b=pressedButton
 giftTouch=pressedButton=null
 if(!fitting||!b||b.disabled||Math.hypot(finger.x-e.clientX,finger.y-e.clientY)>14)return
 if(document.elementFromPoint(e.clientX,e.clientY)?.closest('button')===b)action(b.dataset.do)
},true)
document.addEventListener('pointercancel',()=>{pressedButton=giftTouch=null},true)
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b&&(e.detail===0||b===pressedButton))action(b.dataset.do)
 pressedButton=null
})
document.addEventListener('pointerup',()=>{if(mode==='play')audio.unlock()},true)
panel.addEventListener('cancel',e=>{e.preventDefault();action(fitting?'leaveLooks':sheet==='Flight gear'?'brief':mode==='pause'&&$('label').textContent==='Paused'?'resume':mode==='end'?'home':'back')})
function pause(){if(mode==='replay'){closeFilm();return}if(mode==='play'){if(g.result)finish();else menu('pause')}}
canvas.addEventListener('pointerdown',e=>{
 if(fitting&&e.button===0&&!rotate){
   canvas.setPointerCapture(e.pointerId)
   rotate={id:e.pointerId,x:e.clientX,angle:fitting.angle}
   return
 }
 if(panel.open||pointer!==null||e.button!==0)return
 if(mode==='home'){action('brief');return}
 if(mode!=='play'||g.result)return
 canvas.setPointerCapture(e.pointerId);origin=e.clientX;startY=e.clientY;pointer=e.pointerId
 motion.down=true;motion.steer=0
})
canvas.addEventListener('pointermove',e=>{
 if(fitting&&e.pointerId===rotate?.id){
   fitting.angle=rotate.angle-(e.clientX-rotate.x)*6.28/canvas.clientWidth;fitting.turned=true;dirty=true
   return
 }
 if(e.pointerId!==pointer)return
 const limit=clamp(innerWidth*.15,43,84)
 motion.steer=clamp((e.clientX-origin)/limit,-1,1)
 origin=e.clientX-limit*motion.steer
 if(e.clientY<startY-33){motion.trick=true;startY=e.clientY}
})
canvas.addEventListener('pointerup',e=>{
 if(e.pointerId===rotate?.id)rotate=null
 if(pointer!==e.pointerId)return
 pointer=null;motion.up=motion.down;motion.down=false;motion.steer=0
})
for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{
 if(e.pointerId===rotate?.id)rotate=null
 if(pointer===e.pointerId){neutral();pause()}
})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
function arrows(){motion.steer=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))}
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT')return
 if(fitting){
   if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();fitting.angle+=e.code==='ArrowLeft'?.52:-.52;fitting.turned=dirty=true}
   return
 }
 if(e.code==='KeyR'&&mode!=='home'){retry();return}
 if(panel.open)return
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return}
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){
   e.preventDefault();if(mode==='home'){action('brief');return}motion.down=true
 }
 if(mode!=='play')return
 keys.add(e.code);arrows()
 if(e.code==='ArrowUp'||e.code==='KeyW')motion.trick=true
})
window.addEventListener('keyup',e=>{
 keys.delete(e.code);if(pointer===null)arrows()
 if(e.code==='Space'&&mode==='play'&&motion.down&&pointer===null){motion.down=false;motion.up=true}
})
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();audio.stop()}prev=0})
canvas.addEventListener('contentvisibilityautostatechange',e=>{skipped=e.skipped;if(skipped)pause();prev=0})
window.addEventListener('resize',()=>{if(pointer!==null)pause();resize()})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;pause()})
canvas.addEventListener('webglcontextrestored',init)
function refresh(){
 if(g.result==='crown'){hud.hidden=true;return}
 const k=g.run&&eventAt(g)
 const hot=g.run?k&&(isFlight(k.c)||'prg'.includes(k.c))&&releaseRange(g,k)&&!g.air&&!g.run.good:windowOpen(g)
 const danger=active(g)&&active(g).bite-g.s<111&&!g.air
 const h=$('hint'),c=$('call')
 const update=(el,html)=>{if(el.innerHTML!==html)el.innerHTML=html}
 const prompt=cue(g)
 h.hidden=!prompt;update(h,prompt);h.dataset.hot=!!hot||prompt.includes('fang');h.dataset.danger=!!danger&&!prompt.includes('fang')&&prompt!=='Hold your line'
 const aim=$('aim')
 aim.hidden=!k||k.c==='x'||g.result!==''||g.run.good||g.run.part!==k.part
 if(!aim.hidden){
    const x=lineUp(g,k),ok=k.c==='b'?g.x*k.side<-.13:Math.abs(g.x-x)<.29
    aim.firstElementChild.style.left=(50+x*48)+'%'
    aim.lastElementChild.style.left=(50+g.x*48)+'%'
    aim.dataset.aligned=ok
 }
 const meter=$('objective')
 meter.hidden=!g.run
 if(g.run){
   const r=g.run,sec=g.path.sections[r.part]
   update($('points'),'◆ '+Math.min(r.marks,sec.need)+'/'+sec.need+'<small>BEACON '+(r.part+1)+' / 4</small>')
   update(meter,'<strong>★ '+skills[sec.focus]+' '+Math.min(r.focus,sec.hits)+'/'+sec.hits+'</strong> <small>◈ '+Math.max(0,r.armor)+' &nbsp; ♪ '+r.secret+'</small>')
   if(k?.c==='s'&&r.act){
      const a=r.act,beat=k.cues[Math.min(k.cues.length-1,a.index)]
      update(meter,'<strong>'+k.title+' '+a.points+(a.points===1?' hit · need ':' hits · need ')+k.quota+'</strong><small>'+(k.kind===5?'Air '+Math.ceil(a.meter*100)+'%':k.boss?'Guardian ward':'Passage')+'</small>')
      h.dataset.hot=prompt.includes('Lift')||prompt.includes('Release')
   }
   meter.dataset.ok=r.focus>=sec.hits&&r.marks>=sec.need
 }else update($('points'),fmt(score(g))+'<small>'+(g.combo?'× '+(1+Math.min(6,g.combo)*.25).toFixed(2):g.path.b.place)+'</small>')
 update($('speed'),Math.round(g.v*3.6)+'<small>KM/H</small>')
 $('progress').firstElementChild.style.transform='scaleX('+clamp(g.s/g.path.end)+')'
 c.hidden=g.timer<=0||!!g.result
 if(!c.hidden)update(c,g.toast+'<small>'+g.note+'</small>')
}
function advance(dt){
 debt+=dt
 while(debt>=DT&&!g.result){
   recording.push([motion.down,motion.up,motion.trick,motion.steer])
   step(g,motion)
   if(g.run?.checkpoint)saveBeacon(g)
   motion.up=false;motion.trick=false;debt-=DT

   if(g.events.length){
     audio.signals(g.events)
     if(!g.run&&g.longest>book.longest){book.longest=g.longest;save()}
     g.events.length=0
   }
 }
 if(g.result)commitRun()
 audio.update(g)
 refresh()
}
function draw(){paint(g,mode==='home',book.low||quality<.64,book.reduced)}
function frame(now){
 requestAnimationFrame(frame)
 if(lost||skipped||document.hidden||now<prev)return
 const ms=prev?now-prev:0;prev=now
 if(fitting){
   if(!dirty&&now-stamp<33){prev=now-ms;return}
   const dt=book.reduced?0:Math.min(ms*.001,.06)
   fitting.t+=dt;fitting.y=.106+.068*Math.sin(fitting.t*2)
   if(!rotate&&!fitting.turned)fitting.angle-=dt*.49
   dirty=false;stamp=now;paint(fitting,false,false,book.reduced)
   return
 }
 if(mode==='play'){
   if(g.result){
     g.outro=(g.outro||0)+Math.min(ms,70)/1000
     if(g.result==='crown')g.duck=Math.max(0,g.duck-ms*.0016)
     if(g.outro>=(g.result==='bite'?.57:g.result==='lost'?.45:g.run?(g.path.id===63?4.8:g.path.id%8===7?2.94:1.56):.86)){finish();return}
   }else advance(Math.min(.12,ms/1000))
   if(!book.low&&ms){
     count++;elapsed+=ms;if(ms>21)slow++
     if(elapsed>(count<28?630:1250)){
       const old=quality
       if(slow/count>.17){quality=Math.max(.23,quality*.73);stable=0}
       else if(slow/count<.035){if(++stable>=2){quality=Math.min(touch?.8:1,quality+.075);stable=0}}
       else stable=0
       if(old!==quality)resize()
       slow=count=elapsed=0
     }
   }
 }else if(mode==='replay')advanceFilm(Math.min(.12,ms/1000))
 else if(mode==='home'){
   if(!dirty&&now-stamp<32){prev=now-ms;return}
   g.t+=Math.min(.04,ms/1000)
   g.y=height(0,0,g.t,g.path)
 }
 else if(!dirty)return
 dirty=false;stamp=now;draw()
}
init();title();requestAnimationFrame(frame)
