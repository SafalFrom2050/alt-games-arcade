import {createGameUi} from './skyloop-game-ui.js'
import {fitCanvas} from './skyloop-mobile.js'
import {newDrive,tick,DT,drivingLine,recover,relocate,setDestination,faceRoute,driveCheckpoint,readCheckpoint,continueDrive} from './drive.js'
import {light,say,enterFreeDrive,passportKey,readPassport,writePassport,recordDrive,photoLimit} from './events.js'
import {clamp,nearest} from './island.js'
import {regions,regionAt} from './archipelago.js'
import {axes} from './mesh.js'
import {journey} from './journey.js'
import {routeToKey,offerAt,updateClimate,acceptDuel} from './voyage.js'
import {destinations,views,found} from './roads.js'
import {province} from './province.js'
import {buildCar} from './coupe.js'
import {sunlight} from './sunlight.js'
import {raster} from './raster.js'
import {camera,sky,postcardCamera} from './cinema.js'
import {paintHud} from './instruments.js'
import {recordings} from './recordings.js'
import {roadFeedback} from './haptics.js'
import {controls} from './controls.js'
import {gamepads} from './pad-ui.js'
import {panels,icon,canPaint,heading,button} from './panels.js'
import {miniMap} from './atlas.js'

const by=id=>document.getElementById(id)
const hud=by('hud'),clouds=by('sky'),bay=by('bay'),cockpit=by('cockpit')
const ctx=hud.getContext('2d'),blue=clouds.getContext('2d'),mini=miniMap(by('mini'))
const launch=by('launch'),offer=by('offer'),memento=by('memento'),announcer=by('announcer')
let preview=window.__skyloopPreviewSession?.version===1
let storage=null,previous=null,compact=false,stale=false
if(!preview)try{
  storage=window.localStorage
  previous=storage.getItem(passportKey)
}catch{storage=null}
const book=readPassport(previous)
book.drive=readCheckpoint(book.drive,book)
const prefs=book.settings
const sound=recordings()
if(!prefs.sound)sound.toggle(false)
let game=newDrive('free',book),mode='start',origin='start',stack=[],actionOffer=''
let nextSave=0,photoChanged=false
let last=0,bank=0,clock=0,lastPaint=-1,ready=null,width=0,height=0
const vibration=roadFeedback(preview?{}:window)
vibration.select(prefs.vibration)
const options={preview,mode,top:0,bottom:0,left:0,right:0,touch:null,turn:0}
const panel=panels(by('sheet'),book,action,saveStatus)
const controller=controls({
  surface:hud,pedals:by('pads'),active:()=>mode==='drive'&&!game.finale&&!game.outcome,
  wake,command:action,feedback:(s,t)=>{if(!preview)say(game,s,t)}
})
const tilt=controller.wheel
const pads=gamepads({panel,controls:controller,prefs,save,command:action,wake})
tilt.setRange(prefs.sensitivity)
const afterPaint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
window.skyloopPreview={
  version:1,
  start(){
    if(ready)return ready
    preview=options.preview=true
    tilt.stop()
    begin('free')
    ready=afterPaint().then(()=>({version:1,state:'ready'}))
    return ready
  },
  async smokeTest({touch,observe}={}){
    const beforeReset=observe?.(()=>({actions:[game.steer,game.speed],progress:game.odometer,playing:mode==='drive'}))
    const x=width*.39,y=height*.74
    if(touch){
      // A viewport capture can swallow a drag on Chromium. Allow one more
      // real attempt from rest. A no-input control must still fail below.
      for(let attempt=0;attempt<2;attempt++){
        if(!await touch(x,y,x-62,y-98,370))throw Error('Gesture rejected')
        if(game.odometer>0)break
        await afterPaint()
      }
    }else{
      controller.press(-1,'stick',x,y)
      controller.move(-1,x-62,y-98)
      for(let i=0;i<52;i++)tick(game,controller.read(DT,true))
      controller.release(-1)
    }
    if(game.odometer<.005||game.speed<=.02||game.a>=0)throw Error('Drive and steer input missing')
    beforeReset?.()
    restart()
    await afterPaint()
    if(mode!=='drive'||game.odometer!==0||game.steer!==0||game.speed!==0)throw Error('Drive did not reset')
    return {version:1,state:'passed'}
  }
}

const lowMemory=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4
const world=province({compact:lowMemory}),car=buildCar()
let surface=by('drive'),render,cpu=false,contextLost=false
let quality=prefs.graphics,detail=quality==='lite'?0:quality==='auto'&&lowMemory?1:2
let autoScale=quality==='auto'&&lowMemory?.81:1,frames=0,slow=0,stable=0
function renderer(){
  render=null
  try{render=sunlight(surface,world,car)}catch{}
  cpu=!render
  if(cpu){
    const alt=document.createElement('canvas')
    surface.replaceWith(alt);surface=alt;alt.id='drive';alt.setAttribute('aria-hidden','true')
    render=raster(surface,world,car);detail=0
  }
}
renderer()
surface.addEventListener('webglcontextlost',event=>{
  event.preventDefault();contextLost=true;lost()
})
surface.addEventListener('webglcontextrestored',()=>{
  contextLost=false;renderer();size();paint()
})

function resolution(){
  const pixel=quality==='high'?2:quality==='lite'?1:clamp(devicePixelRatio||1,1.15,1.8)*autoScale
  const cap=cpu?(quality==='high'?360000:quality==='lite'?94000:170000):
    quality==='high'?1760000:quality==='lite'?265000:lowMemory?510000:860000
  const factor=quality==='auto'?autoScale/(lowMemory?.81:1):1
  const ratio=Math.min(pixel,Math.sqrt(cap/(width*height))*Math.min(factor,1))
  const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio))
  if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
  // The panorama contains less detail than the text. Keep it close to
  // scene resolution while the instruments stay at the screen's own DPR.
  const skyRatio=Math.min(lowMemory||cpu?1.1:1.65,Math.max(.76,ratio))
  const sw=Math.round(width*skyRatio),sh=Math.round(height*skyRatio)
  if(clouds.width!==sw||clouds.height!==sh){clouds.width=sw;clouds.height=sh}
  blue.setTransform(sw/width,0,0,sh/height,0,0)
}
function size(){
  const d=fitCanvas(hud,ctx)
  width=Math.max(1,d.width);height=Math.max(1,d.height)
  const css=getComputedStyle(bay)
  options.left=parseFloat(css.paddingLeft)||0;options.top=parseFloat(css.paddingTop)||0
  options.right=parseFloat(css.paddingRight)||0;options.bottom=parseFloat(css.paddingBottom)||0
  controller.size(width,height,options);mini.resize();resolution()
}
function adapt(dt){
  if(quality!=='auto'||dt<=0)return
  if(dt>(cpu?.037:.029))slow++
  if(++frames<75)return
  if(slow>=22){
    stable=0;autoScale=Math.max(.56,autoScale*.84);detail=Math.max(0,detail-1)
    resolution()
  }else if(slow<=3&&++stable>=3){
    stable=0;autoScale=Math.min(1,autoScale+.07)
    if(!cpu&&autoScale>.87)detail=Math.min(lowMemory?1:2,detail+1)
    resolution()
  }else if(slow>3)stable=0
  frames=slow=0
}

const ui=createGameUi({title:'Sundial GT',settings:{
  fields:[
    {id:'sound',kind:'toggle',label:'Sound effects',value:prefs.sound},
    ...(vibration.available?[{id:'vibration',kind:'choice',label:'Vibration',value:prefs.vibration,options:[
      {value:'off',label:'Off'},{value:'crashes',label:'Crashes only'},
      {value:'road',label:'Road feel'},{value:'strong',label:'Strong'}]}]:[]),
    {id:'sensitivity',kind:'choice',label:'Tilt range',value:prefs.sensitivity,options:[
      {value:'15',label:'15° · Quick'},{value:'23',label:'23° · Normal'},{value:'34',label:'34° · Gentle'}]},
    {id:'graphics',kind:'choice',label:'Scenery',value:prefs.graphics,options:[
      {value:'auto',label:'Auto'},{value:'lite',label:'Light'},{value:'high',label:'Fine'}]}
  ],
  onChange(id,v){
    if(Object.hasOwn(prefs,id)){prefs[id]=v;save()}
    if(id==='sound')sound.toggle(v)
    if(id==='vibration')vibration.select(v)
    if(id==='sensitivity')tilt.setRange(v)
    if(id==='graphics'){
      quality=v;detail=v==='lite'||cpu?0:v==='auto'&&lowMemory?1:2
      autoScale=v==='auto'&&lowMemory?.81:1
      frames=slow=stable=0;resolution();paint()
    }
  },
  onClose:back
}})


const voyage=journey(by('sheet'),book,panel,{
 begin,menu,act:action,back,save,previewCar,travel,
 park(){
  if(game.activity==='free'&&!game.air){
   relocate(game,game.x,game.z,game.a)
   game.rumble=0
  }
 },
 replace(name){
  stack[stack.length-1]=name
  present(name)
 },
 change(key,value){
  game.log[key]=value
  if(key==='radio'&&!value)game.broadcast=null
  updateClimate(game)
  save();paint();present(stack.at(-1))
 },
 route:key=>routeTo(-1,-1,key),
 convoy:()=>convoyMenu()
})
function previewCar(target,i,angle=target.rotation??-.94){
 if(contextLost)return
 // Render a private, parked copy with the actual car, colour and parts.
 const g=newDrive('free',{paint:game.paint,log:{...game.log,car:i,hour:17.8,weather:'clear',traffic:false}})
 relocate(g,448,-292,0)
 g.y=7.5;g.slope=g.lean=0;g.travel.fill(0);g.showroom=true
 const a=angle,d=6.52
 target.rotation=angle
 if(!target.onpointerdown){
  let drag,frame
  const turn=delta=>{
   target.rotation+=delta
   if(frame)return
   frame=requestAnimationFrame(()=>{
    frame=0
    if(target.isConnected&&mode==='menu')previewCar(target,i,target.rotation)
   })
  }
  target.tabIndex=0
  target.setAttribute('aria-label',target.getAttribute('aria-label')+'. Drag or use the arrow keys to rotate.')
  target.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-.34:.34)}
  }
  target.onpointerdown=e=>{
   target.setPointerCapture(e.pointerId)
   drag=e.clientX
  }
  target.onpointermove=e=>{
   if(drag==null||!target.hasPointerCapture(e.pointerId))return
   turn((e.clientX-drag)*5.7/target.clientWidth)
   drag=e.clientX
  }
  target.onlostpointercapture=()=>{drag=null}
 }
 const cam=axes([g.x-Math.sin(a)*d,g.y+2.12,g.z-Math.cos(a)*d],a,-.213,target.width/target.height,1.52)
 Object.assign(cam,{view:g,glow:0,intro:0})
 const ctx=target.getContext('2d')
 sky(ctx,target.width,target.height,cam,world.textures[3],clock)
 render(cam,g,clock,detail)
 ctx.drawImage(surface,0,0,target.width,target.height)
 paint()
}
function returnToRoad(){
 const sky=game.sky
 enterFreeDrive(game)
 game.arrived=null
 game.broadcast=null
 if(sky)relocate(game,...destinations[8].slice(0,2),Math.PI)
 updateClimate(game)
}
function travel(area,sail){
 const region=regions[area],id=sail?region.port:region.home
 remember()
 game=newDrive('free',book)
 const [x,z]=destinations[id],q=nearest(x,z,true)
 const pose=sail?[[ -354,143,1.34],[-10,1060,-1.55],[1080,116,1.57],[-1066,48,-.28],[27,-1060,Math.PI]][area]:[q.x,q.z,area===4?Math.PI/2:q.a]
 relocate(game,...pose)
 game.place=area?7:id
 game.arrival={name:region.name,sail}
 game.t=0;clock=0
 say(game,(sail?'Ferry  ·  ':'Garage  ·  ')+destinations[id][2],2.1)
 resume();remember()
}
function convoyMenu(){
 if(window.sundialConvoy)return window.sundialConvoy.menu(by('sheet'),panel,action,()=>game.activity==='free'?resume():begin('free'))
 panel.show('lead-sheet',heading('Live cruise','Local network')+
  '<p class="opening">Live driving runs on a private Sundial server. Open the address from the local cruise host, then join the same room. Four-digit challenges work in every edition.</p>'+
  button('challenge','Four-digit challenges','world','full'))
}

function wake(){
  if(!preview){sound.unlock();sound.on(true)}
}
function saveStatus(){
  if(stale)return 'Save changed · Reopen'
  if(!storage||preview||!(storage instanceof Storage||storage.browserProgress))return 'Session only'
  return compact?'Saved without photos':'Saved on this device'
}
function save(){
  if(preview||!storage||stale)return
  try{
    if(storage.getItem(passportKey)!==previous){stale=true;return}
    // A quota failure must never cost the driver a race result or unlock.
    // A full portal reports its failed write on the next message turn.
    if(storage.browserProgress===false)compact=true
    let data=writePassport(book,!compact)
    if(previous===data)return
    try{storage.setItem(passportKey,data)}
    catch(e){
      if(e.name!=='QuotaExceededError'||compact)throw e
      compact=true
      data=writePassport(book,false)
      storage.setItem(passportKey,data)
    }
    previous=data
    // The portal acknowledges asynchronously. If its quota was exhausted,
    // retry once with just the log even if the car is parked in a menu.
    if(!compact&&storage.browserProgress===true)setTimeout(()=>{
      if(previous===data&&storage?.browserProgress===false)save()
    },350)
  }catch{storage=null}
}
function remember(){
  if(preview||mode==='start'||mode==='menu'&&origin==='start')return
  recordDrive(book,game)
  book.drive=driveCheckpoint(game,book.drive)
  nextSave=game.t+4
  photoChanged=game.dirty=false
  save()
}
function launchLabel(){
  const play=launch.querySelector('[data-action=free]')
  const text=book.drive?'Continue':'Free drive'
  play.lastChild.textContent=text
  play.setAttribute('aria-label',text)
}
function resetUI(){
  vibration.stop()
  controller.clear()
  panel.dismiss()
  ui.dismiss()
  stack=[]
  last=bank=0
  actionOffer=''
  offer.hidden=memento.hidden=true
  launch.hidden=true
  cockpit.hidden=true
}
function resume(){
  resetUI()
  mode='drive'
  tilt.center()
  cockpit.hidden=preview
  if(!preview){mini.resize();vibration.start(game)}
  wake()
  hud.focus({preventScroll:true})
  paint()
}
function begin(activity,departure=-1){
  remember()
  game=newDrive(activity,preview?{}:book,departure)
  clock=0
  resume()
  if(!preview&&!game.rally&&!game.race)remember()
}
function restart(){begin(game.activity,game.departure)}
function home(){
  window.sundialConvoy?.leave()
  remember()
  resetUI();sound.on(false)
  game=newDrive('free',book);mode='start';clock=0
  launch.hidden=preview
  launchLabel()
  paint()
}
function leave(){
  remember()
  returnToRoad()
  game.vx=game.vz=game.u=game.v=game.speed=game.omega=0
  game.brake=game.engine=game.pressure=game.slideBrake=0
  game.lock=false
  say(game,'Free drive  ·  Open the map for routes',2.3)
  resume()
  remember()
}

function present(name){
  voyage.present(name,game)
  if(name==='map')panel.roadbook(game)
  if(name==='album')panel.album(game)
  if(name==='trails')panel.trailsMenu(game)
  if(name==='pause')panel.paused(game,tilt.state)
  if(name==='controller')pads.show()
  if(name==='help')panel.help()
  if(name==='scoring')panel.scoring()
  if(name==='garage')panel.garage(game)
  if(['sun','tour','cable'].includes(name))panel.brief(name,game)
  if(name==='settings'){
    panel.dismiss()
    ui.showSettings()
  }
}
function menu(name){
  if(preview)return
  if(mode!=='menu'){
    remember()
    origin=mode
    controller.clear();sound.on(false);vibration.stop()
    mode='menu';cockpit.hidden=true;launch.hidden=true
    stack=[]
  }
  // Scrolling through six cars is one visit to the garage. Back should
  // return straight to the previous screen, not revisit every car.
  if(name.startsWith('car-')&&/^(workshop$|car-)/.test(stack.at(-1)))stack[stack.length-1]=name
  else stack.push(name)
  present(name)
}
function back(){
  if(mode!=='menu')return
  const previousPage=stack.pop()
  if(stack.length){
    present(stack.at(-1))
    // Reading a later card should not send the driver to the top of the album.
    if(stack.at(-1)==='album'&&previousPage.startsWith('card-')){
      by('sheet').querySelector('[data-action="'+previousPage+'"]')?.focus()
    }
  }
  else if(origin==='start')home()
  else if(origin==='results'){mode='results';if(game.run)voyage.results(game);else panel.finished(game)}
  else resume()
}
function routeTo(i,trail=-1,key=''){
  // Only Continue resumes a saved route. The map on the title screen
  // previews a fresh departure from Sun Terrace.
  if(origin==='start')game=newDrive('free',book)
  if(game.activity!=='free')returnToRoad()
  game.arrived=null
  if(key){routeToKey(game,key);faceRoute(game)}
  else setDestination(game,i,trail)
  if(game.nav)say(game,'Follow the mint arrows',1.7)
  resume()
  remember()
}
function action(id){
  if(preview)return
  if(id==='interact')id=actionOffer
  if(!id)return
  if(id==='duel'&&mode==='drive'&&game.activity==='free'){acceptDuel(game);return}
  if(id==='back')return mode==='results'?leave():back()
  if(id==='restart')return restart()
  if(id==='leave')return leave()
  if(id==='home')return home()
  if(id==='free'){
    if(!book.drive)return begin('free')
    game=continueDrive(book)
    clock=0;nextSave=game.t+4
    return resume()
  }
  if(voyage.handle(id,game))return
  if(id==='navigate')return routeTo(panel.goal)
  if(id==='trails')return menu('trails')
  if(id.startsWith('ride-'))return begin('free',+id.slice(5))
  if(id.startsWith('guide-'))return routeTo(-1,+id.slice(6))
  if(id==='clear-route'&&game.activity==='free'){game.nav=null;remember();return resume()}
  if(id.startsWith('route-'))return routeTo(+id.slice(6))
  if(id.startsWith('play-'))return begin(id.slice(5))
  if(id.startsWith('paint-')){
    const color=id.slice(6)
    if(canPaint(game,book,color)){game.log.pinned=true;game.paint=book.paint=color;save()}
    return back()
  }
  if(id==='toggle-tilt'){
    tilt.toggle();return resume()
  }
  if(id==='skip'&&(game.finale||game.sky&&game.outcome))return results()
  if(game.finale||game.outcome&&mode==='drive')return
  if(['sun','cable','tour','help','scoring','pause','settings','map','garage','album','controller'].includes(id))return menu(id)
  if(mode!=='drive')return
  if(id==='tilt')tilt.toggle()
  if(id==='recover'){controller.clear();vibration.stop();recover(game);vibration.start(game);tilt.center()}
  if(id==='light'&&light(game)){remember();controller.clear();vibration.stop()}
}
bay.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-action]')
  if(btn && !btn.disabled){e.preventDefault();action(btn.dataset.action)}
})
window.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||preview)return
  if(mode==='start'){
    if(e.key==='m'||e.key==='M'){e.preventDefault();action('map')}
    if((e.key==='Enter'||e.key===' ')&&e.target.tagName!=='BUTTON'){e.preventDefault();action('free')}
  }else if(mode==='menu'&&stack.at(-1)==='map'&&e.key.toLowerCase()==='m'){
    e.preventDefault();back()
  }else if(mode==='drive'&&(game.finale||game.sky&&game.outcome)&&['Enter',' '].includes(e.key)){
    e.preventDefault();results()
  }
})
function lost(){
  pads.blur()
  vibration.stop()
  controller.clear();last=0;bank=0
  if(mode==='drive'&&!preview&&!game.finale&&!game.outcome)menu('pause')
  else remember()
}
window.addEventListener('blur',lost)
window.addEventListener('pagehide',lost)
window.addEventListener('alt-games:checkpoint',remember)
document.addEventListener('visibilitychange',()=>{if(document.hidden)lost()})
window.addEventListener('resize',()=>{controller.clear();size();paint()})

function results(){
  if(mode!=='drive'||preview)return
  if(!game.outcome&&!(game.rally&&game.phase===3))return
  mode='results'
  resetUI()
  sound.on(false)
  remember()
  if(game.rally)panel.sunResult(game)
  else if(game.run)voyage.results(game)
  else panel.finished(game)
}

function prompts(){
  const g=game
  let id='',label=''
  g.offer=null
  if(g.finale||g.sky&&g.outcome)id='skip'
  else if(!g.outcome){
    if(g.ready&&g.rally)id='light'
    else if(g.activity==='free'){
      const offer=offerAt(g)
      if(offer){[id,label]=offer;g.offer=id}
    }
  }
  if(id!==actionOffer){
    actionOffer=id;offer.hidden=!id
    const labels={sun:'Sun Run',cable:'Cable Chase',light:'Light beacon',skip:g.sky?'Continue':'Skip replay'}
    const pictures={sun:'flag',cable:'cable',light:'play',skip:'next'}
    offer.dataset.kind=id
    offer.innerHTML=id?icon(pictures[id]||'flag')+(labels[id]||label):''
  }
  cockpit.classList.toggle('cinematic',!!(g.finale||g.outcome))
  // Let a fleeting roadside invitation share the screen on larger phones.
  // On smaller ones, keep the card's remaining time until the car passes.
  const caption=width<610&&height>=420&&g.log.radio&&g.broadcast&&g.t-g.broadcast.at<4.85
  const canShow=(!id||height>520&&width>480)&&!caption
  if(g.photoLeft>0){
    const dt=Math.max(0,g.t-g.photoTime)
    g.photoTime=g.t
    if(g.photoVisible)g.photoLeft-=dt
    g.photoVisible=canShow
  }
  const showPhoto=canShow&&!g.run&&g.lastStamp>=0&&g.photoLeft>0
  memento.classList.toggle('under-offer',!!id)
  if(memento.hidden===showPhoto)memento.hidden=!showPhoto
  const area=regionAt(g.x,g.z)
  const count=g.sky?'XIII':area?views(g.log.views>>((area-1)*5)&31)+'/5':views(g.stamps)+'/8'
  if(by('views').textContent!==count)by('views').textContent=count
  const brake=by('pads').querySelector('[data-pedal=brake]')
  const broken=g.run?.id==='downhill'
  if(brake.disabled!==broken){
   brake.disabled=broken
   brake.setAttribute('aria-disabled',String(broken))
  }
  const convoy=by('cruise')
  if(!preview&&window.sundialConvoy){
   convoy.hidden=!g.convoy
   if(g.convoy){
    const label=g.convoy.error?'Retrying…':'Room '+g.convoy.room+' · '+(g.peers.length+1)+'/6'
    if(convoy.textContent!==label)convoy.textContent=label
   }
  }
  const tiltState=String(tilt.state==='on')
  if(by('tilt').getAttribute('aria-pressed')!==tiltState)by('tilt').setAttribute('aria-pressed',tiltState)
  if(g.hold>0 && announcer.textContent!==g.message)announcer.textContent=g.message
  if(!g.finale&&!g.outcome)mini.draw(g,clock)
}

// Keep only bounded thumbnails rendered by the game, never the page or HUD.
// A missing photo still leaves its discovered place visible in the album.
function restorePhotos(){
  for(let i=0;i<=destinations.length;i++){
    if(!(i===31?book.log.records.hour:found(book,i))||i===7&&!book.cards[i])continue
    const card=document.createElement('canvas')
    card.width=352;card.height=162
    card.setAttribute('aria-label',i===31?'Home at last':destinations[i][2])
    const c=card.getContext('2d')
    c.fillStyle='#112538';c.fillRect(0,0,card.width,card.height)
    c.fillStyle='#fc5';c.font='bold 20px sans-serif';c.textAlign='center'
    c.fillText('View discovered',176,87)
    book.photos[i]=card
    if(!book.cards[i])continue
    const image=new Image()
    image.onload=()=>{
      if(image.width!==352||![162,288].includes(image.height))return
      card.height=image.height
      c.drawImage(image,0,0)
    }
    image.src=book.cards[i]
  }
}
function stamp(i){
  const card=document.createElement('canvas')
  card.width=352;card.height=width<height?288:162
  const c=card.getContext('2d')
  const cam=postcardCamera(i,game,card.width/card.height)
  sky(c,card.width,card.height,cam,world.textures[3],clock)
  render(cam,game,clock,detail)
  c.drawImage(surface,0,0,card.width,card.height)
  card.setAttribute('aria-label',i===31?'Home at last':destinations[i][2])
  book.photos[i]=card
  try{
    for(const quality of [.78,.58,.36]){
      const data=card.toDataURL('image/jpeg',quality)
      if(data.startsWith('data:image/jpeg;base64,')&&data.length<=photoLimit){
        book.cards[i]=data
        break
      }
    }
  }catch{}
  if(game.newView===i){
    const mini=memento.querySelector('canvas')
    const h=card.width*mini.height/mini.width
    mini.getContext('2d').drawImage(card,0,Math.max(0,(card.height-h)*.42),card.width,h,0,0,mini.width,mini.height)
    memento.querySelector('span').textContent=card.getAttribute('aria-label')
    game.photoTime=game.t;game.photoLeft=2.8;game.photoVisible=false
  }
}
function paint(){
  if(contextLost)return
  if(!preview&&!book.photos[7]&&Math.hypot(game.x-320,game.z+210)<30)stamp(7)
  if(mode==='drive'&&!preview&&game.newView>=0){
    stamp(game.newView)
    game.newView=-1
    photoChanged=true
  }
  const start=mode==='start'||mode==='menu'&&origin==='start'
  const cam=camera(game,width/height,start?'start':game.activity==='free'&&game.departure<0?'intro':'drive',clock)
  sky(blue,width,height,cam,world.textures[3],clock)
  render(cam,game,clock,detail)
  options.mode=mode
  options.touch=controller.stick;options.turn=controller.input.turn
  options.pad=pads.hints
  paintHud(ctx,width,height,game,cam,options)
  if(mode==='drive'&&!preview){
    if(game.dirty||photoChanged||game.jumpBest>book.jumpBest||game.outcome==='won'&&!game.race.recorded||
      game.outcome==='tour'&&!book.tourComplete||game.nav?.tour&&book.drive?.stop!==game.nav.stop||
      (!game.run&&!game.race&&!game.rally&&game.t>=nextSave&&Math.abs(game.odometer-(book.drive?.metres||0))>1))remember()
    prompts()
  }
}

function loop(now){
  if(!preview&&!document.hidden&&!contextLost)pads.update(now,mode,!!(game.finale||game.outcome))
  const dt=last?clamp((now-last)/1000,0,.125):0
  last=now
  if(mode==='drive'&&!document.hidden&&!contextLost){
    clock+=dt
    bank+=dt
    while(bank>=DT) {
      tick(game,drivingLine(game,controller.read(DT,preview)))
      vibration.sample(game,DT)
      bank-=DT
    }
    if(!preview){
      window.sundialConvoy?.sync(game,now)
      vibration.update(game,now)
      sound.update(game,controller.input.gas)
    }
    if(game.outcome)game.finalHold+=dt
    if(game.finale>6.5||game.finalHold>(game.sky?5:1.08))results()
    else{
      adapt(dt)
      paint()
    }
  }else if(mode==='menu'&&!preview&&!document.hidden){
    // Friends can still find a parked car while its driver reads the map.
    window.sundialConvoy?.parked(game,now)
  }else if(mode==='start'&&!preview&&now-lastPaint>=70){
    clock+=(lastPaint<0?0:Math.min(.12,(now-lastPaint)*.001))
    lastPaint=now
    paint()
  }
  requestAnimationFrame(loop)
}
size()
if(!preview){restorePhotos();launchLabel()}
launch.hidden=preview
by('loading').hidden=true
paint()
requestAnimationFrame(loop)
