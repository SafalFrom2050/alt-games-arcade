import {fitCanvas} from './skyloop-mobile.js'
import {createGameUi} from './skyloop-game-ui.js'
import {clamp,ports,isles,wrap,distance,bearing,vaults,view,sizeOf,sin,cos,stations} from './sea.js'
import {defaults,journal,visit,trade,purchase,completeVault,maxHull,maxKits,portSpawn,passage,capacity,boostDelay,ammunition,shotKnown} from './log.js'
import {newGame,step,tick,offer,navigate,rescue,commit,setTrim} from './voyage.js'
import {notify,repair,boardPrize,launchFleets,hail} from './battle.js'
import {catchWind} from './hydro.js'
import {accessible,claim,jobStatus} from './expeditions.js'
import {controls} from './controls.js'
import {feedback} from './feedback.js'
import {playMusic,pauseMusic} from './music.js'
import {stage,camera} from './scenery.js'
import {raster} from './raster.js'
import {effects} from './effects.js'
import {atlas,instruments,excursion,sighting,watchCamera,watchWorld,spyglass,aimGlass,sightZoom,followAnimal,filePlate} from './atlas.js'
import {panels,icon,contractResult} from './panels.js'

const by=id=>document.getElementById(id)
const canvas=by('scene'),hud=by('water'),ctx=hud.getContext('2d')
const play=by('play'),home=by('home'),panel=by('panel')
const taps=new Map()
let handledTap=null
let preview=window.__skyloopPreviewSession?.version===1
const store=journal(preview?{}:window),book=store.book
const sound=feedback(preview?{}:window,book)
const sheets=panels(panel,action,book,store,{
  sound(kind){sound.sound(kind);if(book.haptics)sound.h.send(kind,performance.now())},
  pause:silence,
  resume(){if(!preview&&!document.hidden){sound.wake();playMusic(book.music)}}
})
let mode='title',origin='title',stack=[],lost=false,ready
let voyage=newGame(book),game=voyage
let orbit=null,pointer=null,refitAngle=1.08,refitDrag=null,refitFrame=0
const lookout=by('lookout'),glass=by('glass')
let watch=null,shutter=0
const aiming=new Set()
const demo=newGame()
Object.assign(demo.p,{tier:2,paint:book.paint,a:-.73,x:-36,z:31,speed:15})
demo.loot=[]
let last=0,bank=0,lastArt=-100,nextSave=0
let width=1,height=1,safe={},renderer,slow=0,frames=0
const compact=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4
let quality=compact?.79:1
const input=controls({hud,helm:by('helm'),fire:by('fire'),active:()=>mode==='play'&&!game.outcome,command:action,wake,
  say:t=>{if(!preview)notify(game,t)}})
const tilt=input.tilt
const ui=createGameUi({title:'Blackwater',settings:{
  fields:[
    {id:'sound',kind:'toggle',label:'Sound effects',value:!book.muted},
    {id:'music',kind:'toggle',label:'Music',value:book.music},
    ...(sound.h.available?[{id:'haptics',kind:'toggle',label:'Vibration',value:book.haptics}]:[]),
    {id:'motion',kind:'toggle',label:'Impact shake & lightning',value:book.motion},
    {id:'detail',kind:'choice',label:'Sea detail',value:book.detail,options:[
      {value:'auto',label:'Auto'},{value:'light',label:'Light'},{value:'high',label:'Fine'}]}
  ],
  onChange(id,v){
    if(id==='sound')book.muted=!v
    if(id==='music')book.music=v
    if(id==='haptics')book.haptics=v
    if(id==='motion')book.motion=v
    if(id==='detail'){book.detail=v;quality=1;resolution()}
    store.save()
  },
  onClose:back
}})
const after=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
window.skyloopPreview={
  version:1,
  start(){
    if(ready)return ready
    preview=true;tilt.stop();silence()
    game=newGame();resume()
    ready=after().then(()=>({version:1,state:'ready'}))
    return ready
  },
  async smokeTest({touch,observe}={}){
    // A preview may have spent several seconds sailing during orientation checks.
    // Measure westward displacement from a fresh voyage. Straight sailing earns none.
    restart()
    const check=observe?.(()=>({playing:mode==='play',actions:[game.p.a,game.p.rudder],progress:-game.p.x}))
    const x=width*.38,y=height*.68
    if(touch){
      for(let n=0;n<2;n++){
        if(!await touch(x,y,x-62,y-83,390))throw Error('Gesture rejected')
        if(game.p.a<-.001)break
        await after()
      }
    }else{
      input.down(-1,x,y);input.move(-1,x-62,y-83)
      for(let j=0;j<39;j++)tick(game,input.read())
      input.up(-1)
    }
    if(game.p.x>=0||game.p.a>=-.001)throw Error('Sailing input missing')
    check?.()
    restart()
    await after()
    if(mode!=='play'||game.p.a!==0||game.p.rudder!==0||game.p.cool!==0||game.score!==0)throw Error('Helm did not reset')
    return {version:1,state:'passed'}
  }
}
function resolution(){
  const cpu=renderer.lite
  const f=book.detail==='auto'?quality:book.detail==='high'?1:.65
  const cap=cpu?175000:book.detail==='high'?1920000:compact?748000:1160000
  const ratio=Math.min(Math.sqrt(cap/(width*height)),Math.min(devicePixelRatio||1,2))*f
  const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio))
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
}
function resize(){
  input.clear();tilt.center()
  const rect=fitCanvas(hud,ctx)
  width=rect.width;height=rect.height
  const style=getComputedStyle(document.documentElement)
  safe={left:parseFloat(style.getPropertyValue('--left'))||12,bottom:12,top:10}
  if(!play.hidden){
    const h=by('helm').getBoundingClientRect()
    safe.left=h.x;safe.bottom=height-h.bottom;safe.top=by('tools').getBoundingClientRect().top
  }
  resolution();paint();sheets.resizeDive()
  aiming.clear();pointer=null
  if(mode==='menu'){drawRefit();drawPlate()}
}
function adjust(delta){
  if(book.detail!=='auto'||delta<=0||renderer.lite)return
  if(delta>.031)slow++
  if(++frames<90)return
  const was=quality
  if(slow>27)quality=Math.max(.56,quality*.82)
  else if(slow<4)quality=Math.min(1,quality+.045)
  if(was!==quality)resolution()
  frames=slow=0
}
function silence(){sound.silence();pauseMusic()}
function wake(){
  if(preview||document.hidden||mode!=='play'&&mode!=='watch')return
  sound.wake()
  playMusic(book.music)
}
function save(){
  if(preview)return
  if(game===voyage)commit(voyage)
  store.save()
}
function reset(){
  sheets.dismiss();ui.dismiss();stack=[]
  input.clear();taps.clear();bank=last=0
  play.hidden=home.hidden=lookout.hidden=glass.hidden=true
  aiming.clear()
  orbit=pointer=null
}
function resume(){
  reset();mode='play';tilt.center()
  play.hidden=preview
  hud.focus({preventScroll:true});wake()
  resize()
}
function title(){
  reset();mode='title';silence();game=voyage;demo.p.paint=book.paint
  home.hidden=preview
  home.querySelector('[data-act="sail"] span').textContent=book.started?'Continue':'Set sail'
  paint()
}
function restart(){
  game=preview?newGame():newGame(book,game.mode)
  if(game.mode==='story'&&!preview)voyage=game
  resume()
}
// Copy the fitted model from the live renderer. Reuse its meshes, shaders
// and context, with a crop that fills either a wide or a tall workbench.
function drawRefit(){
  const card=by('refit')
  if(lost||mode!=='menu'||!card?.clientWidth||!card.clientHeight)return
  const w=card.clientWidth,h=card.clientHeight
  const ratio=Math.min(2,devicePixelRatio||1)
  if(card.width!==Math.round(w*ratio)||card.height!==Math.round(h*ratio)){
    card.width=Math.round(w*ratio);card.height=Math.round(h*ratio)
  }
  const p={...voyage.p,heave:0,roll:0,pitch:0,speed:0,kick:0,a:-.79,x:-64,z:40}
  const pose={...voyage,p,age:1,storm:0,flash:0,wind:p.a-.29,sails:1,t:2.33,
    pod:[],foes:[],fx:[],shells:[],loot:[],wake:[],goal:null}
  const s=sizeOf(p.tier),yaw=p.a+refitAngle
  const lift=10.47+1.32*p.tier,dist=33.2
  const H=Math.min(height,width*h/w),W=H*w/h
  const focal=dist*Math.min(W/28.5,H/(22.9+2.07*p.tier))
  const c=view(p.x-sin(yaw)*dist*s,lift*s,p.z-cos(yaw)*dist*s,yaw,.086,focal,width,height)
  renderer.paint(c,pose,book.detail==='light'||!!refitDrag||quality<.75)
  const sc=canvas.width/width,sy=canvas.height/height
  card.getContext('2d').drawImage(canvas,(width-W)*.5*sc,(height-H)*.5*sy,W*sc,H*sy,0,0,card.width,card.height)
  paint()
}
function scheduleRefit(){
  if(!refitFrame)refitFrame=requestAnimationFrame(()=>{refitFrame=0;drawRefit()})
}
panel.addEventListener('pointerdown',e=>{
  if(e.target.id!=='refit'||refitDrag)return
  refitDrag={id:e.pointerId,x:e.clientX,a:refitAngle}
  e.target.setPointerCapture(e.pointerId)
})
panel.addEventListener('pointermove',e=>{
  if(refitDrag?.id!==e.pointerId)return
  refitAngle=wrap(refitDrag.a-5.44*(e.clientX-refitDrag.x)/e.target.clientWidth)
  scheduleRefit()
})
for(const type of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(type,e=>{
  if(e.pointerId!==refitDrag?.id)return
  refitDrag=null;scheduleRefit()
})
panel.addEventListener('keydown',e=>{
  if(e.target.id!=='refit'||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();refitAngle=wrap(refitAngle+(e.key==='ArrowLeft'?.18:-.18));scheduleRefit()
})
function drawPlate(){
  const panelImage=by('plate')
  if(!panelImage||lost||mode!=='menu')return
  const station=stations[+panelImage.dataset.site]
  const q=excursion(station,+panelImage.dataset.time)
  const H=Math.min(height,width/1.6),W=H*1.6
  const c=view(station.x,6.38,station.z,q.pan,q.tilt,H*1.42,width,height)
  renderer.paint(c,watchWorld(voyage,q),book.detail==='light')
  panelImage.width=704;panelImage.height=440
  const sx=canvas.width/width,sy=canvas.height/height
  panelImage.getContext('2d').drawImage(canvas,(width-W)*.5*sx,(height-H)*.5*sy,W*sx,H*sy,0,0,704,440)
  paint()
}
function startWatch(fresh){
  if(fresh)watch=excursion(game.station)
  if(!watch||watch.done)return
  reset();mode='watch';shutter=0
  glass.hidden=false;hud.focus({preventScroll:true})
  by('species').textContent=watch.site.name
  wake()
  paint()
}
function drawGlass(){
  const q=watch,c=watchCamera(q,width,height)
  renderer.paint(c,watchWorld(voyage,q),book.detail==='light'||book.detail==='auto'&&quality<.75)
  ctx.clearRect(0,0,width,height)
  spyglass(ctx,c,q)
  display(by('glass-count'),(Math.max(0,q.site.limit-q.t)).toFixed(1)+' s  ·  '+Math.round(q.gain*100)+'%')
  display(by('field-tip'),q.waiting?'Tap the animal or drag the view':q.tracking?'Steady · Keep following':'Bring the animal into the circle')
  by('field-tip').classList.toggle('lit',q.tracking)
  if(q.done==='photo'){
    ctx.globalAlpha=clamp(1-shutter*3.87)*.47
    ctx.fillStyle='#fffade';ctx.fillRect(0,0,width,height);ctx.globalAlpha=1
  }
}
function watchTick(dt,now){
  const q=watch
  if(q.done){
    shutter+=dt
    if(shutter>.46){game.photo=q;menu('watch-result',true)}
    return
  }
  const held=(a,b)=>Number(aiming.has(a)||aiming.has(b))
  const x=held('d','arrowright')-held('a','arrowleft'),y=held('s','arrowdown')-held('w','arrowup')
  if(x||y)aimGlass(q,x*dt*.67,y*dt*.56)
  const locked=q.tracking
  bank+=dt
  while(bank>=step){followAnimal(q);bank-=step}
  if(q.tracking&&!locked){
    sound.sound('lock');if(book.haptics)sound.h.send('lock',now)
  }
  if(q.done==='photo'){
    filePlate(book,q);game.photo=q;save()
    if(book.haptics)sound.h.send('gate',now)
    sound.sound('shutter')
  }
}
function show(name,stay=false){
  if(name==='settings'){sheets.dismiss();ui.showSettings()}
  else sheets.info(name,name==='map'?voyage:game,tilt,stay)
  refitDrag=null
  drawPlate()
  if(by('refit')){
    if(!stay)refitAngle=name==='prow'?2.32:name==='colours'?.65:1.08
    drawRefit()
  }
}
function menu(name,root=false){
  if(preview)return
  if(mode!=='menu'||root){
    aiming.clear();glass.hidden=true;pointer=null
    origin=mode==='title'?'title':'play'
    stack=[];input.clear();silence()
    play.hidden=home.hidden=true
    mode='menu'
    // Opening Help, Chart or a briefing from the title cannot launch a
    // voyage. Settings persist independently through their change hook.
    if(origin!=='title')save()
  }
  stack.push(name);show(name)
}
function back(){
  if(mode!=='menu')return
  const current=stack.at(-1)
  if(current==='descent')return sheets.pauseDive()
  if(current==='watch-pause')return startWatch(false)
  if(current==='watch-result')return action('unwatch')
  if(['sunk','victory','reward','tale-result','dive-result'].includes(current))return
  stack.pop()
  if(stack.length)return show(stack.at(-1))
  if(origin==='title')title()
  else resume()
}
function courseTo(id,go=true){
  game=voyage
  game.photo=null;watch=null
  game.moored=!!offer(game)
  navigate(game,id)
  game.auto=go&&!!game.goal
  if(game.auto)notify(game,'Pilot on  ·  Steer to take over',1.58)
  save();resume()
}
function action(id){
  if(preview||!id)return
  if(id==='back')return back()
  if(sheets.choose(id,game,tilt)){drawRefit();return}
  if(id==='look'){
    reset();mode='look';lookout.hidden=false
    orbit={a:.76,y:9.6,zoom:31}
    hud.focus({preventScroll:true});paint()
    return
  }
  if(id==='exit-look'||id==='resume')return resume()
  if(id==='closer'||id==='farther'){
    orbit.zoom=clamp(orbit.zoom+(id==='closer'?-3:3),24,63)
    paint();return
  }
  if(id==='home'){save();title();return}
  if(id==='sail'){game=voyage;book.started=true;store.save();resume();return}
  if(id==='again')return restart()
  if(id.startsWith('run-')){
    if(id.startsWith('run-tale-')&&!accessible(book,+id.slice(9)))return
    game=newGame(book,id.slice(4));resume();return
  }
  if(id==='plot')return courseTo(sheets.choice===-1?null:sheets.choice)
  const g=game,p=g.p
  if((id==='fleets'||id==='rounds')&&stack.includes(id)){
    stack.length=stack.indexOf(id)+1
    return show(id)
  }
  if(id==='next-patrol'){
    if(book.prizes!==15)return
    book.raids++;book.prizes=0
    launchFleets(voyage);store.save()
    stack=['fleets'];show('fleets');return
  }
  if(id.startsWith('load-')){
    const n=+id.slice(5)
    if(Number.isInteger(n)&&shotKnown(book,n)){
      book.shot=n;store.save();show('rounds',true)
    }
    return
  }
  if(id.startsWith('seek-'))return courseTo(+id.slice(5))
  if(id==='observe'||id==='observe-more')return startWatch(id==='observe')
  if(id==='watch-pause')return pause()
  if(id==='unwatch'){
    watch=null;g.photo=null;g.station=null;g.moored=true;navigate(g,null)
    save();resume();return
  }
  if(id==='dive-go')return menu('descent',true)
  if(id==='dive-result')return menu(id,true)
  if(id==='surface'){game.lastDive=null;game.moored=true;navigate(game,null);save();resume();return}
  if(id==='interact'){
    const q=offer(g)
    if(!q){
      const fleet=hail(g)
      if(fleet)return courseTo(fleet.id)
      return
    }
    if(q.type==='prize'&&boardPrize(g,q)){
      navigate(g,null)
      if(book.haptics)sound.h.send('gate',performance.now())
      return menu('prize')
    }
    if(q.type==='watch'){
      g.station=q;g.auto=false;p.trim=0;p.speed=0
      return menu('watch-orders')
    }
    if(q.type==='wreck'){
      g.diving=q;g.auto=false;p.trim=0;p.speed=0
      return menu('wreck')
    }
    if(q.type==='port'){
      visit(book,q.market)
      p.hp=book.hp;p.speed=p.trim=0;g.auto=false
      navigate(g,null)
      return menu('port')
    }
    return menu('vault')
  }
  if(id.startsWith('pass-')){
    if(passage(book,+id.slice(5))){
      store.save()
      game=voyage=newGame(book);game.moored=true
      menu('port',true);paint()
    }
    return
  }
  if(id==='cast'){
    const port=ports[book.port]
    p.a=bearing(port,p);p.trim=2;g.moored=true
    navigate(g,null);save();resume();return
  }
  if(id.startsWith('buy-')||id.startsWith('sell-')){
    const item=id.split('-')[1]
    if(/^\d$/.test(item))trade(book,+item,id.startsWith('buy'))
    else purchase(book,item)
    g.load=book.hold.reduce((s,n)=>s+n,0)/capacity(book)
    Object.assign(p,{tier:book.tier,paint:book.paint,figure:book.figure,hp:book.hp})
    store.save();show(stack.at(-1),true)
    if(!by('refit'))paint()
    return
  }
  if(id==='strike'||id.startsWith('dial-')||id.startsWith('rune-')){
    if(book.haptics)sound.h.send('rune',performance.now())
    if(!id.startsWith('rune-'))return sheets.move(id)
  }
  if(id==='vault-replay')return show('vault',true)
  if(id.startsWith('rune-'))return sheets.rune(+id.slice(5))
  if(id==='unseal'){
    commit(g);const n=(book.stage-1)/2
    if(completeVault(book,n)){
      store.save()
      game=voyage=newGame(book);game.moored=true
      menu('reward',true)
    }
    return
  }
  if(id==='continue')return courseTo(null)
  if(id==='nearest'){
    const port=ports.slice().sort((a,b)=>distance(p,a)-distance(p,b))[0]
    return courseTo(port.id)
  }
  if(id==='retry'||id==='free'||id==='next'){
    if(id==='retry')portSpawn(book)
    if(id==='next'){
      book.stage=1;book.voyage++;book.port=0;book.salvaged=[];portSpawn(book)
    }
    if(id==='free'){book.hp=maxHull(book);book.rum=maxKits(book)}
    game=voyage=newGame(book);store.save()
    if(id==='retry'){game.p.trim=0;game.p.speed=0}
    resume();return
  }
  if(id==='rescue'){rescue(g);save();resume();return}
  if(id==='tilt'){
    if(mode==='menu')resume()
    if(tilt.on){tilt.stop();notify(g,'Touch helm on')}
    else tilt.start()
    return
  }
  if(id==='boost'){catchWind(g);return}
  if(id==='repair'){repair(g);return}
  if(id==='trim'){setTrim(g,p.trim===0?2:p.trim-1);return}
  if(id==='pilot'){
    if(g.mode!=='story')return menu('brief-'+g.mode)
    if(!g.goal)return menu('map')
    if(g.auto){g.auto=false;notify(g,'Manual helm',1)}
    else courseTo(g.custom)
    return
  }
  if(id==='map'&&g.mode!=='story'&&mode==='play')return menu('brief-'+g.mode)
  menu(id)
}
function finish(){
  if(preview||mode!=='play')return
  const g=game
  if(g.mode==='story'){
    if(g.outcome==='sunk')portSpawn(book)
    return menu(g.outcome,true)
  }
  if(g.job){
    claim(book,g)
    voyage.p.figure=book.figure
    store.save()
    return menu('tale-result',true)
  }
  reset();silence();mode='results'
  const powder=g.mode==='powder'
  let reward=''
  if(powder)book.powder=Math.max(book.powder,g.score)
  if(g.outcome==='won'){
    const tint=powder?2:1
    reward='45 gold earned'
    if(!(book.tints&1<<tint))reward+=powder?' · Midnight sails':' · Lagoon sails'
    book.tints|=1<<tint;book.gold+=45
    if(!powder)book.race=Math.min(book.race||Infinity,Math.round(g.clock*1000))
  }
  store.save();contractResult(g,action,book,reward)
}
function display(el,value){if(el.textContent!==value)el.textContent=value}
const wheel=by('helm').querySelector('svg')
const fire=by('fire'),gust=by('gust'),trim=by('trim'),kit=by('kit'),pilot=by('pilot')
function dial(el,remaining,span){
  if(!remaining||el.hidden)return
  const n=Math.floor(clamp(1-remaining/span)*90)
  if(n===el.lastTick)return
  el.lastTick=n
  el.style.setProperty('--loaded',n*4+'deg')
}
function status(g){
  const b=g.b,p=g.p,story=g.mode==='story',target=g.lock
  const ratio=p.hp/maxHull(b)
  const hp=by('hp').firstElementChild
  hp.style.width=ratio*100+'%';hp.style.background=ratio<.34?'#ff785f':'var(--seafoam)'
  const value=story?String(b.gold):g.job?jobStatus(g):g.mode==='powder'?g.score+' pts':g.passed+'/7'
  if(by('money').textContent!==value)by('money').innerHTML=(story?icon('coin'):'')+value
  const obj=g.goal
  const d=obj?Math.max(0,Math.round(distance(p,obj)-(obj.r||0))):0
  display(by('dest'),story?obj?.name||'Free sail':Math.max(0,g.limit-Math.max(0,g.clock)).toFixed(1)+' s')
  const hunt=obj?.type==='prize'
  const detail=hunt&&obj.active&&!g.auto?(obj.surrender?'Board':obj.remaining+' guard'+(obj.remaining>1?'s':'')):g.auto?'Pilot on':'Pilot'
  const sub=story?obj?d+' m · '+detail:'Chart':g.job?obj?obj.name+' · '+d+' m':'Finish':g.mode==='race'?'Gate '+Math.min(7,g.passed+1)+'/7':g.sunk+'/4 hulks'
  display(by('range'),sub)
  pilot.classList.toggle('active',g.auto)
  wheel.style.transform='rotate('+p.rudder*123+'deg)'
  display(trim.lastElementChild,['Stop','Reef','Full'][p.trim])
  gust.hidden=!story&&!g.job
  gust.classList.toggle('active',p.gust>0)
  gust.classList.toggle('waiting',!p.gust&&p.gustWait>0)
  if(!p.gust)dial(gust,p.gustWait,boostDelay(b))
  display(gust.lastElementChild,p.gust>0?p.gust.toFixed(1):p.gustWait>0?Math.ceil(p.gustWait)+'s':'Gust')
  kit.hidden=(!story&&!g.job)||!b.rum||p.hp===maxHull(b)
  display(kit.lastElementChild,''+b.rum)
  fire.hidden=g.mode==='race'||!!g.job&&!g.job.combat
  fire.classList.toggle('armed',!!target?.ready&&!p.cool)
  fire.classList.toggle('loading',!!p.cool)
  dial(fire,p.cool,p.reloadSpan)
  fire.classList.toggle('special',!!b.shot)
  if(b.shot&&fire.dataset.load!==ammunition[b.shot][2])fire.dataset.load=ammunition[b.shot][2]
  display(fire.lastElementChild,p.cool>0?p.cool.toFixed(1):target?.ready?'Fire!':'Fire')
  const near=story?offer(g)||hail(g):null
  const q=near&&(!g.auto||near===g.goal)?near:null
  by('offer').hidden=!q
  if(q)display(by('offer'),(q.type==='prize'?q.surrender?'Board · ':'Hunt · ':q.type==='watch'?'Watch · ':q.type==='wreck'?'Dive · ':q.type?'Dock · ':'Enter · ')+q.name)
  let msg=g.hold>0?g.note:''
  if(!msg&&g.foes.some(e=>e.grip))msg='Kraken grip  ·  Raise sail'
  if(!msg&&hunt&&obj.surrender)msg='Sail to the mint ring and board'
  if(!msg&&target?.e.ice)msg=target.e.charge?'Gust across the red lane':'Hold Fire  ·  Save Gust for the charge'
  if(!msg&&target?.e.closed)msg='Armour closed  ·  Dodge the claws'
  if(!msg&&target&&(story||g.job))msg=target.range?(target.ready?'Hold Fire  ·  Broadside':'Hold Fire to line up'):'Close to cannon range'
  if(!msg&&story&&!b.stage&&!g.auto&&obj===ports[0]&&g.age>4&&g.age<9)msg='Tap Marigold to follow the course'
  if(!msg&&!story&&!g.job&&g.clock<1.25)msg=g.mode==='powder'?'Hold Fire as each hulk passes':'Pass between the mint flags'
  display(by('hint'),q?'':msg)
  atlas(by('mini'),g,true)
}
function paint(){
  if(!renderer||lost)return
  if(mode==='watch')return drawGlass()
  const show=mode==='title'||mode==='menu'&&origin==='title',g=show?demo:game
  if(!book.motion){g.shake=0;g.flash=0}
  const c=camera(g,width,height,show,orbit)
  renderer.paint(c,g,book.detail==='light'||book.detail==='auto'&&quality<.75)
  ctx.clearRect(0,0,width,height)
  effects(ctx,c,g,show,renderer.lite||quality<.69,renderer.lite)
  if(mode==='play'&&!preview){
    if(!g.outcome)status(g)
    else play.hidden=true
    instruments(ctx,c,g,safe)
  }
}
function pause(){
  input.clear();bank=last=0;silence();sheets.pauseDive()
  if(mode==='play'&&!preview&&!game.outcome)menu('pause')
  if(mode==='watch'){
    game.photo=watch
    menu(watch.done?'watch-result':'watch-pause',true)
  }
}
// Chromium can suppress a compatibility click after a steering drag and
// secondary contacts do not get one at all. Commit an in-bounds release
// directly on the HUD. Scrollable menus observe the gesture first.
// Opening a dialog under a finger can retarget the synthesized click
// to its first menu entry. A genuinely new gesture always clears the guard.
document.addEventListener('pointerdown',()=>{handledTap=null},true)
// Native selects open at mousedown, before the compatibility click.
for(const type of ['mousedown','mouseup','click'])document.addEventListener(type,e=>{
  if(!handledTap||!e.detail)return
  const d=Math.hypot(e.clientX-handledTap.x,e.clientY-handledTap.y)
  if(d<12){e.stopImmediatePropagation();e.preventDefault()}
  if(type==='click')handledTap=null
},true)
play.addEventListener('pointerdown',e=>{
  if(mode!=='play'||e.pointerType!=='touch'||game.outcome)return
  const btn=e.target.closest('button[data-act]')
  if(!btn||btn.disabled)return
  e.preventDefault()
  taps.set(e.pointerId,btn)
  btn.setPointerCapture(e.pointerId)
})
play.addEventListener('pointerup',e=>{
  const btn=taps.get(e.pointerId)
  if(!btn)return
  taps.delete(e.pointerId)
  handledTap={x:e.clientX,y:e.clientY}
  e.preventDefault()
  const r=btn.getBoundingClientRect()
  if(e.clientX<r.left-6||e.clientX>r.right+6||e.clientY<r.top-6||e.clientY>r.bottom+6)return
  if(mode==='play'&&!game.outcome&&!btn.disabled)action(btn.dataset.act)
})
for(const name of ['pointercancel','lostpointercapture'])play.addEventListener(name,e=>taps.delete(e.pointerId))
// A drag on the turntable can also suppress the next compatibility click
// in a dialog. Let the browser pan on a vertical gesture. Cancel any
// purchase if the contact travels, scrolls or leaves its original button.
const touches=new Map()
panel.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!e.isPrimary)return
  const btn=e.target.closest('button')
  if(btn&&!btn.disabled)touches.set(e.pointerId,{btn,x:e.clientX,y:e.clientY,scroll:panel.scrollTop})
})
panel.addEventListener('pointermove',e=>{
  const q=touches.get(e.pointerId)
  if(q&&Math.hypot(e.clientX-q.x,e.clientY-q.y)>11)q.cancel=true
})
panel.addEventListener('pointercancel',e=>touches.delete(e.pointerId))
panel.addEventListener('pointerup',e=>{
  const q=touches.get(e.pointerId)
  if(!q)return
  touches.delete(e.pointerId)
  const {btn,x,y,scroll}=q
  const r=btn.getBoundingClientRect()
  if(!btn.isConnected||btn.disabled)return
  e.preventDefault();handledTap={x:e.clientX,y:e.clientY}
  if(q.cancel||Math.abs(scroll-panel.scrollTop)>2||Math.hypot(e.clientX-x,e.clientY-y)>11)return
  if(e.clientX<r.left-4||e.clientX>r.right+4||e.clientY<r.top-4||e.clientY>r.bottom+4)return
  btn.click()
})
by('sea').addEventListener('click',e=>{
  const btn=e.target.closest('button[data-act]')
  if(btn&&!btn.disabled){e.preventDefault();action(btn.dataset.act)}
})
panel.addEventListener('cancel',e=>{e.preventDefault();back()})
hud.addEventListener('pointerdown',e=>{
  if(mode==='watch'){
    if(pointer||watch.done)return
    e.preventDefault();hud.setPointerCapture(e.pointerId)
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,field:true,pan:watch.pan,tilt:watch.tilt}
    return
  }
  if(mode!=='look'||pointer)return
  hud.setPointerCapture(e.pointerId)
  pointer={id:e.pointerId,x:e.clientX,downY:e.clientY,...orbit,moved:false}
})
hud.addEventListener('pointermove',e=>{
  if(pointer?.id!==e.pointerId)return
  if(pointer.field){
    if(mode!=='watch'||watch.done)return
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
    if(Math.hypot(dx,dy)<5&&!pointer.moved)return
    pointer.moved=true
    const f=sightZoom(width,height)
    aimGlass(watch,pointer.pan-watch.pan-dx/f,pointer.tilt-watch.tilt-dy/f)
    return
  }
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.downY
  if(Math.hypot(dx,dy)>5)pointer.moved=true
  orbit.a=wrap(pointer.a-dx/width*5)
  orbit.y=clamp(pointer.y+dy/height*38,3.5,34)
  paint()
})
for(const name of ['pointerup','lostpointercapture','pointercancel'])hud.addEventListener(name,e=>{
  if(pointer?.id!==e.pointerId)return
  if(pointer.field&&mode==='watch'){
    if(name==='pointerup'&&!pointer.moved){
      const f=sightZoom(width,height)
      aimGlass(watch,Math.atan((e.clientX-width/2)/f),Math.atan((e.clientY-height/2)/f))
    }
  }else if(name==='pointerup'&&!pointer.moved)lookout.hidden=!lookout.hidden
  pointer=null
})
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.repeat||preview||e.ctrlKey||e.altKey||e.metaKey)return
  if(mode==='watch'){
    const k=e.key.toLowerCase()
    if(k==='escape'||k==='p'){e.preventDefault();pause();return}
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
      e.preventDefault();aiming.add(k)
    }
    return
  }
  if(mode==='look'&&['Escape','p','P'].includes(e.key)){e.preventDefault();resume();return}
  if(mode==='menu'&&e.key.toLowerCase()==='p'&&['pause','watch-pause'].includes(stack.at(-1))){e.preventDefault();back();return}
  if(mode==='title'&&e.target.tagName!=='BUTTON'&&['Enter',' '].includes(e.key)){e.preventDefault();action('sail')}
  else if(mode==='title'&&e.key.toLowerCase()==='m')menu('map')
  else if(mode==='menu'&&stack.at(-1)==='map'&&e.key.toLowerCase()==='m')back()
})
window.addEventListener('keyup',e=>aiming.delete(e.key.toLowerCase()))
window.addEventListener('resize',resize)
window.addEventListener('blur',pause)
window.addEventListener('pagehide',pause)
window.addEventListener('alt-games:checkpoint',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;pause()})
canvas.addEventListener('webglcontextrestored',()=>{renderer=stage(canvas,raster);lost=false;resize()})

function loop(now){
  const dt=last?clamp((now-last)/1000,0,.16):0
  last=now
  if(!lost&&!document.hidden){
    if(mode==='title'&&!preview&&now-lastArt>45){
      demo.t+=clamp((now-lastArt)*.001,0,.1)
      lastArt=now;paint()
    }else if(mode==='watch'){
      watchTick(dt,now);adjust(dt)
      if(mode==='watch')paint()
    }else if(mode==='play'){
      bank+=dt
      while(bank>=step){tick(game,input.read());bank-=step}
      if(!preview){
        sound.update(game,now)
        if(game.mode==='story'&&now>=nextSave&&!game.outcome){save();nextSave=now+2000}
      }
      adjust(dt);paint()
      if(game.outcome&&game.end>(game.outcome==='victory'?4.31:1.46))finish()
    }
  }
  requestAnimationFrame(loop)
}
renderer=stage(canvas,raster)
resize();title()
requestAnimationFrame(loop)
