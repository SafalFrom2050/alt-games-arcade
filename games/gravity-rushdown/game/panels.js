import {cards} from './cards.js'
import {mountains,line,split,clamp,height,eventCount,ringCount,ringId} from './trails.js'
import {targets,kits,bikes,frames,paints,events,key,available} from './ride.js'
import {showGameResults} from './skyloop-results.js'

// The portal reports whether it can keep this game's save in the browser.
function savesOnDevice(){
  if(globalThis.__skyloopPreviewSession?.version===1)return false
  try{return localStorage instanceof Storage||localStorage.browserProgress===true}catch{return false}
}
export function canTilt(){
  const policy=document.permissionsPolicy||document.featurePolicy
  if(!policy?.allowsFeature)return typeof DeviceOrientationEvent!=='undefined'
  return policy.allowsFeature('accelerometer')&&policy.allowsFeature('gyroscope')
}

export const by=id=>document.getElementById(id)
export const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>'
export const medal=['No medal','Bronze','Silver','Gold']
const button=(cmd,text,cls='',pic='')=>'<button data-go="'+cmd+'" class="'+cls+'">'+(pic?icon(pic):'')+text+'</button>'
const stat=(a,b)=>'<div class="split"><span>'+a+'</span><b>'+b+'</b></div>'
const label=text=>'<div class="label">'+text+'</div>'
const km=m=>(m.km/1000).toFixed(2)+' km'
const runTime=t=>t.toFixed(2)+' s'
export const signed=t=>Math.abs(t)<.005?'±0.00':(t<0?'−':'+')+Math.abs(t).toFixed(2)
function splits(g){
  if(g.sectors.length!==4)return ''
  const timed=g.sectors.every(s=>s.delta!=null)
  const heading=timed?'Sectors  ·  vs previous best':'Sector times'
  return '<section class="sectors">'+label(heading)+'<div>'+g.sectors.map(({seconds,delta},j)=>
    '<div><small>S'+(j+1)+'</small><b>'+runTime(seconds)+'</b>'+
    (timed?'<em class="'+(delta<-.005?'ahead':delta>.005?'behind':'')+'">'+signed(delta)+'</em>':'')+
    '</div>').join('')+'</div></section>'
}
const best=(s,k)=>!s.pb[k]?'Unridden':k.endsWith('jam')?s.pb[k]+' pts':k.endsWith('landing')?s.pb[k]+' / 10':runTime(s.pb[k])

// Two original, tightly spaced sets of cut vinyl lettering.
export function logo(){
  const glyph={
    G:'M8 0H40V13H15V43H26V34H20V23H40V56H8L0 48V8Z',
    R:'M0 0H32L40 8V29L33 35L41 56H25L19 37H15V56H0ZM15 13V25H25V13Z',
    A:'M0 56V8L8 0H40V56H25V38H15V56ZM15 13V26H25V13Z',
    V:'M0 0H15V43H17L26 0H41L29 49L21 56H0Z',
    I:'M0 0H15V56H0Z',T:'M0 0H40V14H28V56H12V14H0Z',
    Y:'M0 0H15L20 20L26 0H41L28 35V56H12V35Z',
    U:'M0 0H15V43H25V0H40V48L32 56H8L0 48Z',
    S:'M8 0H40V13H15V22H32L40 30V48L32 56H0V43H25V34H8L0 26V8Z',
    H:'M0 0H15V21H25V0H40V56H25V34H15V56H0Z',
    D:'M0 0H31L40 9V47L31 56H0ZM15 13V43H25V13Z',
    O:'M8 0H32L40 8V48L32 56H8L0 48V8ZM15 13V43H25V13Z',
    W:'M0 0H14V43H20V12H32V43H38V0H52V49L45 56H0Z',
    N:'M0 56V0H15L26 25V0H40V56H26L14 30V56Z'}
  const word=(s,y,scale,color)=>{
    let x=0
    return '<g fill="'+color+'" transform="translate(0 '+y+') scale('+scale+' 1)">'+[...s].map(c=>{
      const v='<path fill-rule="evenodd" transform="translate('+x+')" d="'+glyph[c]+'"/>'
      x+=c==='I'?20:c==='W'?57:45
      return v
    }).join('')+'</g>'
  }
  document.querySelector('h1').innerHTML='<svg viewBox="0 0 390 126" aria-hidden="true"><g transform="translate(28 6) skewX(-12) rotate(-1.5)">'+
    word('GRAVITY',0,1.08,'#fffbe9')+'<path fill="#ff573a" d="M317 0h12l-6 56h-12zm20 0h12l-6 56h-12zm20 0h12l-6 56h-12z"/>'+
    word('RUSHDOWN',62,1,'#c9ff3d')+'</g></svg>'
}

function map(m,s,id){
  const x=z=>18+464*z/m.km,y=(z,alt)=>68-(line(m,z)+(alt?split(m,z):0))*.91
  function stroke(a,b,col,w,alt){
    let path='M'+x(a)+' '+y(a,alt)
    for(let z=a+5;z<=b;z+=5)path+='L'+x(z).toFixed(1)+' '+y(z,alt).toFixed(1)
    return '<path d="'+path+'" stroke="'+col+'" stroke-width="'+w+'" fill="none"/>'
  }
  return '<svg viewBox="0 0 500 146" class="map" aria-label="Trail profile with turquoise shortcuts">'+
    Array.from({length:11},(_,i)=>'<path d="M-10 '+(i*18-16)+'q110 -50 265 0t270 -20" stroke="#afdeda18" stroke-width="1" fill="none"/>').join('')+
    stroke(0,m.km,'#0e202d',12,false)+stroke(0,m.km,'#cdff3b',4,false)+
    m.forks.map(([a,b],j)=>{
      const t=m.forks[j][5]
      return stroke(a,b,'#61eaff',4,true)+'<circle cx="'+x(t)+'" cy="'+y(t,true)+'" r="8" fill="'+(s.marks.includes(ringId(id,j))?'#c9ff3d':'#17314b')+'" stroke="#67efff" stroke-width="3"/>'
    }).join('')+
    [0,m.km].map(z=>'<circle cx="'+x(z)+'" cy="'+y(z)+'" r="8" fill="#fff6e7"/>').join('')+'</svg>'
}
export function panels(sheet,save,act){
  let closeResults=null
  sheet.addEventListener('cancel',e=>{e.preventDefault();act('back')})
  function close(){
    closeResults?.()
    closeResults=null
    if(sheet.open)sheet.close()
  }
  function show(name,title,kicker,body,footer='',dismiss=true){
    const previous=sheet.open&&sheet.className===name?sheet.scrollTop:0
    sheet.className=name
    sheet.innerHTML='<header><div><div class="eyebrow">'+kicker+'</div><h2 id="head">'+title+'</h2></div>'+
      (dismiss?'<button class="square" data-go="back" aria-label="Back">'+icon('close')+'</button>':'')+'</header><div class="body">'+body+'</div>'+
      (footer?'<footer>'+footer+'</footer>':'')
    if(!sheet.open)sheet.showModal()
    sheet.scrollTop=previous
  }
  function trails(){
    const n=Object.keys(save.medals).length
    show('map-list','Trail map',n+' / '+eventCount+' medals &nbsp; · &nbsp; '+save.marks.length+' / '+ringCount+' rings',
      '<div class="atlas">'+mountains.map((m,id)=>{
        const stamps=m.forks.filter((_,j)=>save.marks.includes(ringId(id,j))).length
        const series=['race','gates','landing',...(id===1?['jam']:[])]
        const badges=series.filter(e=>save.medals[id+'-'+e]).length
        const metrics='<span>'+km(m)+'  &middot;  '+m.sub+'</span><small>'+icon('medal')+badges+'/'+series.length+'<i></i>'+stamps+'/'+m.forks.length+'</small>'
        return button('mount-'+id,'<picture><img alt="" src="'+cards[id]+'"></picture>'+
          '<div><b style="color:'+m.hue+'">'+m.name+'</b>'+metrics+'</div>'+icon('go'),'card route')
      }).join('')+'</div>',
      button('shop','Garage','','wheel')+button('brief-jam','Air Jam','cta','flip'))
  }
  function mountain(id){
    const m=mountains[id]
    const drop=Math.round(height(m,0)-height(m,m.km))
    const sub=km(m)+'  ·  '+drop+' m drop  ·  '+m.lips.length+' jumps'
    show('mount',m.name,sub,map(m,save,id)+
      label('Choose your run')+'<div class="grid">'+['race','gates','landing',...(id===1?['jam']:[]),'free'].map(mode=>{
        const k=id+'-'+mode
        const tone=save.medals[k]
        const info=mode==='free'?'Hunt 3 trail rings':tone?medal[tone]+' · '+best(save,k):
          mode==='race'?'Beat two rivals':mode==='gates'?m.gates.length+' blue gates':mode==='landing'?'5 target landings':'Score trick points'
        return button('brief-'+mode,'<div><b>'+events[mode]+'</b><span>'+info+'</span></div>'+(tone?icon('medal'):''),
          'card'+(id===1&&mode==='free'?' wide':'')+(tone?' tier'+tone:''))
      }).join('')+'</div>')
  }
  function brief(id,mode){
    const m=mountains[id],k=id+'-'+mode,l=targets[id]
    const info={
      race:'Cross the line first. Hold Pump on an approach and release at the bright arrows for a speed boost. Rivals are non-contact.',
      gates:'Ride between the blue poles. Steer early toward the next opening. Both gate count and time matter.',
      landing:'Land on five marked zones. Hold Pump and release on the arrows for a long jump. Coast for a short one. Score one point inside mint, two for a clean landing on gold.',
      jam:'Stick your tricks. Tap Flip once as you leave a lip, steer for a whip and let go before landing. Chain clean jumps to multiply your points.',
      free:'Wait for the ring cue to turn cyan, then steer toward the arrow. Collect all three rings for a kit. Ride from the summit or start near a fork.'
    }[mode]
    let body='<p>'+info+'</p>'
    if(m.rollers&&mode!=='landing')body+='<p><strong>Rollers</strong> · Hold Pump along the amber dashes. Release on the white arrows for extra drive.</p>'
    if(m.water&&mode!=='landing')body+='<p><strong>Rapids</strong> · Shallow water slows you down. Straighten up before each crossing.</p>'
    if(mode==='free')body+='<div class="list">'+m.forks.map((f,i)=>button('section-'+i,
      '<div><b>'+f[3]+'</b><span>'+Math.max(0,f[0]-47)+' m  ·  Fork '+(f[2]>0?'right':'left')+'</span></div><strong class="mark">'+(save.marks.includes(ringId(id,i))?'Found':'Ride')+'</strong>','card')).join('')+'</div>'
    else body+=l[mode].map((t,i)=>stat(medal[i+1],mode==='race'?i?'1st  ·  ≤ '+t+' s':'1st place':mode==='landing'?t+' / 10':mode==='gates'?t+' gates  ·  ≤ '+l.limit[i]+' s':t+' pts')).reverse().join('')+
      label('Best  ·  '+best(save,k)+(save.medals[k]?'  ·  '+medal[save.medals[k]]:''))+
      (mode==='race'&&save.ghosts[k]?'<p>Personal ghost '+(save.ghost?'on':'off')+' · Toggle in Settings.</p>':'')
    show('brief',events[mode],m.name+'  ·  '+(mode==='landing'?(m.end-m.start)+' m':km(m)),body,
      (mode==='jam'?button('points','Points'):button('help','Controls'))+button('start-'+mode,mode==='free'?'Summit':'Ride','cta','play'))
  }
  function points(){
    show('points','Air Jam','Wolfspine  ·  scored event',
      '<p>Land a marked jump after more than 0.46 s of air to bank the points below times your chain. Each ramp scores once. A bail earns zero.</p>'+
      stat('Air time','100 / s')+stat('Whip','275')+stat('Each rotation','500')+stat('Clean landing','100')+
      '<p style="margin-top:12px">Land within 18° of the slope and straighten your whip to keep the chain. Each successive clean landing adds ×0.25, up to ×2. Heavy landings and recoveries break the chain.</p>',button('back','Got it','cta'))
  }
  function pause(g,tilt){
    show('pause','Paused',g.m.name+'  ·  '+events[g.mode]+'  ·  '+Math.round(g.z)+' m'+(savesOnDevice()?'':'  ·  Session\u00a0only'),
      '<div class="grid">'+button('restart','Restart','','recover')+button('trails','Trail map','','summit')+
      (canTilt()?button('tilt',tilt==='off'?'Use tilt':'Tilt off','','tilt'):'')+button('settings','Settings',canTilt()?'':'wide','cog')+
      button('help','Controls','','help')+button('shop','Garage','','wheel')+
      (g.mode==='jam'?button('points','Points','wide'):'')+'</div>',button('home','Title')+button('resume','Resume','cta','play'))
  }
  function shop(active,tab,view){
    const b=bikes[view.bike],selected=view[tab],lock=available(save,tab,selected)
    const name=tab==='kit'?kits[view.kit][0]:tab==='frame'?paints[view.frame]:b.name
    const pills=['bike','kit','frame'].map(k=>button('tab-'+k,k,k===tab?'selected':'')).join('')
    const badge='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v3"/></svg>'
    const bikesTab=tab==='bike'
    let part=''
    if(bikesTab){
      const stats=[['Speed',b.top,19.8,24.6],['Grip',b.grip,.63,1.24],['Jump',b.pop,.58,1.22],['Flips',b.spin,.72,1.15]]
      part='<div class="grid bikes">'+bikes.map(({name},i)=>button('bike-'+i,name+(available(save,'bike',i)?badge:''),view.bike===i?'selected':'')).join('')+'</div>'+
        '<div class="stats">'+stats.map(([name,value,base,top])=>'<div>'+name+'<i><u style="width:'+Math.round((value-base)*100/(top-base))+'%"></u></i></div>').join('')+'</div>'
    }else{
      const cols=tab==='kit'?kits.map(k=>'linear-gradient(135deg,'+k[1]+' 50%,'+k[2]+' 50%)'):frames
      part='<div class="swatches">'+cols.map((c,i)=>{
        const req=available(save,tab,i),title=(tab==='kit'?kits[i][0]:paints[i])+(req?', requires '+req:'')
        return '<button data-go="'+tab+'-'+i+'" class="'+(selected===i?'selected ':'')+(req?'locked':'')+'" aria-label="'+title+'" aria-pressed="'+(save[tab]===i)+'" title="'+title+'"><i style="background:'+c+'"></i>'+(req?badge:'')+'</button>'
      }).join('')+'</div>'
    }
    const status=lock?'Preview  ·  Earn '+lock:bikesTab?b.desc+(active?' · Next ride':''):tab==='kit'?
      'Equipped  ·  '+save.marks.length+' / '+ringCount+' rings':'Equipped  ·  '+Object.keys(save.medals).length+' / '+eventCount+' event medals'
    show('shop','Garage',name+'  ·  '+(lock?'Locked':tab),
      '<div class="row tabs">'+pills+'</div>'+part+'<p class="spec'+(lock?' need':'')+'" role="status">'+status+'</p>')
    sheet.querySelector('header>button').insertAdjacentHTML('beforebegin','<button data-go="view" class="square" aria-label="Rotate rider">'+icon('recover')+'</button>')
  }
  function help(){
    show('help','Ride guide','Automatic downhill speed',
      '<p><strong>Steer</strong> by dragging anywhere, even on Pump. Use ← → or A / D on a keyboard. Let go to follow the trail. With Line assist off, aim about a second ahead.</p>'+
      '<p><strong>Side trails</strong> hide a ring at each fork. Wait for the countdown to turn cyan. Steer in the arrow’s direction for half a second, then ease off.</p>'+
      '<p><strong>Pump</strong> by holding the button or Space. Release over the bright ramp arrows to launch higher. Away from a ramp you can hop over rocks at the cost of some speed.</p>'+
      '<p><strong>Flip</strong> with F or tap Flip at takeoff. The button lights up when a full rotation looks possible. Tap again for a double if you have the height. Drag up at the start of a flip to rotate forward. Steer hard in the air for a whip, then let go.</p>'+
      '<p><strong>Weight</strong> the front wheel by dragging up or pressing W / ↑. Pull down or S / ↓ to lift it. Return to neutral before landing.</p>'+
      '<p><strong>Brake</strong> with a second thumb, Shift or B. Steer hard while braking for a slide. Avoid striped rocks. Press P to pause or R to recover. A manual reset adds 1.8 s in Downhill and Slalom.</p>'+
      '<p><strong>Rollers</strong> on Ember Crown let you turn weight into speed. Hold Pump on amber dashes and release on the pale arrows. In Rio Verde, enter the shallow crossings straight to keep your grip.</p>'+
      (canTilt()?'<p><strong>Tilt</strong> is optional. Pause and choose Use tilt. Hold the phone at a comfortable angle for calibration. Pause and resume to centre again. Touch overrides tilt.</p>':''),
      button('back','Got it','cta'))
  }
  function finish(g){
    const free=g.mode==='free',jam=g.mode==='jam',race=g.mode==='race',landing=g.mode==='landing'
    const title=free?'Trail complete':g.medal?medal[g.medal]+' medal':race?'Outpaced':'Missed target'
    const reward=(g.newBest?'<div class="reward">New personal best</div>':'')+
      (g.unlocked.length?'<div class="reward gear">Unlocked · '+g.unlocked.join(', ')+'</div>':'')
    const receipt=stat('Clean airs',g.clean)+stat('Flips / whips',g.flips+' / '+g.whips)+stat('Best jump',g.best+' pts')+stat('Bails / resets',g.spills)
    if(jam){
      closeResults=showGameResults({title,score:g.points+' pts',leaderboard:{metric:'points',value:g.points,step:1},
        replayLabel:'Ride again',onReplay:()=>act('restart')})
      const panel=document.querySelector('dialog.skyloop-results')
      panel.classList.add('jam')
      const detail=document.createElement('section')
      detail.className='receipt'
      detail.innerHTML=reward+receipt+button('replay','Watch replay')+button('trails','Trail map')
      detail.addEventListener('click',e=>{
        const id=e.target.closest('[data-go]')?.dataset.go
        if(id){e.stopPropagation();close();act(id)}
      })
      panel.querySelector('.skyloop-picture').replaceWith(detail)
      return
    }
    const next=Math.min(2,g.medal),goal=medal[next+1]+' target'
    const detail=race?stat('Position',g.place+' / 3')+(g.riders[0].finished?
      stat('Fastest rival',runTime(g.riders[0].finished)):stat('Winning margin',Math.max(.1,g.end-Math.max(...g.riders.map(r=>r.z))).toFixed(1)+' m')):
      landing?stat('Bullseyes',g.perfect+' / 5')+stat(goal,targets[g.id].landing[next]+' / 10'):
      free?stat('Rings on this run',[1,2,4].filter(v=>v&g.found).length+' / 3')+stat('Stunt points',g.points):
      stat('Gates',g.flags+' / '+g.m.gates.length)+stat(goal,targets[g.id].gates[next]+' in '+targets[g.id].limit[next]+' s')
    show('finish',title,g.m.name+' · '+events[g.mode],
      '<div class="breakdown"><div class="score">'+(landing?g.pads+' / 10':runTime(g.elapsed))+'</div>'+reward+detail+stat('Top speed',Math.round(g.top*3.6)+' km/h')+
      stat('Bails / resets',g.spills)+(g.timePenalty?stat('Included penalty','+'+runTime(g.timePenalty)):'')+'</div>'+
      '<div class="afterrun">'+(race?splits(g):'')+
      '<div class="row">'+button('replay','Watch replay','','play')+button('shop','Garage','','wheel')+'</div></div>',
      button('trails','Trail map')+button('restart','Ride again','cta','recover'),false)
  }
  return {mountain,trails,brief,points,pause,shop,help,finish,close}
}
