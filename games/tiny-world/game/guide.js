import {places as P,paths,pond,region,wall,roots,sin,cos,TAU,bearing,dist,turn,clamp,gardens,point,bells,props,relics,random} from './yard.js'
import {aim,offer,health,count,recipes,plans,can,supplies,amount,unlocked,LIMIT,routes} from './story.js'
import {pier,letters,lit} from './rain.js'
import {chart} from './charts.js'
import {fittingRoom} from './wardrobe.js'
import {showGameResults} from './skyloop-results.js'

// The portal reports whether it can keep this game's save in the browser.
function savesOnDevice(){
  if(globalThis.__skyloopPreviewSession?.version===1)return false
  try{return localStorage instanceof Storage||localStorage.browserProgress===true}catch{return false}
}
function canTilt(){
  const policy=document.permissionsPolicy||document.featurePolicy
  if(!policy?.allowsFeature)return typeof DeviceOrientationEvent!=='undefined'
  return policy.allowsFeature('accelerometer')&&policy.allowsFeature('gyroscope')
}

const marks={
 paddle:'M5 19 21 3M8 19l-4 2-1-1 2-5 4-3 3 3ZM18 2l4 4',
 brake:'M12 7v14M7 11h10M3 14q9 14 18 0M3 18v-4h4m10 0h4v4M15 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9.6 9.3c.3-3.9 6-3.3 5.4.1-.2 1.7-3 1.8-3 4.1M12 17h.1',
 gear:'M21 10v4l-2 .5-.9 1.8 1.1 2-2 2-2-1.1-1.8.8-.4 2H10l-.5-2-1.8-.8-2 1.1-2.1-2.1 1-2L4 14l-2-.4v-3L4 10l.8-2-1-2 2-2 2 1 1.8-.8L10 2h3.6l.5 2.1 2 .9 1.9-1.1 2 2-1.1 2 .7 1.7ZM15.5 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0',
 close:'M5 5l14 14M19 5 5 19',
 pack:'M5 20V8a6 6 0 0 1 6-5h2a6 6 0 0 1 6 5v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2ZM5 9q7 4 14 0M12 10v3M9 17h6M3 13v5m18-5v5',
 pause:'M7 5h2v14H7zM15 5h2v14h-2z',play:'M6 4l13 8-13 8z',heart:'M12 21C-7 10 6-3 12 7c6-10 19 3 0 14Z',
 leaf:'M4 18C0 5 14 7 21 3 20 18 12 22 4 18ZM3 21 15 10',
 twig:'M4 19 19 3M10 12V5M13 10h7',
 dew:'M12 2C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-13ZM9 15q0 3 3 3',
 silk:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M5 6q4 6 14 11M4 14l10-10M9 20l10-11',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 moon:'M19 17A9 9 0 0 1 8 4a9 9 0 1 0 11 13Z',rain:'M5 14a4 4 0 0 1 1-8 6 6 0 0 1 11 2 3 3 0 1 1 1 6ZM8 17l-2 4m7-4-2 4m7-4-2 4',
 strike:'M4 20 8.5 15.5M4 12l8 8M7 15 17 4l4-1-1 4-11 10',
 jump:'M5 18 12 11l7 7M5 10l7-7 7 7M7 22h10',
 dive:'M5 5l7 7 7-7M5 13l7 7 7-7',
 arrow:'M12 2 3 21l9-5 9 5Z',
 talk:'M12 18l-5 3v-4C-1 13 2 3 12 3s13 15 0 15ZM8 11h.1m4 0h.1m4 0h.1',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 race:'M12 3v18M10 5h4M11 11C-2-4-1 12 11 11Zm2 0C26-4 25 12 13 11Zm-2 2C0 10 0 22 11 13Zm2 0c11-3 11 9 0 0',
 boost:'M14 2 4 14h7l-1 8 10-12h-7Z',
 ram:'M6 3v4l3 3h6l3-3V3M12 2v8M5 14c0-5 14-5 14 0s-2 8-7 8-7-3-7-8ZM12 13v8M2 13h3m14 0h3M2 19l4-1m12 0 4 1',
 shield:'M3 6l9-4 9 4q0 12-9 16Q3 18 3 6Z',
 camp:'M2 21 14 2m8 19L10 2M4 20h6l2-4 2 4h6'
}
export const icon=(key,angle=0)=>'<svg aria-hidden="true" viewBox="0 0 24 24" style="transform:rotate('+angle+'rad)"><path d="'+marks[key]+'"/></svg>'
const button=(id,label,cls='',mark='',disabled=false)=>'<button class="'+cls+'" data-act="'+id+'" '+(disabled?'disabled':'')+'>'+(mark?icon(mark):'')+label+'</button>'
const by=id=>document.getElementById(id)
const set=(el,s)=>{if(el._html!==s){el.innerHTML=s;el._html=s}}
const stock=g=>'<div class="stock">'+Object.keys(supplies).map(k=>'<strong aria-label="'+g.bag[k]+' '+supplies[k]+'">'+icon(k)+g.bag[k]+'</strong>').join('')+'</div>'
const cost=id=>Object.entries(recipes[id][1]).map(([k,v])=>amount(k,v)).join(' · ')
function line(title,text,btn=''){return '<div class="row line"><div><b>'+title+'</b><small>'+text+'</small></div>'+btn+'</div>'}
const list=(s,c='stack')=>'<div class="'+c+'">'+s+'</div>'
const targetList=g=>[...Object.values(P),...bells,...gardens,...(g.win?[pier]:[])].filter(p=>p.under===g.under)
function atlas(canvas,g,mark){
  const u=g.under,size=u?47:91,unit=448/size
  const ctx=canvas.getContext('2d')
  const a=n=>224+n*unit
  function dot(x,z,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,z,r,0,TAU);ctx.fill()}
  const roll=random(143)
  ctx.fillStyle=u?'#713833':'#f6df9d';ctx.fillRect(0,0,448,448)
  for(let j=0;j<448;j+=3)for(let i=0;i<448;i+=3){
    const x=(i-224)/unit,z=(j-224)/unit,n=region({x,z,under:u})
    const d=u?wall(x,z):pond(x,z)
    ctx.fillStyle=u?(d>0?d<.6?'#9d5637':'#653242':d>-.5?'#d48847':'#ffc871'):
      d<0?d<-.85?'#5db9b2':'#a2d8ba':['#b3d879','#e7b66c','#e5bd7e','#91c278','#ddaf64','#9cb78c'][n]
    ctx.globalAlpha=.78+roll()*.22;ctx.fillRect(i,j,3,3)
  }
  ctx.globalAlpha=1
  if(!u){
    for(let j=0;j<320;j++){
      const x=roll()*448,y=roll()*448,r=1.4+roll()*5
      if(pond((x-224)/unit,(y-224)/unit)<0){
        ctx.fillStyle='#def1ce85';ctx.fillRect(x,y,r*2,1.6)
      }else{
        for(let k=0;k<3;k++)dot(x+cos(k*2.09)*r,y+sin(k*2.09)*r,r,'#34602f20')
      }
    }
    ctx.lineJoin='round';ctx.lineCap='round'
    for(const network of [paths,roots])for(const route of network){
      ctx.beginPath()
      for(const [x,z] of route)ctx.lineTo(a(x),a(z))
      const road=network===paths
      ctx.strokeStyle=road?'#b87a43aa':'#7d432d';ctx.lineWidth=road?12:13;ctx.stroke()
      ctx.strokeStyle=road?'#ffe09f':'#be7037';ctx.lineWidth=road?9:7;ctx.stroke()
    }
    for(const [id,x,z,r] of props){
      const l=a(x),t=a(z)
      dot(l+2,t+3,r*unit,'#542a2461')
      dot(l,t,r*unit,'#733f2e')
      const color=({pot:'#f17a46',can:'#267677',spade:'#6f9389',cap:'#32a7ae',berry:'#db4544',ball:'#c9df41'})[id]||'#993749'
      dot(l,t,r*unit-1.8,color)
      if(id==='pot')dot(l,t,r*unit*.62,'#924a30')
      if(id==='berry')for(let k=0;k<5;k++)dot(l+cos(k*1.26)*4,t+sin(k*1.26)*4,2,'#ffe477')
      if(id==='spade')for(let k=0;k<16;k++)dot(l+k*.4,t-k,2,'#83422b')
      dot(l-r*unit*.43,t-r*unit*.43,1.9,'#fffbcc')
    }
  }
  ctx.strokeStyle='#fff5bf8c';ctx.lineWidth=2;ctx.setLineDash([4,5]);ctx.strokeRect(11,11,426,426);ctx.setLineDash([])
  ctx.fillStyle='#17433e';ctx.font='900 16px system-ui';ctx.fillText('N',27,36)
  ctx.textAlign='center';ctx.lineWidth=4;ctx.font='bold 16px Trebuchet MS, sans-serif'
  for(const p of targetList(g)){
    if(gardens.includes(p))continue
    let x=a(p.x),z=a(p.z)
    dot(x,z,7,'#123c36');dot(x,z,4,'#fff0a2')
    const y=z+([P.pip,P.moth].includes(p)?21:-12)
    ctx.strokeStyle='#fff2bb';ctx.fillStyle='#113839'
    const l=ctx.measureText(p.name).width/2+5
    x=clamp(x,l,448-l);ctx.strokeText(p.name,x,y);ctx.fillText(p.name,x,y)
  }
  if(mark){dot(a(mark.x),a(mark.z),13,'#ce4a16');dot(a(mark.x),a(mark.z),8,'#ffdf38')}
  ctx.save();ctx.translate(a(g.x),a(g.z));ctx.rotate(g.yaw)
  ctx.strokeStyle='#fff5c4';ctx.fillStyle='#133f3c';ctx.lineWidth=4
  ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(11,11);ctx.lineTo(0,6);ctx.lineTo(-11,11);ctx.closePath()
  ctx.stroke();ctx.fill();ctx.restore()
  canvas.onclick=e=>{
    const b=canvas.getBoundingClientRect()
    const p=point((e.clientX-b.left)/b.width*size-size/2,(e.clientY-b.top)/b.height*size-size/2,'Trail pin',u)
    const nearest=targetList(g).sort((a,b)=>dist(a,p)-dist(b,p))[0]
    const dest=dist(nearest,p)<4.5?nearest:p
    if(dest===p&&(u?wall(p.x,p.z)>-.5:Math.max(Math.abs(p.x),Math.abs(p.z))>40))return
    g.pin=dest;by('trail').textContent=dest.name;atlas(canvas,g,dest)
  }
}
// A fling on the preceding canvas can suppress the next synthetic mouse
// click on phones. Forward an unscrolled tap to the native button once.
// Keep the shared board's own posting controls outside this handler.
function tapButtons(dialog,accept){
  let down
  dialog.addEventListener('touchstart',e=>{
    const button=e.target.closest('button')
    down=button&&accept(button)&&!button.disabled&&e.touches.length===1?
      {button,x:e.touches[0].clientX,y:e.touches[0].clientY}:null
  },{passive:true})
  dialog.addEventListener('touchcancel',()=>{down=null})
  dialog.addEventListener('touchend',e=>{
    if(!down||!e.cancelable)return
    const {button,x,y}=down,p=e.changedTouches[0]
    down=null
    if(Math.hypot(p.clientX-x,p.clientY-y)>10||!button.isConnected)return
    e.preventDefault()
    button.click()
  },{passive:false})
}
export function guide(act){
  const sheet=by('sheet'),use=by('use'),quest=by('quest'),hint=by('hint')
  const strike=document.querySelector('[data-hold=strike]'),leap=document.querySelector('[data-hold=leap]'),boost=document.querySelector('[data-hold=boost]')
  const utilities=document.querySelectorAll('#hud .utilities button:not([data-act=pause])')
  strike.setAttribute('aria-keyshortcuts','F')
  leap.setAttribute('aria-keyshortcuts','Space')
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
  tapButtons(sheet,b=>!!b.dataset.act)
  sheet.addEventListener('cancel',e=>{e.preventDefault();act('back')})
  function title(save,best){
    set(by('play'),icon('play')+(save?'Continue':'Explore'))
    set(by('event'),icon('race')+'Ring Rush <small>'+(best?best+' pts':LIMIT+'s')+'</small>')
  }
  let controlsShown
  function hud(g,q,touch,label){
    const air=g.riding==='dart',bram=g.riding==='bram'
    const controls=label?.('south')||(touch?'touch':'keys')
    if(controls!==controlsShown){
      controlsShown=controls
      by('hud').classList.toggle('keys',controls==='keys')
      for(const [el,pos] of [[strike,'west'],[leap,'south'],[boost,'east']]){
        if(label)el.dataset.button=label(pos)
        else delete el.dataset.button
      }
    }
    const clock=g.under?'Colony':g.rain?'Rain':g.dark>.5?'Night':g.clock>90?'Dusk':'Day'
    const badge=g.tools.guard?(g.guard>0?' · '+Math.ceil(g.guard):icon('shield')):''
    const river=g.zone==='river',a=g.archive
    set(by('health'),river?
      '<div class="life">'+icon('heart').repeat(g.hull)+'<span class="empty">'+icon('heart').repeat(3-g.hull)+'</span></div><div class="clock">'+(g.practice?g.sailing.toFixed(1)+'s · ':'Hull · ')+count(a.pearls)+'/6 ◉</div>':
      g.zone?'<div class="life stats">'+(lit(a)<3?'Light '+lit(a):'Bloom '+a.fed)+'/3</div><div class="clock">'+(g.carry?'Pollen · '+Math.ceil(g.carry)+'s':'Glasshouse')+'</div>':g.race?'<div class="life stats">'+Math.ceil(g.time)+'s · '+g.score+'</div><div class="clock">'+g.chain+' chain</div>':
      '<div class="life">'+icon('heart').repeat(g.hp)+'<span class="empty">'+icon('heart').repeat(health(g)-g.hp)+'</span></div><div class="clock">'+icon(g.rain?'rain':g.dark>.5?'moon':'sun')+clock+badge+'</div>')
    const d=q.p?dist(g,q.p):0
    set(quest,icon(q.p?'arrow':g.under?'map':'pack',q.p?Math.round(turn(g.yaw,bearing(g,q.p))*28)/28:0)+q.title+(d?'<small>'+Math.ceil(d)+' cm</small>':''))
    const nearby=offer(g)
    use.hidden=!nearby
    if(nearby)set(use,(label?'<kbd>'+label('north')+'</kbd>':touch?'':'<kbd>E</kbd>')+icon(nearby[0]==='home'?'camp':nearby[0]==='bram'?'ram':nearby[0]==='land'?'dive':'talk')+nearby[1])
    by('drink').hidden=!!g.zone||g.hp===health(g)||!g.bag.dew||g.race
    utilities.forEach(b=>{b.hidden=g.race||!!g.zone&&b.dataset.act==='pack'})
    set(strike,river?icon('paddle')+'Paddle':g.zone?icon('dew')+'Mist':air?icon('dive')+'Dive':bram?icon('ram')+'Ram':icon('strike')+'Strike')
    set(leap,river?icon('brake')+'Brake':g.floating?icon('leaf')+'Glide':air?icon('jump')+'Lift':icon('jump')+'Leap')
    set(boost,icon('boost')+'Dash')
    boost.hidden=!air
    boost.classList.toggle('charging',g.dashWait>0);leap.classList.toggle('charging',!air&&g.dashWait>0)
    const tip=river&&nearby?.[0].startsWith('fish')&&g.speed>3?'Hold Brake to catch the cork':
      g.zone==='glass'&&nearby?.[0].startsWith('rotate')?'Read bottle notes in your map':
      g.zone==='glass'&&!a.bloom&&d<2.5&&!g.carry&&lit(a)===3?'Hold Mist to lift pollen':
      g.race?(g.running?'':label?'Left stick up to fly':touch?'Drag up on the left to fly':'Hold W to fly') :
      g.distance<.35&&g.t<14?(label?'Left stick to walk · Right stick to look':touch?'Drag left side to walk':'WASD to walk · Drag right side to look'):
      g.distance<4&&g.t<14?(label?label('lt')+' to face your goal':touch?'Tap your goal to face it':'Q to face your goal'):
      !q.p&&g.under?'Field guide for Ada’s riddle':g.lift===0&&!g.tools.needle&&g.house&&can(g,'needle')?(label?label('lb')+' to open pack':touch?'Tap the pack above':'B to open pack'):''
    const msg=g.hold>0?g.toast:tip
    if(hint.textContent!==msg)hint.textContent=msg
  }
  function open(id,g,extra){
    let title='',kicker='',body='',close=true
    const {best,tilt,stored}=extra
    if(id==='talk'){
      const a=g.tale
      title=a.title;kicker=a.who;body='<p>'+a.text+'</p>'+button('back',a.button,'gold wide','arrow');close=false
    }
    if(id==='pause'){
      title='Trail break';kicker=g.race?'Ring Rush':g.zone==='river'?'Sluice run':g.zone?'Glasshouse':gardens[g.region].name
      const local=stored&&savesOnDevice()
      if(!local)kicker+=' · Session\u00a0only'
      const motion=canTilt()?button('tilt',tilt==='off'?'Tilt steering':'Turn off tilt'):''
      body=list(button('back','Resume','gold wide','play')+(g.race?button('retry','Retry')+button('points','Points'):g.zone?button('map','River chart','','map')+button('shore','Go ashore','','camp')+motion:button('map','Field guide','','map')+button('pack','Pack','','pack')+button('recover','Go home',motion?'':'wide','camp')+motion)+button('settings','Settings','','gear')+button('help','Controls','','help')+button('title','Title screen','soft wide'),'grid')
      if(!g.race)body+='<small class="label">'+(local?'Adventure saved on this device':'Progress resets when you close the game')+'</small>'
    }
    if(id==='race'||id==='points'){
      title=id==='points'?'Scoring':'Ring Rush';kicker='Skipper’s flight · '+LIMIT+' seconds'
      body='<p>Fly through all 12 gold rings. Drag up on the left to start. Skipper turns towards each ring. Steer, lift and dive to hit the centre. Dash for a faster time.</p>'
      if(id==='points')body=line('Each ring','100 points. A centre pass within 1.32 cm adds 100.')+line('Bullseye streak','Add 25, 50, then 75 per centre pass. An outer pass breaks the chain.')+line('Time','15 per whole second left. Only a finish counts.')+button('back','Got it','gold wide')
      else body+=(best?'<p>Personal best · '+best+' points</p>':'')+list(button('run','Take flight','gold','race')+button('points','Points'),'grid')
    }
    if(id==='help'){
      title='Field notes';kicker='Tiny World · Controls'
      body=line('Walk and look','Drag on the left to move. Drag the right half to look. Tap the objective to face it, or open the field guide to pin a place. Hold forward and leap to cross roots.')+
        line('Meet Moss','Drag on the title screen to turn Moss around, or tap to wave. On a keyboard, use Left and Right.')+
        line('Meet and make','Walk over supplies. Use the gold prompt to talk or build. Tap the pack to craft or try on trail caps. Cabin upgrades add hearts. Spend dew to heal.')+
        line('Hold Strike · Tap Leap','Strike aims at close foes. Every third swing hits harder with a lance. Leap away from red circles. Hold Ram on roots. Lift and Dive change flight height.')+
        line('Rain Archive','After the Sunbell, meet Tiller at Mirror Mere. Hold Paddle (F) to speed up and Brake (Space) to anchor. Collect pearls and letters to patch the hull. At the glasshouse, read your map and use Mist (F) at the cups.')+
        line('Night post','Upgrade the shelter to a cabin to take timed deliveries. Approach the recipient on foot. Route records and stamps are saved. Active runs end when you go home or leave the adventure.')+
        line('Day and rain','Watch for red rings before drops hit. Collect the splash. Run home for cover, or rest to change the time. Spiders see farther in the dark.')+
        (canTilt()?line('Tilt steering','Enable from pause. Hold the device level as you resume. Tilt sideways to strafe. Turning or resuming resets neutral. Drag to take over.'):'')+
        line('Keyboard','WASD or arrows to move. Z/X to look. Q to face the goal. E to use. F to strike or dive. Space to leap or lift. Shift to dash in flight. H to heal. M for map, B for pack'+(canTilt()?', T for tilt':'')+'. P or Esc to pause.')+button('back','Got it','gold wide')
    }
    if(id==='pack'||id==='home'){
      const home=id==='home'
      title=home?'Leaf Lodge':'Trail pack';kicker=home?'Clover Green':'Crafting · '+g.hp+' / '+health(g)+' hearts'
      body=stock(g)
      for(const k of home?plans:['needle','guard','bow','cloak','salve']){
        const n=plans.indexOf(k),made=home?g.house>n:g.tools[k]
        if(home&&n>g.house)continue
        const disabled=!can(g,k)||k==='salve'&&g.hp===health(g)
        body+=line(recipes[k][0],recipes[k][2]+(made?'':'<br>'+cost(k)),made?'<b>✓</b>':button('craft-'+k,home?'Build':k==='salve'?'Drink':'Make',disabled?'soft':'gold','',disabled))
      }
      if(home&&g.house)body+=list(button('dawn','Dawn','','sun')+button('dusk','Dusk','','moon'),'grid')
      if(g.archive.bloom){
        if(home&&!g.job)body+=button('ferry','Ferry to glasshouse','gold wide','paddle')
        if(!home)body+=line('Seed parasol','Hold Leap to glide on foot in the garden.')
      }
      if(home&&g.house>=2){
        body+='<span class="label">Night post · '+count(g.stamps)+'/3 stamps</span>'
        if(g.job)body+='<p>Deliver the letter before starting another route.</p>'
        else{
          body+='<small>Each note unlocks a route. Earn three stamps for a faster scarf. Return home to cancel a run.</small>'
          for(const [j,r] of routes.entries())if(g.notes>j){
            const mark=g.stamps&1<<j?'✓ ':''
            body+=line(mark+r.name+' · '+r.seconds+'s',r.text+(mark?'<br>Best · '+g.records[j].toFixed(2)+'s':''),button('post-'+j,mark?'Again':'Start','gold'))
          }
        }
      }
    }
    if(id==='outfit'){
      title='Trail caps';kicker='Moss · Drag to turn'
      body=fittingRoom()
    }
    if(id==='map'&&g.zone){
      const q=aim(g),a=g.archive,river=g.zone==='river'
      title=river?'Sluice run':'Glasshouse';kicker='The Rain Archive · '+count(a.mail)+'/3 letters'
      body='<div class="mapgrid"><canvas id="atlas" width="448" height="448" aria-label="River chart. North is up."></canvas><div class="stack"><div><b>'+q.title+'</b><br><small>'+q.hint+'</small></div>'+
        button('back','Resume','gold','play')+'<small>'+(river?'Pink pearls and letters mend the hull. Red marks moving gates and whirlpools.':'Lenses I, II, III follow Dawn, Noon and Dusk. Numbers mark the three cups. The star is the clock.')+'</small></div></div>'
      for(const [i,[name,text]] of letters.entries())if(a.mail&1<<i)body+=line(name,text)
      body+=line(count(a.pearls)+' / 6 pearls','Find all six to light up Fold.'+(a.best?' Best crossing · '+a.best.toFixed(2)+'s':''))
    }else if(id==='map'){
      const q=aim(g)
      title=g.under?'Lantern Colony':'Field guide';kicker=count(g.visited)+'/7 places · '+g.notes+'/3 notes · '+count(g.found)+'/6 buttons'
      const dest=targetList(g)
      body='<div class="mapgrid"><canvas id="atlas" width="448" height="448" aria-label="Trail map"></canvas><div class="stack"><div><b id="trail" role="status">'+q.title+'</b><br><small>'+ (q.hint||'Tap a place on the map to set your compass.')+'</small></div><select id="where" aria-label="Pin destination"><option value="">Pin a place…</option>'+dest.map((p,i)=>'<option value="'+i+'">'+p.name+'</option>').join('')+'</select>'+button('back','To the trail','gold','play')+button('story','Follow story','soft')+'</div></div>'
      if(g.win)body+=line('The Rain Archive',g.archive.bloom?'Glide with Leap or ride the ferry from your lodge.':'Meet Tiller on the bank at Mirror Mere.')
      if(g.archive.best)body+=line('Sluice run · '+g.archive.best.toFixed(2)+'s',count(g.archive.pearls)+' / 6 pearls. Visit Tiller to try for a faster crossing.')
      if(g.found)body+='<details><summary>Button stories</summary>'+relics.map((p,i)=>g.found&1<<i?line(p.name,p.text):'').join('')+'</details>'
    }
    if(id==='finish'){
      close=false
      if(g.outcome==='wreck'){
        title='A torn leaf';kicker='The Rain Archive'
        body=line('Tiller patched the hull','Your pearls and letters are safe. Hold Brake to wait for a gap, then paddle through.')+list(button('retry-water','Try again','gold')+button('shore','Go ashore'),'grid')
      }else if(g.race){
        title='Out of time';kicker='Ring Rush'
        body='<p>'+g.gate+' of 12 rings. Fly close to the middle and hold Dash on the straights. Finish all twelve to bank your score.</p>'+list(button('retry','Try again','gold')+button('title','Title screen'),'grid')
      }else{
        const won=g.outcome==='won'
        title=won?'The garden sings':'Tucked under a leaf';kicker=won?'Tiny World · The Silent Bell':'Felled by '+g.reason
        body='<p>'+(won?'Pip delivers one last letter. “To Moss, who taught a bell to whisper.” Eight tiny signatures. There’s a gold cap in your pack. '+(g.archive.bloom?'Orris is sending seed letters again.':'At Mirror Mere, Tiller has found a letter inside a bottle…'):'Pip found your trail pack. Wake up at dawn with full hearts, your tools and every note intact.')+'</p>'+line(g.notes+' notes · '+count(g.visited)+' places',count(g.found)+(count(g.found)===1?' brass button':' brass buttons')+' · '+g.kills+' foes')+list(button(won?'continue':'recover',won?'Keep exploring':'Wake up','gold')+button('title','Title screen'),'grid')
      }
    }
    if(id==='erase'){
      title='Start over?';kicker='Adventure'
      body='<p>This replaces your saved journey, including tools, buttons and caps. Your Ring Rush best stays.</p>'+list(button('back','Keep save')+button('new','Start over','gold'),'grid')
    }
    sheet.className=id
    sheet.innerHTML='<header><div><small>'+kicker+'</small><h2 id="heading">'+title+'</h2></div>'+(id==='pack'?button('outfit','Trail caps','capsLink','leaf'):'')+(close?'<button class="circle" data-act="back" aria-label="Close">'+icon('close')+'</button>':'')+'</header><article>'+body+(id==='pause'&&!g.race?'<details><summary>New adventure</summary>'+button('erase','Start over','soft wide')+'</details>':'')+'</article>'
    if(id==='map'&&g.zone)chart(by('atlas'),g,aim(g).p)
    else if(id==='map'){
      atlas(by('atlas'),g,aim(g).p)
      by('where').onchange=e=>{
        if(e.target.value==='')return
        g.pin=targetList(g)[Number(e.target.value)];by('trail').textContent=g.pin.name;atlas(by('atlas'),g,g.pin)
      }
    }
    if(!sheet.open)sheet.showModal()
    else sheet.querySelector('button:not(:disabled)')?.focus({preventScroll:true})
    sheet.scrollTop=0
  }
  function results(g){
    const close=showGameResults({title:'Ring Rush',score:g.score+' pts',leaderboard:{metric:'points',value:g.score,step:1},replayLabel:'Replay',onReplay:()=>act('retry')})
    const el=document.querySelector('dialog.skyloop-results')
    if(!el)return
    tapButtons(el,b=>b.textContent.trim()==='Replay'||b.dataset.act==='title')
    const receipt=document.createElement('section')
    receipt.className='receipt'
    receipt.innerHTML='<div>12 rings <b>1,200</b></div><div>'+g.perfect+' centres <b>'+g.perfect*100+'</b></div><div>Streaks <b>'+g.bonus+'</b></div><div>'+Math.floor(g.time)+'s left <b>'+Math.floor(g.time)*15+'</b></div>'+button('title','Title screen')
    receipt.querySelector('button').onclick=e=>{e.stopPropagation();close();act('title')}
    const picture=el.querySelector('.skyloop-picture')
    if(picture)picture.replaceWith(receipt)
    else el.append(receipt)
  }
  return {title,hud,open,results,close(){if(sheet.open)sheet.close()}}
}
