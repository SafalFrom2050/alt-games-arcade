import {PI,TAU,cos,sin,hypot,min,max,atan2,abs,clamp,angle,sub} from './mesh.js'
import {region,zones,height,whale,breeds,eggs,pups,relics,count,rank,visibleRegions} from './atlas.js'
import {objective,activities,rivalAt} from './flight.js'
import {project} from './daylight.js'
import {canFly,companionNames} from './flock.js'
import {paintMap} from './map.js'
import {lessons,fullMarks,cue,guidance} from './lessons.js'
import {medal,ribbons,runeReady,runeText} from './journeys.js'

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

const icons={
 pause:'M8 5v14M16 5v14',
 photo:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
 call:'M12 4L6 9H3v6h3l6 5ZM16 8q4 4 0 8M19 5q6 7 0 14',
 fire:'M12 2c3 4 4 7 3 10l4-4c3 8-1 14-7 14S1 16 5 9l2 3c3-3 4-6 5-10ZM9 20q0-4 3-6 3 2 3 6',
 dash:'M5 11l7-7 7 7M5 19l7-7 7 7',
 fly:'M6 4l14 8-14 8Z',
 close:'M5 5l14 14M19 5L5 19',
 feather:'M3 21l14-14M7 17Q4 12 10 6 15 1 22 2q0 5-4 9h-5l2 2Q11 18 7 17Z',
 flag:'M4 21V4c6-6 9 4 16-1v11c-6 5-11-5-16 1',
 settings:'M3 6h3m5 0h10M3 12h11m5 0h2M3 18h5m5 0h8M9 4v4m7 2v4m-5 2v4',
 home:'M2 11l10-8 10 8M5 9v11h14V9m-9 11v-6h4v6',
 recover:'M3 4v6h6M4 10a8.5 8.5 0 1 1 2 8',
 tilt:'M8 3l8-1 4 18-12 2-4-18zM11 18l3-.5',
 help:'M8 9a4 4 0 1 1 6 3q-2 1-2 3M12 19v.1'
}
export function icon(k){return icons[k]?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'" '+(k==='pause'?'style="stroke-width:4"':'')+'/></svg>':''}
const btn=(cmd,label,k='',cls='',extra='')=>'<button data-do="'+cmd+'" class="'+cls+'" '+extra+'>'+icon(k)+label+'</button>'
const tile=(cmd,color,title,desc='',cls='',extra='')=>btn(cmd,'<i style="--h:'+color+'"></i><b>'+title+(desc?'<span>'+desc+'</span>':'')+'</b>','','tile '+cls,extra)
// Small cut-paper seals for the nine courses. Their silhouettes match
// the river, garden, guardians, reefs, lanterns, runes and migrating flock.
const seals=[
 'M2 31L10 15L16 27L23 16L32 29L42 22L53 20L61 31L55 35V30L48 30C37 12 26 27 26 31L19 30V36L5 35ZM16 39C26 36 46 38 37 33C55 38 24 38 45 44H26C17 41 46 37 16 39Z',
 'M12 32L20 20L32 18L31 26L50 29L44 36L29 45ZM31 24Q19 25 22 17Q16 11 26 9Q29 2 35 8Q42 5 42 14Q51 20 39 23L34 22L35 30L30 30ZM44 17L48 12L53 14L49 19ZM14 15L7 14L11 20Z',
 'M4 37L21 19L30 25L38 17L57 38L42 35L32 27L22 34L16 31ZM27 19Q19 14 24 7L27 13Q35 7 31 3Q42 7 35 16L32 12Z',
 'M1 35L15 14L23 25L34 5L46 24L51 17L62 35L40 31L34 40L26 33L14 42ZM24 25L30 22L33 26L36 20L43 25L34 10Z',
 'M4 37Q16 24 29 34T60 32Q43 45 28 38Q18 34 4 37ZM24 29L27 16H38L41 30L32 32ZM21 14L32 5L43 14ZM41 17L61 11L61 22ZM5 19L23 17L23 23Z',
 'M23 11H41V15H23ZM22 17H42Q52 25 42 34H22Q11 25 22 17ZM24 36H40V40H34L32 47L30 40H24ZM32 19L27 25L32 32L37 25ZM5 28H11V34H5ZM49 7H55V14H49Z',
 'M32 3L38 14L50 9L45 20L57 26L45 32L50 43L38 38L32 49L26 38L14 43L19 32L7 26L19 20L14 9L26 14ZM32 13L20 26L32 39L44 26ZM32 18L39 26L32 34L25 26Z',
 'M2 8Q14 11 28 21L32 15L36 21Q50 11 62 8Q52 32 36 34L32 48L28 34Q12 32 2 8ZM14 17L17 25L24 24ZM50 17L47 25L40 24ZM32 22L27 27L32 32L37 27Z',
 'M9 36Q27 22 39 30Q45 32 53 26L59 24L55 30L62 35L49 33Q34 46 16 41ZM6 16Q14 14 19 19Q25 13 32 16L19 24ZM30 9Q35 7 39 11Q43 7 49 9L39 16ZM41 20Q46 17 50 21Q56 17 61 20L50 25Z'
]
function challenge(a,i,tier,time){
 const detail=tier?ribbons[tier]+' · '+secs(time):a.type+' · '+a.limit+' s'
 const seal='<svg class="seal" viewBox="0 0 64 52" aria-hidden="true"><circle cx="32" cy="26" r="24"/><path fill-rule="evenodd" d="'+seals[i]+'"/></svg>'
 return btn('brief-'+i,seal+'<b>'+a.name+'<span>'+detail+'</span></b>','','tile event '+(tier?'won m'+tier:''),'style="--h:'+a.tint+'"')
}
const line='<div class="rule"></div>'
const row=(...html)=>'<div class="row">'+html.join('')+'</div>'
const grid=html=>'<div class="grid">'+html+'</div>'
const ledger=items=>'<div class="ledger">'+items.map(([a,b])=>'<div>'+a+'<b>'+b+'</b></div>').join('')+'</div>'
const secs=t=>t.toFixed(2)+' s'
export function receipt(g){
 return '<small>River Rush</small>'+ledger([['Rings × 300',g.gate*300],['Perfect × 200',g.perfect*200],['Clean × 100',g.clean*100],['Time bonus',g.bonus],['Personal best',g.book.best]])+btn('leave','Free flight','fly')
}
export function panel(sheet,page,g,selection,tilt,saved,choose){
 sheet.dataset.view=page
 const b=g.book,a=activities[g.id],id=Number(page.split('-')[1])
 let html=''
 const header=(title,kicker,back=true)=>'<header><div><small>'+kicker+'</small><h1 id="heading">'+title+'</h1></div>'+
 (page==='pause'?btn('photo','<span>Photo mode</span>','photo','photo','aria-label="Photo mode"'):'')+
 (back?btn('back','','close','close','aria-label="Back"'):'')+'</header>'
 const training=g.school?lessons[g.school.i]:null,earned=count(b.marks)
 const schoolButton=btn('school','Flight school · '+earned+'/'+lessons.length,'feather')
 const chartButtons=row(btn('sanctuary','Sanctuary','home'),btn('events','Challenges','flag','primary'))
 if(page==='pause'){
   html=header(a?a.name:training?.name||'Skywake',a||training?'Paused':zones[g.region].name+' · Paused')+
   row(btn('resume','Resume','fly','primary'),btn('recover',training?'Retry':a?.hp?'Regroup +3 s':a?.lights||a?.flock?'Aim +3 s':a?'Recover':'Level out','recover'))+
   grid((training?btn('school','Flight school','feather')+btn('leave','Free flight','fly'):a?btn('restart','Retry','recover')+btn('leave','Free flight','feather'):btn('map','World map','map')+btn('sanctuary','Sanctuary','home'))+
   btn('events','Challenges','flag')+(training?btn('help','How to fly','help'):btn('school','Flight school','feather'))+
   (canTilt()?btn('tilt',tilt==='off'?'Enable tilt':'Turn off tilt','tilt'):training?'':btn('help','How to fly','help'))+
   btn('settings','Settings','settings','',training&&!canTilt()?'style="grid-column:1/-1"':''))+
   '<div class="details">'+(saved&&savesOnDevice()?'Progress saves on this device':'Progress lasts this session only')+' · '+count(b.eggs)+'/'+eggs.length+' eggs · '+count(b.pups)+'/'+pups.length+' rescued</div>'
 }else if(page==='school'){
   html=header('Flight school',earned+' / '+lessons.length+' marks · '+(b.marks===fullMarks?'Sunburst unlocked':'Earn Sunburst wings'))+
   grid(lessons.map((a,i)=>tile('lesson-'+i,zones[a.zone].tint,a.name,
     (b.marks&1<<i?'✓ ':'')+a.skill,b.marks&1<<i?'chosen':'')).join('')+btn('help','How to fly','help'))+
   '<div class="details">Practice one skill at a time. Earn every mark to unlock a gold wing pattern for all five dragons.</div>'
 }else if(page.startsWith('lesson-')){
   const l=lessons[id],help=guidance(l,b.invert)
   html=header(l.name,zones[l.zone].name+' · '+l.limit+' seconds')+
     '<p class="goal">'+l.goal+'</p><p>'+help+'</p>'+
     row(btn('train-'+id,'Start lesson','fly','primary'))
 }else if(page==='help'){
   html=header('How to fly','Flight school')+
   '<p>Drag anywhere to bank. Slide '+(b.invert?'down to climb, up to dive':'up to climb, down to dive')+'. Lift your thumb to level out. The river guides your first dive until you bank or climb away.</p>'+
   '<p>Dive for speed. Skim water and thread arches to refill Dash. Keep a second finger on open sky to slow down. Hold Fire to melt the cages around young dragons.</p>'+
   '<p>Swipe sideways from Dash to barrel roll through a threat. Stay behind a rival to gain speed. Rising gold spirals lift you and restore Dash.</p>'+
   '<p>Follow the gold trail for your first egg. The map lets you jump to a region or mark a nest. Fly through Haven above the whale to visit your flock.</p>'+
   (canTilt()?'<p>Tilt uses the angle of your phone when you resume. Lower an edge to bank. Tip the top towards you to '+(b.invert?'dive':'climb')+'. Pause and resume to centre it again.</p>':'')+
   ledger([['Bank and pitch','WASD / arrows'],['Fire or Call · Dash · Brake','F · Space · Shift'],['Roll left · right','Q · E'],canTilt()?['Pause · Recover · Tilt','P · R · T']:['Pause · Recover','P · R'],['Map · Sanctuary · Events','M · H · C'],['Photo mode','V']])
 }else if(page==='map'){
   const z=zones[selection]
   const n=(spots,key)=>spots.reduce((total,p,i)=>total+(region(p[0],p[2])===selection&&!(b[key]&1<<i)?1:0),0)
   const qty=(v,k)=>v+' '+k+(v===1?'':'s')
   const text=selection===5?(b.visits?qty(b.visits,'visit'):'Migrating'):qty(n(eggs,'eggs'),'egg')+' · '+qty(n(pups,'pups'),'rescue')+' left'
   html=header('Wind atlas',count(b.seen)+' / '+visibleRegions.length+' regions · '+(b.visits?'Haven visited':'Find Haven'))+
   '<div class="atlas"><div class="chart"><canvas aria-label="Tap a place to choose it, or use the region list"></canvas>'+
   '<div class="key"><i></i>Egg <i></i>Cage <i></i>Lift</div></div><div class="places">'+
   '<div class="selected"><strong>'+z.name+'</strong><span>'+text+'</span></div>'+
   '<p class="details">'+z.hint+'</p>'+row(btn('route-zone-'+selection,'Track'),btn('travel-'+selection,'Fly there','','primary'))+
   grid(zones.map((zone,i)=>tile('pick-'+i,zone.tint,zone.name,'',selection===i?'chosen':'','aria-pressed="'+(selection===i)+'"')).join(''))+
   '</div><div class="links">'+chartButtons+'</div></div><div class="notes">'+row(btn('search','Eggs & rescues','feather'),g.nav?btn('clear','Clear route'):'')+'</div>'
 }else if(page==='search'){
   html=header('Field notes','Select a missing dragon or egg')+
    '<small>Rescues · Hold fire on the cage</small>'+grid(pups.map(([x,y,z,n],i)=>tile('route-pup-'+i,'#ff9373',n,b.pups&1<<i?'Rescued':zones[region(x,z)].name,'',b.pups&1<<i?'disabled':'')).join(''))+
    '<small>Eggs · Fly through the glow</small>'+grid(eggs.map(([x,y,z,n,h],i)=>tile('route-egg-'+i,'#ffde63',n,b.eggs&1<<i?'Hatched':h,'',b.eggs&1<<i?'disabled':'')).join(''))+
    '<small>Wind seals · '+count(b.relics)+' / '+relics.length+'</small><p>Find the original five for gold wing trails, then seek the last two for a starry trail. Look beneath the first bridge and a sea arch. Five perch above a garden, a court, a crater, a peak and a night shrine.</p>'
 }else if(page==='sanctuary'){
   const points=count(b.eggs)+count(b.pups)*2+count(b.wins)*2+count(b.relics)
   html=header('Haven','Sanctuary level '+rank(b)+' · '+(count(b.eggs)+count(b.pups))+' dragons')+
    '<div class="tier"><i style="width:'+(rank(b)===9?100:(points%6)*100/6)+'%"></i></div>'+
    '<p class="hearts">'+(rank(b)===9?'The hill village is complete.':(6-points%6)+' more '+(points%6===5?'heart':'hearts')+' for a new house. Eggs and seals earn one. Rescues and first wins earn two.')+'</p>'+
    '<div class="roost"><div><small>Choose a dragon</small>'+grid(breeds.map((d,i)=>{
      const available=d.unlocked(b)
      const tint=['#ff7131','#4cf8c7','#b8c7ff','#ec8dff','#ffd976'][i]
      const emblem='<svg aria-hidden="true" viewBox="0 0 36 42" class="breed" style="--h:'+tint+'"><path d="M5 37L10 24L4 29Q2 20 11 13L9 3L18 10L28 1L26 13L33 20L30 27L23 24L25 32L18 27L14 41Z"/><path d="M15 29Q16 22 12 18L16 18L15 11L22 16L29 21L23 21L17 18L20 22Z"/></svg>'
      return btn('breed-'+i,emblem+'<b>'+d.name+'<span>'+(available?d.effect:d.need)+'</span></b>','','tile '+(b.kind===i?'chosen':''),'aria-pressed="'+(b.kind===i)+'" '+(available?'':'disabled'))
    }).join(''))+'</div><div class="visits">'+row(btn('companions',b.partner>=0?'Companion · '+companionNames[b.partner]:'Companions','feather'),btn('travel-5','Visit Haven','fly','primary'))+line+row(btn('search','Field notes','feather'))+
    (b.marks===fullMarks?row(btn('crest','Sunburst wings · '+(b.crest?'On':'Off'),'feather',b.crest?'chosen':'','aria-pressed="'+b.crest+'"')):'')+
    '</div></div><p class="details">'+count(b.eggs)+'/'+eggs.length+' hatched · '+count(b.pups)+'/'+pups.length+' rescued · '+count(b.relics)+'/'+relics.length+' seals · '+count(b.wins)+'/'+activities.length+' wins</p>'
 }else if(page==='companions'){
   html=header('Flying companions','Free flight · '+count(b.pups)+' rescued')+
     '<p>A companion follows you through the world and calls when a hidden wind seal is near.</p>'+
     grid(tile('solo','#cfdcec','Fly solo','Just your dragon',b.partner===-1?'chosen':'')+
      companionNames.map((name,i)=>{
        const available=canFly(b,i)
        const where=i===pups.length?'Win First Migration':zones[region(pups[i][0],pups[i][2])].name
        return tile('partner-'+i,['#83f5cf','#c6c8ff','#eb8bfb','#ffd77b','#ff9864'][i%5],name,available?'Ready to fly':where,b.partner===i?'chosen':'',available?'':'disabled')
      }).join(''))+
      row(btn('search','Eggs & rescues','feather'))
 }else if(page==='events'){
   const gold=activities.filter((a,i)=>medal(i,b.times[i])===3).length
   html=header('Challenges',count(b.wins)+' / '+activities.length+' won · '+gold+' gold · '+b.best+' pts')+
     grid(activities.map((a,i)=>{
       const tier=medal(i,b.times[i])
       return challenge(a,i,tier,b.times[i])
     }).join(''))+
     '<div class="school-link">'+schoolButton+'<span class="details">First wins add two hearts to Haven. Defeat a guardian for Moonveil. Win either island event for Sundiver.</span></div>'
 }else if(page.startsWith('brief-')){
   const e=activities[id]
   const note=e.flock?'Keep the three lights blue. A red light means a youngster is falling behind. Aim costs three seconds. Bring all three home to unlock Nimbus.':e.runes?'Hold Fire on orange. Dash through pink at 44 m/s. Point up on green and down on blue.':
     e.rival?'Fly close behind your rival for a boost. A missed ring stays active, and Recover takes you back to the last one.':
     e.lights?'Let the gold circle fill. Aim turns you toward a missed lantern and costs three seconds.':
     'Fire slows you down while locked. Let go before the flame overheats. Recover costs three seconds.'
   const start=e.rival?'Start race':e.hp?'Face guardian':e.flock?'Gather the flock':e.lights?'Light the sky':'Start trial'
   html=header(e.name,e.type+' · '+e.limit+' seconds')+'<p>'+e.desc+'</p>'+
     (id===0?ledger([['Each ring','300 pts'],['Centred pass','+200 pts'],['No hit or recovery','+100 pts'],['Every 0.01 s left','+1 pt']]):
     '<p>'+note+'</p>')+
     '<div class="targets"><span>Silver ≤ '+e.silver+' s</span><span>Gold ≤ '+e.gold+' s</span>'+(b.times[id]?'<b>Best '+secs(b.times[id])+'</b>':'')+'</div>'+
     row(btn('play-'+id,start,'fly','primary'))
 }else if(page==='result'&&training){
   const i=g.school.i,won=g.outcome==='win'
   const next=lessons.findIndex((l,k)=>!(b.marks&1<<k))
   const earnedAll=b.marks===fullMarks
   html=header(won?earnedAll&&g.firstWin?'Sunburst unlocked':'Mark earned':g.school.missed?'Missed the mark':'Out of time',
     training.name+' · '+secs(g.elapsed),false)+
     (won?'<div class="medallion m3">'+icon('feather')+earned+' / '+lessons.length+' marks</div>':'')+
     '<p>'+(won?(earnedAll?'Gold accents now fit every breed. Switch them on or off in Sanctuary.':training.skill+' · '+zones[training.zone].name):guidance(training,b.invert))+'</p>'+
     row(btn('leave','Free flight','fly'),btn('restart','Retry','recover',won?'':'primary'))+line+
     row(btn('school','Flight school','feather'),won&&next>=0?btn('lesson-'+next,'Next lesson','','primary'):'')
 }else if(page==='result'){
   const win=g.outcome==='win',tier=win?ribbons[medal(g.id,g.elapsed)]:null
   const reason=a.flock&&g.bond<=0?'Flock scattered':g.health===0?'Wings down':a.rival?a.rival+' won':a.runes&&g.gate===a.track.length?'Runes missed':'Out of time'
   const heading=a.flock?'Together at Haven':g.boss?'Guardian defeated':a.lights?'Festival alight':a.runes?'Vault opened':'First across'
   const help=a.flock?'Keep the flock close. Use Call if the lights turn amber, then aim for the moving village.':a.rival?'Try a dash on the straights. Use Recover if a ring slips behind you.':
     g.boss?'Dash through attacks. Let your flame cool between bursts.':
     a.lights?'Hold Fire until the gold ring fills. Bring a long-range dragon from Haven.':
     'Read the next move above the ring. You need six runes before the final gate.'
   const info=a.flock?[['Fledglings',g.gate+' / 3'],['Flock strength',Math.round(g.bond*100)+'%']]:g.boss?[['Guardian health',Math.ceil(g.boss.hp)+' / '+a.hp],['Armour left',g.health]]:
     a.lights?[['Lanterns lit',g.gate+' / '+a.lights.length]]:
     [['Gates',g.gate+' / '+a.track.length],a.runes?['Runes lit',g.runes+' / 9']:['Perfect',g.perfect]]
   html=header(win?heading:reason,a.name+' · '+secs(g.elapsed),false)+
    (win?'<div class="medallion m'+medal(g.id,g.elapsed)+'">'+icon('flag')+tier+(g.best?' · Personal best':'')+'</div>':'<p>'+help+'</p>')+
    ledger(info.concat([['Best time',b.times[g.id]?secs(b.times[g.id]):'—'],['Gold target',secs(a.gold)]]))+
    (win&&g.firstWin?'<p>+2 hearts for Haven'+(a.flock?' · Nimbus joins your companions':a.hp?' · Moonveil unlocked':g.id===4||g.id===5?' · Sundiver unlocked':'')+'</p>':'')+
    line+row(btn('leave','Free flight','feather'),btn('restart','Retry','recover','primary'))+line+row(btn('events','Challenges','flag'))
 }
 sheet.innerHTML=html
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
 if(page==='map')paintMap(sheet.querySelector('canvas'),g,selection,choose)
}
export function instruments(c,w,h,g,cam,safe,stick){
 c.clearRect(0,0,w,h)
 c.save();c.lineCap='round';c.lineJoin='round'
 const small=w<490,top=safe.top+max(12,min(w,h)*.031),base=h-safe.bottom-max(14,h*.039)
 const cx=w*.5,cy=h*.5
 if(g.damage||g.flash||g.glow){
   const v=c.createRadialGradient(cx,cy,h*.24,cx,cy,h*.92)
   v.addColorStop(0,'#ffffff00');v.addColorStop(1,g.damage?'#ff3925':g.flash?'#adffff':'#ffdc48')
   c.globalAlpha=max(g.damage,g.glow*.45,g.flash);c.fillStyle=v;c.fillRect(0,0,w,h);c.globalAlpha=1
 }
 if(g.speed>45){
   c.strokeStyle='#fefffdb0'
   for(let i=0;i<29;i++){
     let t=(g.time*2.5+i*.312)%1,x=cos(i*1.86)*w,y=sin(i*1.86)*h
     c.globalAlpha=t*clamp((g.speed-45)*.046)
     c.lineWidth=t*2;c.beginPath();c.moveTo(cx+x*(.33+t*.27),cy+y*(.33+t*.27));c.lineTo(cx+x*(.32+t*.23),cy+y*(.32+t*.23));c.stroke()
   }
   c.globalAlpha=1
 }
 const rad=min(145,w*.165,h*.29)
 function arch(value,color,width,y){
    c.beginPath();c.moveTo(cx-rad,base+y)
    for(let i=0;i<70*value;i++){const r=2*min(value,(i+1)/70)-1;c.lineTo(cx+r*rad,base+y+rad*.139*(r*r-1))}
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 c.shadowBlur=4;c.shadowColor='#0b243c'
 arch(1,'#ffe8a2',10,0);arch(1,'#112835bd',8,0);arch(g.energy,'#ffd32e',6,0);arch(g.energy,'#fff7bb',2,-1)
 if(g.heat>.025)arch(g.heat,g.overheat?'#ec6b53':'#ff9960',4,9)
 c.fillStyle='#ffe183'
 c.save();c.translate(cx,base-rad*.14-7)
 for(let i of [-1,1]){
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(0,-10,14*i,-6,19*i,-15);c.quadraticCurveTo(16*i,-4,7*i,-4);c.quadraticCurveTo(8*i,-2,12*i,-4);c.quadraticCurveTo(7*i,1,0,0);c.fill()
 }
 c.restore()
 function badge(text,x,y,color='#fff9e4',size=14,wrap=false){
   c.textAlign='center';c.textBaseline='middle'
   c.font='700 '+size+'px "Segoe UI",system-ui,sans-serif'
   const lines=[text],lineHeight=size+3
   const space=w-2*max(safe.left,safe.right)-151
   if(wrap&&c.measureText(text).width>space){
     const split=text.split(' ')
     let cut=1,best=Infinity
     for(let i=1;i<split.length;i++){
       const score=abs(split.slice(0,i).join(' ').length-(text.length-1)*.5)
       if(score<best){best=score;cut=i}
     }
     lines[0]=split.slice(0,cut).join(' ').replace(/ ·$/,'')
     lines.push(split.slice(cut).join(' ').replace(/^· /,''))
     y+=3
   }
   const width=max(...lines.map(v=>c.measureText(v).width))+25
   const height=size+15+(lines.length-1)*lineHeight
   x=clamp(x,safe.left+width*.5+4,w-safe.right-width*.5-4)
   c.beginPath();c.roundRect(x-width/2,y-height*.5,width,height,18)
   c.fillStyle='#071f38cd';c.fill()
   c.fillStyle=color
   lines.forEach((v,i)=>c.fillText(v,x,y+.5+lineHeight*(i-(lines.length-1)*.5)))
 }
 const notch=rad*.14
 for(const value of [.34,.68]){
   const x=2*value-1,y=base+notch*(x*x-1)
   c.beginPath();c.moveTo(cx+x*rad,y-3.5);c.lineTo(cx+x*rad,y+3.5)
   c.strokeStyle='#805a30';c.lineWidth=1.66;c.stroke()
 }
 if(!g.countdown&&g.elapsed>1.6){
   const glide=g.rollSide?'Roll':g.draft>.41?'Draft':g.liftWind>.22?'Lift':g.brake>.66?'Brake':
     g.dash?'Dash':g.skim>.36?'Skim':g.pathPitch<-.49?'Dive':''
   if(glide||g.speed>39){
     const speed=(glide?glide+'   ':'')+Math.round(g.speed)+' m/s'
     const floor=h-safe.bottom
     const x=small?max(69,safe.left+64):max(safe.left+76,cx-rad-79)
     if(!stick||abs(stick.x-x)>stick.reach+59||abs(stick.y-(floor-24))>stick.reach)
       badge(speed,x,floor-(small?59:24),g.skim>.36||g.dash?'#a4fbff':'#ffe491',11)
   }
 }
 if(stick){
   for(let [x,y,r] of [[stick.x,stick.y,stick.reach],[stick.x+stick.turn*stick.reach,stick.y-stick.lift*stick.reach,17]]){
     c.beginPath();c.arc(x,y,r,0,TAU)
     c.fillStyle=r===17?'#fff5ccc9':'#102a4c42';c.fill()
     c.strokeStyle='#fffaddb0';c.lineWidth=1.8;c.stroke()
   }
 }
 const a=activities[g.id],p=g.pup>=0?pups[g.pup]:g.school?.i===3&&g.liftWind>.16?null:objective(g)
 const cooling=g.overheat?'Cooling  '+(Math.ceil(g.overheat*10)*.1).toFixed(1)+'s':''
 if(g.countdown>0)badge(String(Math.ceil(g.countdown)),cx,h*.35,'#ffe391',38)
 if(g.school){
   const lesson=lessons[g.school.i]
   badge(lesson.name+'    '+max(0,lesson.limit-g.elapsed).toFixed(1)+'s',cx,top+16,'#ffe49a',small?12:15)
   if(!g.countdown)badge(g.school.i===1&&cooling||cue(g),cx,top+49,g.lock&&!cooling||g.school.dove?'#ffe078':'#c0fff0',small?12:14)
 }else if(a){
   const time=max(0,a.limit-g.elapsed).toFixed(1)+'s'
   if(g.boss){
     badge(a.name+'   '+Math.ceil(g.boss.hp/a.hp*100)+'%    '+time,cx,top+15,'#fff1a1',small?12:14)
     const wave=a.ray&&g.boss.waves.find(({pos,radius,hit})=>!hit&&abs(g.y-pos[1])<13&&abs(hypot(g.x-pos[0],g.z-pos[2])-radius)<62)
     const tell=a.ray&&g.boss.pulse<1.49
     const action=wave?(g.energy<.34?'Climb now':'Dash now'):tell?'Shockwave · Climb':g.volley<.69?'Volley incoming':cooling|| (a.ray&&g.shield?(g.lock?'Fire at crystal':'Aim at crystal'):
       g.shield?'Armour':g.lock?'Fire!':'Close in')
     badge('◆ '.repeat(g.health).trim()+'   '+action,cx,top+48,wave||tell||g.volley<.69?'#ffb79d':g.lock&&!cooling?'#ffdf89':'#c2ffff',12)
   }else if(a.flock){
     const name=g.gate===3?'Haven':['Clover','Brio','Nimbus'][g.gate]
     badge(g.gate+' / 3   ·   '+name+'    '+time,cx,top+16,'#bafed5',small?12:15)
     if(!g.countdown){
       const text=!g.gate?'Fly close to Clover':cooling|| (g.lock?'Hold Call  ·  '+Math.round(g.bond*100)+'%':
        g.gate<3?'Find '+name:'Lead the flock home')
       badge(text,cx,top+49,g.lock?'#ffd87b':'#cdf4ff',12)
       if(g.gate){
          for(let i=0;i<g.gate;i++){
            const d=g.flock[i].lag
            c.fillStyle=d>87?'#ff775d':d>38?'#ffc03d':'#a5fff4'
            c.beginPath();c.arc(cx+(i-(g.gate-1)*.5)*14,top+73,4,0,TAU);c.fill()
          }
       }
     }
   }else if(a.lights){
     badge(g.gate+' / '+a.lights.length+' lit    '+time,cx,top+16,'#ffcc85',small?12:15)
     if(!g.countdown)badge(cooling||(g.glow>.1?'Lantern lit':g.lock?'Hold Fire':'Aim at the lantern'),cx,top+48,'#ffedbf',12)
   }else{
     const score=g.id===0?g.score+' pts    ':a.runes?g.runes+' / '+a.required+' runes   ':''
     badge(g.gate+' / '+a.track.length+'    '+score+time,cx,top+16,'#ffe584',small?12:15)
     if(g.glow>.05)badge(g.id===0||a.runes?g.lastAward:g.lastAward.split(' ')[0],cx,top+50,'#ffdf79',12)
     else if(a.runes){
       const rune=a.runes[g.gate]
       if(rune)badge(rune==='Fire'&&cooling||runeText[rune],cx,top+49,runeReady(g,rune)?'#79ffd4':'#fff4ca',13)
     }
     if(a.rival){
       const rival=rivalAt(g.id,g.elapsed)
       const [u,v,d]=project(cam,rival.o)
       if(d>11&&d<150&&v>.325&&v<.75&&u>.13&&u<.87){
         badge(a.rival,u*w,max(v*h-min(62,370/d+20),top+84),'#b0fcff',11)
       }
     }
   }
 }
 if(p&&(g.pup>=0||!g.auto||g.elapsed>4.5||g.nav?.[0]!=='egg')){
   const [x,y,d]=project(cam,p),[dx,dy,dz]=sub(p,[g.x,g.y,g.z]),dist=hypot(dx,dy,dz)
   const turn=angle(atan2(dx,dz)-g.yaw),back=d<1||abs(turn)>PI*.6
   let u=back?(turn>0?.9:.1):clamp(x,.095,.905),v=back?.44:clamp(y,.235,.69)
   const color=g.lock&&!cooling&&(!g.shield||a?.ray)?'#ffe566':'#fff6c9'
   if(back||u!==x||v!==y){
     c.save();c.translate(u*w,v*h);c.rotate(back?(turn>0?0:PI):atan2((y-v)*h,(x-u)*w))
     c.fillStyle=color;c.beginPath();c.moveTo(14,0);c.lineTo(-8,11);c.lineTo(-4,0);c.lineTo(-8,-11);c.fill();c.restore()
   }else if(!a||g.boss||a.lights||a.flock){
     c.strokeStyle=color;c.lineWidth=2.2
     const r=clamp(2.7*h*cam.ly/d,15,46)
     for(let j=0;j<4;j++){c.beginPath();c.arc(x*w,y*h,r,j*PI*.5+.46,j*PI*.5+1.1);c.stroke()}
     let progress=clamp(g.chain/(a?.lights?.61:.68))
     if(a?.ray&&g.shield)progress=1-(g.boss.crystal.find(v=>v>0)??0)
     if(progress>0){
        c.strokeStyle='#ffcf54';c.lineWidth=4.5;c.beginPath()
        c.arc(x*w,y*h,r+6,-PI*.5,TAU*progress-PI*.5);c.stroke()
     }
   }
   if(!a&&!g.school&&dist>16&&(!g.notice||g.notice<1.45)){
     const type=g.pup>=0?'pup':g.nav?.[0],name=type==='pup'?'Rescue':type==='egg'?'Egg':type==='zone'?zones[g.nav[1]].name:'Haven'
     const high=clamp(v*h-39,top+64,h*.396)
     badge(name+' · '+Math.round(dist)+' m',clamp(u*w,78,w-78),high,color,12)
   }
 }
 if(!a&&!g.school){
   const hint=cooling||(g.lock?'Hold Fire to rescue':g.friend?.signal&&g.time-g.friend.call<2.3?companionNames[g.friend.id]+' spotted a seal':g.notice?g.note:g.elapsed<.56?'':g.auto&&g.elapsed<4?'Follow the sparks':g.elapsed<8&&!g.region?(g.book.invert?'Drag down to climb':'Drag up to climb'):g.nav?.[0]==='home'&&g.elapsed<16?'Find Haven on the whale':'')
   if(hint)badge(hint,cx,top+18,'#fff5cc',small?12:14,true)
 }else if(g.notice){
   const edge=g.boss&&!small
   badge(g.note,edge?safe.left+96:cx,edge?top+72:h*.74,'#ffe8b6',13)
 }
 c.restore()
}
